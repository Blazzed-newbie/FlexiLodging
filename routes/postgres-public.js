"use strict";

const { HttpError, sendJson, parsePage, validDate } = require("../api-utils");
const { signedObjectUrl } = require("../database/supabase-storage");

function numberParam(url, name, min, max) {
    const raw = url.searchParams.get(name);
    if (raw == null || raw === "") return null;
    const value = Number(raw);
    if (!Number.isFinite(value) || value < min || value > max) throw new HttpError(400, name + " must be a valid number.");
    return value;
}

function addLike(clauses, values, expression, value) {
    values.push("%" + String(value).replace(/[\\%_]/g, c => "\\" + c) + "%");
    clauses.push(expression + " ILIKE $" + values.length + " ESCAPE E'\\\\'");
}

const BASE_SELECT = `
SELECT p.*, d.name AS destination_name, d.region AS destination_region,
       u.full_name AS owner_name, op.business_name AS business_name,
       COALESCE((SELECT json_agg(json_build_object(
           'id', pi.id, 'fileKey', pi.file_key, 'mimeType', pi.mime_type,
           'isPrimary', (pi.is_primary = 1), 'url', '/uploads/' || pi.file_key
       ) ORDER BY pi.is_primary DESC, pi.created_at, pi.id) FROM property_images pi WHERE pi.property_id = p.id), '[]'::json) AS images,
       COALESCE((SELECT json_agg(a.name ORDER BY a.name) FROM (
           SELECT DISTINCT amenity.name FROM (
               SELECT a.name FROM property_amenities pa JOIN amenities a ON a.id = pa.amenity_id WHERE pa.property_id = p.id
               UNION
               SELECT a.name FROM room_amenities ra JOIN amenities a ON a.id = ra.amenity_id
                 JOIN rooms ar ON ar.id = ra.room_id WHERE ar.property_id = p.id AND ar.enabled = 1 AND ar.deleted_at IS NULL
           ) amenity
       ) a), '[]'::json) AS amenities,
       COALESCE((SELECT MIN(r.nightly_price_npr) FROM rooms r WHERE r.property_id = p.id AND r.enabled = 1 AND r.deleted_at IS NULL), 0) AS price_from_npr,
       COALESCE((SELECT MAX(r.nightly_price_npr) FROM rooms r WHERE r.property_id = p.id AND r.enabled = 1 AND r.deleted_at IS NULL), 0) AS price_to_npr,
       COALESCE((SELECT SUM(r.unit_count) FROM rooms r WHERE r.property_id = p.id AND r.enabled = 1 AND r.deleted_at IS NULL), 0) AS total_units,
       (SELECT COUNT(*) FROM rooms r WHERE r.property_id = p.id AND r.enabled = 1 AND r.deleted_at IS NULL) AS room_types
FROM properties p
JOIN destinations d ON d.id = p.destination_id
JOIN users u ON u.id = p.owner_user_id
JOIN owner_profiles op ON op.user_id = u.id
WHERE p.listing_status = 'published' AND p.is_active = 1 AND p.deleted_at IS NULL
  AND op.verification_status = 'verified' AND u.account_status = 'active'
  AND EXISTS (SELECT 1 FROM rooms er WHERE er.property_id = p.id AND er.enabled = 1 AND er.deleted_at IS NULL)
`;

function mapProperty(row, includeRooms, env = process.env) {
    const images = Array.isArray(row.images) ? row.images : [];
    const property = {
        id: row.id, name: row.name, propertyType: row.property_type, description: row.description,
        contactPhone: row.contact_phone, contactEmail: row.contact_email, destinationId: row.destination_id,
        destinationName: row.destination_name, destinationRegion: row.destination_region,
        province: row.province, district: row.district, municipality: row.municipality,
        streetAddress: row.street_address, latitude: row.latitude, longitude: row.longitude,
        checkinTime: row.checkin_time, checkoutTime: row.checkout_time, maxGuestCapacity: row.max_guest_capacity,
        houseRules: row.house_rules, ownerName: row.owner_name, businessName: row.business_name,
        hasCoordinates: row.latitude != null && row.longitude != null && Number(row.latitude) >= -90 &&
            Number(row.latitude) <= 90 && Number(row.longitude) >= -180 && Number(row.longitude) <= 180,
        images: images.map(image => ({ ...image, isPrimary: Boolean(image.isPrimary), url: null })),
        amenities: Array.isArray(row.amenities) ? row.amenities : [],
        coverImage: images.length ? images[0].url : null
    };
    if (includeRooms) {
        property.rooms = Array.isArray(row.rooms) ? row.rooms : [];
    } else {
        property.priceFromNpr = Number(row.price_from_npr || 0);
        property.priceToNpr = Number(row.price_to_npr || 0);
        property.totalUnits = Number(row.total_units || 0);
        property.roomTypes = Number(row.room_types || 0);
    }
    return property;
}

async function signPropertyImages(property, env = process.env) {
    property.images = await Promise.all((property.images || []).map(async image => ({
        ...image, url: await signedObjectUrl(env, image.fileKey)
    })));
    property.coverImage = property.images.length ? property.images[0].url : null;
    return property;
}

async function handlePostgresPublic(req, res, ctx, url) {
    const route = url.pathname;
    if (!(route === "/api/public/destinations" || route === "/api/public/properties" || route.startsWith("/api/public/properties/"))) return false;
    const db = ctx.db;

    if (req.method === "GET" && route === "/api/public/destinations") {
        const result = await db.query("SELECT id, name, region, province, district FROM destinations ORDER BY name");
        sendJson(res, 200, { data: result.rows });
        return true;
    }

    if (req.method === "GET" && route === "/api/public/properties") {
        const { page, limit, offset } = parsePage(url.searchParams);
        const clauses = [];
        const values = [];
        const destinationId = url.searchParams.get("destinationId");
        if (destinationId) { values.push(destinationId); clauses.push("p.destination_id = $" + values.length); }
        const type = url.searchParams.get("type");
        if (type) { values.push(type); clauses.push("p.property_type = $" + values.length); }
        const guestCount = numberParam(url, "guestCount", 1, 30);
        if (guestCount != null) {
            values.push(guestCount);
            clauses.push("p.max_guest_capacity >= $" + values.length);
            values.push(guestCount);
            clauses.push("EXISTS (SELECT 1 FROM rooms cr WHERE cr.property_id=p.id AND cr.enabled=1 AND cr.deleted_at IS NULL AND (cr.max_adults+cr.max_children)*cr.unit_count >= $" + values.length + ")");
        }
        const q = url.searchParams.get("q");
        if (q) {
            const search = "%" + q.trim().slice(0, 80).replace(/[\\%_]/g, c => "\\" + c) + "%";
            values.push(search);
            const n = values.length;
            clauses.push("(p.name ILIKE $" + n + " OR p.municipality ILIKE $" + n + " OR p.district ILIKE $" + n + " OR d.name ILIKE $" + n + " OR d.region ILIKE $" + n + " OR p.property_type ILIKE $" + n + " OR u.full_name ILIKE $" + n + " OR op.business_name ILIKE $" + n + ")");
        }
        const minPrice = numberParam(url, "minPriceNpr", 0, 1000000000);
        const maxPrice = numberParam(url, "maxPriceNpr", 0, 1000000000);
        if (minPrice != null && maxPrice != null && minPrice > maxPrice) throw new HttpError(400, "The minimum price cannot exceed the maximum price.");
        if (minPrice != null) { values.push(minPrice); clauses.push("NOT EXISTS (SELECT 1 FROM rooms mr WHERE mr.property_id=p.id AND mr.enabled=1 AND mr.deleted_at IS NULL AND mr.nightly_price_npr < $" + values.length + ")"); }
        if (maxPrice != null) { values.push(maxPrice); clauses.push("EXISTS (SELECT 1 FROM rooms xr WHERE xr.property_id=p.id AND xr.enabled=1 AND xr.deleted_at IS NULL AND xr.nightly_price_npr <= $" + values.length + ")"); }

        const minLat = numberParam(url, "minLat", -90, 90), maxLat = numberParam(url, "maxLat", -90, 90);
        const minLng = numberParam(url, "minLng", -180, 180), maxLng = numberParam(url, "maxLng", -180, 180);
        const bounds = [minLat, maxLat, minLng, maxLng].some(v => v != null);
        if (bounds && [minLat, maxLat, minLng, maxLng].some(v => v == null)) throw new HttpError(400, "Map bounds must include minLat, maxLat, minLng and maxLng.");
        if (bounds && minLat > maxLat) throw new HttpError(400, "Map bounds are invalid.");
        if (bounds) {
            values.push(minLat, maxLat, minLng, maxLng);
            const n = values.length;
            clauses.push("(p.latitude IS NULL OR p.longitude IS NULL OR (p.latitude BETWEEN $" + (n-3) + " AND $" + (n-2) + " AND " +
                (minLng <= maxLng ? "p.longitude BETWEEN $" + (n-1) + " AND $" + n : "(p.longitude >= $" + (n-1) + " OR p.longitude <= $" + n) + "))");
        }

        for (const amenity of Array.from(new Set(url.searchParams.getAll("amenity").concat((url.searchParams.get("amenities") || "").split(",")).map(x => x.trim()).filter(Boolean))).slice(0, 20)) {
            values.push(amenity);
            const n = values.length;
            clauses.push("(EXISTS (SELECT 1 FROM property_amenities pa JOIN amenities a ON a.id=pa.amenity_id WHERE pa.property_id=p.id AND lower(a.name)=lower($" + n + ")) OR EXISTS (SELECT 1 FROM room_amenities ra JOIN amenities a ON a.id=ra.amenity_id JOIN rooms rr ON rr.id=ra.room_id WHERE rr.property_id=p.id AND rr.enabled=1 AND rr.deleted_at IS NULL AND lower(a.name)=lower($" + n + ")))");
        }

        const checkInRaw = url.searchParams.get("checkIn"), checkOutRaw = url.searchParams.get("checkOut");
        const checkIn = checkInRaw ? validDate(checkInRaw, "Check-in date") : null;
        const checkOut = checkOutRaw ? validDate(checkOutRaw, "Check-out date") : null;
        if (Boolean(checkIn) !== Boolean(checkOut)) throw new HttpError(400, "Enter both check-in and check-out dates.");
        if (checkIn && checkOut) {
            const nights = (Date.parse(checkOut + "T00:00:00Z") - Date.parse(checkIn + "T00:00:00Z")) / 86400000;
            if (checkIn < new Date().toISOString().slice(0, 10) || nights < 1 || nights > 90) throw new HttpError(400, "Choose future dates for a stay of 1 to 90 nights.");
            const guests = guestCount || 1;
            values.push(checkIn, checkOut, guests);
            const n = values.length;
            clauses.push("EXISTS (SELECT 1 FROM rooms ar WHERE ar.property_id=p.id AND ar.enabled=1 AND ar.deleted_at IS NULL AND (ar.max_adults+ar.max_children)>0 AND CEIL($" + n + "::numeric/(ar.max_adults+ar.max_children)) <= ar.unit_count AND NOT EXISTS (SELECT 1 FROM generate_series($" + (n-2) + "::date, ($" + (n-1) + "::date - 1), interval '1 day') day WHERE (SELECT COALESCE(SUM(b.room_count),0) FROM bookings b WHERE b.room_id=ar.id AND b.status IN ('pending','confirmed') AND b.checkin_date <= day::date::text AND b.checkout_date > day::date::text) + (SELECT COALESCE(SUM(ab.units_blocked),0) FROM availability_blocks ab WHERE ab.room_id=ar.id AND ab.start_date <= day::date::text AND ab.end_date > day::date::text) + CEIL($" + n + "::numeric/(ar.max_adults+ar.max_children)) > ar.unit_count))");
        }

        const where = clauses.length ? " AND " + clauses.join(" AND ") : "";
        const count = await db.query("SELECT COUNT(*)::int AS count FROM properties p JOIN destinations d ON d.id=p.destination_id JOIN users u ON u.id=p.owner_user_id JOIN owner_profiles op ON op.user_id=u.id WHERE p.listing_status='published' AND p.is_active=1 AND p.deleted_at IS NULL AND op.verification_status='verified' AND u.account_status='active' AND EXISTS (SELECT 1 FROM rooms er WHERE er.property_id=p.id AND er.enabled=1 AND er.deleted_at IS NULL)" + where, values);
        const rows = await db.query(BASE_SELECT + where + " ORDER BY p.updated_at DESC LIMIT $" + (values.length+1) + " OFFSET $" + (values.length+2), [...values, limit, offset]);
        const data = await Promise.all(rows.rows.map(row => signPropertyImages(mapProperty(row, false), ctx.env || process.env)));
        sendJson(res, 200, { data, total: Number(count.rows[0].count), page, limit });
        return true;
    }

    const detail = route.match(/^\/api\/public\/properties\/([^/]+)$/);
    if (req.method === "GET" && detail) {
        const result = await db.query(BASE_SELECT + " AND p.id=$1", [detail[1]]);
        const row = result.rows[0];
        if (!row) throw new HttpError(404, "Published property not found.");
        const rooms = await db.query(`
            SELECT r.*, COALESCE((SELECT json_agg(a.name ORDER BY a.name) FROM room_amenities ra JOIN amenities a ON a.id=ra.amenity_id WHERE ra.room_id=r.id), '[]'::json) AS amenities,
                   COALESCE((SELECT json_agg(json_build_object('id',ri.id,'fileKey',ri.file_key,'mimeType',ri.mime_type,'isPrimary',(ri.is_primary=1),'url','/uploads/'||ri.file_key) ORDER BY ri.is_primary DESC,ri.created_at,ri.id) FROM room_images ri WHERE ri.room_id=r.id), '[]'::json) AS images
            FROM rooms r WHERE r.property_id=$1 AND r.enabled=1 AND r.deleted_at IS NULL ORDER BY r.nightly_price_npr, r.name
        `, [detail[1]]);
        row.rooms = await Promise.all(rooms.rows.map(async room => ({
            id:room.id, propertyId:room.property_id, name:room.name, description:room.description,
            roomType:room.room_type, maxAdults:room.max_adults, maxChildren:room.max_children,
            unitCount:room.unit_count, nightlyPriceNpr:room.nightly_price_npr, enabled:Boolean(room.enabled),
            amenities:room.amenities, images:await Promise.all(room.images.map(async image=>({...image,isPrimary:Boolean(image.isPrimary),url:await signedObjectUrl(ctx.env || process.env,image.fileKey)}))), deleted:false
        })));
        const property = await signPropertyImages(mapProperty(row, true), ctx.env || process.env);
        sendJson(res, 200, { property });
        return true;
    }

    throw new HttpError(404, "Public API route not found.");
}

module.exports = { handlePostgresPublic, mapProperty, signPropertyImages, BASE_SELECT };
