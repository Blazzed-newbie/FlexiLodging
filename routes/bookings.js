"use strict";

const crypto = require("node:crypto");
const { transaction } = require("../database");
const { HttpError, nowIso, sendJson, readJson, requireRole, requiredString, validDate, parsePage, asInteger, MAX_ADVANCE_DAYS, nepalToday, addDays } = require("../api-utils");
const { roomOwned } = require("./owner");
const { PAYMENT_STATUS_SQL } = require("../qr-payments");

function eachNight(start, end, callback) {
    const cursor = new Date(start + "T00:00:00.000Z");
    const stop = new Date(end + "T00:00:00.000Z");
    while (cursor < stop) {
        callback(cursor.toISOString().slice(0, 10));
        cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
}

function roomUsageOn(db, roomId, date, excludeBookingId) {
    const booking = db.prepare(`SELECT COALESCE(SUM(room_count), 0) AS used FROM bookings
        WHERE room_id = ? AND status IN ('pending','confirmed') AND checkin_date <= ? AND checkout_date > ?
        AND (? IS NULL OR id <> ?)`)
        .get(roomId, date, date, excludeBookingId || null, excludeBookingId || null);
    const blocks = db.prepare(`SELECT COALESCE(SUM(units_blocked), 0) AS used FROM availability_blocks
        WHERE room_id = ? AND start_date <= ? AND end_date > ?`).get(roomId, date, date);
    return Number(booking.used) + Number(blocks.used);
}

function assertRoomUnitsAvailable(db, room, start, end, units, excludeBookingId) {
    eachNight(start, end, date => {
        const used = roomUsageOn(db, room.id, date, excludeBookingId);
        if (used + units > room.unit_count) {
            throw new HttpError(409, "Not enough units remain for the selected dates.", { date, available: Math.max(0, room.unit_count - used) });
        }
    });
}

function findBooking(db, ownerId, key) {
    const row = db.prepare(`SELECT b.*, ${PAYMENT_STATUS_SQL} AS shown_payment_status, p.name AS property_name, p.owner_user_id, r.name AS room_name, r.room_type
        FROM bookings b JOIN properties p ON p.id = b.property_id JOIN rooms r ON r.id = b.room_id
        WHERE p.owner_user_id = ? AND (b.id = ? OR b.reference = ?)`).get(ownerId, key, key);
    if (!row) throw new HttpError(404, "Booking not found.");
    return row;
}

function formatBooking(row) {
    return {
        id: row.id, reference: row.reference, guestName: row.guest_name, guestEmail: row.guest_email,
        guestPhone: row.guest_phone, propertyId: row.property_id, propertyName: row.property_name,
        roomId: row.room_id, roomName: row.room_name, roomType: row.room_type,
        checkinDate: row.checkin_date, checkoutDate: row.checkout_date, adults: row.adults, children: row.children,
        roomCount: row.room_count, nightlyPriceNpr: row.nightly_price_npr, totalPriceNpr: row.total_price_npr,
        status: row.status, paymentMethod: row.payment_method, paymentStatus: row.shown_payment_status, statusReason: row.status_reason,
        bookedAt: row.created_at, updatedAt: row.updated_at
    };
}

async function handleBookings(req, res, ctx, url) {
    const route = url.pathname;
    if (!route.startsWith("/api/owner/bookings") && !route.startsWith("/api/owner/availability")) return false;
    const user = requireRole(req, ctx.db, ["owner"]);
    const db = ctx.db;

    if (req.method === "GET" && route === "/api/owner/bookings") {
        const { page, limit, offset } = parsePage(url.searchParams);
        const clauses = ["p.owner_user_id = ?"];
        const params = [user.id];
        const status = url.searchParams.get("status");
        if (status && ["pending", "confirmed", "rejected", "cancelled", "completed"].includes(status)) {
            clauses.push("b.status = ?"); params.push(status);
        }
        const from = url.searchParams.get("from");
        const to = url.searchParams.get("to");
        if (from) { clauses.push("b.checkout_date > ?"); params.push(validDate(from, "From date")); }
        if (to) { clauses.push("b.checkin_date < ?"); params.push(validDate(to, "To date")); }
        const search = url.searchParams.get("search");
        if (search) { clauses.push("b.reference LIKE ?"); params.push("%" + search.trim().slice(0, 60) + "%"); }
        const where = clauses.join(" AND ");
        const total = Number(db.prepare(`SELECT COUNT(*) AS count FROM bookings b JOIN properties p ON p.id = b.property_id WHERE ${where}`).get(...params).count);
        const rows = db.prepare(`SELECT b.*, ${PAYMENT_STATUS_SQL} AS shown_payment_status, p.name AS property_name, p.owner_user_id, r.name AS room_name, r.room_type
            FROM bookings b JOIN properties p ON p.id = b.property_id JOIN rooms r ON r.id = b.room_id
            WHERE ${where} ORDER BY b.created_at DESC LIMIT ? OFFSET ?`).all(...params, limit, offset);
        sendJson(res, 200, { data: rows.map(formatBooking), page, limit, total });
        return true;
    }
    const bookingMatch = route.match(/^\/api\/owner\/bookings\/([^/]+)$/);
    if (req.method === "GET" && bookingMatch) {
        sendJson(res, 200, { booking: formatBooking(findBooking(db, user.id, bookingMatch[1])) });
        return true;
    }
    const bookingStatus = route.match(/^\/api\/owner\/bookings\/([^/]+)\/status$/);
    if (req.method === "POST" && bookingStatus) {
        findBooking(db, user.id, bookingStatus[1]);
        const body = await readJson(req);
        // Re-read after the body arrives: the guest may have cancelled in the meantime.
        const booking = findBooking(db, user.id, bookingStatus[1]);
        const nextStatus = requiredString(body.status, "Booking status", 20);
        const reason = body.reason == null ? "" : String(body.reason).trim().slice(0, 1000);
        const allowed = {
            pending: new Set(["confirmed", "rejected", "cancelled"]),
            confirmed: new Set(["cancelled", "completed"]),
            rejected: new Set(), cancelled: new Set(), completed: new Set()
        };
        if (!allowed[booking.status] || !allowed[booking.status].has(nextStatus)) throw new HttpError(409, "That booking status transition is not allowed.");
        if ((nextStatus === "rejected" || nextStatus === "cancelled") && reason.length < 3) throw new HttpError(400, "Provide a short reason for rejecting or cancelling this booking.");
        if (nextStatus === "completed" && booking.checkout_date > nepalToday()) {
            throw new HttpError(409, "A stay can only be marked completed after its check-out date.");
        }
        transaction(db, () => {
            if (nextStatus === "confirmed") {
                if (booking.shown_payment_status.startsWith("qr_") && booking.shown_payment_status !== "qr_received") {
                    throw new HttpError(409, "This booking is confirmed automatically once the administrator marks its QR payment as received.");
                }
                const room = db.prepare("SELECT * FROM rooms WHERE id = ? AND deleted_at IS NULL").get(booking.room_id);
                if (!room) throw new HttpError(409, "This room has been archived, so the booking cannot be confirmed. Reject or cancel it instead.");
                assertRoomUnitsAvailable(db, room, booking.checkin_date, booking.checkout_date, booking.room_count, booking.id);
            }
            db.prepare("UPDATE bookings SET status = ?, status_reason = ?, updated_at = ? WHERE id = ?")
                .run(nextStatus, reason, nowIso(), booking.id);
        });
        sendJson(res, 200, { booking: formatBooking(findBooking(db, user.id, booking.id)) });
        return true;
    }

    if (req.method === "GET" && route === "/api/owner/availability") {
        const month = url.searchParams.get("month") || nepalToday().slice(0, 7);
        if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new HttpError(400, "Month must use YYYY-MM format.");
        const roomId = url.searchParams.get("roomId");
        const rooms = roomId
            ? [roomOwned(db, roomId, user.id)]
            : db.prepare(`SELECT r.* FROM rooms r JOIN properties p ON p.id = r.property_id
                WHERE p.owner_user_id = ? AND p.deleted_at IS NULL AND r.deleted_at IS NULL ORDER BY p.name, r.name`).all(user.id);
        const start = month + "-01";
        const lastDate = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0));
        const end = lastDate.toISOString().slice(0, 10);
        const entries = [];
        for (const room of rooms) {
            const property = db.prepare("SELECT name FROM properties WHERE id = ?").get(room.property_id);
            const bookings = db.prepare(`SELECT id, reference, guest_name AS guestName, checkin_date AS checkin,
                checkout_date AS checkout, room_count AS rooms, status FROM bookings WHERE room_id = ?
                AND status IN ('pending','confirmed') AND checkin_date <= ? AND checkout_date > ? ORDER BY checkin_date`)
                .all(room.id, end, start);
            const blocks = db.prepare(`SELECT id, start_date AS start, end_date AS end, units_blocked AS unitsBlocked, reason
                FROM availability_blocks WHERE room_id = ? AND start_date <= ? AND end_date > ? ORDER BY start_date`)
                .all(room.id, end, start);
            const dayUsage = {};
            eachNight(start, new Date(Date.UTC(lastDate.getUTCFullYear(), lastDate.getUTCMonth(), lastDate.getUTCDate() + 1)).toISOString().slice(0, 10), date => {
                const bookingUnits = bookings.filter(item => item.checkin <= date && item.checkout > date).reduce((sum, item) => sum + Number(item.rooms), 0);
                const blockedUnits = blocks.filter(item => item.start <= date && item.end > date).reduce((sum, item) => sum + Number(item.unitsBlocked), 0);
                dayUsage[date] = { reserved: bookingUnits, blocked: blockedUnits, available: Math.max(0, room.unit_count - bookingUnits - blockedUnits) };
            });
            entries.push({ roomId: room.id, roomName: room.name, propertyId: room.property_id, propertyName: property.name,
                unitCount: room.unit_count, days: dayUsage, bookings, blocks });
        }
        sendJson(res, 200, { month, rooms: entries });
        return true;
    }
    if (req.method === "POST" && route === "/api/owner/availability-blocks") {
        const body = await readJson(req);
        const room = roomOwned(db, requiredString(body.roomId, "Room", 80), user.id);
        const start = validDate(body.startDate, "Start date");
        const end = validDate(body.endDate, "End date");
        const today = nepalToday();
        if (start < today || end <= start) throw new HttpError(400, "Choose a current/future start date and an end date after it.");
        if (end > addDays(today, MAX_ADVANCE_DAYS + 90)) throw new HttpError(400, "Dates can be blocked up to about two years ahead.");
        const unitsBlocked = asInteger(body.unitsBlocked, "Units to block", 1, room.unit_count);
        const reason = body.reason == null ? "" : String(body.reason).trim().slice(0, 300);
        const id = crypto.randomUUID();
        transaction(db, () => {
            assertRoomUnitsAvailable(db, room, start, end, unitsBlocked, null);
            db.prepare(`INSERT INTO availability_blocks (id, room_id, start_date, end_date, units_blocked, reason, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)`).run(id, room.id, start, end, unitsBlocked, reason, nowIso());
        });
        sendJson(res, 201, { block: { id, roomId: room.id, startDate: start, endDate: end, unitsBlocked, reason } });
        return true;
    }
    const blockDelete = route.match(/^\/api\/owner\/availability-blocks\/([^/]+)$/);
    if (req.method === "DELETE" && blockDelete) {
        const row = db.prepare(`SELECT ab.id FROM availability_blocks ab JOIN rooms r ON r.id = ab.room_id
            JOIN properties p ON p.id = r.property_id WHERE ab.id = ? AND p.owner_user_id = ?`).get(blockDelete[1], user.id);
        if (!row) throw new HttpError(404, "Availability block not found.");
        db.prepare("DELETE FROM availability_blocks WHERE id = ?").run(row.id);
        sendJson(res, 200, { ok: true });
        return true;
    }

    throw new HttpError(404, "Bookings or availability API route not found.");
}

module.exports = { handleBookings, assertRoomUnitsAvailable, roomUsageOn, eachNight, formatBooking };
