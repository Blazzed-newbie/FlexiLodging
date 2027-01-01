"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { transaction } = require("../database");
const { hashPassword, verifyPassword, createSession } = require("../auth");
const { PAYMENT_STATUS_SQL } = require("../qr-payments");
const {
    HttpError, nowIso, sendJson, readJson, sessionCookie, tokenHash, requireRole, readSessionUser,
    requiredString, optionalString, validEmail, validPhone, parsePage, asInteger, parseJsonArray
} = require("../api-utils");
const {
    PROPERTY_REVIEW_COLUMNS, ROOM_REVIEW_COLUMNS, assertNotSuspended, parseChanges, changedFields, stageChanges,
    touchProperty, hasPendingChanges
} = require("../listing-review");

const PROPERTY_TYPES = new Set(["Hotel", "Resort", "Homestay", "Guesthouse", "Hostel", "Villa", "Lodge"]);
const ROOM_TYPES = new Set(["Single", "Double", "Twin", "Family", "Suite", "Dormitory", "Cottage", "Other"]);
const IMAGE_LIMIT = 4 * 1024 * 1024;
const MAX_STORED_IMAGES = { property: 40, room: 20 };

function owner(req, db) {
    return requireRole(req, db, ["owner"]);
}

function propertyOwned(db, id, ownerId) {
    const property = db.prepare("SELECT * FROM properties WHERE id = ? AND owner_user_id = ? AND deleted_at IS NULL").get(id, ownerId);
    if (!property) throw new HttpError(404, "Property not found.");
    return property;
}

function roomOwned(db, id, ownerId) {
    const room = db.prepare(`SELECT r.* FROM rooms r JOIN properties p ON p.id = r.property_id
        WHERE r.id = ? AND p.owner_user_id = ? AND p.deleted_at IS NULL AND r.deleted_at IS NULL`).get(id, ownerId);
    if (!room) throw new HttpError(404, "Room not found.");
    return room;
}

function editableProperty(db, id, ownerId) {
    const property = propertyOwned(db, id, ownerId);
    assertNotSuspended(property);
    return property;
}

function editableRoom(db, id, ownerId) {
    const room = roomOwned(db, id, ownerId);
    return { room, property: editableProperty(db, room.property_id, ownerId) };
}

function amenityNames(input) {
    return parseJsonArray(input, "Amenities", 30).map(item => requiredString(item, "Amenity", 60, 2));
}

function readAmenityNames(db, relation, parentColumn, parentId) {
    if (!new Set(["property_amenities", "room_amenities"]).has(relation)) throw new Error("Unexpected amenity relation.");
    return db.prepare(`SELECT a.name FROM ${relation} pa JOIN amenities a ON a.id = pa.amenity_id WHERE pa.${parentColumn} = ? ORDER BY a.name`)
        .all(parentId).map(row => row.name);
}

function setAmenities(db, relation, parentColumn, parentId, input) {
    if (!new Set(["property_amenities", "room_amenities"]).has(relation)) throw new Error("Unexpected amenity relation.");
    const names = amenityNames(input);
    db.prepare(`DELETE FROM ${relation} WHERE ${parentColumn} = ?`).run(parentId);
    for (const name of [...new Set(names.map(item => item.toLocaleLowerCase()))]) {
        const displayName = names.find(item => item.toLocaleLowerCase() === name);
        db.prepare("INSERT OR IGNORE INTO amenities (name) VALUES (?)").run(displayName);
        const amenity = db.prepare("SELECT id FROM amenities WHERE name = ? COLLATE NOCASE").get(displayName);
        db.prepare(`INSERT INTO ${relation} (${parentColumn}, amenity_id) VALUES (?, ?)`)
            .run(parentId, amenity.id);
    }
}

function getImages(db, table, parentColumn, parentId) {
    if (!new Set(["property_images", "room_images"]).has(table)) throw new Error("Unexpected image table.");
    return db.prepare(`SELECT id, file_key AS fileKey, mime_type AS mimeType, byte_size AS byteSize, is_primary AS isPrimary,
        review_status AS reviewStatus FROM ${table} WHERE ${parentColumn} = ? ORDER BY is_primary DESC, created_at, id`).all(parentId)
        .map(image => ({ ...image, isPrimary: Boolean(image.isPrimary), url: "/uploads/" + image.fileKey }));
}

function formatRoom(db, room) {
    return {
        id: room.id, propertyId: room.property_id, name: room.name, description: room.description, roomType: room.room_type,
        maxAdults: room.max_adults, maxChildren: room.max_children, unitCount: room.unit_count,
        nightlyPriceNpr: room.nightly_price_npr, enabled: Boolean(room.enabled),
        amenities: readAmenityNames(db, "room_amenities", "room_id", room.id),
        images: getImages(db, "room_images", "room_id", room.id), deleted: Boolean(room.deleted_at),
        reviewStatus: room.review_status, changesStatus: room.changes_status, pendingChanges: parseChanges(room.pending_changes)
    };
}

function formatProperty(db, property, includeRooms) {
    const result = {
        id: property.id, ownerUserId: property.owner_user_id, name: property.name, propertyType: property.property_type,
        description: property.description, contactPhone: property.contact_phone, contactEmail: property.contact_email,
        destinationId: property.destination_id, destinationName: property.destination_name, destinationRegion: property.destination_region,
        province: property.province, district: property.district, municipality: property.municipality,
        streetAddress: property.street_address, latitude: property.latitude, longitude: property.longitude,
        checkinTime: property.checkin_time, checkoutTime: property.checkout_time, maxGuestCapacity: property.max_guest_capacity,
        houseRules: property.house_rules, listingStatus: property.listing_status, isActive: Boolean(property.is_active),
        approvalNote: property.approval_note, approvedBy: property.approved_by || null, approvedAt: property.approved_at || null,
        rejectedBy: property.rejected_by || null, rejectedAt: property.rejected_at || null,
        rejectionReason: property.rejection_reason || "", createdAt: property.created_at, updatedAt: property.updated_at,
        amenities: readAmenityNames(db, "property_amenities", "property_id", property.id),
        images: getImages(db, "property_images", "property_id", property.id),
        roomCount: Number(property.room_count || 0), archived: Boolean(property.deleted_at),
        changesStatus: property.changes_status, changesNote: property.changes_note,
        pendingChanges: parseChanges(property.pending_changes), hasPendingChanges: hasPendingChanges(db, property.id)
    };
    if (includeRooms) {
        const rooms = db.prepare("SELECT * FROM rooms WHERE property_id = ? AND deleted_at IS NULL ORDER BY created_at, name").all(property.id);
        result.rooms = rooms.map(room => formatRoom(db, room));
    }
    return result;
}

const PROPERTY_SELECT = `SELECT p.*, d.name AS destination_name, d.region AS destination_region,
    (SELECT COUNT(*) FROM rooms r WHERE r.property_id = p.id AND r.deleted_at IS NULL) AS room_count
    FROM properties p JOIN destinations d ON d.id = p.destination_id`;

function propertyInput(db, body) {
    const propertyType = requiredString(body.propertyType, "Property type", 40);
    if (!PROPERTY_TYPES.has(propertyType)) throw new HttpError(400, "Choose a supported property type.");
    const destinationId = requiredString(body.destinationId, "Destination", 80);
    const destination = db.prepare("SELECT id, province, district FROM destinations WHERE id = ?").get(destinationId);
    if (!destination) throw new HttpError(400, "Choose one of the available Nepal destinations.");
    const latitude = body.latitude == null || body.latitude === "" ? null : Number(body.latitude);
    const longitude = body.longitude == null || body.longitude === "" ? null : Number(body.longitude);
    if ((latitude == null) !== (longitude == null) || (latitude != null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) ||
        (longitude != null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180))) {
        throw new HttpError(400, "Enter valid map coordinates, or leave both coordinates blank.");
    }
    const checkinTime = requiredString(body.checkinTime || "14:00", "Check-in time", 5);
    const checkoutTime = requiredString(body.checkoutTime || "11:00", "Check-out time", 5);
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(checkinTime) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(checkoutTime)) {
        throw new HttpError(400, "Enter check-in and check-out times in HH:MM format.");
    }
    return {
        name: requiredString(body.name, "Property name", 140, 2), propertyType,
        description: requiredString(body.description, "Description", 5000, 20),
        contactPhone: validPhone(body.contactPhone), contactEmail: validEmail(body.contactEmail), destinationId,
        province: requiredString(body.province || destination.province, "Province", 80),
        district: requiredString(body.district || destination.district, "District", 100),
        municipality: requiredString(body.municipality, "Municipality or city", 120),
        streetAddress: requiredString(body.streetAddress, "Street address", 240),
        latitude, longitude, checkinTime, checkoutTime,
        maxGuestCapacity: asInteger(body.maxGuestCapacity, "Maximum guest capacity", 1, 2000),
        houseRules: optionalString(body.houseRules, "House rules", 3000),
        amenities: amenityNames(body.amenities)
    };
}

function proposedCapacity(property) {
    const changes = parseChanges(property.pending_changes);
    return Number(changes && changes.maxGuestCapacity || property.max_guest_capacity);
}

function roomInput(body) {
    const roomType = requiredString(body.roomType, "Room type", 40);
    if (!ROOM_TYPES.has(roomType)) throw new HttpError(400, "Choose a supported room type.");
    return {
        name: requiredString(body.name, "Room name", 120, 2),
        description: optionalString(body.description, "Description", 2000), roomType,
        maxAdults: asInteger(body.maxAdults, "Adult capacity", 1, 50),
        maxChildren: asInteger(body.maxChildren == null ? 0 : body.maxChildren, "Child capacity", 0, 50),
        unitCount: asInteger(body.unitCount, "Available unit count", 1, 500),
        nightlyPriceNpr: asInteger(body.nightlyPriceNpr, "Nightly price in NPR", 1, 10000000),
        enabled: body.enabled === false ? 0 : 1,
        amenities: amenityNames(body.amenities)
    };
}

function decodeImageData(image) {
    if (!image || typeof image !== "object") throw new HttpError(400, "An image upload is invalid.");
    const mime = requiredString(image.mimeType, "Image type", 40);
    const signatures = {
        "image/jpeg": buffer => buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
        "image/png": buffer => buffer.length > 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
        "image/webp": buffer => buffer.length > 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP"
    };
    if (!signatures[mime]) throw new HttpError(400, "Only JPEG, PNG, and WebP images are accepted.");
    const encoded = String(image.data || "").replace(/^data:image\/(?:jpeg|png|webp);base64,/i, "");
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(encoded) || encoded.length > Math.ceil(IMAGE_LIMIT * 1.4)) throw new HttpError(400, "An uploaded image is invalid or too large.");
    const buffer = Buffer.from(encoded, "base64");
    if (!buffer.length || buffer.length > IMAGE_LIMIT || !signatures[mime](buffer)) throw new HttpError(400, "An uploaded image is invalid or exceeds the 4 MB limit.");
    const extensions = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
    return { buffer, mime, key: crypto.randomUUID() + "." + extensions[mime] };
}

async function handleImageUpload(req, res, ctx, user, entityType, entityId) {
    const body = await readJson(req, 46 * 1024 * 1024);
    const images = parseJsonArray(body.images, "Images", entityType === "property" ? 8 : 5);
    if (!images.length) throw new HttpError(400, "Choose at least one image to upload.");
    const parentProperty = () => entityType === "property" ? editableProperty(ctx.db, entityId, user.id) : editableRoom(ctx.db, entityId, user.id).property;
    parentProperty();
    const table = entityType === "property" ? "property_images" : "room_images";
    const parentColumn = entityType === "property" ? "property_id" : "room_id";
    const stored = [];
    try {
        for (const image of images) {
            const decoded = decodeImageData(image);
            const filePath = path.join(ctx.uploadsDir, decoded.key);
            await fs.promises.writeFile(filePath, decoded.buffer, { flag: "wx" });
            stored.push({ ...decoded, filePath, primary: image.primary === true });
        }
        transaction(ctx.db, () => {
            const property = parentProperty();
            const needsReview = property.listing_status === "published";
            const count = Number(ctx.db.prepare(`SELECT COUNT(*) AS count FROM ${table} WHERE ${parentColumn} = ?`).get(entityId).count);
            if (count + stored.length > MAX_STORED_IMAGES[entityType]) {
                throw new HttpError(400, "A " + entityType + " can have at most " + MAX_STORED_IMAGES[entityType] + " photos.");
            }
            const makeFirstPrimary = count === 0;
            // A photo awaiting review must not displace the approved cover photo.
            if (needsReview && !makeFirstPrimary) stored.forEach(image => { image.primary = false; });
            const requestHasPrimary = stored.some(image => image.primary);
            if (requestHasPrimary || makeFirstPrimary) ctx.db.prepare(`UPDATE ${table} SET is_primary = 0 WHERE ${parentColumn} = ?`).run(entityId);
            const insert = ctx.db.prepare(`INSERT INTO ${table} (id, ${parentColumn}, file_key, mime_type, byte_size, is_primary, review_status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
            stored.forEach((image, index) => insert.run(crypto.randomUUID(), entityId, image.key, image.mime, image.buffer.length,
                Number(image.primary || (makeFirstPrimary && !requestHasPrimary && index === 0)), needsReview ? "pending" : "live", nowIso()));
            touchProperty(ctx.db, property.id, needsReview);
        });
    } catch (error) {
        await Promise.all(stored.map(image => fs.promises.rm(image.filePath, { force: true }).catch(() => {})));
        throw error;
    }
    sendJson(res, 201, { images: getImages(ctx.db, table, parentColumn, entityId) });
}

async function handleImageDelete(req, res, ctx, user, entityType, entityId, imageId) {
    const parent = entityType === "property" ? editableProperty(ctx.db, entityId, user.id) : editableRoom(ctx.db, entityId, user.id).property;
    const table = entityType === "property" ? "property_images" : "room_images";
    const parentColumn = entityType === "property" ? "property_id" : "room_id";
    const image = ctx.db.prepare(`SELECT * FROM ${table} WHERE id = ? AND ${parentColumn} = ?`).get(imageId, entityId);
    if (!image) throw new HttpError(404, "Image not found.");
    transaction(ctx.db, () => {
        ctx.db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(imageId);
        const count = ctx.db.prepare(`SELECT COUNT(*) AS count FROM ${table} WHERE ${parentColumn} = ?`).get(entityId).count;
        if (Number(image.is_primary) && Number(count)) {
            const next = ctx.db.prepare(`SELECT id FROM ${table} WHERE ${parentColumn} = ?
                ORDER BY CASE review_status WHEN 'live' THEN 0 ELSE 1 END, created_at, id LIMIT 1`).get(entityId);
            ctx.db.prepare(`UPDATE ${table} SET is_primary = 1 WHERE id = ?`).run(next.id);
        }
        touchProperty(ctx.db, parent.id);
    });
    await fs.promises.rm(path.join(ctx.uploadsDir, image.file_key), { force: true }).catch(() => {});
    sendJson(res, 200, { ok: true });
}

function makeCoverImage(db, entityType, entityId, imageId, ownerId) {
    const table = entityType === "property" ? "property_images" : "room_images";
    const parentColumn = entityType === "property" ? "property_id" : "room_id";
    const property = entityType === "property" ? editableProperty(db, entityId, ownerId) : editableRoom(db, entityId, ownerId).property;
    const image = db.prepare(`SELECT id, review_status FROM ${table} WHERE id = ? AND ${parentColumn} = ?`).get(imageId, entityId);
    if (!image) throw new HttpError(404, "Image not found.");
    if (image.review_status !== "live") throw new HttpError(409, "This photo must be approved before it can be the cover image.");
    transaction(db, () => {
        db.prepare(`UPDATE ${table} SET is_primary = 0 WHERE ${parentColumn} = ?`).run(entityId);
        db.prepare(`UPDATE ${table} SET is_primary = 1 WHERE id = ?`).run(imageId);
        touchProperty(db, property.id);
    });
}

function assertInventoryNotReduced(db, room, nextCount) {
    const bookings = db.prepare(`SELECT checkin_date AS start, checkout_date AS end FROM bookings
        WHERE room_id = ? AND status IN ('pending','confirmed')`).all(room.id);
    const blocks = db.prepare("SELECT start_date AS start, end_date AS end FROM availability_blocks WHERE room_id = ?").all(room.id);
    const ranges = bookings.concat(blocks);
    if (!ranges.length) return;
    const first = ranges.map(item => item.start).sort()[0];
    const last = ranges.map(item => item.end).sort().at(-1);
    for (let cursor = new Date(first + "T00:00:00Z"), end = new Date(last + "T00:00:00Z"); cursor < end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
        const day = cursor.toISOString().slice(0, 10);
        const bookingsOnDay = Number(db.prepare(`SELECT COALESCE(SUM(room_count),0) AS count FROM bookings
            WHERE room_id = ? AND status IN ('pending','confirmed') AND checkin_date <= ? AND checkout_date > ?`).get(room.id, day, day).count);
        const blocksOnDay = Number(db.prepare(`SELECT COALESCE(SUM(units_blocked),0) AS count FROM availability_blocks
            WHERE room_id = ? AND start_date <= ? AND end_date > ?`).get(room.id, day, day).count);
        if (bookingsOnDay + blocksOnDay > nextCount) throw new HttpError(409, "Available units cannot be reduced below already-reserved or blocked inventory.", { date: day });
    }
}

function dashboardData(db, userId) {
    const counts = db.prepare(`SELECT
        (SELECT COUNT(*) FROM properties WHERE owner_user_id = ? AND deleted_at IS NULL) AS properties,
        (SELECT COUNT(*) FROM rooms r JOIN properties p ON p.id = r.property_id WHERE p.owner_user_id = ? AND p.deleted_at IS NULL AND r.deleted_at IS NULL) AS rooms,
        (SELECT COUNT(*) FROM bookings b JOIN properties p ON p.id = b.property_id WHERE p.owner_user_id = ?) AS bookings,
        (SELECT COUNT(*) FROM bookings b JOIN properties p ON p.id = b.property_id WHERE p.owner_user_id = ? AND b.status = 'pending') AS pending,
        (SELECT COUNT(*) FROM bookings b JOIN properties p ON p.id = b.property_id WHERE p.owner_user_id = ? AND b.status = 'confirmed') AS confirmed,
        (SELECT COUNT(*) FROM bookings b JOIN properties p ON p.id = b.property_id WHERE p.owner_user_id = ? AND b.status = 'completed') AS completed,
        (SELECT COUNT(*) FROM bookings b JOIN properties p ON p.id = b.property_id WHERE p.owner_user_id = ? AND b.status = 'rejected') AS rejected,
        (SELECT COUNT(*) FROM bookings b JOIN properties p ON p.id = b.property_id WHERE p.owner_user_id = ? AND b.status = 'cancelled') AS cancelled,
        (SELECT COALESCE(SUM(b.total_price_npr), 0) FROM bookings b JOIN properties p ON p.id = b.property_id WHERE p.owner_user_id = ? AND b.status IN ('confirmed', 'completed')) AS estimated_revenue_npr`)
        .get(userId, userId, userId, userId, userId, userId, userId, userId, userId);
    const recent = db.prepare(`SELECT b.reference, b.guest_name AS guestName, p.name AS propertyName, r.name AS roomName,
        b.checkin_date AS checkin, b.checkout_date AS checkout, b.room_count AS rooms, b.total_price_npr AS totalNpr,
        b.status, ${PAYMENT_STATUS_SQL} AS paymentStatus, b.created_at AS createdAt
        FROM bookings b JOIN properties p ON p.id = b.property_id JOIN rooms r ON r.id = b.room_id
        WHERE p.owner_user_id = ? ORDER BY b.created_at DESC LIMIT 8`).all(userId);
    const performance = db.prepare(`SELECT p.id, p.name, p.listing_status AS listingStatus, p.is_active AS isActive,
        (SELECT COUNT(*) FROM bookings b WHERE b.property_id = p.id) AS bookings,
        (SELECT COALESCE(SUM(total_price_npr), 0) FROM bookings b WHERE b.property_id = p.id AND b.status IN ('confirmed','completed')) AS estimatedValueNpr,
        (SELECT COALESCE(AVG(rating), 0) FROM reviews rv WHERE rv.property_id = p.id) AS averageRating
        FROM properties p WHERE p.owner_user_id = ? AND p.deleted_at IS NULL ORDER BY bookings DESC, p.created_at DESC`).all(userId);
    return {
        counts: Object.fromEntries(Object.entries(counts).map(([key, value]) => [key, Number(value)])),
        recentBookings: recent,
        propertyPerformance: performance.map(item => ({ ...item, isActive: Boolean(item.isActive), bookings: Number(item.bookings), estimatedValueNpr: Number(item.estimatedValueNpr), averageRating: Number(Number(item.averageRating).toFixed(1)) })),
        revenueNote: "Estimated booking value only, not money paid out to you."
    };
}

function earningsData(db, ownerId) {
    const totals = db.prepare(`SELECT COUNT(*) AS bookingCount,
        COALESCE(SUM(CASE WHEN b.status IN ('confirmed','completed') THEN b.total_price_npr ELSE 0 END), 0) AS estimatedValueNpr,
        COALESCE(SUM(CASE WHEN b.payment_status = 'simulated_recorded' THEN b.total_price_npr ELSE 0 END), 0) AS simulatedRecordedNpr
        FROM bookings b JOIN properties p ON p.id = b.property_id WHERE p.owner_user_id = ?`).get(ownerId);
    const byProperty = db.prepare(`SELECT p.id, p.name,
        COUNT(CASE WHEN b.status IN ('confirmed','completed') THEN 1 END) AS bookings,
        COALESCE(SUM(CASE WHEN b.status IN ('confirmed','completed') THEN b.total_price_npr ELSE 0 END), 0) AS estimatedValueNpr
        FROM properties p LEFT JOIN bookings b ON b.property_id = p.id
        WHERE p.owner_user_id = ? AND p.deleted_at IS NULL GROUP BY p.id ORDER BY estimatedValueNpr DESC`).all(ownerId);
    const monthly = db.prepare(`SELECT substr(b.checkin_date, 1, 7) AS month,
        COUNT(*) AS bookings, COALESCE(SUM(b.total_price_npr), 0) AS estimatedValueNpr
        FROM bookings b JOIN properties p ON p.id = b.property_id
        WHERE p.owner_user_id = ? AND b.status IN ('confirmed','completed') AND b.checkin_date >= date('now', '-11 months', 'start of month')
        GROUP BY substr(b.checkin_date, 1, 7) ORDER BY month`).all(ownerId);
    const transactions = db.prepare(`SELECT b.reference, p.name AS propertyName, b.total_price_npr AS amountNpr,
        ${PAYMENT_STATUS_SQL} AS paymentStatus, b.status AS bookingStatus, b.created_at AS createdAt
        FROM bookings b JOIN properties p ON p.id = b.property_id WHERE p.owner_user_id = ?
        ORDER BY b.created_at DESC LIMIT 50`).all(ownerId);
    return {
        totals: { bookingCount: Number(totals.bookingCount), estimatedValueNpr: Number(totals.estimatedValueNpr), simulatedRecordedNpr: Number(totals.simulatedRecordedNpr) },
        byProperty: byProperty.map(item => ({ ...item, bookings: Number(item.bookings), estimatedValueNpr: Number(item.estimatedValueNpr) })),
        monthly: monthly.map(item => ({ ...item, bookings: Number(item.bookings), estimatedValueNpr: Number(item.estimatedValueNpr) })),
        transactions,
        note: "Estimated value is based on confirmed/completed bookings. This is not a payout."
    };
}

async function handleOwner(req, res, ctx, url) {
    const { db } = ctx;
    const route = url.pathname;
    if (!route.startsWith("/api/owner/")) return false;
    if (route.startsWith("/api/owner/bookings/") || route === "/api/owner/bookings" || route.startsWith("/api/owner/availability") || route.startsWith("/api/owner/reviews")) return false;
    const user = owner(req, db);

    if (req.method === "GET" && route === "/api/owner/dashboard") {
        sendJson(res, 200, dashboardData(db, user.id));
        return true;
    }
    if (req.method === "GET" && route === "/api/owner/earnings") {
        sendJson(res, 200, earningsData(db, user.id));
        return true;
    }
    if (req.method === "GET" && route === "/api/owner/profile") {
        sendJson(res, 200, { user });
        return true;
    }
    if (req.method === "POST" && route === "/api/owner/profile") {
        const body = await readJson(req);
        const fullName = requiredString(body.fullName, "Full name", 100, 2);
        const phone = validPhone(body.phone);
        const businessName = requiredString(body.businessName, "Business name", 120, 2);
        const email = validEmail(body.email);
        try {
            db.prepare("UPDATE users SET full_name = ?, email = ?, phone = ?, updated_at = ? WHERE id = ?")
                .run(fullName, email, phone, nowIso(), user.id);
        } catch (error) {
            if (String(error.message).includes("users.email")) throw new HttpError(409, "That email is already used by another account.");
            throw error;
        }
        db.prepare("UPDATE owner_profiles SET business_name = ?, updated_at = ? WHERE user_id = ?").run(businessName, nowIso(), user.id);
        sendJson(res, 200, { user: requireRole(req, db, ["owner"]) });
        return true;
    }
    if (req.method === "POST" && route === "/api/owner/password") {
        const body = await readJson(req);
        const currentPassword = requiredString(body.currentPassword, "Current password", 200, 1);
        const newPassword = requiredString(body.newPassword, "New password", 200, 10);
        if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) throw new HttpError(400, "New password must contain at least one letter and one number.");
        const stored = db.prepare("SELECT password_hash FROM users WHERE id = ?").get(user.id);
        if (!verifyPassword(currentPassword, stored.password_hash)) throw new HttpError(400, "Current password is incorrect.");
        const token = transaction(db, () => {
            db.prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?").run(hashPassword(newPassword), nowIso(), user.id);
            db.prepare("DELETE FROM sessions WHERE user_id = ?").run(user.id);
            return createSession(db, user.id);
        });
        const { sessionCookie } = require("../api-utils");
        sendJson(res, 200, { ok: true }, { "Set-Cookie": sessionCookie(token, ctx.secureCookie) });
        return true;
    }

    if (req.method === "GET" && route === "/api/owner/properties") {
        const { page, limit, offset } = parsePage(url.searchParams);
        const total = Number(db.prepare("SELECT COUNT(*) AS count FROM properties WHERE owner_user_id = ? AND deleted_at IS NULL").get(user.id).count);
        const rows = db.prepare(PROPERTY_SELECT + " WHERE p.owner_user_id = ? AND p.deleted_at IS NULL ORDER BY p.created_at DESC LIMIT ? OFFSET ?")
            .all(user.id, limit, offset);
        sendJson(res, 200, { data: rows.map(row => formatProperty(db, row, false)), page, limit, total });
        return true;
    }

    const propertyMatch = route.match(/^\/api\/owner\/properties\/([^/]+)$/);
    if (req.method === "GET" && propertyMatch) {
        propertyOwned(db, propertyMatch[1], user.id);
        const row = db.prepare(PROPERTY_SELECT + " WHERE p.id = ? AND p.owner_user_id = ? AND p.deleted_at IS NULL")
            .get(propertyMatch[1], user.id);
        sendJson(res, 200, { property: formatProperty(db, row, true) });
        return true;
    }
    if (req.method === "POST" && route === "/api/owner/properties") {
        const body = await readJson(req);
        const fields = propertyInput(db, body);
        const id = crypto.randomUUID();
        const timestamp = nowIso();
        const status = body.submit === true ? "pending_approval" : "draft";
        transaction(db, () => {
            db.prepare(`INSERT INTO properties (id, owner_user_id, name, property_type, description, contact_phone, contact_email,
                destination_id, province, district, municipality, street_address, latitude, longitude, checkin_time, checkout_time,
                max_guest_capacity, house_rules, listing_status, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
                .run(id, user.id, fields.name, fields.propertyType, fields.description, fields.contactPhone, fields.contactEmail,
                    fields.destinationId, fields.province, fields.district, fields.municipality, fields.streetAddress, fields.latitude,
                    fields.longitude, fields.checkinTime, fields.checkoutTime, fields.maxGuestCapacity, fields.houseRules, status, timestamp, timestamp);
            setAmenities(db, "property_amenities", "property_id", id, fields.amenities);
        });
        const row = db.prepare(PROPERTY_SELECT + " WHERE p.id = ?").get(id);
        sendJson(res, 201, { property: formatProperty(db, row, true) });
        return true;
    }
    if (req.method === "PUT" && propertyMatch) {
        editableProperty(db, propertyMatch[1], user.id);
        const body = await readJson(req);
        const fields = propertyInput(db, body);
        const property = editableProperty(db, propertyMatch[1], user.id);
        if (property.listing_status === "published") {
            const staged = transaction(db, () => {
                db.prepare("UPDATE properties SET checkin_time = ?, checkout_time = ? WHERE id = ?").run(fields.checkinTime, fields.checkoutTime, property.id);
                const needsReview = stageChanges(db, "properties", property.id, changedFields(property,
                    readAmenityNames(db, "property_amenities", "property_id", property.id), fields, PROPERTY_REVIEW_COLUMNS));
                touchProperty(db, property.id, true);
                return needsReview;
            });
            const updated = db.prepare(PROPERTY_SELECT + " WHERE p.id = ?").get(property.id);
            sendJson(res, 200, { property: formatProperty(db, updated, true), changesPendingReview: staged });
            return true;
        }
        const status = body.submit === true ? "pending_approval" : (property.listing_status === "rejected" ? "pending_approval" : property.listing_status);
        transaction(db, () => {
            db.prepare(`UPDATE properties SET name = ?, property_type = ?, description = ?, contact_phone = ?, contact_email = ?,
                destination_id = ?, province = ?, district = ?, municipality = ?, street_address = ?, latitude = ?, longitude = ?,
                checkin_time = ?, checkout_time = ?, max_guest_capacity = ?, house_rules = ?, listing_status = ?, approval_note = '',
                rejected_by = NULL, rejected_at = NULL, rejection_reason = '', approved_by = NULL, approved_at = NULL,
                pending_changes = NULL, changes_status = 'none', changes_note = '',
                is_active = CASE WHEN ? = 'pending_approval' THEN 1 ELSE is_active END, updated_at = ?
                WHERE id = ? AND owner_user_id = ?`)
                .run(fields.name, fields.propertyType, fields.description, fields.contactPhone, fields.contactEmail, fields.destinationId,
                    fields.province, fields.district, fields.municipality, fields.streetAddress, fields.latitude, fields.longitude,
                    fields.checkinTime, fields.checkoutTime, fields.maxGuestCapacity, fields.houseRules, status, status, nowIso(), property.id, user.id);
            setAmenities(db, "property_amenities", "property_id", property.id, fields.amenities);
        });
        const row = db.prepare(PROPERTY_SELECT + " WHERE p.id = ?").get(property.id);
        sendJson(res, 200, { property: formatProperty(db, row, true) });
        return true;
    }
    const propertyAction = route.match(/^\/api\/owner\/properties\/([^/]+)\/(activation|submit|images)$/);
    if (propertyAction && propertyAction[2] === "images" && req.method === "POST") {
        await handleImageUpload(req, res, ctx, user, "property", propertyAction[1]);
        return true;
    }
    const imageDelete = route.match(/^\/api\/owner\/properties\/([^/]+)\/images\/([^/]+)$/);
    if (imageDelete && req.method === "DELETE") {
        await handleImageDelete(req, res, ctx, user, "property", imageDelete[1], imageDelete[2]);
        return true;
    }
    const propertyImagePrimary = route.match(/^\/api\/owner\/properties\/([^/]+)\/images\/([^/]+)\/primary$/);
    if (propertyImagePrimary && req.method === "POST") {
        propertyOwned(db, propertyImagePrimary[1], user.id);
        makeCoverImage(db, "property", propertyImagePrimary[1], propertyImagePrimary[2], user.id);
        sendJson(res, 200, { ok: true });
        return true;
    }
    if (propertyAction && propertyAction[2] === "activation" && req.method === "POST") {
        editableProperty(db, propertyAction[1], user.id);
        const body = await readJson(req);
        const property = editableProperty(db, propertyAction[1], user.id);
        if (typeof body.active !== "boolean") throw new HttpError(400, "Choose whether the property should be active.");
        db.prepare("UPDATE properties SET is_active = ?, updated_at = ? WHERE id = ?").run(Number(body.active), nowIso(), property.id);
        sendJson(res, 200, { ok: true, active: body.active });
        return true;
    }
    if (propertyAction && propertyAction[2] === "submit" && req.method === "POST") {
        const property = editableProperty(db, propertyAction[1], user.id);
        if (property.listing_status === "published") throw new HttpError(409, "This property is already approved. Saved changes are sent for review automatically.");
        const roomCount = Number(db.prepare("SELECT COUNT(*) AS count FROM rooms WHERE property_id = ? AND deleted_at IS NULL AND enabled = 1").get(property.id).count);
        if (!roomCount) throw new HttpError(409, "Add at least one enabled room before submitting this property.");
        db.prepare(`UPDATE properties SET listing_status = 'pending_approval', is_active = 1, approval_note = '',
            rejected_by = NULL, rejected_at = NULL, rejection_reason = '', approved_by = NULL, approved_at = NULL, updated_at = ? WHERE id = ?`)
            .run(nowIso(), property.id);
        sendJson(res, 200, { ok: true, listingStatus: "pending_approval" });
        return true;
    }
    if (req.method === "DELETE" && propertyMatch) {
        const property = editableProperty(db, propertyMatch[1], user.id);
        db.prepare("UPDATE properties SET deleted_at = ?, is_active = 0, updated_at = ? WHERE id = ?").run(nowIso(), nowIso(), property.id);
        sendJson(res, 200, { ok: true, archived: true, historyPreserved: true });
        return true;
    }

    if (req.method === "GET" && route === "/api/owner/rooms") {
        const propertyId = url.searchParams.get("propertyId");
        const params = [user.id];
        let where = "p.owner_user_id = ? AND p.deleted_at IS NULL AND r.deleted_at IS NULL";
        if (propertyId) {
            propertyOwned(db, propertyId, user.id);
            where += " AND r.property_id = ?";
            params.push(propertyId);
        }
        const rows = db.prepare(`SELECT r.* FROM rooms r JOIN properties p ON p.id = r.property_id WHERE ${where} ORDER BY p.name, r.name`)
            .all(...params);
        sendJson(res, 200, { data: rows.map(room => formatRoom(db, room)) });
        return true;
    }
    const roomMatch = route.match(/^\/api\/owner\/rooms\/([^/]+)$/);
    if (req.method === "POST" && route === "/api/owner/rooms") {
        const body = await readJson(req);
        const property = editableProperty(db, requiredString(body.propertyId, "Property", 80), user.id);
        const fields = roomInput(body);
        const needsReview = property.listing_status === "published";
        if (fields.maxAdults + fields.maxChildren > proposedCapacity(property)) throw new HttpError(400, "Room occupancy cannot exceed the property guest capacity.");
        const id = crypto.randomUUID();
        const timestamp = nowIso();
        transaction(db, () => {
            db.prepare(`INSERT INTO rooms (id, property_id, name, description, room_type, max_adults, max_children, unit_count,
                nightly_price_npr, enabled, review_status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
                .run(id, property.id, fields.name, fields.description, fields.roomType, fields.maxAdults, fields.maxChildren,
                    fields.unitCount, fields.nightlyPriceNpr, fields.enabled, needsReview ? "pending" : "live", timestamp, timestamp);
            setAmenities(db, "room_amenities", "room_id", id, fields.amenities);
            touchProperty(db, property.id, needsReview);
        });
        const room = db.prepare("SELECT * FROM rooms WHERE id = ?").get(id);
        sendJson(res, 201, { room: formatRoom(db, room), changesPendingReview: needsReview });
        return true;
    }
    if (req.method === "PUT" && roomMatch) {
        editableRoom(db, roomMatch[1], user.id);
        const body = await readJson(req);
        const fields = roomInput(body);
        const { room, property } = editableRoom(db, roomMatch[1], user.id);
        if (fields.maxAdults + fields.maxChildren > proposedCapacity(property)) throw new HttpError(400, "Room occupancy cannot exceed the property guest capacity.");
        const published = property.listing_status === "published";
        const needsReview = transaction(db, () => {
            assertInventoryNotReduced(db, room, fields.unitCount);
            if (published && room.review_status === "live") {
                db.prepare("UPDATE rooms SET unit_count = ?, enabled = ?, updated_at = ? WHERE id = ?")
                    .run(fields.unitCount, fields.enabled, nowIso(), room.id);
                const staged = stageChanges(db, "rooms", room.id, changedFields(room,
                    readAmenityNames(db, "room_amenities", "room_id", room.id), fields, ROOM_REVIEW_COLUMNS));
                touchProperty(db, property.id, staged);
                return staged;
            }
            db.prepare(`UPDATE rooms SET name = ?, description = ?, room_type = ?, max_adults = ?, max_children = ?, unit_count = ?,
                nightly_price_npr = ?, enabled = ?, updated_at = ?, review_status = ?, pending_changes = NULL, changes_status = 'none' WHERE id = ?`)
                .run(fields.name, fields.description, fields.roomType, fields.maxAdults, fields.maxChildren, fields.unitCount,
                    fields.nightlyPriceNpr, fields.enabled, nowIso(), published ? "pending" : "live", room.id);
            setAmenities(db, "room_amenities", "room_id", room.id, fields.amenities);
            touchProperty(db, property.id, published);
            return published;
        });
        sendJson(res, 200, { room: formatRoom(db, db.prepare("SELECT * FROM rooms WHERE id = ?").get(room.id)), changesPendingReview: needsReview });
        return true;
    }
    const roomImages = route.match(/^\/api\/owner\/rooms\/([^/]+)\/images$/);
    if (roomImages && req.method === "POST") {
        await handleImageUpload(req, res, ctx, user, "room", roomImages[1]);
        return true;
    }
    const roomImageDelete = route.match(/^\/api\/owner\/rooms\/([^/]+)\/images\/([^/]+)$/);
    if (roomImageDelete && req.method === "DELETE") {
        await handleImageDelete(req, res, ctx, user, "room", roomImageDelete[1], roomImageDelete[2]);
        return true;
    }
    const roomImagePrimary = route.match(/^\/api\/owner\/rooms\/([^/]+)\/images\/([^/]+)\/primary$/);
    if (roomImagePrimary && req.method === "POST") {
        roomOwned(db, roomImagePrimary[1], user.id);
        makeCoverImage(db, "room", roomImagePrimary[1], roomImagePrimary[2], user.id);
        sendJson(res, 200, { ok: true });
        return true;
    }
    if (req.method === "DELETE" && roomMatch) {
        transaction(db, () => {
            const { room, property } = editableRoom(db, roomMatch[1], user.id);
            const active = Number(db.prepare("SELECT COUNT(*) AS count FROM bookings WHERE room_id = ? AND status IN ('pending','confirmed')").get(room.id).count);
            if (active) {
                throw new HttpError(409, "This room has " + active + " active booking" + (active === 1 ? "" : "s") +
                    ". Complete, cancel or reject " + (active === 1 ? "it" : "them") + " before archiving, or disable the room to stop new bookings.", { activeBookings: active });
            }
            db.prepare("UPDATE rooms SET enabled = 0, deleted_at = ?, updated_at = ? WHERE id = ?").run(nowIso(), nowIso(), room.id);
            touchProperty(db, property.id);
        });
        sendJson(res, 200, { ok: true, archived: true, historyPreserved: true });
        return true;
    }

    throw new HttpError(404, "Owner API route not found.");
}

module.exports = { handleOwner, formatProperty, setAmenities, PROPERTY_SELECT, roomOwned };
