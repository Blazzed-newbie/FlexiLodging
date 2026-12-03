"use strict";

const OpenAI = require("openai");
const { HttpError, readJson, sendJson } = require("../api-utils");
const { readPostgresSessionUser } = require("../database/postgres-api-auth");
const { consumeRateLimit } = require("../database/postgres-rate-limit");
const {
    readOpenAiConfiguration, validateHistory, runFlexiAi, safeAiError
} = require("./ai");
const { BASE_SELECT, mapProperty, signPropertyImages } = require("./postgres-public");

function addFilter(values, clauses, expression, value) {
    values.push(value);
    clauses.push(expression + " $" + values.length);
}

async function searchPostgresPublicProperties(db, filters, env = process.env) {
    const clauses = [];
    const values = [];
    if (filters.destination) {
        values.push("%" + filters.destination.replace(/[\\%_]/g, char => "\\" + char) + "%");
        const n = values.length;
        clauses.push("(d.id ILIKE $" + n + " OR d.name ILIKE $" + n + " OR d.region ILIKE $" + n +
            " OR p.municipality ILIKE $" + n + " OR p.district ILIKE $" + n + ")");
    }
    if (filters.keywords) {
        values.push("%" + filters.keywords.replace(/[\\%_]/g, char => "\\" + char) + "%");
        const n = values.length;
        clauses.push("(p.name ILIKE $" + n + " OR p.municipality ILIKE $" + n + " OR p.district ILIKE $" + n +
            " OR d.name ILIKE $" + n + " OR d.region ILIKE $" + n + ")");
    }
    if (filters.propertyType) addFilter(values, clauses, "p.property_type =", filters.propertyType);
    if (filters.guests) addFilter(values, clauses, "p.max_guest_capacity >=", filters.guests);

    for (const amenity of filters.amenities || []) {
        values.push(amenity);
        const n = values.length;
        clauses.push("(EXISTS (SELECT 1 FROM property_amenities pa JOIN amenities a ON a.id=pa.amenity_id WHERE pa.property_id=p.id AND lower(a.name)=lower($" + n + "))" +
            " OR EXISTS (SELECT 1 FROM room_amenities ra JOIN amenities a ON a.id=ra.amenity_id JOIN rooms ar ON ar.id=ra.room_id" +
            " WHERE ar.property_id=p.id AND ar.enabled=1 AND ar.deleted_at IS NULL AND lower(a.name)=lower($" + n + ")))");
    }

    const where = clauses.length ? " AND " + clauses.join(" AND ") : "";
    const candidate = await db.query(BASE_SELECT + where + " ORDER BY p.updated_at DESC LIMIT 201", values);
    const rows = candidate.rows.slice(0, 200);
    const results = [];

    for (const row of rows) {
        const roomValues = [row.id];
        const roomClauses = ["property_id=$1", "enabled=1", "deleted_at IS NULL"];
        if (filters.minPriceNpr != null) addFilter(roomValues, roomClauses, "nightly_price_npr >=", filters.minPriceNpr);
        if (filters.maxPriceNpr != null) addFilter(roomValues, roomClauses, "nightly_price_npr <=", filters.maxPriceNpr);
        const requestedGuests = filters.guests || (filters.checkIn && filters.checkOut ? 1 : null);
        let requiredUnitsExpression = "1";
        if (requestedGuests) {
            roomValues.push(requestedGuests);
            const n = roomValues.length;
            roomClauses.push("(max_adults+max_children)*unit_count >= $" + n);
            roomClauses.push("CEIL($" + n + "::numeric/(max_adults+max_children)) <= unit_count");
            requiredUnitsExpression = "CEIL($" + n + "::numeric/(max_adults+max_children))";
        }
        if (filters.checkIn && filters.checkOut) {
            roomValues.push(filters.checkIn, filters.checkOut);
            const startIndex = roomValues.length - 1;
            const endIndex = roomValues.length;
            roomClauses.push(
                "NOT EXISTS (SELECT 1 FROM generate_series($" + startIndex + "::date,($" + endIndex + "::date - 1),interval '1 day') day" +
                " WHERE (SELECT COALESCE(SUM(b.room_count),0) FROM bookings b WHERE b.room_id=rooms.id AND b.status IN ('pending','confirmed')" +
                " AND b.checkin_date <= day::date::text AND b.checkout_date > day::date::text)" +
                " + (SELECT COALESCE(SUM(ab.units_blocked),0) FROM availability_blocks ab WHERE ab.room_id=rooms.id" +
                " AND ab.start_date <= day::date::text AND ab.end_date > day::date::text)" +
                " + " + requiredUnitsExpression + " > rooms.unit_count)"
            );
        }
        const rooms = await db.query(
            "SELECT * FROM rooms WHERE " + roomClauses.join(" AND ") + " ORDER BY nightly_price_npr,name LIMIT 50",
            roomValues
        );
        if (!rooms.rows.length) continue;
        const property = await signPropertyImages(mapProperty(row, false, env), env);
        const roomAmenities = await db.query(
            `SELECT DISTINCT a.name FROM room_amenities ra JOIN amenities a ON a.id=ra.amenity_id
             JOIN rooms r ON r.id=ra.room_id WHERE r.property_id=$1 AND r.enabled=1 AND r.deleted_at IS NULL ORDER BY a.name`,
            [row.id]
        );
        property.amenities = Array.from(new Set(property.amenities.concat(roomAmenities.rows.map(item => item.name)))).slice(0, 12);
        const matchingPrices = rooms.rows.map(room => Number(room.nightly_price_npr));
        results.push({
            id: property.id, name: property.name, propertyType: property.propertyType,
            destinationId: property.destinationId, destinationName: property.destinationName,
            destinationRegion: property.destinationRegion, municipality: property.municipality,
            district: property.district, province: property.province, latitude: property.latitude,
            longitude: property.longitude, hasCoordinates: property.hasCoordinates,
            coverImage: property.coverImage, images: property.images.slice(0, 4),
            amenities: property.amenities, priceFromNpr: Number(property.priceFromNpr),
            priceToNpr: Number(property.priceToNpr), matchedPriceFromNpr: Math.min(...matchingPrices),
            availableForDates: filters.checkIn && filters.checkOut ? true : null,
            checkIn: filters.checkIn || null, checkOut: filters.checkOut || null
        });
    }
    return { total: results.length, data: results.slice(0, 8), truncated: candidate.rows.length > 200 };
}

function getClient(ctx, apiKey) {
    if (ctx.flexiAiClient) return ctx.flexiAiClient;
    if (!ctx.flexiAiClientInstance) {
        try {
            ctx.flexiAiClientInstance = new OpenAI({ apiKey, timeout: 20000, maxRetries: 0 });
        } catch {
            throw safeAiError(503, "Flexi AI could not initialize its OpenAI client. Check server configuration.", "AI_CLIENT_INIT_FAILED");
        }
    }
    return ctx.flexiAiClientInstance;
}

async function handlePostgresAi(req, res, ctx, url) {
    if (url.pathname !== "/api/ai/chat") return false;
    if (req.method !== "POST") throw new HttpError(405, "Use POST to send a Flexi AI message.");
    const user = await readPostgresSessionUser(req, ctx.db);
    const limit = await consumeRateLimit(ctx.db, {
        req, user, route: "ai-chat", limit: 15, windowMs: 10 * 60 * 1000, env: ctx.env || process.env
    });
    if (!limit.allowed) throw safeAiError(429, "Flexi AI is receiving too many requests. Please wait a few minutes and try again.", "AI_RATE_LIMITED");
    const body = await readJson(req, 16 * 1024);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "Send a message to Flexi AI.");
    if (typeof body.message !== "string") throw new HttpError(400, "Message must be text.");
    const message = body.message.trim();
    if (!message || message.length > 1000) throw new HttpError(400, "Message must contain 1 to 1,000 characters.");
    const history = validateHistory(body.history);
    const configuration = readOpenAiConfiguration(ctx.env || process.env, Boolean(ctx.flexiAiClient));
    const result = await runFlexiAi({
        client: getClient(ctx, configuration.apiKey),
        db: ctx.db,
        history,
        message,
        model: configuration.model,
        searchProperties: (database, filters) => searchPostgresPublicProperties(database, filters, ctx.env || process.env)
    });
    sendJson(res, 200, result);
    return true;
}

module.exports = { handlePostgresAi, searchPostgresPublicProperties };
