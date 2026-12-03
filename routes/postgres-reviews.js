"use strict";

const crypto = require("node:crypto");
const { HttpError, nowIso, sendJson, readJson, requiredString, parsePage } = require("../api-utils");
const { requirePostgresRole } = require("../database/postgres-api-auth");

async function handlePostgresReviews(req, res, ctx, url) {
    const route = url.pathname;
    if (!route.startsWith("/api/owner/reviews")) return false;
    const db = ctx.db;
    const user = await requirePostgresRole(req, db, ["owner"]);

    if (req.method === "GET" && route === "/api/owner/reviews") {
        const { page, limit, offset } = parsePage(url.searchParams);
        const values = [user.id];
        let propertyClause = "";
        const propertyId = url.searchParams.get("propertyId");
        if (propertyId) {
            values.push(propertyId);
            propertyClause = " AND rv.property_id=$2";
        }
        const where = "p.owner_user_id=$1" + propertyClause;
        const count = await db.query(
            "SELECT COUNT(*)::int AS count FROM reviews rv JOIN properties p ON p.id=rv.property_id WHERE " + where,
            values
        );
        const rows = await db.query(
            `SELECT rv.id, rv.property_id AS "propertyId", p.name AS "propertyName",
                    rv.booking_id AS "bookingId", b.reference AS "bookingReference",
                    rv.guest_name AS "guestName", rv.rating, rv.comment,
                    rv.created_at AS "createdAt", rr.response, rr.created_at AS "repliedAt"
             FROM reviews rv JOIN properties p ON p.id=rv.property_id
             JOIN bookings b ON b.id=rv.booking_id
             LEFT JOIN review_replies rr ON rr.review_id=rv.id
             WHERE ${where}
             ORDER BY rv.created_at DESC LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
            [...values, limit, offset]
        );
        const summary = await db.query(
            "SELECT COUNT(*)::int AS count, COALESCE(AVG(rv.rating),0)::numeric(4,1) AS average_rating FROM reviews rv JOIN properties p ON p.id=rv.property_id WHERE " + where,
            values
        );
        sendJson(res, 200, {
            data: rows.rows, total: Number(count.rows[0].count), page, limit,
            summary: { count: Number(summary.rows[0].count), averageRating: Number(summary.rows[0].average_rating || 0) }
        });
        return true;
    }

    const reply = route.match(/^\/api\/owner\/reviews\/([^/]+)\/reply$/);
    if (req.method === "POST" && reply) {
        const body = await readJson(req);
        const response = requiredString(body.response, "Reply", 2000, 2);
        const review = await db.query(
            "SELECT rv.id FROM reviews rv JOIN properties p ON p.id=rv.property_id WHERE rv.id=$1 AND p.owner_user_id=$2",
            [reply[1], user.id]
        );
        if (!review.rows.length) throw new HttpError(404, "Review not found.");
        const timestamp = nowIso();
        await db.query(
            `INSERT INTO review_replies (id, review_id, owner_user_id, response, created_at, updated_at)
             VALUES ($1,$2,$3,$4,$5,$5)
             ON CONFLICT (review_id) DO UPDATE SET response=EXCLUDED.response, updated_at=EXCLUDED.updated_at`,
            [crypto.randomUUID(), reply[1], user.id, response, timestamp]
        );
        sendJson(res, 200, { ok: true, response });
        return true;
    }

    throw new HttpError(404, "Reviews API route not found.");
}

module.exports = { handlePostgresReviews };
