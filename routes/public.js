"use strict";

const crypto = require("node:crypto");
const { transaction } = require("../database");
const { HttpError, nowIso, sendJson, readJson, readSessionUser, requiredString, validEmail, validPhone, validDate,
    hasRole, parsePage, asInteger, parseJsonArray } = require("../api-utils");
const { assertRoomUnitsAvailable, roomUsageOn, eachNight } = require("./bookings");
const { formatRoom } = require("./owner");

const PUBLIC_PROPERTY_SELECT = `SELECT p.*, d.name AS destination_name, d.region AS destination_region,
    u.full_name AS owner_name, op.business_name AS business_name,
    (SELECT pi.file_key FROM property_images pi WHERE pi.property_id = p.id ORDER BY pi.is_primary DESC, pi.created_at, pi.id LIMIT 1) AS cover_image
    FROM properties p JOIN destinations d ON d.id = p.destination_id
    JOIN users u ON u.id = p.owner_user_id JOIN owner_profiles op ON op.user_id = u.id`;
const PUBLIC_PROPERTY_ELIGIBILITY = [
    "p.listing_status = 'published'", "p.is_active = 1", "p.deleted_at IS NULL",
    "op.verification_status = 'verified'", "u.account_status = 'active'",
    "EXISTS (SELECT 1 FROM rooms eligible_room WHERE eligible_room.property_id = p.id AND eligible_room.enabled = 1 AND eligible_room.deleted_at IS NULL)"
];

function publicProperty(db, row, includeRooms) {
    const property = {
        id: row.id, name: row.name, propertyType: row.property_type, description: row.description,
        contactPhone: row.contact_phone, contactEmail: row.contact_email, destinationId: row.destination_id,
        destinationName: row.destination_name, destinationRegion: row.destination_region,
        province: row.province, district: row.district, municipality: row.municipality,
        streetAddress: row.street_address, latitude: row.latitude, longitude: row.longitude,
        checkinTime: row.checkin_time, checkoutTime: row.checkout_time, maxGuestCapacity: row.max_guest_capacity,
        houseRules: row.house_rules, ownerName: row.owner_name, businessName: row.business_name,
        hasCoordinates: row.latitude != null && row.longitude != null && Number.isFinite(Number(row.latitude)) && Number.isFinite(Number(row.longitude)) &&
            Number(row.latitude) >= -90 && Number(row.latitude) <= 90 && Number(row.longitude) >= -180 && Number(row.longitude) <= 180,
        images: db.prepare(`SELECT id, file_key AS fileKey, mime_type AS mimeType, is_primary AS isPrimary
            FROM property_images WHERE property_id = ? ORDER BY is_primary DESC, created_at, id`).all(row.id)
            .map(image => ({ ...image, isPrimary: Boolean(image.isPrimary), url: "/uploads/" + image.fileKey })),
        amenities: db.prepare(`SELECT a.name FROM property_amenities pa JOIN amenities a ON a.id = pa.amenity_id
            WHERE pa.property_id = ?
            UNION SELECT a.name FROM room_amenities ra JOIN amenities a ON a.id = ra.amenity_id
            JOIN rooms r ON r.id = ra.room_id WHERE r.property_id = ? AND r.enabled = 1 AND r.deleted_at IS NULL
            ORDER BY name`).all(row.id, row.id).map(item => item.name)
    };
    property.coverImage = row.cover_image ? "/uploads/" + row.cover_image : (property.images[0] ? property.images[0].url : null);
    if (includeRooms) {
        property.rooms = db.prepare(`SELECT * FROM rooms WHERE property_id = ? AND enabled = 1 AND deleted_at IS NULL ORDER BY nightly_price_npr, name`)
            .all(row.id).map(room => formatRoom(db, room));
    } else {
        const room = db.prepare(`SELECT MIN(nightly_price_npr) AS minPrice, MAX(nightly_price_npr) AS maxPrice,
            SUM(unit_count) AS totalUnits, COUNT(*) AS roomTypes FROM rooms
            WHERE property_id = ? AND enabled = 1 AND deleted_at IS NULL`).get(row.id);
        property.priceFromNpr = Number(room.minPrice || 0);
        property.priceToNpr = Number(room.maxPrice || 0);
        property.totalUnits = Number(room.totalUnits || 0);
        property.roomTypes = Number(room.roomTypes || 0);
    }
    return property;
}

function publicQueryNumber(url, name, min, max) {
    const raw = url.searchParams.get(name);
    if (raw == null || raw === "") return null;
    const value = Number(raw);
    if (!Number.isFinite(value) || value < min || value > max) throw new HttpError(400, name + " must be a valid number.");
    return value;
}

function publicAmenities(url) {
    const values = url.searchParams.getAll("amenity").concat((url.searchParams.get("amenities") || "").split(","));
    return Array.from(new Set(values.map(value => String(value).trim()).filter(Boolean))).slice(0, 20);
}

function likeContains(value) {
    return "%" + String(value).replace(/[\\%_]/g, character => "\\" + character) + "%";
}

function propertyMatchesAmenities(db, propertyId, amenities) {
    if (!amenities.length) return true;
    const names = new Set(db.prepare(`SELECT a.name FROM property_amenities pa
        JOIN amenities a ON a.id = pa.amenity_id WHERE pa.property_id = ?
        UNION SELECT a.name FROM room_amenities ra JOIN amenities a ON a.id = ra.amenity_id
        JOIN rooms r ON r.id = ra.room_id WHERE r.property_id = ? AND r.enabled = 1 AND r.deleted_at IS NULL`)
        .all(propertyId, propertyId).map(row => row.name.toLocaleLowerCase()));
    return amenities.every(amenity => names.has(amenity.toLocaleLowerCase()));
}

function searchPublicProperties(db, filters) {
    const clauses = [...PUBLIC_PROPERTY_ELIGIBILITY];
    const params = [];
    if (filters.destination) {
        const exactDestination = db.prepare("SELECT id FROM destinations WHERE id = ? COLLATE NOCASE OR name = ? COLLATE NOCASE").get(filters.destination, filters.destination);
        if (exactDestination) {
            clauses.push("p.destination_id = ?");
            params.push(exactDestination.id);
        } else {
            const destinationLike = likeContains(filters.destination);
            clauses.push("(d.name LIKE ? ESCAPE '\\' COLLATE NOCASE OR d.region LIKE ? ESCAPE '\\' COLLATE NOCASE OR p.municipality LIKE ? ESCAPE '\\' COLLATE NOCASE OR p.district LIKE ? ESCAPE '\\' COLLATE NOCASE)");
            params.push(destinationLike, destinationLike, destinationLike, destinationLike);
        }
    }
    if (filters.keywords) {
        const q = likeContains(filters.keywords);
        clauses.push("(p.name LIKE ? ESCAPE '\\' COLLATE NOCASE OR p.municipality LIKE ? ESCAPE '\\' COLLATE NOCASE OR p.district LIKE ? ESCAPE '\\' COLLATE NOCASE OR d.name LIKE ? ESCAPE '\\' COLLATE NOCASE OR d.region LIKE ? ESCAPE '\\' COLLATE NOCASE)");
        params.push(q, q, q, q, q);
    }
    if (filters.propertyType) {
        clauses.push("p.property_type = ?");
        params.push(filters.propertyType);
    }
    if (filters.guests) {
        clauses.push("p.max_guest_capacity >= ?");
        params.push(filters.guests);
    }
    const rows = db.prepare(PUBLIC_PROPERTY_SELECT + ` WHERE ${clauses.join(" AND ")} ORDER BY p.updated_at DESC LIMIT 200`)
        .all(...params);
    const properties = [];
    let total = 0;

    for (const row of rows) {
        if (!propertyMatchesAmenities(db, row.id, filters.amenities || [])) continue;
        const property = publicProperty(db, row, false);
        const minPrice = filters.minPriceNpr == null ? null : filters.minPriceNpr;
        const maxPrice = filters.maxPriceNpr == null ? null : filters.maxPriceNpr;
        const requestedGuests = filters.guests || (filters.checkIn && filters.checkOut ? 1 : null);
        const candidateRooms = db.prepare(`SELECT * FROM rooms WHERE property_id = ? AND enabled = 1 AND deleted_at IS NULL
            ORDER BY nightly_price_npr, name`).all(row.id).filter(room =>
            (minPrice == null || Number(room.nightly_price_npr) >= minPrice) &&
            (maxPrice == null || Number(room.nightly_price_npr) <= maxPrice) &&
            (requestedGuests == null || Number(room.max_adults + room.max_children) * Number(room.unit_count) >= requestedGuests));
        if (!candidateRooms.length) continue;

        let matchingRooms = candidateRooms;
        if (filters.checkIn && filters.checkOut) {
            const requiredUnits = room => Math.max(1, Math.ceil(requestedGuests / Number(room.max_adults + room.max_children)));
            matchingRooms = candidateRooms.filter(room => {
                const requestedUnits = requiredUnits(room);
                if (requestedUnits > Number(room.unit_count)) return false;
                let availableAllNights = true;
                eachNight(filters.checkIn, filters.checkOut, date => {
                    if (roomUsageOn(db, room.id, date, null) + requestedUnits > Number(room.unit_count)) availableAllNights = false;
                });
                return availableAllNights;
            });
            if (!matchingRooms.length) continue;
        }

        total++;
        const matchingPrices = matchingRooms.map(room => Number(room.nightly_price_npr));
        properties.push({
            id: property.id,
            name: property.name,
            propertyType: property.propertyType,
            destinationId: property.destinationId,
            destinationName: property.destinationName,
            destinationRegion: property.destinationRegion,
            municipality: property.municipality,
            district: property.district,
            province: property.province,
            latitude: property.latitude,
            longitude: property.longitude,
            hasCoordinates: property.hasCoordinates,
            coverImage: property.coverImage,
            images: property.images.slice(0, 4),
            amenities: Array.from(new Set(property.amenities.concat(db.prepare(`SELECT DISTINCT a.name FROM room_amenities ra
                JOIN amenities a ON a.id = ra.amenity_id JOIN rooms r ON r.id = ra.room_id
                WHERE r.property_id = ? AND r.enabled = 1 AND r.deleted_at IS NULL`).all(row.id).map(item => item.name)))).slice(0, 12),
            priceFromNpr: Number(property.priceFromNpr),
            priceToNpr: Number(property.priceToNpr),
            matchedPriceFromNpr: Math.min(...matchingPrices),
            availableForDates: filters.checkIn && filters.checkOut ? true : null,
            checkIn: filters.checkIn || null,
            checkOut: filters.checkOut || null
        });
    }

    return { total, data: properties.slice(0, 8), truncated: rows.length === 200 };
}

function hasRoomAvailableForDates(db, propertyId, guests, checkIn, checkOut) {
    const rooms = db.prepare(`SELECT * FROM rooms WHERE property_id = ? AND enabled = 1 AND deleted_at IS NULL
        ORDER BY nightly_price_npr`).all(propertyId);
    return rooms.some(room => {
        const roomCapacity = Number(room.max_adults) + Number(room.max_children);
        if (roomCapacity < 1) return false;
        const requiredUnits = Math.max(1, Math.ceil(guests / roomCapacity));
        if (requiredUnits > Number(room.unit_count)) return false;
        let available = true;
        eachNight(checkIn, checkOut, date => {
            if (roomUsageOn(db, room.id, date, null) + requiredUnits > Number(room.unit_count)) available = false;
        });
        return available;
    });
}

function countNights(checkin, checkout) {
    return (Date.parse(checkout + "T00:00:00Z") - Date.parse(checkin + "T00:00:00Z")) / 86400000;
}

function bookingReference() {
    return "FL-" + new Date().getUTCFullYear() + "-" + crypto.randomBytes(5).toString("hex").toUpperCase();
}

function customerForBooking(req, db, body) {
    const user = readSessionUser(req, db);
    if (user && !hasRole(user, "traveller")) throw new HttpError(403, "This account does not have traveller booking access.");
    if (user) return {
        userId: user.id, name: user.fullName,
        email: user.email,
        phone: user.phone
    };
    return {
        userId: null,
        name: requiredString(body.guestName, "Guest name", 100, 2),
        email: validEmail(body.guestEmail),
        phone: validPhone(body.guestPhone)
    };
}

async function createBooking(req, res, ctx) {
    const body = await readJson(req);
    const roomId = requiredString(body.roomId, "Room", 80);
    const checkin = validDate(body.checkinDate, "Check-in date");
    const checkout = validDate(body.checkoutDate, "Check-out date");
    const today = new Date().toISOString().slice(0, 10);
    if (checkin < today) throw new HttpError(400, "Check-in date cannot be in the past.");
    if (checkout <= checkin) throw new HttpError(400, "Check-out must be after check-in.");
    const adults = asInteger(body.adults, "Adults", 1, 100);
    const children = asInteger(body.children == null ? 0 : body.children, "Children", 0, 100);
    const roomCount = asInteger(body.roomCount, "Number of rooms", 1, 100);
    const customer = customerForBooking(req, ctx.db, body);
    const id = crypto.randomUUID();
    const reference = bookingReference();
    const createdAt = nowIso();
    let total;
    let nightlyPrice;
    let propertyId;
    transaction(ctx.db, () => {
        const room = ctx.db.prepare(`SELECT r.*, p.listing_status, p.is_active, p.deleted_at AS property_deleted,
            p.owner_user_id, p.max_guest_capacity, op.verification_status, u.account_status AS owner_account_status
            FROM rooms r JOIN properties p ON p.id = r.property_id JOIN owner_profiles op ON op.user_id = p.owner_user_id
            JOIN users u ON u.id = p.owner_user_id
            WHERE r.id = ? AND r.deleted_at IS NULL AND r.enabled = 1`).get(roomId);
        if (!room || room.listing_status !== "published" || !room.is_active || room.property_deleted || room.verification_status !== "verified" || room.owner_account_status !== "active") {
            throw new HttpError(404, "This room is not currently available for booking.");
        }
        if (adults > room.max_adults * roomCount || children > room.max_children * roomCount || adults + children > (room.max_adults + room.max_children) * roomCount) {
            throw new HttpError(400, "Guest count exceeds the selected room capacity.");
        }
        if (adults + children > room.max_guest_capacity) throw new HttpError(400, "Guest count exceeds the property maximum capacity.");
        if (roomCount > room.unit_count) throw new HttpError(400, "Room count exceeds the total number of units.");
        assertRoomUnitsAvailable(ctx.db, room, checkin, checkout, roomCount, null);
        nightlyPrice = Number(room.nightly_price_npr);
        const nights = countNights(checkin, checkout);
        total = nightlyPrice * nights * roomCount;
        if (!Number.isSafeInteger(total) || total < 1 || total > 1000000000) throw new HttpError(400, "The requested booking total is outside the supported range.");
        propertyId = room.property_id;
        ctx.db.prepare(`INSERT INTO bookings (id, reference, property_id, room_id, traveller_user_id, guest_name, guest_email, guest_phone,
            checkin_date, checkout_date, adults, children, room_count, nightly_price_npr, total_price_npr, status, payment_status, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'simulated_unpaid', ?, ?)`)
            .run(id, reference, propertyId, roomId, customer.userId, customer.name, customer.email, customer.phone,
                checkin, checkout, adults, children, roomCount, nightlyPrice, total, createdAt, createdAt);
        ctx.db.prepare(`INSERT INTO payment_records (id, booking_id, amount_npr, status, note, created_at, updated_at)
            VALUES (?, ?, ?, 'simulated_unpaid', 'No payment processing is connected.', ?, ?)`)
            .run(crypto.randomUUID(), id, total, createdAt, createdAt);
    });
    sendJson(res, 201, {
        booking: { id, reference, propertyId, roomId, checkinDate: checkin, checkoutDate: checkout,
            nights: countNights(checkin, checkout), roomCount, nightlyPriceNpr: nightlyPrice, totalPriceNpr: total,
            status: "pending", paymentStatus: "simulated_unpaid", bookedAt: createdAt },
        message: "Booking request sent. The property owner must confirm it. No payment was collected."
    });
}

async function handlePublic(req, res, ctx, url) {
    const route = url.pathname;
    if (!route.startsWith("/api/public/")) return false;
    const db = ctx.db;
    if (req.method === "GET" && route === "/api/public/destinations") {
        sendJson(res, 200, { data: db.prepare("SELECT id, name, region, province, district FROM destinations ORDER BY name").all() });
        return true;
    }
    if (req.method === "GET" && route === "/api/public/properties") {
        const { page, limit, offset } = parsePage(url.searchParams);
        const clauses = [...PUBLIC_PROPERTY_ELIGIBILITY];
        const params = [];
        const guestCount = publicQueryNumber(url, "guestCount", 1, 30);
        const rawCheckIn = url.searchParams.get("checkIn");
        const rawCheckOut = url.searchParams.get("checkOut");
        const checkIn = rawCheckIn ? validDate(rawCheckIn, "Check-in date") : null;
        const checkOut = rawCheckOut ? validDate(rawCheckOut, "Check-out date") : null;
        if (Boolean(checkIn) !== Boolean(checkOut)) throw new HttpError(400, "Enter both check-in and check-out dates.");
        if (checkIn && checkOut) {
            const today = new Date().toISOString().slice(0, 10);
            const nights = (Date.parse(checkOut + "T00:00:00Z") - Date.parse(checkIn + "T00:00:00Z")) / 86400000;
            if (checkIn < today || nights < 1 || nights > 90) throw new HttpError(400, "Choose future dates for a stay of 1 to 90 nights.");
        }
        if (guestCount != null) {
            clauses.push("p.max_guest_capacity >= ?");
            params.push(guestCount);
            clauses.push("EXISTS (SELECT 1 FROM rooms capacity_room WHERE capacity_room.property_id = p.id AND capacity_room.enabled = 1 AND capacity_room.deleted_at IS NULL AND (capacity_room.max_adults + capacity_room.max_children) * capacity_room.unit_count >= ?)");
            params.push(guestCount);
        }
        const minLat = publicQueryNumber(url, "minLat", -90, 90);
        const maxLat = publicQueryNumber(url, "maxLat", -90, 90);
        const minLng = publicQueryNumber(url, "minLng", -180, 180);
        const maxLng = publicQueryNumber(url, "maxLng", -180, 180);
        const hasBounds = [minLat, maxLat, minLng, maxLng].some(value => value != null);
        if (hasBounds && [minLat, maxLat, minLng, maxLng].some(value => value == null)) {
            throw new HttpError(400, "Map bounds must include minLat, maxLat, minLng and maxLng.");
        }
        if (hasBounds && minLat > maxLat) {
            throw new HttpError(400, "Map bounds are invalid.");
        }
        if (hasBounds) {
            const longitudeClause = minLng <= maxLng ? "p.longitude BETWEEN ? AND ?" : "(p.longitude >= ? OR p.longitude <= ?)";
            clauses.push(`(p.latitude IS NULL OR p.longitude IS NULL OR p.latitude < -90 OR p.latitude > 90 OR
                p.longitude < -180 OR p.longitude > 180 OR (p.latitude BETWEEN ? AND ? AND ${longitudeClause}))`);
            params.push(minLat, maxLat, minLng, maxLng);
        }
        const destinationId = url.searchParams.get("destinationId");
        if (destinationId) { clauses.push("p.destination_id = ?"); params.push(destinationId); }
        const propertyType = url.searchParams.get("type");
        if (propertyType) { clauses.push("p.property_type = ?"); params.push(propertyType); }
        const q = url.searchParams.get("q");
        if (q) {
            clauses.push("(p.name LIKE ? OR p.municipality LIKE ? OR p.district LIKE ? OR d.name LIKE ? OR d.region LIKE ? OR p.property_type LIKE ? OR u.full_name LIKE ? OR op.business_name LIKE ?)");
            const search = "%" + q.slice(0, 80) + "%";
            params.push(search, search, search, search, search, search, search, search);
        }
        const minPriceNpr = publicQueryNumber(url, "minPriceNpr", 0, 1000000000);
        const maxPriceNpr = publicQueryNumber(url, "maxPriceNpr", 0, 1000000000);
        if (minPriceNpr != null && maxPriceNpr != null && minPriceNpr > maxPriceNpr) throw new HttpError(400, "The minimum price cannot exceed the maximum price.");
        if (minPriceNpr != null) {
            clauses.push("NOT EXISTS (SELECT 1 FROM rooms min_price_room WHERE min_price_room.property_id = p.id AND min_price_room.enabled = 1 AND min_price_room.deleted_at IS NULL AND min_price_room.nightly_price_npr < ?)");
            params.push(minPriceNpr);
        }
        if (maxPriceNpr != null) {
            clauses.push("EXISTS (SELECT 1 FROM rooms max_price_room WHERE max_price_room.property_id = p.id AND max_price_room.enabled = 1 AND max_price_room.deleted_at IS NULL AND max_price_room.nightly_price_npr <= ?)");
            params.push(maxPriceNpr);
        }
        for (const amenity of publicAmenities(url)) {
            clauses.push(`(EXISTS (SELECT 1 FROM property_amenities requested_pa JOIN amenities requested_a ON requested_a.id = requested_pa.amenity_id
                WHERE requested_pa.property_id = p.id AND requested_a.name = ? COLLATE NOCASE)
                OR EXISTS (SELECT 1 FROM room_amenities requested_ra JOIN amenities requested_room_a ON requested_room_a.id = requested_ra.amenity_id
                    JOIN rooms requested_room ON requested_room.id = requested_ra.room_id
                    WHERE requested_room.property_id = p.id AND requested_room.enabled = 1 AND requested_room.deleted_at IS NULL
                    AND requested_room_a.name = ? COLLATE NOCASE))`);
            params.push(amenity, amenity);
        }
        const where = clauses.join(" AND ");
        if (checkIn && checkOut) {
            const eligibleRows = db.prepare(PUBLIC_PROPERTY_SELECT + ` WHERE ${where} ORDER BY p.updated_at DESC`).all(...params)
                .filter(row => hasRoomAvailableForDates(db, row.id, guestCount || 1, checkIn, checkOut));
            const pageRows = eligibleRows.slice(offset, offset + limit);
            sendJson(res, 200, { data: pageRows.map(row => publicProperty(db, row, false)), total: eligibleRows.length, page, limit });
            return true;
        }
        const total = Number(db.prepare(`SELECT COUNT(*) AS count FROM properties p JOIN owner_profiles op ON op.user_id = p.owner_user_id JOIN users u ON u.id = p.owner_user_id WHERE ${where}`).get(...params).count);
        const rows = db.prepare(PUBLIC_PROPERTY_SELECT + ` WHERE ${where} ORDER BY p.updated_at DESC LIMIT ? OFFSET ?`).all(...params, limit, offset);
        sendJson(res, 200, { data: rows.map(row => publicProperty(db, row, false)), total, page, limit });
        return true;
    }
    const propertyDetail = route.match(/^\/api\/public\/properties\/([^/]+)$/);
    if (req.method === "GET" && propertyDetail) {
        const row = db.prepare(PUBLIC_PROPERTY_SELECT + ` WHERE p.id = ? AND p.listing_status = 'published' AND p.is_active = 1
            AND p.deleted_at IS NULL AND op.verification_status = 'verified' AND u.account_status = 'active'`).get(propertyDetail[1]);
        if (!row) throw new HttpError(404, "Published property not found.");
        sendJson(res, 200, { property: publicProperty(db, row, true) });
        return true;
    }
    if (req.method === "POST" && route === "/api/public/bookings") {
        await createBooking(req, res, ctx);
        return true;
    }
    const cancelBooking = route.match(/^\/api\/public\/bookings\/([^/]+)\/cancel$/);
    if (req.method === "POST" && cancelBooking) {
        const body = await readJson(req);
        const email = validEmail(body.guestEmail);
        const note = body.reason == null ? "Cancelled by guest." : String(body.reason).trim().slice(0, 500);
        const booking = db.prepare("SELECT * FROM bookings WHERE reference = ? AND guest_email = ? COLLATE NOCASE").get(cancelBooking[1], email);
        if (!booking) throw new HttpError(404, "Booking reference and guest email did not match.");
        if (!["pending", "confirmed"].includes(booking.status)) throw new HttpError(409, "This booking can no longer be cancelled.");
        if (booking.checkin_date < new Date().toISOString().slice(0, 10)) throw new HttpError(409, "A stay that has started cannot be cancelled here.");
        db.prepare("UPDATE bookings SET status = 'cancelled', status_reason = ?, updated_at = ? WHERE id = ?")
            .run(note || "Cancelled by guest.", nowIso(), booking.id);
        sendJson(res, 200, { ok: true, status: "cancelled" });
        return true;
    }
    const createReview = route.match(/^\/api\/public\/bookings\/([^/]+)\/review$/);
    if (req.method === "POST" && createReview) {
        const body = await readJson(req);
        const email = validEmail(body.guestEmail);
        const rating = asInteger(body.rating, "Rating", 1, 5);
        const comment = requiredString(body.comment, "Review", 2000, 10);
        const booking = db.prepare("SELECT * FROM bookings WHERE reference = ? AND guest_email = ? COLLATE NOCASE").get(createReview[1], email);
        if (!booking) throw new HttpError(404, "Completed booking not found for that guest email.");
        if (booking.status !== "completed" || booking.checkout_date > new Date().toISOString().slice(0, 10)) {
            throw new HttpError(409, "Only a completed stay can be reviewed.");
        }
        if (db.prepare("SELECT id FROM reviews WHERE booking_id = ?").get(booking.id)) throw new HttpError(409, "A review has already been submitted for this stay.");
        const guest = db.prepare("SELECT u.id, u.full_name FROM users u WHERE u.email = ? COLLATE NOCASE AND EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role = 'traveller')").get(email);
        const id = crypto.randomUUID();
        db.prepare(`INSERT INTO reviews (id, booking_id, property_id, traveller_user_id, guest_name, rating, comment, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
            .run(id, booking.id, booking.property_id, guest ? guest.id : booking.traveller_user_id, guest ? guest.full_name : booking.guest_name, rating, comment, nowIso());
        sendJson(res, 201, { id, message: "Thank you. Your review is linked to a completed booking." });
        return true;
    }
    throw new HttpError(404, "Public API route not found.");
}

module.exports = { handlePublic, publicProperty, searchPublicProperties, PUBLIC_PROPERTY_ELIGIBILITY };
