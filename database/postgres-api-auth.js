"use strict";

const { HttpError, cookieValue, tokenHash, hasRole } = require("../api-utils");

async function readPostgresSessionUser(req, db) {
    const token = cookieValue(req, "flexilodging_session");
    if (!token || token.length > 200) return null;
    const result = await db.query(
        `SELECT u.id, u.full_name AS "fullName", u.email, u.phone, u.role,
                u.account_status AS "accountStatus",
                op.business_name AS "businessName",
                op.verification_status AS "verificationStatus",
                op.verification_note AS "verificationNote"
         FROM sessions s JOIN users u ON u.id=s.user_id
         LEFT JOIN owner_profiles op ON op.user_id=u.id
         WHERE s.token_hash=$1 AND s.expires_at>$2 AND u.account_status='active'
         LIMIT 1`,
        [tokenHash(token), Date.now()]
    );
    const user = result.rows[0];
    if (!user) return null;
    const roles = await db.query(
        "SELECT role FROM user_roles WHERE user_id=$1 ORDER BY CASE role WHEN 'admin' THEN 0 WHEN 'owner' THEN 1 ELSE 2 END",
        [user.id]
    );
    user.roles = roles.rows.length ? roles.rows.map(row => row.role) : [user.role];
    user.isOwner = hasRole(user, "owner");
    user.isAdmin = hasRole(user, "admin");
    user.isTraveller = hasRole(user, "traveller");
    return user;
}

async function requirePostgresRole(req, db, allowedRoles) {
    const user = await readPostgresSessionUser(req, db);
    if (!user) throw new HttpError(401, "Please sign in to continue.");
    if (!allowedRoles.some(role => hasRole(user, role))) throw new HttpError(403, "You do not have permission to do that.");
    return user;
}

module.exports = { readPostgresSessionUser, requirePostgresRole };
