"use strict";

const crypto = require("node:crypto");
const { transaction } = require("../database");
const { HttpError, nowIso, sendJson, readJson, readSessionUser, requiredString, validEmail, validPhone, validDate,
    hasRole, requireRole, parsePage, asInteger, nepalToday, countNights, assertStayDates } = require("../api-utils");
const { assertRoomUnitsAvailable, roomUsageOn, eachNight } = require("./bookings");
const { qrSettings, paymentOffer, startPayment, bookingPayment, submitReference, listNotifications, markNotificationsRead } = require("../qr-payments");
const { directoryDetails } = require("../hotels");

const liveRoom = alias => `${alias}.enabled = 1 AND ${alias}.deleted_at IS NULL AND ${alias}.review_status = 'live'`;
const PUBLIC_PROPERTY_SELECT = `SELECT p.*, d.name AS destination_name, d.region AS destination_region,
    u.full_name AS owner_name, op.business_name AS business_name,
    (SELECT pi.file_key FROM property_images pi WHERE pi.property_id = p.id AND pi.review_status = 'live' ORDER BY pi.is_primary DESC, pi.created_at, pi.id LIMIT 1) AS cover_image
    FROM properties p JOIN destinations d ON d.id = p.destination_id
    JOIN users u ON u.id = p.owner_user_id JOIN owner_profiles op ON op.user_id = u.id`;
const PUBLIC_PROPERTY_ELIGIBILITY = [
    "p.listing_status = 'published'", "p.is_active = 1", "p.deleted_at IS NULL",
    "op.verification_status = 'verified'", "u.account_status = 'active'",
    `EXISTS (SELECT 1 FROM rooms eligible_room WHERE eligible_room.property_id = p.id AND ${liveRoom("eligible_room")})`
];

function publicImages(db, table, parentColumn, parentId) {
    return db.prepare(`SELECT id, file_key AS fileKey, mime_type AS mimeType, is_primary AS isPrimary
        FROM ${table} WHERE ${parentColumn} = ? AND review_status = 'live' ORDER BY is_primary DESC, created_at, id`).all(parentId)
        .map(image => ({ ...image, isPrimary: Boolean(image.isPrimary), url: "/uploads/" + image.fileKey }));
}

function publicRoom(db, room) {
    return {
        id: room.id, propertyId: room.property_id, name: room.name, description: room.description, roomType: room.room_type,
        maxAdults: room.max_adults, maxChildren: room.max_children, unitCount: room.unit_count,
        nightlyPriceNpr: room.nightly_price_npr, enabled: Boolean(room.enabled),
        amenities: db.prepare(`SELECT a.name FROM room_amenities ra JOIN amenities a ON a.id = ra.amenity_id
            WHERE ra.room_id = ? ORDER BY a.name`).all(room.id).map(item => item.name),
        images: publicImages(db, "room_images", "room_id", room.id)
    };
}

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
        images: publicImages(db, "property_images", "property_id", row.id),
        amenities: db.prepare(`SELECT a.name FROM property_amenities pa JOIN amenities a ON a.id = pa.amenity_id
            WHERE pa.property_id = ?
            UNION SELECT a.name FROM room_amenities ra JOIN amenities a ON a.id = ra.amenity_id
            JOIN rooms r ON r.id = ra.room_id WHERE r.property_id = ? AND ${liveRoom("r")}
            ORDER BY name`).all(row.id, row.id).map(item => item.name)
    };
    property.coverImage = row.cover_image ? "/uploads/" + row.cover_image : (property.images[0] ? property.images[0].url : null);
    Object.assign(property, directoryDetails(row.id));
    const reviews = db.prepare("SELECT COUNT(*) AS count, AVG(rating) AS average FROM reviews WHERE property_id = ?").get(row.id);
    property.reviewCount = Number(reviews.count);
    property.rating = property.reviewCount ? Number(Number(reviews.average).toFixed(1)) : null;
    if (includeRooms) {
        property.rooms = liveRooms(db, row.id).map(room => publicRoom(db, room));
    } else {
        const room = db.prepare(`SELECT MIN(nightly_price_npr) AS minPrice, MAX(nightly_price_npr) AS maxPrice,
            SUM(unit_count) AS totalUnits, COUNT(*) AS roomTypes FROM rooms r
            WHERE r.property_id = ? AND ${liveRoom("r")}`).get(row.id);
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
        JOIN rooms r ON r.id = ra.room_id WHERE r.property_id = ? AND ${liveRoom("r")}`)
        .all(propertyId, propertyId).map(row => row.name.toLocaleLowerCase()));
    return amenities.every(amenity => names.has(amenity.toLocaleLowerCase()));
}

function liveRooms(db, propertyId) {
    return db.prepare(`SELECT r.* FROM rooms r WHERE r.property_id = ? AND ${liveRoom("r")} ORDER BY r.nightly_price_npr, r.name`).all(propertyId);
}

// The single availability rule behind both the homepage search and Flexi AI. Guests are counted as adults because
// that is how checkout books them, so every result can actually be booked as one room type.
function findMatchingRooms(db, propertyId, filters) {
    return liveRooms(db, propertyId).filter(room => {
        const price = Number(room.nightly_price_npr);
        if (filters.minPriceNpr != null && price < filters.minPriceNpr) return false;
        if (filters.maxPriceNpr != null && price > filters.maxPriceNpr) return false;
        const units = Math.ceil((filters.guests || 1) / Number(room.max_adults));
        if (units > Number(room.unit_count)) return false;
        if (!filters.checkIn || !filters.checkOut) return true;
        let available = true;
        eachNight(filters.checkIn, filters.checkOut, date => {
            if (available && roomUsageOn(db, room.id, date, null) + units > Number(room.unit_count)) available = false;
        });
        return available;
    });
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
            clauses.push("(d.name LIKE ? ESCAPE '\\' COLLATE NOCASE OR d.region LIKE ? ESCAPE '\\' COLLATE NOCASE OR p.municipality LIKE ? ESCAPE '\\' COLLATE NOCASE OR p.district LIKE ? ESCAPE '\\' COLLATE NOCASE OR p.street_address LIKE ? ESCAPE '\\' COLLATE NOCASE)");
            params.push(destinationLike, destinationLike, destinationLike, destinationLike, destinationLike);
        }
    }
    if (filters.keywords) {
        const q = likeContains(filters.keywords);
        clauses.push("(p.name LIKE ? ESCAPE '\\' COLLATE NOCASE OR p.municipality LIKE ? ESCAPE '\\' COLLATE NOCASE OR p.district LIKE ? ESCAPE '\\' COLLATE NOCASE OR d.name LIKE ? ESCAPE '\\' COLLATE NOCASE OR d.region LIKE ? ESCAPE '\\' COLLATE NOCASE OR p.street_address LIKE ? ESCAPE '\\' COLLATE NOCASE OR p.description LIKE ? ESCAPE '\\' COLLATE NOCASE)");
        params.push(q, q, q, q, q, q, q);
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
        const matchingRooms = findMatchingRooms(db, row.id, filters);
        if (!matchingRooms.length) continue;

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
            projectListing: Boolean(property.projectListing),
            address: property.projectListing ? property.streetAddress : null,
            description: property.projectListing ? property.description : null,
            photoCredit: property.photoCredit || null,
            photoSource: property.photoSource || null,
            images: property.images.slice(0, 4),
            amenities: property.amenities.slice(0, 12),
            priceFromNpr: Number(property.priceFromNpr),
            priceToNpr: Number(property.priceToNpr),
            matchedPriceFromNpr: Math.min(...matchingPrices),
            availableForDates: filters.checkIn && filters.checkOut ? true : null,
            checkIn: filters.checkIn || null,
            checkOut: filters.checkOut || null
        });
    }

    return { total, data: properties.slice(0, 8), truncated: total > 8 };
}

function bookingReference() {
    return "FL-" + new Date().getUTCFullYear() + "-" + crypto.randomBytes(12).toString("hex").toUpperCase();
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
    assertStayDates(checkin, checkout);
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
            WHERE r.id = ? AND ${liveRoom("r")}`).get(roomId);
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
            VALUES (?, ?, ?, 'simulated_unpaid', 'Payment is made at the property.', ?, ?)`)
            .run(crypto.randomUUID(), id, total, createdAt, createdAt);
    });
    sendJson(res, 201, {
        booking: { id, reference, propertyId, roomId, checkinDate: checkin, checkoutDate: checkout,
            nights: countNights(checkin, checkout), roomCount, nightlyPriceNpr: nightlyPrice, totalPriceNpr: total,
            status: "pending", paymentStatus: "simulated_unpaid", bookedAt: createdAt },
        message: "Booking request sent. The property owner must confirm it. No payment was collected."
    });
}

function customerBookingRequest(db, body) {
    const roomId = requiredString(body.roomId, "Room", 80);
    const checkin = validDate(body.checkinDate, "Check-in date");
    const checkout = validDate(body.checkoutDate, "Check-out date");
    assertStayDates(checkin, checkout);
    const adults = asInteger(body.adults, "Adults", 1, 100);
    const children = asInteger(body.children == null ? 0 : body.children, "Children", 0, 100);
    const roomCount = asInteger(body.roomCount, "Number of rooms", 1, 100);
    const room = db.prepare(`SELECT r.*, p.id AS property_id, p.name AS property_name, p.property_type,
        p.destination_id, p.max_guest_capacity, p.listing_status, p.is_active, p.deleted_at AS property_deleted,
        p.municipality, p.district, p.province, p.street_address, d.name AS destination_name,
        op.verification_status, u.account_status AS owner_account_status,
        (SELECT pi.file_key FROM property_images pi WHERE pi.property_id = p.id AND pi.review_status = 'live'
            ORDER BY pi.is_primary DESC, pi.created_at, pi.id LIMIT 1) AS cover_image,
        (SELECT ri.file_key FROM room_images ri WHERE ri.room_id = r.id AND ri.review_status = 'live'
            ORDER BY ri.is_primary DESC, ri.created_at, ri.id LIMIT 1) AS room_cover_image
        FROM rooms r JOIN properties p ON p.id = r.property_id
        JOIN destinations d ON d.id = p.destination_id JOIN owner_profiles op ON op.user_id = p.owner_user_id
        JOIN users u ON u.id = p.owner_user_id
        WHERE r.id = ? AND ${liveRoom("r")}`).get(roomId);
    if (!room || room.listing_status !== "published" || !room.is_active || room.property_deleted ||
        room.verification_status !== "verified" || room.owner_account_status !== "active") {
        throw new HttpError(404, "This room is not currently available for booking.");
    }
    if (adults > room.max_adults * roomCount || children > room.max_children * roomCount ||
        adults + children > (room.max_adults + room.max_children) * roomCount) {
        throw new HttpError(400, "Guest count exceeds the selected room capacity.");
    }
    if (adults + children > room.max_guest_capacity) throw new HttpError(400, "Guest count exceeds the property maximum capacity.");
    if (roomCount > room.unit_count) throw new HttpError(400, "Room count exceeds the total number of units.");
    assertRoomUnitsAvailable(db, room, checkin, checkout, roomCount, null);
    const nights = countNights(checkin, checkout);
    const nightlyPrice = Number(room.nightly_price_npr);
    const total = nightlyPrice * nights * roomCount;
    if (!Number.isSafeInteger(total) || total < 1 || total > 1000000000) {
        throw new HttpError(400, "The requested booking total is outside the supported range.");
    }
    return { room, roomId, checkin, checkout, adults, children, roomCount, nights, nightlyPrice, total };
}

function travellerBookingRow(db, userId, reference) {
    return db.prepare(`SELECT b.*, p.destination_id, p.name AS property_name, p.property_type, p.municipality, p.district,
        p.province, p.street_address, d.name AS destination_name, r.name AS room_name, r.room_type,
        COALESCE(
            (SELECT pi.file_key FROM property_images pi WHERE pi.property_id = p.id AND pi.review_status = 'live'
                ORDER BY pi.is_primary DESC, pi.created_at, pi.id LIMIT 1),
            (SELECT ri.file_key FROM room_images ri WHERE ri.room_id = r.id AND ri.review_status = 'live'
                ORDER BY ri.is_primary DESC, ri.created_at, ri.id LIMIT 1)
        ) AS cover_image
        FROM bookings b JOIN properties p ON p.id = b.property_id
        JOIN destinations d ON d.id = p.destination_id JOIN rooms r ON r.id = b.room_id
        WHERE b.traveller_user_id = ? AND b.reference = ?`).get(userId, reference);
}

function canCancelBooking(booking) {
    return ["pending", "confirmed"].includes(booking.status) && booking.checkin_date >= nepalToday();
}

function canReviewBooking(booking) {
    return booking.status === "completed" && booking.checkout_date <= nepalToday();
}

function formatTravellerBooking(db, env, row) {
    const payment = bookingPayment(db, env, row.id);
    const images = db.prepare(`SELECT file_key FROM property_images WHERE property_id = ? AND review_status = 'live'
        ORDER BY is_primary DESC, created_at, id LIMIT 8`).all(row.property_id).map(item => "/uploads/" + item.file_key);
    if (!images.length) {
        const roomImages = db.prepare(`SELECT file_key FROM room_images WHERE room_id = ? AND review_status = 'live'
            ORDER BY is_primary DESC, created_at, id LIMIT 8`).all(row.room_id);
        images.push(...roomImages.map(item => "/uploads/" + item.file_key));
    }
    const review = db.prepare(`SELECT rv.rating, rv.comment, rv.created_at AS createdAt, rr.response AS hostReply
        FROM reviews rv LEFT JOIN review_replies rr ON rr.review_id = rv.id WHERE rv.booking_id = ?`).get(row.id) || null;
    return {
        canCancel: canCancelBooking(row),
        canReview: !review && canReviewBooking(row),
        review,
        id: row.id,
        customerId: row.traveller_user_id,
        customerName: row.guest_name,
        customerEmail: row.guest_email,
        customerPhone: row.guest_phone,
        propertyId: row.property_id,
        destinationId: row.destination_id,
        propertyName: row.property_name,
        propertyType: row.property_type,
        location: [row.municipality, row.district, row.destination_name, row.province].filter(Boolean).join(", "),
        address: row.street_address,
        coverImage: row.cover_image ? "/uploads/" + row.cover_image : null,
        images,
        roomId: row.room_id,
        roomName: row.room_name,
        roomType: row.room_type,
        bookingReference: row.reference,
        checkIn: row.checkin_date,
        checkOut: row.checkout_date,
        nights: countNights(row.checkin_date, row.checkout_date),
        adults: row.adults,
        children: row.children,
        guests: Number(row.adults) + Number(row.children),
        roomCount: row.room_count,
        nightlyPriceNpr: row.nightly_price_npr,
        totalAmount: row.total_price_npr,
        paymentMethod: payment ? payment.method : row.payment_method,
        paymentStatus: payment ? "qr_" + payment.status : row.payment_status,
        payment,
        bookingStatus: row.status,
        statusReason: row.status_reason,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        ...directoryDetails(row.property_id)
    };
}

async function getCustomerBookingQuote(req, res, ctx) {
    requireRole(req, ctx.db, ["traveller"]);
    const body = await readJson(req);
    const details = customerBookingRequest(ctx.db, body);
    const room = details.room;
    let availableUnits = Number(room.unit_count);
    eachNight(details.checkin, details.checkout, date => {
        availableUnits = Math.min(availableUnits, Math.max(0, Number(room.unit_count) - roomUsageOn(ctx.db, room.id, date, null)));
    });
    sendJson(res, 200, {
        quote: {
            propertyId: room.property_id,
            destinationId: room.destination_id,
            propertyName: room.property_name,
            propertyType: room.property_type,
            location: [room.municipality, room.district, room.destination_name, room.province].filter(Boolean).join(", "),
            address: room.street_address,
            coverImage: room.cover_image ? "/uploads/" + room.cover_image : room.room_cover_image ? "/uploads/" + room.room_cover_image : null,
            roomId: room.id,
            roomName: room.name,
            roomType: room.room_type,
            checkIn: details.checkin,
            checkOut: details.checkout,
            nights: details.nights,
            adults: details.adults,
            children: details.children,
            guests: details.adults + details.children,
            roomCount: details.roomCount,
            nightlyPriceNpr: details.nightlyPrice,
            subtotalNpr: details.total,
            totalAmount: details.total,
            currency: "NPR",
            payment: paymentOffer(ctx.env, details.total),
            availability: "available",
            availableUnits: availableUnits,
            ...directoryDetails(room.property_id)
        }
    });
}

async function createTravellerBooking(req, res, ctx) {
    const user = requireRole(req, ctx.db, ["traveller"]);
    const body = await readJson(req);
    const qr = qrSettings(ctx.env);
    if (body.paymentMethod && body.paymentMethod !== (qr ? "upi_qr" : "pay_at_property")) throw new HttpError(400, "The selected payment method is not available.");
    const idempotencyKey = requiredString(body.idempotencyKey, "Booking request key", 100, 16);
    if (!/^[A-Za-z0-9_-]{16,100}$/.test(idempotencyKey)) throw new HttpError(400, "Booking request key is invalid.");
    const result = transaction(ctx.db, () => {
        const existing = ctx.db.prepare("SELECT * FROM bookings WHERE idempotency_key = ?").get(idempotencyKey);
        if (existing) {
            const sameRequest = existing.traveller_user_id === user.id && existing.room_id === body.roomId &&
                existing.checkin_date === body.checkinDate && existing.checkout_date === body.checkoutDate &&
                Number(existing.adults) === Number(body.adults) && Number(existing.children) === Number(body.children || 0) &&
                Number(existing.room_count) === Number(body.roomCount);
            if (!sameRequest) throw new HttpError(409, "This booking request key was already used for different details.");
            const previous = travellerBookingRow(ctx.db, user.id, existing.reference);
            if (!previous) throw new HttpError(404, "The existing booking could not be found.");
            return { booking: formatTravellerBooking(ctx.db, ctx.env, previous), created: false };
        }

        const details = customerBookingRequest(ctx.db, body);
        const timestamp = nowIso();
        const id = crypto.randomUUID();
        let reference;
        do { reference = bookingReference(); }
        while (ctx.db.prepare("SELECT 1 FROM bookings WHERE reference = ?").get(reference));
        ctx.db.prepare(`INSERT INTO bookings (id, reference, property_id, room_id, traveller_user_id, guest_name, guest_email, guest_phone,
            checkin_date, checkout_date, adults, children, room_count, nightly_price_npr, total_price_npr, status,
            payment_method, payment_status, idempotency_key, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pay_at_property', 'pending', ?, ?, ?)`)
            .run(id, reference, details.room.property_id, details.room.id, user.id, user.fullName, user.email, user.phone,
                details.checkin, details.checkout, details.adults, details.children, details.roomCount, details.nightlyPrice,
                details.total, qr ? "pending" : "confirmed", idempotencyKey, timestamp, timestamp);
        ctx.db.prepare(`INSERT INTO payment_records (id, booking_id, amount_npr, status, note, created_at, updated_at)
            VALUES (?, ?, ?, 'pending', ?, ?, ?)`)
            .run(crypto.randomUUID(), id, details.total, qr ? "Paid by QR; see qr_payments." : "Pay at property selected; no payment was collected.", timestamp, timestamp);
        if (qr) startPayment(ctx.db, qr, id, details.total, timestamp);
        const booking = travellerBookingRow(ctx.db, user.id, reference);
        return { booking: formatTravellerBooking(ctx.db, ctx.env, booking), created: true };
    });
    sendJson(res, result.created ? 201 : 200, {
        booking: result.booking,
        idempotent: !result.created,
        message: !result.created ? "This booking was already saved." :
            result.booking.payment ? "Booking saved. Scan the QR to pay." :
            result.booking.projectListing ? "Booking saved. No room is reserved with the hotel." : "Booking confirmed. Pay your host at the property."
    });
}

function listTravellerBookings(req, res, ctx) {
    const user = requireRole(req, ctx.db, ["traveller"]);
    const rows = ctx.db.prepare(`SELECT b.reference FROM bookings b WHERE b.traveller_user_id = ?
        ORDER BY b.created_at DESC, b.id DESC LIMIT 500`).all(user.id);
    const bookings = rows.map(item => formatTravellerBooking(ctx.db, ctx.env, travellerBookingRow(ctx.db, user.id, item.reference)));
    sendJson(res, 200, { data: bookings, total: bookings.length });
}

function getTravellerBooking(req, res, ctx, reference, confirmation) {
    const user = requireRole(req, ctx.db, ["traveller"]);
    const row = travellerBookingRow(ctx.db, user.id, reference);
    if (!row) throw new HttpError(404, "Booking not found.");
    const booking = formatTravellerBooking(ctx.db, ctx.env, row);
    sendJson(res, 200, confirmation ? { confirmation: booking } : { booking });
}

function customerBookingForPayment(req, db, reference, body) {
    const booking = db.prepare(`SELECT b.*, p.name AS property_name, d.name AS destination_name,
        p.municipality, p.district, r.name AS room_name, r.room_type
        FROM bookings b JOIN properties p ON p.id = b.property_id
        JOIN destinations d ON d.id = p.destination_id JOIN rooms r ON r.id = b.room_id
        WHERE b.reference = ?`).get(reference);
    if (!booking) throw new HttpError(404, "Booking reference or access details did not match.");

    const user = readSessionUser(req, db);
    const accountAccess = Boolean(user && hasRole(user, "traveller") && booking.traveller_user_id === user.id);
    if (accountAccess) return booking;
    const guestEmail = body.guestEmail ? validEmail(body.guestEmail) : null;
    const guestAccess = Boolean(guestEmail && booking.guest_email.toLowerCase() === guestEmail.toLowerCase());
    if (!guestAccess) throw new HttpError(404, "Booking reference or access details did not match.");
    return booking;
}

async function getCustomerPaymentDetails(req, res, ctx, reference) {
    const body = await readJson(req);
    const booking = customerBookingForPayment(req, ctx.db, reference, body);
    sendJson(res, 200, {
        booking: {
            reference: booking.reference,
            propertyName: booking.property_name,
            destinationName: booking.destination_name,
            municipality: booking.municipality,
            district: booking.district,
            roomName: booking.room_name,
            roomType: booking.room_type,
            checkinDate: booking.checkin_date,
            checkoutDate: booking.checkout_date,
            nights: countNights(booking.checkin_date, booking.checkout_date),
            adults: booking.adults,
            children: booking.children,
            roomCount: booking.room_count,
            nightlyPriceNpr: booking.nightly_price_npr,
            totalPriceNpr: booking.total_price_npr,
            status: booking.status,
            paymentStatus: booking.payment_status
        }
    });
}

async function saveCustomerPaymentChoice(req, res, ctx, reference) {
    const body = await readJson(req);
    const booking = customerBookingForPayment(req, ctx.db, reference, body);
    if (body.method !== "pay_at_property") throw new HttpError(400, "Choose an available payment method.");
    if (!["pending", "confirmed"].includes(booking.status)) throw new HttpError(409, "This booking can no longer change its payment preference.");
    if (booking.payment_status === "not_applicable") {
        sendJson(res, 200, { ok: true, paymentStatus: "not_applicable", message: "Pay at the property is already selected." });
        return;
    }
    if (booking.payment_status !== "simulated_unpaid") throw new HttpError(409, "This booking payment status can no longer be changed here.");

    const updatedAt = nowIso();
    transaction(ctx.db, () => {
        ctx.db.prepare("UPDATE bookings SET payment_status = 'not_applicable', updated_at = ? WHERE id = ?")
            .run(updatedAt, booking.id);
        ctx.db.prepare(`UPDATE payment_records SET status = 'not_applicable',
            note = 'Customer selected pay at property; no online payment was processed.', updated_at = ? WHERE booking_id = ?`)
            .run(updatedAt, booking.id);
    });
    sendJson(res, 200, {
        ok: true,
        paymentStatus: "not_applicable",
        message: "Pay at the property is selected. No online payment was collected."
    });
}

async function handlePublic(req, res, ctx, url) {
    const route = url.pathname;
    const db = ctx.db;
    if (route.startsWith("/api/traveller/")) {
        if (req.method === "POST" && route === "/api/traveller/booking-quote") {
            await getCustomerBookingQuote(req, res, ctx);
            return true;
        }
        if (req.method === "POST" && route === "/api/traveller/bookings") {
            await createTravellerBooking(req, res, ctx);
            return true;
        }
        if (req.method === "GET" && route === "/api/traveller/bookings") {
            listTravellerBookings(req, res, ctx);
            return true;
        }
        const confirmation = route.match(/^\/api\/traveller\/bookings\/([^/]+)\/confirmation$/);
        if (req.method === "GET" && confirmation) {
            getTravellerBooking(req, res, ctx, confirmation[1], true);
            return true;
        }
        const bookingDetail = route.match(/^\/api\/traveller\/bookings\/([^/]+)$/);
        if (req.method === "GET" && bookingDetail) {
            getTravellerBooking(req, res, ctx, bookingDetail[1], false);
            return true;
        }
        const paymentReference = route.match(/^\/api\/traveller\/bookings\/([^/]+)\/payment-reference$/);
        if (req.method === "POST" && paymentReference) {
            const user = requireRole(req, db, ["traveller"]);
            const body = await readJson(req);
            submitReference(db, user.id, paymentReference[1], body.reference);
            getTravellerBooking(req, res, ctx, paymentReference[1], false);
            return true;
        }
        if (req.method === "GET" && route === "/api/traveller/notifications") {
            sendJson(res, 200, listNotifications(db, requireRole(req, db, ["traveller"]).id));
            return true;
        }
        if (req.method === "POST" && route === "/api/traveller/notifications/read") {
            markNotificationsRead(db, requireRole(req, db, ["traveller"]).id);
            sendJson(res, 200, { ok: true });
            return true;
        }
        throw new HttpError(404, "Traveller API route not found.");
    }
    if (!route.startsWith("/api/public/")) return false;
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
        if (checkIn && checkOut) assertStayDates(checkIn, checkOut);
        if (guestCount != null) {
            if (!Number.isInteger(guestCount)) throw new HttpError(400, "guestCount must be a whole number.");
            clauses.push("p.max_guest_capacity >= ?");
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
            clauses.push("(p.name LIKE ? OR p.municipality LIKE ? OR p.district LIKE ? OR d.name LIKE ? OR d.region LIKE ? OR p.property_type LIKE ? OR u.full_name LIKE ? OR op.business_name LIKE ? OR p.street_address LIKE ? OR p.description LIKE ?)");
            const search = "%" + q.slice(0, 80) + "%";
            params.push(search, search, search, search, search, search, search, search, search, search);
        }
        const minPriceNpr = publicQueryNumber(url, "minPriceNpr", 0, 1000000000);
        const maxPriceNpr = publicQueryNumber(url, "maxPriceNpr", 0, 1000000000);
        if (minPriceNpr != null && maxPriceNpr != null && minPriceNpr > maxPriceNpr) throw new HttpError(400, "The minimum price cannot exceed the maximum price.");
        for (const amenity of publicAmenities(url)) {
            clauses.push(`(EXISTS (SELECT 1 FROM property_amenities requested_pa JOIN amenities requested_a ON requested_a.id = requested_pa.amenity_id
                WHERE requested_pa.property_id = p.id AND requested_a.name = ? COLLATE NOCASE)
                OR EXISTS (SELECT 1 FROM room_amenities requested_ra JOIN amenities requested_room_a ON requested_room_a.id = requested_ra.amenity_id
                    JOIN rooms requested_room ON requested_room.id = requested_ra.room_id
                    WHERE requested_room.property_id = p.id AND ${liveRoom("requested_room")}
                    AND requested_room_a.name = ? COLLATE NOCASE))`);
            params.push(amenity, amenity);
        }
        const where = clauses.join(" AND ");
        if (checkIn || guestCount != null || minPriceNpr != null || maxPriceNpr != null) {
            const filters = { guests: guestCount, checkIn, checkOut, minPriceNpr, maxPriceNpr };
            const matches = db.prepare(PUBLIC_PROPERTY_SELECT + ` WHERE ${where} ORDER BY p.updated_at DESC`).all(...params)
                .map(row => ({ row, rooms: findMatchingRooms(db, row.id, filters) })).filter(match => match.rooms.length);
            const data = matches.slice(offset, offset + limit).map(({ row, rooms }) => ({
                ...publicProperty(db, row, false), matchedPriceFromNpr: Number(rooms[0].nightly_price_npr), availableForDates: checkIn ? true : null
            }));
            sendJson(res, 200, { data, total: matches.length, page, limit });
            return true;
        }
        const total = Number(db.prepare(`SELECT COUNT(*) AS count FROM properties p
            JOIN destinations d ON d.id = p.destination_id JOIN owner_profiles op ON op.user_id = p.owner_user_id
            JOIN users u ON u.id = p.owner_user_id WHERE ${where}`).get(...params).count);
        const rows = db.prepare(PUBLIC_PROPERTY_SELECT + ` WHERE ${where} ORDER BY p.updated_at DESC LIMIT ? OFFSET ?`).all(...params, limit, offset);
        sendJson(res, 200, { data: rows.map(row => publicProperty(db, row, false)), total, page, limit });
        return true;
    }
    const propertyDetail = route.match(/^\/api\/public\/properties\/([^/]+)$/);
    if (req.method === "GET" && propertyDetail) {
        let row = db.prepare(PUBLIC_PROPERTY_SELECT + ` WHERE p.id = ? AND p.listing_status = 'published' AND p.is_active = 1
            AND p.deleted_at IS NULL AND op.verification_status = 'verified' AND u.account_status = 'active'`).get(propertyDetail[1]);
        if (!row) {
            const user = readSessionUser(req, db);
            if (user && hasRole(user, "traveller")) {
                row = db.prepare(PUBLIC_PROPERTY_SELECT + ` WHERE p.id = ? AND EXISTS (
                    SELECT 1 FROM bookings b WHERE b.property_id = p.id AND b.traveller_user_id = ?
                )`).get(propertyDetail[1], user.id);
            }
        }
        if (!row) throw new HttpError(404, "Published property not found.");
        sendJson(res, 200, { property: { ...publicProperty(db, row, true), takesPayment: Boolean(qrSettings(ctx.env)) } });
        return true;
    }
    if (req.method === "POST" && route === "/api/public/bookings") {
        await createBooking(req, res, ctx);
        return true;
    }
    const paymentDetails = route.match(/^\/api\/public\/bookings\/([^/]+)\/payment-details$/);
    if (req.method === "POST" && paymentDetails) {
        await getCustomerPaymentDetails(req, res, ctx, paymentDetails[1]);
        return true;
    }
    const paymentChoice = route.match(/^\/api\/public\/bookings\/([^/]+)\/payment-choice$/);
    if (req.method === "POST" && paymentChoice) {
        await saveCustomerPaymentChoice(req, res, ctx, paymentChoice[1]);
        return true;
    }
    const cancelBooking = route.match(/^\/api\/public\/bookings\/([^/]+)\/cancel$/);
    if (req.method === "POST" && cancelBooking) {
        const body = await readJson(req);
        const note = body.reason == null ? "" : String(body.reason).trim().slice(0, 500);
        const booking = customerBookingForPayment(req, db, cancelBooking[1], body);
        if (!["pending", "confirmed"].includes(booking.status)) throw new HttpError(409, "This booking can no longer be cancelled.");
        if (!canCancelBooking(booking)) throw new HttpError(409, "A stay that has started cannot be cancelled here.");
        db.prepare("UPDATE bookings SET status = 'cancelled', status_reason = ?, updated_at = ? WHERE id = ?")
            .run(note || "Cancelled by guest.", nowIso(), booking.id);
        sendJson(res, 200, { ok: true, status: "cancelled" });
        return true;
    }
    const createReview = route.match(/^\/api\/public\/bookings\/([^/]+)\/review$/);
    if (req.method === "POST" && createReview) {
        const body = await readJson(req);
        const rating = asInteger(body.rating, "Rating", 1, 5);
        const comment = requiredString(body.comment, "Review", 2000, 10);
        const booking = customerBookingForPayment(req, db, createReview[1], body);
        if (!canReviewBooking(booking)) {
            throw new HttpError(409, "Only a completed stay can be reviewed.");
        }
        if (db.prepare("SELECT id FROM reviews WHERE booking_id = ?").get(booking.id)) throw new HttpError(409, "A review has already been submitted for this stay.");
        const id = crypto.randomUUID();
        db.prepare(`INSERT INTO reviews (id, booking_id, property_id, traveller_user_id, guest_name, rating, comment, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
            .run(id, booking.id, booking.property_id, booking.traveller_user_id, booking.guest_name, rating, comment, nowIso());
        sendJson(res, 201, { id, message: "Thank you. Your review is linked to a completed booking." });
        return true;
    }
    throw new HttpError(404, "Public API route not found.");
}

module.exports = { handlePublic, publicProperty, searchPublicProperties, PUBLIC_PROPERTY_ELIGIBILITY };
