"use strict";

const crypto = require("node:crypto");
const { HttpError, nowIso, sendJson, readJson, requiredString, validEmail, validPhone, validDate, asInteger } = require("../api-utils");
const { readPostgresSessionUser } = require("../database/postgres-api-auth");

function eachNight(start, end, callback) {
    const cursor = new Date(start + "T00:00:00.000Z");
    const stop = new Date(end + "T00:00:00.000Z");
    while (cursor < stop) {
        callback(cursor.toISOString().slice(0, 10));
        cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
}

function nightsBetween(start, end) {
    return (Date.parse(end + "T00:00:00Z") - Date.parse(start + "T00:00:00Z")) / 86400000;
}

function bookingReference() {
    return "FL-" + new Date().getUTCFullYear() + "-" + crypto.randomBytes(5).toString("hex").toUpperCase();
}

async function assertUnitsAvailable(tx, room, start, end, units) {
    for (const date of await nightsList(start, end)) {
        const result = await tx.query(
            `SELECT
                (SELECT COALESCE(SUM(room_count),0) FROM bookings
                 WHERE room_id=$1 AND status IN ('pending','confirmed') AND checkin_date <= $2 AND checkout_date > $2) AS booked,
                (SELECT COALESCE(SUM(units_blocked),0) FROM availability_blocks
                 WHERE room_id=$1 AND start_date <= $2 AND end_date > $2) AS blocked`,
            [room.id, date]
        );
        const used = Number(result.rows[0].booked) + Number(result.rows[0].blocked);
        if (used + units > Number(room.unit_count)) {
            throw new HttpError(409, "Not enough units remain for the selected dates.", {
                date, available: Math.max(0, Number(room.unit_count) - used)
            });
        }
    }
}

async function nightsList(start, end) {
    const result = [];
    eachNight(start, end, date => result.push(date));
    return result;
}

async function handlePostgresPublicBookings(req, res, ctx, url) {
    const route = url.pathname;
    if (route === "/api/public/bookings" && req.method === "POST") {
        const body = await readJson(req);
        const roomId = requiredString(body.roomId, "Room", 80);
        const checkin = validDate(body.checkinDate, "Check-in date");
        const checkout = validDate(body.checkoutDate, "Check-out date");
        if (checkin < new Date().toISOString().slice(0, 10)) throw new HttpError(400, "Check-in date cannot be in the past.");
        if (checkout <= checkin || nightsBetween(checkin, checkout) > 90) throw new HttpError(400, "Check-out must be after check-in for a stay of up to 90 nights.");
        const adults = asInteger(body.adults, "Adults", 1, 100);
        const children = asInteger(body.children == null ? 0 : body.children, "Children", 0, 100);
        const roomCount = asInteger(body.roomCount, "Number of rooms", 1, 100);
        const user = await readPostgresSessionUser(req, ctx.db);
        if (user && !user.roles.includes("traveller")) throw new HttpError(403, "This account does not have traveller booking access.");
        const customer = user ? {
            userId: user.id, name: user.fullName, email: user.email, phone: user.phone
        } : {
            userId: null,
            name: requiredString(body.guestName, "Guest name", 100, 2),
            email: validEmail(body.guestEmail),
            phone: validPhone(body.guestPhone)
        };
        const id = crypto.randomUUID();
        const reference = bookingReference();
        const createdAt = nowIso();
        let booking;
        await ctx.db.transaction(async tx => {
            const result = await tx.query(
                `SELECT r.*, p.listing_status, p.is_active, p.deleted_at AS property_deleted,
                        p.max_guest_capacity, op.verification_status, u.account_status AS owner_account_status
                 FROM rooms r JOIN properties p ON p.id=r.property_id
                 JOIN owner_profiles op ON op.user_id=p.owner_user_id
                 JOIN users u ON u.id=p.owner_user_id
                 WHERE r.id=$1 AND r.deleted_at IS NULL AND r.enabled=1
                 FOR UPDATE OF r`,
                [roomId]
            );
            const room = result.rows[0];
            if (!room || room.listing_status !== "published" || Number(room.is_active) !== 1 ||
                room.property_deleted || room.verification_status !== "verified" || room.owner_account_status !== "active") {
                throw new HttpError(404, "This room is not currently available for booking.");
            }
            if (adults > room.max_adults * roomCount || children > room.max_children * roomCount ||
                adults + children > (room.max_adults + room.max_children) * roomCount) {
                throw new HttpError(400, "Guest count exceeds the selected room capacity.");
            }
            if (adults + children > room.max_guest_capacity) throw new HttpError(400, "Guest count exceeds the property maximum capacity.");
            if (roomCount > room.unit_count) throw new HttpError(400, "Room count exceeds the total number of units.");
            await assertUnitsAvailable(tx, room, checkin, checkout, roomCount);
            const nightlyPrice = Number(room.nightly_price_npr);
            const total = nightlyPrice * nightsBetween(checkin, checkout) * roomCount;
            if (!Number.isSafeInteger(total) || total < 1 || total > 1000000000) throw new HttpError(400, "The requested booking total is outside the supported range.");
            await tx.query(
                `INSERT INTO bookings (id,reference,property_id,room_id,traveller_user_id,guest_name,guest_email,guest_phone,
                    checkin_date,checkout_date,adults,children,room_count,nightly_price_npr,total_price_npr,status,payment_status,created_at,updated_at)
                 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,'pending','simulated_unpaid',$16,$16)`,
                [id, reference, room.property_id, roomId, customer.userId, customer.name, customer.email, customer.phone,
                    checkin, checkout, adults, children, roomCount, nightlyPrice, total, createdAt]
            );
            await tx.query(
                `INSERT INTO payment_records (id,booking_id,amount_npr,status,note,created_at,updated_at)
                 VALUES ($1,$2,$3,'simulated_unpaid','No payment processing is connected.',$4,$4)`,
                [crypto.randomUUID(), id, total, createdAt]
            );
            booking = {
                id, reference, propertyId: room.property_id, roomId, checkinDate: checkin, checkoutDate: checkout,
                nights: nightsBetween(checkin, checkout), roomCount, nightlyPriceNpr: nightlyPrice,
                totalPriceNpr: total, status: "pending", paymentStatus: "simulated_unpaid", bookedAt: createdAt
            };
        });
        sendJson(res, 201, {
            booking,
            message: "Booking request sent. The property owner must confirm it. No payment was collected."
        });
        return true;
    }

    const cancel = route.match(/^\/api\/public\/bookings\/([^/]+)\/cancel$/);
    if (cancel && req.method === "POST") {
        const body = await readJson(req);
        const email = validEmail(body.guestEmail);
        const note = body.reason == null ? "Cancelled by guest." : String(body.reason).trim().slice(0, 500);
        await ctx.db.transaction(async tx => {
            const result = await tx.query(
                "SELECT * FROM bookings WHERE reference=$1 AND lower(guest_email)=lower($2) LIMIT 1 FOR UPDATE",
                [cancel[1], email]
            );
            const booking = result.rows[0];
            if (!booking) throw new HttpError(404, "Booking reference and guest email did not match.");
            if (!["pending", "confirmed"].includes(booking.status)) throw new HttpError(409, "This booking can no longer be cancelled.");
            if (booking.checkin_date < new Date().toISOString().slice(0, 10)) throw new HttpError(409, "A stay that has started cannot be cancelled here.");
            await tx.query(
                "UPDATE bookings SET status='cancelled', status_reason=$1, updated_at=$2 WHERE id=$3",
                [note || "Cancelled by guest.", nowIso(), booking.id]
            );
        });
        sendJson(res, 200, { ok: true, status: "cancelled" });
        return true;
    }

    const review = route.match(/^\/api\/public\/bookings\/([^/]+)\/review$/);
    if (review && req.method === "POST") {
        const body = await readJson(req);
        const email = validEmail(body.guestEmail);
        const rating = asInteger(body.rating, "Rating", 1, 5);
        const comment = requiredString(body.comment, "Review", 2000, 10);
        const id = crypto.randomUUID();
        try {
            await ctx.db.transaction(async tx => {
                const found = await tx.query(
                    "SELECT * FROM bookings WHERE reference=$1 AND lower(guest_email)=lower($2) LIMIT 1 FOR UPDATE",
                    [review[1], email]
                );
                const booking = found.rows[0];
                if (!booking) throw new HttpError(404, "Completed booking not found for that guest email.");
                if (booking.status !== "completed" || booking.checkout_date > new Date().toISOString().slice(0, 10)) {
                    throw new HttpError(409, "Only a completed stay can be reviewed.");
                }
                const existing = await tx.query("SELECT id FROM reviews WHERE booking_id=$1", [booking.id]);
                if (existing.rows.length) throw new HttpError(409, "A review has already been submitted for this stay.");
                const guest = await tx.query(
                    "SELECT u.id, u.full_name FROM users u WHERE lower(u.email)=lower($1) AND EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id=u.id AND ur.role='traveller') LIMIT 1",
                    [email]
                );
                await tx.query(
                    "INSERT INTO reviews (id,booking_id,property_id,traveller_user_id,guest_name,rating,comment,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)",
                    [id, booking.id, booking.property_id, guest.rows[0]?.id || booking.traveller_user_id,
                        guest.rows[0]?.full_name || booking.guest_name, rating, comment, nowIso()]
                );
            });
        } catch (error) {
            if (error && error.code === "23505") throw new HttpError(409, "A review has already been submitted for this stay.");
            throw error;
        }
        sendJson(res, 201, { id, message: "Thank you. Your review is linked to a completed booking." });
        return true;
    }
    return false;
}

module.exports = { handlePostgresPublicBookings, eachNight, assertUnitsAvailable };
