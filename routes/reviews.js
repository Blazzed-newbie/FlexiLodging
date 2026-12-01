"use strict";

const crypto = require("node:crypto");
const { HttpError, nowIso, sendJson, readJson, requireRole, requiredString, parsePage, asInteger } = require("../api-utils");

async function handleReviews(req, res, ctx, url) {
    const route = url.pathname;
    if (!route.startsWith("/api/owner/reviews")) return false;
    const user = requireRole(req, ctx.db, ["owner"]);
    const db = ctx.db;
    if (req.method === "GET" && route === "/api/owner/reviews") {
        const { page, limit, offset } = parsePage(url.searchParams);
        const clauses = ["p.owner_user_id = ?"];
        const params = [user.id];
        const propertyId = url.searchParams.get("propertyId");
        if (propertyId) { clauses.push("rv.property_id = ?"); params.push(propertyId); }
        const where = clauses.join(" AND ");
        const total = Number(db.prepare(`SELECT COUNT(*) AS count FROM reviews rv JOIN properties p ON p.id = rv.property_id WHERE ${where}`).get(...params).count);
        const reviews = db.prepare(`SELECT rv.id, rv.property_id AS propertyId, p.name AS propertyName,
            rv.booking_id AS bookingId, b.reference AS bookingReference, rv.guest_name AS guestName,
            rv.rating, rv.comment, rv.created_at AS createdAt,
            rr.response, rr.created_at AS repliedAt
            FROM reviews rv JOIN properties p ON p.id = rv.property_id JOIN bookings b ON b.id = rv.booking_id
            LEFT JOIN review_replies rr ON rr.review_id = rv.id WHERE ${where}
            ORDER BY rv.created_at DESC LIMIT ? OFFSET ?`).all(...params, limit, offset);
        const summary = db.prepare(`SELECT COUNT(*) AS count, COALESCE(AVG(rv.rating), 0) AS averageRating
            FROM reviews rv JOIN properties p ON p.id = rv.property_id WHERE ${where}`).get(...params);
        sendJson(res, 200, { data: reviews, total, page, limit, summary: { count: Number(summary.count), averageRating: Number(Number(summary.averageRating).toFixed(1)) } });
        return true;
    }
    const reply = route.match(/^\/api\/owner\/reviews\/([^/]+)\/reply$/);
    if (req.method === "POST" && reply) {
        const body = await readJson(req);
        const response = requiredString(body.response, "Reply", 2000, 2);
        const review = db.prepare(`SELECT rv.id FROM reviews rv JOIN properties p ON p.id = rv.property_id
            WHERE rv.id = ? AND p.owner_user_id = ?`).get(reply[1], user.id);
        if (!review) throw new HttpError(404, "Review not found.");
        const existing = db.prepare("SELECT id FROM review_replies WHERE review_id = ?").get(review.id);
        const timestamp = nowIso();
        if (existing) db.prepare("UPDATE review_replies SET response = ?, updated_at = ? WHERE id = ?").run(response, timestamp, existing.id);
        else db.prepare("INSERT INTO review_replies (id, review_id, owner_user_id, response, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)")
            .run(crypto.randomUUID(), review.id, user.id, response, timestamp, timestamp);
        sendJson(res, 200, { ok: true, response });
        return true;
    }
    throw new HttpError(404, "Reviews API route not found.");
}

module.exports = { handleReviews };
