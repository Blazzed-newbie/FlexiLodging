"use strict";

const crypto = require("node:crypto");
const { hashPassword, verifyPassword } = require("../auth-password");
const { HttpError, nowIso, sendJson, readJson, requiredString, validEmail, validPhone, sessionCookie, tokenHash } = require("../api-utils");
const { requirePostgresRole } = require("../database/postgres-api-auth");

async function handlePostgresOwnerCore(req, res, ctx, url) {
    const route = url.pathname;
    if (!["/api/owner/dashboard", "/api/owner/earnings", "/api/owner/profile", "/api/owner/password"].includes(route)) return false;
    const db = ctx.db;
    const user = await requirePostgresRole(req, db, ["owner"]);

    if (req.method === "GET" && route === "/api/owner/profile") {
        sendJson(res, 200, { user });
        return true;
    }

    if (req.method === "POST" && route === "/api/owner/profile") {
        const body = await readJson(req);
        const fullName = requiredString(body.fullName, "Full name", 100, 2);
        const email = validEmail(body.email);
        const phone = validPhone(body.phone);
        const businessName = requiredString(body.businessName, "Business name", 120, 2);
        const timestamp = nowIso();
        try {
            await db.transaction(async tx => {
                await tx.query("UPDATE users SET full_name=$1,email=$2,phone=$3,updated_at=$4 WHERE id=$5", [fullName, email, phone, timestamp, user.id]);
                await tx.query("UPDATE owner_profiles SET business_name=$1,updated_at=$2 WHERE user_id=$3", [businessName, timestamp, user.id]);
            });
        } catch (error) {
            if (error && error.code === "23505") throw new HttpError(409, "That email is already used by another account.");
            throw error;
        }
        const refreshed = await db.query(
            `SELECT u.id,u.full_name AS "fullName",u.email,u.phone,u.role,u.account_status AS "accountStatus",
                    op.business_name AS "businessName",op.verification_status AS "verificationStatus",op.verification_note AS "verificationNote"
             FROM users u LEFT JOIN owner_profiles op ON op.user_id=u.id WHERE u.id=$1`, [user.id]
        );
        sendJson(res, 200, { user: { ...refreshed.rows[0], roles: user.roles } });
        return true;
    }

    if (req.method === "POST" && route === "/api/owner/password") {
        const body = await readJson(req);
        const currentPassword = requiredString(body.currentPassword, "Current password", 200, 1);
        const newPassword = requiredString(body.newPassword, "New password", 200, 10);
        if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) throw new HttpError(400, "New password must contain at least one letter and one number.");
        const stored = await db.query("SELECT password_hash FROM users WHERE id=$1", [user.id]);
        if (!stored.rows.length || !verifyPassword(currentPassword, stored.rows[0].password_hash)) throw new HttpError(400, "Current password is incorrect.");
        const token = crypto.randomBytes(32).toString("base64url");
        const timestamp = nowIso();
        await db.transaction(async tx => {
            await tx.query("UPDATE users SET password_hash=$1,updated_at=$2 WHERE id=$3", [hashPassword(newPassword), timestamp, user.id]);
            await tx.query("DELETE FROM sessions WHERE user_id=$1", [user.id]);
            await tx.query("INSERT INTO sessions (token_hash,user_id,expires_at,created_at) VALUES ($1,$2,$3,$4)",
                [tokenHash(token), user.id, Date.now() + 7 * 24 * 60 * 60 * 1000, timestamp]);
        });
        sendJson(res, 200, { ok: true }, { "Set-Cookie": sessionCookie(token, ctx.secureCookie !== false) });
        return true;
    }

    if (req.method === "GET" && route === "/api/owner/dashboard") {
        const [counts, recent, performance] = await Promise.all([
            db.query(`SELECT
                (SELECT COUNT(*)::int FROM properties WHERE owner_user_id=$1 AND deleted_at IS NULL) AS properties,
                (SELECT COUNT(*)::int FROM rooms r JOIN properties p ON p.id=r.property_id WHERE p.owner_user_id=$1 AND p.deleted_at IS NULL AND r.deleted_at IS NULL) AS rooms,
                (SELECT COUNT(*)::int FROM bookings b JOIN properties p ON p.id=b.property_id WHERE p.owner_user_id=$1) AS bookings,
                (SELECT COUNT(*)::int FROM bookings b JOIN properties p ON p.id=b.property_id WHERE p.owner_user_id=$1 AND b.status='pending') AS pending,
                (SELECT COUNT(*)::int FROM bookings b JOIN properties p ON p.id=b.property_id WHERE p.owner_user_id=$1 AND b.status='confirmed') AS confirmed,
                (SELECT COUNT(*)::int FROM bookings b JOIN properties p ON p.id=b.property_id WHERE p.owner_user_id=$1 AND b.status='completed') AS completed,
                (SELECT COUNT(*)::int FROM bookings b JOIN properties p ON p.id=b.property_id WHERE p.owner_user_id=$1 AND b.status='rejected') AS rejected,
                (SELECT COUNT(*)::int FROM bookings b JOIN properties p ON p.id=b.property_id WHERE p.owner_user_id=$1 AND b.status='cancelled') AS cancelled,
                (SELECT COALESCE(SUM(b.total_price_npr),0)::bigint FROM bookings b JOIN properties p ON p.id=b.property_id WHERE p.owner_user_id=$1 AND b.status IN ('confirmed','completed')) AS estimated_revenue_npr`, [user.id]),
            db.query(`SELECT b.reference,b.guest_name AS "guestName",p.name AS "propertyName",r.name AS "roomName",
                b.checkin_date AS checkin,b.checkout_date AS checkout,b.room_count AS rooms,b.total_price_npr AS "totalNpr",
                b.status,b.payment_status AS "paymentStatus",b.created_at AS "createdAt"
                FROM bookings b JOIN properties p ON p.id=b.property_id JOIN rooms r ON r.id=b.room_id
                WHERE p.owner_user_id=$1 ORDER BY b.created_at DESC LIMIT 8`, [user.id]),
            db.query(`SELECT p.id,p.name,p.listing_status AS "listingStatus",p.is_active AS "isActive",
                (SELECT COUNT(*)::int FROM bookings b WHERE b.property_id=p.id) AS bookings,
                (SELECT COALESCE(SUM(total_price_npr),0)::bigint FROM bookings b WHERE b.property_id=p.id AND b.status IN ('confirmed','completed')) AS "estimatedValueNpr",
                (SELECT COALESCE(AVG(rating),0)::numeric(4,1) FROM reviews rv WHERE rv.property_id=p.id) AS "averageRating"
                FROM properties p WHERE p.owner_user_id=$1 AND p.deleted_at IS NULL
                ORDER BY bookings DESC,p.created_at DESC`, [user.id])
        ]);
        const rawCounts = counts.rows[0];
        const mappedCounts = Object.fromEntries(Object.entries(rawCounts).map(([key, value]) => [key, Number(value)]));
        sendJson(res, 200, {
            counts: mappedCounts, recentBookings: recent.rows,
            propertyPerformance: performance.rows.map(item => ({
                ...item, isActive: Boolean(item.isActive), bookings: Number(item.bookings),
                estimatedValueNpr: Number(item.estimatedValueNpr), averageRating: Number(Number(item.averageRating).toFixed(1))
            })),
            revenueNote: "Estimated booking value only. Payments are simulated; no money is collected or transferred."
        });
        return true;
    }

    if (req.method === "GET" && route === "/api/owner/earnings") {
        const [totals, byProperty, monthly, transactions] = await Promise.all([
            db.query(`SELECT COUNT(*)::int AS "bookingCount",
                COALESCE(SUM(CASE WHEN b.status IN ('confirmed','completed') THEN b.total_price_npr ELSE 0 END),0)::bigint AS "estimatedValueNpr",
                COALESCE(SUM(CASE WHEN b.payment_status='simulated_recorded' THEN b.total_price_npr ELSE 0 END),0)::bigint AS "simulatedRecordedNpr"
                FROM bookings b JOIN properties p ON p.id=b.property_id WHERE p.owner_user_id=$1`, [user.id]),
            db.query(`SELECT p.id,p.name,COUNT(b.id) FILTER (WHERE b.status IN ('confirmed','completed'))::int AS bookings,
                COALESCE(SUM(CASE WHEN b.status IN ('confirmed','completed') THEN b.total_price_npr ELSE 0 END),0)::bigint AS "estimatedValueNpr"
                FROM properties p LEFT JOIN bookings b ON b.property_id=p.id
                WHERE p.owner_user_id=$1 AND p.deleted_at IS NULL GROUP BY p.id ORDER BY "estimatedValueNpr" DESC`, [user.id]),
            db.query(`SELECT substr(b.checkin_date,1,7) AS month,COUNT(*)::int AS bookings,
                COALESCE(SUM(b.total_price_npr),0)::bigint AS "estimatedValueNpr"
                FROM bookings b JOIN properties p ON p.id=b.property_id
                WHERE p.owner_user_id=$1 AND b.status IN ('confirmed','completed')
                  AND b.checkin_date >= to_char(date_trunc('month',current_date)-interval '11 months','YYYY-MM-DD')
                GROUP BY substr(b.checkin_date,1,7) ORDER BY month`, [user.id]),
            db.query(`SELECT b.reference,p.name AS "propertyName",b.total_price_npr AS "amountNpr",
                b.payment_status AS "paymentStatus",b.status AS "bookingStatus",b.created_at AS "createdAt"
                FROM bookings b JOIN properties p ON p.id=b.property_id WHERE p.owner_user_id=$1
                ORDER BY b.created_at DESC LIMIT 50`, [user.id])
        ]);
        sendJson(res, 200, {
            totals: Object.fromEntries(Object.entries(totals.rows[0]).map(([key, value]) => [key, Number(value)])),
            byProperty: byProperty.rows.map(item => ({ ...item, bookings: Number(item.bookings), estimatedValueNpr: Number(item.estimatedValueNpr) })),
            monthly: monthly.rows.map(item => ({ ...item, bookings: Number(item.bookings), estimatedValueNpr: Number(item.estimatedValueNpr) })),
            transactions: transactions.rows,
            note: "Estimated value is based on confirmed/completed bookings. Simulated recorded value is not a real payment or payout."
        });
        return true;
    }

    return false;
}

module.exports = { handlePostgresOwnerCore };
