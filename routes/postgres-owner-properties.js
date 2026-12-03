"use strict";

const crypto = require("node:crypto");
const {
    HttpError, nowIso, sendJson, readJson, requiredString, optionalString, validEmail, validPhone,
    parsePage, asInteger, parseJsonArray
} = require("../api-utils");
const { requirePostgresRole } = require("../database/postgres-api-auth");
const { decodeImage, uploadObject, deleteObject, signedObjectUrl } = require("../database/supabase-storage");

const PROPERTY_TYPES = new Set(["Hotel", "Resort", "Homestay", "Guesthouse", "Hostel", "Villa", "Lodge"]);
const ROOM_TYPES = new Set(["Single", "Double", "Twin", "Family", "Suite", "Dormitory", "Cottage", "Other"]);

function parsePropertyInput(body, destination) {
    const propertyType = requiredString(body.propertyType, "Property type", 40);
    if (!PROPERTY_TYPES.has(propertyType)) throw new HttpError(400, "Choose a supported property type.");
    const latitude = body.latitude == null || body.latitude === "" ? null : Number(body.latitude);
    const longitude = body.longitude == null || body.longitude === "" ? null : Number(body.longitude);
    if ((latitude == null) !== (longitude == null) ||
        (latitude != null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) ||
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
        contactPhone: validPhone(body.contactPhone), contactEmail: validEmail(body.contactEmail),
        destinationId: destination.id,
        province: requiredString(body.province || destination.province, "Province", 80),
        district: requiredString(body.district || destination.district, "District", 100),
        municipality: requiredString(body.municipality, "Municipality or city", 120),
        streetAddress: requiredString(body.streetAddress, "Street address", 240),
        latitude, longitude, checkinTime, checkoutTime,
        maxGuestCapacity: asInteger(body.maxGuestCapacity, "Maximum guest capacity", 1, 2000),
        houseRules: optionalString(body.houseRules, "House rules", 3000),
        amenities: parseJsonArray(body.amenities, "Amenities", 30)
            .map(item => requiredString(item, "Amenity", 60, 2))
    };
}

function parseRoomInput(body) {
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
        amenities: parseJsonArray(body.amenities, "Amenities", 30)
            .map(item => requiredString(item, "Amenity", 60, 2))
    };
}

async function setAmenities(tx, relation, parentColumn, parentId, names) {
    if (!["property_amenities", "room_amenities"].includes(relation) ||
        !["property_id", "room_id"].includes(parentColumn)) throw new Error("Invalid amenity relation.");
    await tx.query("DELETE FROM " + relation + " WHERE " + parentColumn + "=$1", [parentId]);
    const unique = [...new Map(names.map(name => [name.toLocaleLowerCase(), name])).values()];
    for (const name of unique) {
        await tx.query("INSERT INTO amenities (name) VALUES ($1) ON CONFLICT (lower(name)) DO NOTHING", [name]);
        const found = await tx.query("SELECT id FROM amenities WHERE lower(name)=lower($1) LIMIT 1", [name]);
        await tx.query("INSERT INTO " + relation + " (" + parentColumn + ",amenity_id) VALUES ($1,$2)", [parentId, found.rows[0].id]);
    }
}

async function propertyOwned(db, id, ownerId, tx = db) {
    const result = await tx.query(
        "SELECT * FROM properties WHERE id=$1 AND owner_user_id=$2 AND deleted_at IS NULL LIMIT 1",
        [id, ownerId]
    );
    if (!result.rows.length) throw new HttpError(404, "Property not found.");
    return result.rows[0];
}

async function roomOwned(db, id, ownerId, tx = db) {
    const result = await tx.query(
        `SELECT r.* FROM rooms r JOIN properties p ON p.id=r.property_id
         WHERE r.id=$1 AND p.owner_user_id=$2 AND p.deleted_at IS NULL AND r.deleted_at IS NULL LIMIT 1`,
        [id, ownerId]
    );
    if (!result.rows.length) throw new HttpError(404, "Room not found.");
    return result.rows[0];
}

async function getAmenityNames(db, relation, parentColumn, parentId) {
    if (!["property_amenities", "room_amenities"].includes(relation) ||
        !["property_id", "room_id"].includes(parentColumn)) throw new Error("Invalid amenity relation.");
    const result = await db.query(
        "SELECT a.name FROM " + relation + " pa JOIN amenities a ON a.id=pa.amenity_id WHERE pa." + parentColumn + "=$1 ORDER BY a.name",
        [parentId]
    );
    return result.rows.map(row => row.name);
}

async function getImages(db, table, parentColumn, parentId, env) {
    if (!["property_images", "room_images"].includes(table) ||
        !["property_id", "room_id"].includes(parentColumn)) throw new Error("Invalid image relation.");
    const result = await db.query(
        "SELECT id,file_key AS \"fileKey\",mime_type AS \"mimeType\",byte_size AS \"byteSize\",is_primary AS \"isPrimary\" FROM " +
        table + " WHERE " + parentColumn + "=$1 ORDER BY is_primary DESC,created_at,id",
        [parentId]
    );
    return Promise.all(result.rows.map(async row => ({
        ...row, isPrimary: Boolean(row.isPrimary), url: await signedObjectUrl(env || process.env, row.fileKey)
    })));
}

function storageSignedUrl(fileKey, env = process.env) {
    return signedObjectUrl(env, fileKey);
}

async function formatRoom(db, room, env) {
    const [amenities, images] = await Promise.all([
        getAmenityNames(db, "room_amenities", "room_id", room.id),
        getImages(db, "room_images", "room_id", room.id, env)
    ]);
    return {
        id: room.id, propertyId: room.property_id, name: room.name, description: room.description,
        roomType: room.room_type, maxAdults: Number(room.max_adults), maxChildren: Number(room.max_children),
        unitCount: Number(room.unit_count), nightlyPriceNpr: Number(room.nightly_price_npr),
        enabled: Boolean(room.enabled), amenities, images, deleted: Boolean(room.deleted_at)
    };
}

async function formatProperty(db, property, includeRooms, env) {
    const [amenities, images, roomCount] = await Promise.all([
        getAmenityNames(db, "property_amenities", "property_id", property.id),
        getImages(db, "property_images", "property_id", property.id, env),
        db.query("SELECT COUNT(*)::int AS count FROM rooms WHERE property_id=$1 AND deleted_at IS NULL", [property.id])
    ]);
    const result = {
        id: property.id, ownerUserId: property.owner_user_id, name: property.name, propertyType: property.property_type,
        description: property.description, contactPhone: property.contact_phone, contactEmail: property.contact_email,
        destinationId: property.destination_id, destinationName: property.destination_name, destinationRegion: property.destination_region,
        province: property.province, district: property.district, municipality: property.municipality,
        streetAddress: property.street_address, latitude: property.latitude, longitude: property.longitude,
        checkinTime: property.checkin_time, checkoutTime: property.checkout_time,
        maxGuestCapacity: Number(property.max_guest_capacity), houseRules: property.house_rules,
        listingStatus: property.listing_status, isActive: Boolean(property.is_active),
        approvalNote: property.approval_note, approvedBy: property.approved_by || null, approvedAt: property.approved_at || null,
        rejectedBy: property.rejected_by || null, rejectedAt: property.rejected_at || null,
        rejectionReason: property.rejection_reason || "", createdAt: property.created_at, updatedAt: property.updated_at,
        amenities, images, roomCount: Number(roomCount.rows[0].count), archived: Boolean(property.deleted_at)
    };
    if (includeRooms) {
        const rooms = await db.query("SELECT * FROM rooms WHERE property_id=$1 AND deleted_at IS NULL ORDER BY created_at,name", [property.id]);
        result.rooms = await Promise.all(rooms.rows.map(room => formatRoom(db, room, env)));
    }
    return result;
}

async function assertInventoryNotReduced(tx, room, nextCount) {
    const ranges = await tx.query(
        `SELECT checkin_date AS start,checkout_date AS end FROM bookings
         WHERE room_id=$1 AND status IN ('pending','confirmed')
         UNION ALL
         SELECT start_date AS start,end_date AS end FROM availability_blocks WHERE room_id=$1`,
        [room.id]
    );
    if (!ranges.rows.length) return;
    const dates = [];
    for (const range of ranges.rows) {
        const first = new Date(range.start + "T00:00:00Z");
        const last = new Date(range.end + "T00:00:00Z");
        for (let cursor = first; cursor < last; cursor.setUTCDate(cursor.getUTCDate() + 1)) dates.push(cursor.toISOString().slice(0, 10));
    }
    for (const day of [...new Set(dates)].sort()) {
        const usage = await tx.query(
            `SELECT
              (SELECT COALESCE(SUM(room_count),0) FROM bookings WHERE room_id=$1 AND status IN ('pending','confirmed') AND checkin_date <= $2 AND checkout_date > $2) AS booked,
              (SELECT COALESCE(SUM(units_blocked),0) FROM availability_blocks WHERE room_id=$1 AND start_date <= $2 AND end_date > $2) AS blocked`,
            [room.id, day]
        );
        if (Number(usage.rows[0].booked) + Number(usage.rows[0].blocked) > nextCount) {
            throw new HttpError(409, "Available units cannot be reduced below already-reserved or blocked inventory.", { date: day });
        }
    }
}

async function handlePostgresOwnerProperties(req, res, ctx, url) {
    const route = url.pathname;
    if (!route.startsWith("/api/owner/properties") && !route.startsWith("/api/owner/rooms")) return false;
    const db = ctx.db;
    const user = await requirePostgresRole(req, db, ["owner"]);

    if (req.method === "GET" && route === "/api/owner/properties") {
        const { page, limit, offset } = parsePage(url.searchParams);
        const count = await db.query("SELECT COUNT(*)::int AS count FROM properties WHERE owner_user_id=$1 AND deleted_at IS NULL", [user.id]);
        const rows = await db.query(
            `SELECT p.*,d.name AS destination_name,d.region AS destination_region,
                (SELECT COUNT(*)::int FROM rooms r WHERE r.property_id=p.id AND r.deleted_at IS NULL) AS room_count
             FROM properties p JOIN destinations d ON d.id=p.destination_id
             WHERE p.owner_user_id=$1 AND p.deleted_at IS NULL ORDER BY p.created_at DESC LIMIT $2 OFFSET $3`,
            [user.id, limit, offset]
        );
        sendJson(res, 200, {
            data: await Promise.all(rows.rows.map(row => formatProperty(db, row, false, ctx.env))),
            page, limit, total: Number(count.rows[0].count)
        });
        return true;
    }

    const propertyMatch = route.match(/^\/api\/owner\/properties\/([^/]+)$/);
    if (req.method === "GET" && propertyMatch) {
        const row = await db.query(
            `SELECT p.*,d.name AS destination_name,d.region AS destination_region
             FROM properties p JOIN destinations d ON d.id=p.destination_id
             WHERE p.id=$1 AND p.owner_user_id=$2 AND p.deleted_at IS NULL`,
            [propertyMatch[1], user.id]
        );
        if (!row.rows.length) throw new HttpError(404, "Property not found.");
        sendJson(res, 200, { property: await formatProperty(db, row.rows[0], true, ctx.env) });
        return true;
    }

    if (req.method === "POST" && route === "/api/owner/properties") {
        const body = await readJson(req);
        const destination = await db.query("SELECT id,province,district FROM destinations WHERE id=$1", [requiredString(body.destinationId, "Destination", 80)]);
        if (!destination.rows.length) throw new HttpError(400, "Choose one of the available Nepal destinations.");
        const fields = parsePropertyInput(body, destination.rows[0]);
        const id = crypto.randomUUID();
        const timestamp = nowIso();
        const status = body.submit === true ? "pending_approval" : "draft";
        await db.transaction(async tx => {
            await tx.query(
                `INSERT INTO properties (id,owner_user_id,name,property_type,description,contact_phone,contact_email,
                    destination_id,province,district,municipality,street_address,latitude,longitude,checkin_time,checkout_time,
                    max_guest_capacity,house_rules,listing_status,created_at,updated_at)
                 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)`,
                [id,user.id,fields.name,fields.propertyType,fields.description,fields.contactPhone,fields.contactEmail,
                    fields.destinationId,fields.province,fields.district,fields.municipality,fields.streetAddress,fields.latitude,
                    fields.longitude,fields.checkinTime,fields.checkoutTime,fields.maxGuestCapacity,fields.houseRules,status,timestamp,timestamp]
            );
            await setAmenities(tx, "property_amenities", "property_id", id, fields.amenities);
        });
        const row = await db.query(
            "SELECT p.*,d.name AS destination_name,d.region AS destination_region FROM properties p JOIN destinations d ON d.id=p.destination_id WHERE p.id=$1",
            [id]
        );
        sendJson(res, 201, { property: await formatProperty(db, row.rows[0], true, ctx.env) });
        return true;
    }

    if (req.method === "PUT" && propertyMatch) {
        const body = await readJson(req);
        const destination = await db.query("SELECT id,province,district FROM destinations WHERE id=$1", [requiredString(body.destinationId, "Destination", 80)]);
        if (!destination.rows.length) throw new HttpError(400, "Choose one of the available Nepal destinations.");
        const fields = parsePropertyInput(body, destination.rows[0]);
        const timestamp = nowIso();
        await db.transaction(async tx => {
            const current = await propertyOwned(db, propertyMatch[1], user.id, tx);
            await tx.query("SELECT id FROM properties WHERE id=$1 FOR UPDATE", [current.id]);
            const incompatibleRooms = await tx.query(
                "SELECT COUNT(*)::int AS count FROM rooms WHERE property_id=$1 AND deleted_at IS NULL AND (max_adults+max_children)>$2",
                [current.id, fields.maxGuestCapacity]
            );
            if (Number(incompatibleRooms.rows[0].count)) {
                throw new HttpError(409, "Property guest capacity cannot be lower than the occupancy of an existing room.");
            }
            const status = body.submit === true || ["published", "rejected"].includes(current.listing_status)
                ? "pending_approval" : current.listing_status;
            await tx.query(
                `UPDATE properties SET name=$1,property_type=$2,description=$3,contact_phone=$4,contact_email=$5,
                    destination_id=$6,province=$7,district=$8,municipality=$9,street_address=$10,latitude=$11,longitude=$12,
                    checkin_time=$13,checkout_time=$14,max_guest_capacity=$15,house_rules=$16,listing_status=$17,
                    approval_note='',rejected_by=NULL,rejected_at=NULL,rejection_reason='',approved_by=NULL,approved_at=NULL,
                    is_active=CASE WHEN $17='pending_approval' THEN 1 ELSE is_active END,updated_at=$18
                 WHERE id=$19 AND owner_user_id=$20`,
                [fields.name,fields.propertyType,fields.description,fields.contactPhone,fields.contactEmail,fields.destinationId,
                    fields.province,fields.district,fields.municipality,fields.streetAddress,fields.latitude,fields.longitude,
                    fields.checkinTime,fields.checkoutTime,fields.maxGuestCapacity,fields.houseRules,status,timestamp,current.id,user.id]
            );
            await setAmenities(tx, "property_amenities", "property_id", current.id, fields.amenities);
        });
        const row = await db.query(
            "SELECT p.*,d.name AS destination_name,d.region AS destination_region FROM properties p JOIN destinations d ON d.id=p.destination_id WHERE p.id=$1",
            [propertyMatch[1]]
        );
        sendJson(res, 200, { property: await formatProperty(db, row.rows[0], true, ctx.env) });
        return true;
    }

    const propertyAction = route.match(/^\/api\/owner\/properties\/([^/]+)\/(activation|submit)$/);
    if (req.method === "POST" && propertyAction && propertyAction[2] === "activation") {
        const body = await readJson(req);
        if (typeof body.active !== "boolean") throw new HttpError(400, "Choose whether the property should be active.");
        const property = await propertyOwned(db, propertyAction[1], user.id);
        await db.query("UPDATE properties SET is_active=$1,updated_at=$2 WHERE id=$3", [Number(body.active), nowIso(), property.id]);
        sendJson(res, 200, { ok: true, active: body.active });
        return true;
    }
    if (req.method === "POST" && propertyAction && propertyAction[2] === "submit") {
        await db.transaction(async tx => {
            const property = await propertyOwned(db, propertyAction[1], user.id, tx);
            if (property.listing_status === "suspended") throw new HttpError(409, "A suspended property cannot be submitted. Contact an administrator.");
            const rooms = await tx.query("SELECT COUNT(*)::int AS count FROM rooms WHERE property_id=$1 AND deleted_at IS NULL AND enabled=1", [property.id]);
            if (!Number(rooms.rows[0].count)) throw new HttpError(409, "Add at least one enabled room before submitting this property.");
            await tx.query(
                `UPDATE properties SET listing_status='pending_approval',is_active=1,approval_note='',
                    rejected_by=NULL,rejected_at=NULL,rejection_reason='',approved_by=NULL,approved_at=NULL,updated_at=$1 WHERE id=$2`,
                [nowIso(), property.id]
            );
        });
        sendJson(res, 200, { ok: true, listingStatus: "pending_approval" });
        return true;
    }
    if (req.method === "DELETE" && propertyMatch) {
        const property = await propertyOwned(db, propertyMatch[1], user.id);
        await db.query("UPDATE properties SET deleted_at=$1,is_active=0,updated_at=$1 WHERE id=$2", [nowIso(), property.id]);
        sendJson(res, 200, { ok: true, archived: true, historyPreserved: true });
        return true;
    }

    if (req.method === "GET" && route === "/api/owner/rooms") {
        const propertyId = url.searchParams.get("propertyId");
        const values = [user.id];
        let filter = "";
        if (propertyId) { values.push(propertyId); filter = " AND r.property_id=$2"; }
        const rows = await db.query(
            `SELECT r.* FROM rooms r JOIN properties p ON p.id=r.property_id
             WHERE p.owner_user_id=$1 AND p.deleted_at IS NULL AND r.deleted_at IS NULL${filter}
             ORDER BY p.name,r.name`, values
        );
        if (propertyId && !rows.rows.length) await propertyOwned(db, propertyId, user.id);
        sendJson(res, 200, { data: await Promise.all(rows.rows.map(room => formatRoom(db, room, env))) });
        return true;
    }

    const roomMatch = route.match(/^\/api\/owner\/rooms\/([^/]+)$/);
    if (req.method === "POST" && route === "/api/owner/rooms") {
        const body = await readJson(req);
        const property = await propertyOwned(db, requiredString(body.propertyId, "Property", 80), user.id);
        const fields = parseRoomInput(body);
        if (fields.maxAdults + fields.maxChildren > Number(property.max_guest_capacity)) throw new HttpError(400, "Room occupancy cannot exceed the property guest capacity.");
        const id = crypto.randomUUID();
        const timestamp = nowIso();
        await db.transaction(async tx => {
            await tx.query("SELECT id FROM properties WHERE id=$1 FOR UPDATE", [property.id]);
            await tx.query(
                `INSERT INTO rooms (id,property_id,name,description,room_type,max_adults,max_children,unit_count,
                    nightly_price_npr,enabled,created_at,updated_at)
                 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
                [id,property.id,fields.name,fields.description,fields.roomType,fields.maxAdults,fields.maxChildren,
                    fields.unitCount,fields.nightlyPriceNpr,fields.enabled,timestamp,timestamp]
            );
            await setAmenities(tx, "room_amenities", "room_id", id, fields.amenities);
        });
        const row = await db.query("SELECT * FROM rooms WHERE id=$1", [id]);
        sendJson(res, 201, { room: await formatRoom(db, row.rows[0], ctx.env) });
        return true;
    }
    if (req.method === "PUT" && roomMatch) {
        const body = await readJson(req);
        const fields = parseRoomInput(body);
        let updated;
        await db.transaction(async tx => {
            const room = await roomOwned(db, roomMatch[1], user.id, tx);
            const property = await propertyOwned(db, room.property_id, user.id, tx);
            await tx.query("SELECT id FROM properties WHERE id=$1 FOR UPDATE", [property.id]);
            await tx.query("SELECT id FROM rooms WHERE id=$1 FOR UPDATE", [room.id]);
            if (fields.maxAdults + fields.maxChildren > Number(property.max_guest_capacity)) throw new HttpError(400, "Room occupancy cannot exceed the property guest capacity.");
            await assertInventoryNotReduced(tx, room, fields.unitCount);
            await tx.query(
                `UPDATE rooms SET name=$1,description=$2,room_type=$3,max_adults=$4,max_children=$5,unit_count=$6,
                    nightly_price_npr=$7,enabled=$8,updated_at=$9 WHERE id=$10`,
                [fields.name,fields.description,fields.roomType,fields.maxAdults,fields.maxChildren,fields.unitCount,
                    fields.nightlyPriceNpr,fields.enabled,nowIso(),room.id]
            );
            await setAmenities(tx, "room_amenities", "room_id", room.id, fields.amenities);
            const result = await tx.query("SELECT * FROM rooms WHERE id=$1", [room.id]);
            updated = result.rows[0];
        });
        sendJson(res, 200, { room: await formatRoom(db, updated, ctx.env) });
        return true;
    }
    if (req.method === "DELETE" && roomMatch) {
        const room = await roomOwned(db, roomMatch[1], user.id);
        await db.query("UPDATE rooms SET enabled=0,deleted_at=$1,updated_at=$1 WHERE id=$2", [nowIso(), room.id]);
        sendJson(res, 200, { ok: true, archived: true, historyPreserved: true });
        return true;
    }


    const imageUpload = route.match(/^\/api\/owner\/(properties|rooms)\/([^/]+)\/images$/);
    if (req.method === "POST" && imageUpload) {
        const entityType = imageUpload[1] === "properties" ? "property" : "room";
        const entityId = imageUpload[2];
        const table = entityType === "property" ? "property_images" : "room_images";
        const parentColumn = entityType === "property" ? "property_id" : "room_id";
        const body = await readJson(req, 4.4 * 1024 * 1024);
        const images = parseJsonArray(body.images, "Images", 1);
        if (!images.length) throw new HttpError(400, "Choose at least one image to upload.");
        const decoded = images.map(image => ({ ...decodeImage(image), primary: image.primary === true }));
        const uploaded = [];
        try {
            for (const image of decoded) {
                const key = entityType + "/" + entityId + "/" + image.key;
                await uploadObject(ctx.env || process.env, key, image.buffer, image.mime);
                uploaded.push({ ...image, key });
            }
            await db.transaction(async tx => {
                const parent = entityType === "property"
                    ? await propertyOwned(db, entityId, user.id, tx)
                    : await roomOwned(db, entityId, user.id, tx);
                const lockTable = entityType === "property" ? "properties" : "rooms";
                await tx.query("SELECT id FROM " + lockTable + " WHERE id=$1 FOR UPDATE", [parent.id]);
                const count = await tx.query("SELECT COUNT(*)::int AS count FROM " + table + " WHERE " + parentColumn + "=$1", [entityId]);
                const makeFirstPrimary = Number(count.rows[0].count) === 0;
                const requestedPrimary = uploaded.some(image => image.primary);
                const requestedPrimaryIndex = uploaded.findIndex(image => image.primary);
                if (requestedPrimary || makeFirstPrimary) {
                    await tx.query("UPDATE " + table + " SET is_primary=0 WHERE " + parentColumn + "=$1", [entityId]);
                }
                for (let index = 0; index < uploaded.length; index++) {
                    const image = uploaded[index];
                    await tx.query(
                        "INSERT INTO " + table + " (id," + parentColumn + ",file_key,mime_type,byte_size,is_primary,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)",
                        [crypto.randomUUID(), entityId, image.key, image.mime, image.buffer.length,
                            Number(requestedPrimary ? index === requestedPrimaryIndex : makeFirstPrimary && index === 0), nowIso()]
                    );
                }
                if (entityType === "property") await tx.query("UPDATE properties SET updated_at=$1 WHERE id=$2", [nowIso(), parent.id]);
            });
        } catch (error) {
            await Promise.all(uploaded.map(image => deleteObject(ctx.env || process.env, image.key).catch(() => {})));
            throw error;
        }
        sendJson(res, 201, { images: await getImages(db, table, parentColumn, entityId, ctx.env || process.env) });
        return true;
    }

    const imageDelete = route.match(/^\/api\/owner\/(properties|rooms)\/([^/]+)\/images\/([^/]+)$/);
    if (req.method === "DELETE" && imageDelete) {
        const entityType = imageDelete[1] === "properties" ? "property" : "room";
        const entityId = imageDelete[2];
        const imageId = imageDelete[3];
        const table = entityType === "property" ? "property_images" : "room_images";
        const parentColumn = entityType === "property" ? "property_id" : "room_id";
        let fileKey;
        await db.transaction(async tx => {
            const parent = entityType === "property"
                ? await propertyOwned(db, entityId, user.id, tx)
                : await roomOwned(db, entityId, user.id, tx);
            await tx.query("SELECT id FROM " + (entityType === "property" ? "properties" : "rooms") + " WHERE id=$1 FOR UPDATE", [parent.id]);
            const found = await tx.query("SELECT id,file_key,is_primary FROM " + table + " WHERE id=$1 AND " + parentColumn + "=$2", [imageId, entityId]);
            if (!found.rows.length) throw new HttpError(404, "Image not found.");
            fileKey = found.rows[0].file_key;
            await tx.query("DELETE FROM " + table + " WHERE id=$1", [imageId]);
            if (Number(found.rows[0].is_primary)) {
                const next = await tx.query("SELECT id FROM " + table + " WHERE " + parentColumn + "=$1 ORDER BY created_at,id LIMIT 1", [entityId]);
                if (next.rows.length) await tx.query("UPDATE " + table + " SET is_primary=1 WHERE id=$1", [next.rows[0].id]);
            }
            if (entityType === "property") await tx.query("UPDATE properties SET updated_at=$1 WHERE id=$2", [nowIso(), parent.id]);
        });
        await deleteObject(ctx.env || process.env, fileKey);
        sendJson(res, 200, { ok: true });
        return true;
    }

    const imagePrimary = route.match(/^\/api\/owner\/(properties|rooms)\/([^/]+)\/images\/([^/]+)\/primary$/);
    if (req.method === "POST" && imagePrimary) {
        const entityType = imagePrimary[1] === "properties" ? "property" : "room";
        const entityId = imagePrimary[2];
        const imageId = imagePrimary[3];
        const table = entityType === "property" ? "property_images" : "room_images";
        const parentColumn = entityType === "property" ? "property_id" : "room_id";
        await db.transaction(async tx => {
            const parent = entityType === "property"
                ? await propertyOwned(db, entityId, user.id, tx)
                : await roomOwned(db, entityId, user.id, tx);
            await tx.query("SELECT id FROM " + (entityType === "property" ? "properties" : "rooms") + " WHERE id=$1 FOR UPDATE", [parent.id]);
            const found = await tx.query("SELECT id FROM " + table + " WHERE id=$1 AND " + parentColumn + "=$2", [imageId, entityId]);
            if (!found.rows.length) throw new HttpError(404, "Image not found.");
            await tx.query("UPDATE " + table + " SET is_primary=0 WHERE " + parentColumn + "=$1", [entityId]);
            await tx.query("UPDATE " + table + " SET is_primary=1 WHERE id=$1", [imageId]);
            if (entityType === "property") await tx.query("UPDATE properties SET updated_at=$1 WHERE id=$2", [nowIso(), parent.id]);
        });
        sendJson(res, 200, { ok: true });
        return true;
    }

    throw new HttpError(404, "Owner property or room API route not found.");
}

module.exports = {
    handlePostgresOwnerProperties, parsePropertyInput, parseRoomInput, setAmenities,
    propertyOwned, roomOwned, assertInventoryNotReduced, formatProperty, formatRoom, storageSignedUrl
};
