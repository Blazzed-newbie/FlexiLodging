"use strict";

const crypto = require("node:crypto");
const { HttpError, nowIso, sendJson, readJson, requiredString, validDate, parsePage, asInteger } = require("../api-utils");
const { requirePostgresRole } = require("../database/postgres-api-auth");

function eachNight(start, end, callback) {
    const cursor = new Date(start + "T00:00:00.000Z");
    const stop = new Date(end + "T00:00:00.000Z");
    while (cursor < stop) {
        callback(cursor.toISOString().slice(0, 10));
        cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
}

async function assertAvailable(tx, room, start, end, units, excludeBookingId) {
    let conflict = null;
    eachNight(start, end, date => {
        if (conflict) return;
        conflict = date;
    });
    const dates = [];
    eachNight(start, end, date => dates.push(date));
    for (const date of dates) {
        const result = await tx.query(
            `SELECT
               (SELECT COALESCE(SUM(room_count),0) FROM bookings
                WHERE room_id=$1 AND status IN ('pending','confirmed') AND checkin_date <= $2 AND checkout_date > $2
                  AND ($3::text IS NULL OR id <> $3)) AS booked,
               (SELECT COALESCE(SUM(units_blocked),0) FROM availability_blocks
                WHERE room_id=$1 AND start_date <= $2 AND end_date > $2) AS blocked`,
            [room.id, date, excludeBookingId || null]
        );
        const used = Number(result.rows[0].booked) + Number(result.rows[0].blocked);
        if (used + units > Number(room.unit_count)) {
            throw new HttpError(409, "Not enough units remain for the selected dates.", {
                date, available: Math.max(0, Number(room.unit_count) - used)
            });
        }
    }
}

function mapBooking(row) {
    return {
        id: row.id, reference: row.reference, guestName: row.guest_name, guestEmail: row.guest_email,
        guestPhone: row.guest_phone, propertyId: row.property_id, propertyName: row.property_name,
        roomId: row.room_id, roomName: row.room_name, roomType: row.room_type,
        checkinDate: row.checkin_date, checkoutDate: row.checkout_date, adults: row.adults,
        children: row.children, roomCount: row.room_count, nightlyPriceNpr: row.nightly_price_npr,
        totalPriceNpr: row.total_price_npr, status: row.status, paymentStatus: row.payment_status,
        statusReason: row.status_reason, bookedAt: row.created_at, updatedAt: row.updated_at
    };
}

const BOOKING_SELECT = `SELECT b.*, p.name AS property_name, r.name AS room_name, r.room_type
    FROM bookings b JOIN properties p ON p.id=b.property_id JOIN rooms r ON r.id=b.room_id`;

async function ownedBooking(db, ownerId, key) {
    const result = await db.query(BOOKING_SELECT + " WHERE p.owner_user_id=$1 AND (b.id=$2 OR b.reference=$2) LIMIT 1", [ownerId, key]);
    if (!result.rows.length) throw new HttpError(404, "Booking not found.");
    return result.rows[0];
}

async function handlePostgresBookings(req, res, ctx, url) {
    const route = url.pathname;
    if (!route.startsWith("/api/owner/bookings") && !route.startsWith("/api/owner/availability")) return false;
    const user = await requirePostgresRole(req, ctx.db, ["owner"]);
    const db = ctx.db;

    if (req.method === "GET" && route === "/api/owner/bookings") {
        const { page, limit, offset } = parsePage(url.searchParams);
        const values = [user.id];
        const clauses = ["p.owner_user_id=$1"];
        const status = url.searchParams.get("status");
        if (status && ["pending", "confirmed", "rejected", "cancelled", "completed"].includes(status)) {
            values.push(status); clauses.push("b.status=$" + values.length);
        }
        const from = url.searchParams.get("from");
        const to = url.searchParams.get("to");
        if (from) { values.push(validDate(from, "From date")); clauses.push("b.checkout_date > $" + values.length); }
        if (to) { values.push(validDate(to, "To date")); clauses.push("b.checkin_date < $" + values.length); }
        const search = url.searchParams.get("search");
        if (search) { values.push("%" + search.trim().slice(0, 60) + "%"); clauses.push("b.reference ILIKE $" + values.length); }
        const where = clauses.join(" AND ");
        const count = await db.query("SELECT COUNT(*)::int AS count FROM bookings b JOIN properties p ON p.id=b.property_id WHERE " + where, values);
        const rows = await db.query(BOOKING_SELECT + " WHERE " + where + " ORDER BY b.created_at DESC LIMIT $" + (values.length + 1) + " OFFSET $" + (values.length + 2), [...values, limit, offset]);
        sendJson(res, 200, { data: rows.rows.map(mapBooking), page, limit, total: Number(count.rows[0].count) });
        return true;
    }

    const detail = route.match(/^\/api\/owner\/bookings\/([^/]+)$/);
    if (req.method === "GET" && detail) {
        sendJson(res, 200, { booking: mapBooking(await ownedBooking(db, user.id, detail[1])) });
        return true;
    }

    const statusRoute = route.match(/^\/api\/owner\/bookings\/([^/]+)\/status$/);
    if (req.method === "POST" && statusRoute) {
        const body = await readJson(req);
        const nextStatus = requiredString(body.status, "Booking status", 20);
        const reason = body.reason == null ? "" : String(body.reason).trim().slice(0, 1000);
        const allowed = {
            pending: new Set(["confirmed", "rejected", "cancelled"]),
            confirmed: new Set(["cancelled", "completed"]),
            rejected: new Set(), cancelled: new Set(), completed: new Set()
        };
        let updatedId;
        await db.transaction(async tx => {
            const found = await tx.query(
                BOOKING_SELECT + " WHERE p.owner_user_id=$1 AND (b.id=$2 OR b.reference=$2) FOR UPDATE OF b",
                [user.id, statusRoute[1]]
            );
            const booking = found.rows[0];
            if (!booking) throw new HttpError(404, "Booking not found.");
            if (!allowed[booking.status] || !allowed[booking.status].has(nextStatus)) throw new HttpError(409, "That booking status transition is not allowed.");
            if (["rejected", "cancelled"].includes(nextStatus) && reason.length < 3) throw new HttpError(400, "Provide a short reason for rejecting or cancelling this booking.");
            if (nextStatus === "completed" && booking.checkout_date > new Date().toISOString().slice(0, 10)) {
                throw new HttpError(409, "A stay can only be marked completed after its check-out date.");
            }
            const roomResult = await tx.query("SELECT * FROM rooms WHERE id=$1 AND deleted_at IS NULL FOR UPDATE", [booking.room_id]);
            const room = roomResult.rows[0];
            if (!room) throw new HttpError(409, "The booked room record is unavailable; contact support.");
            if (nextStatus === "confirmed") await assertAvailable(tx, room, booking.checkin_date, booking.checkout_date, Number(booking.room_count), booking.id);
            await tx.query("UPDATE bookings SET status=$1,status_reason=$2,updated_at=$3 WHERE id=$4", [nextStatus, reason, nowIso(), booking.id]);
            updatedId = booking.id;
        });
        sendJson(res, 200, { booking: mapBooking(await ownedBooking(db, user.id, updatedId)) });
        return true;
    }

    if (req.method === "GET" && route === "/api/owner/availability") {
        const month = url.searchParams.get("month") || new Date().toISOString().slice(0, 7);
        if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new HttpError(400, "Month must use YYYY-MM format.");
        const start = month + "-01";
        const last = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0));
        const end = last.toISOString().slice(0, 10);
        const roomId = url.searchParams.get("roomId");
        const values = [user.id];
        let roomFilter = "";
        if (roomId) { values.push(roomId); roomFilter = " AND r.id=$2"; }
        const roomRows = await db.query(
            `SELECT r.*,p.name AS property_name FROM rooms r JOIN properties p ON p.id=r.property_id
             WHERE p.owner_user_id=$1 AND p.deleted_at IS NULL AND r.deleted_at IS NULL${roomFilter}
             ORDER BY p.name,r.name`, values
        );
        const entries = [];
        for (const room of roomRows.rows) {
            const [bookings, blocks] = await Promise.all([
                db.query(`SELECT id,reference,guest_name AS "guestName",checkin_date AS checkin,
                    checkout_date AS checkout,room_count AS rooms,status FROM bookings
                    WHERE room_id=$1 AND status IN ('pending','confirmed') AND checkin_date <= $2 AND checkout_date > $3
                    ORDER BY checkin_date`, [room.id, end, start]),
                db.query(`SELECT id,start_date AS start,end_date AS end,units_blocked AS "unitsBlocked",reason
                    FROM availability_blocks WHERE room_id=$1 AND start_date <= $2 AND end_date > $3 ORDER BY start_date`, [room.id, end, start])
            ]);
            const days = {};
            const nextMonth = new Date(Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), last.getUTCDate() + 1)).toISOString().slice(0, 10);
            eachNight(start, nextMonth, date => {
                const reserved = bookings.rows.filter(item => item.checkin <= date && item.checkout > date).reduce((sum, item) => sum + Number(item.rooms), 0);
                const blocked = blocks.rows.filter(item => item.start <= date && item.end > date).reduce((sum, item) => sum + Number(item.unitsBlocked), 0);
                days[date] = { reserved, blocked, available: Math.max(0, Number(room.unit_count) - reserved - blocked) };
            });
            entries.push({
                roomId: room.id, roomName: room.name, propertyId: room.property_id, propertyName: room.property_name,
                unitCount: Number(room.unit_count), days, bookings: bookings.rows, blocks: blocks.rows
            });
        }
        if (roomId && !roomRows.rows.length) throw new HttpError(404, "Room not found.");
        sendJson(res, 200, { month, rooms: entries });
        return true;
    }

    if (req.method === "POST" && route === "/api/owner/availability-blocks") {
        const body = await readJson(req);
        const roomId = requiredString(body.roomId, "Room", 80);
        const start = validDate(body.startDate, "Start date");
        const end = validDate(body.endDate, "End date");
        if (start < new Date().toISOString().slice(0, 10) || end <= start) throw new HttpError(400, "Choose a current/future start date and an end date after it.");
        const id = crypto.randomUUID();
        const reason = body.reason == null ? "" : String(body.reason).trim().slice(0, 300);
        const units = asInteger(body.unitsBlocked, "Units to block", 1, 500);
        await db.transaction(async tx => {
            const result = await tx.query(
                "SELECT r.* FROM rooms r JOIN properties p ON p.id=r.property_id WHERE r.id=$1 AND p.owner_user_id=$2 AND p.deleted_at IS NULL AND r.deleted_at IS NULL FOR UPDATE OF r",
                [roomId, user.id]
            );
            const room = result.rows[0];
            if (!room) throw new HttpError(404, "Room not found.");
            if (units > Number(room.unit_count)) throw new HttpError(400, "Units to block cannot exceed the room's total units.");
            await assertAvailable(tx, room, start, end, units, null);
            await tx.query(
                "INSERT INTO availability_blocks (id,room_id,start_date,end_date,units_blocked,reason,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)",
                [id, room.id, start, end, units, reason, nowIso()]
            );
        });
        sendJson(res, 201, { block: { id, roomId, startDate: start, endDate: end, unitsBlocked: units, reason } });
        return true;
    }

    const deleteBlock = route.match(/^\/api\/owner\/availability-blocks\/([^/]+)$/);
    if (req.method === "DELETE" && deleteBlock) {
        const result = await db.query(
            "DELETE FROM availability_blocks ab USING rooms r,properties p WHERE ab.id=$1 AND ab.room_id=r.id AND r.property_id=p.id AND p.owner_user_id=$2 RETURNING ab.id",
            [deleteBlock[1], user.id]
        );
        if (!result.rows.length) throw new HttpError(404, "Availability block not found.");
        sendJson(res, 200, { ok: true });
        return true;
    }

    throw new HttpError(404, "Bookings or availability API route not found.");
}

module.exports = { handlePostgresBookings, assertAvailable, mapBooking };
