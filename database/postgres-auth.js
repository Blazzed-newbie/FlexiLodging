"use strict";

const crypto = require("node:crypto");
const { hashPassword, verifyPassword } = require("../auth-password");
const { tokenHash, nowIso } = require("../api-utils");

/**
 * Async PostgreSQL auth repository.
 *
 * This is an isolated repository layer for the migration branch. Existing
 * routes/auth.js still uses SQLite and must not be switched until the full
 * request-handler conversion and integration tests are complete.
 */

function createAuthRepository(database) {
    if (!database || typeof database.query !== "function" || typeof database.transaction !== "function") {
        throw new TypeError("A PostgreSQL database adapter is required.");
    }

    async function register({ fullName, email, phone, password, role, businessName = "" }) {
        if (!["traveller", "owner"].includes(role)) throw new TypeError("Unsupported self-registration role.");
        const id = crypto.randomUUID();
        const timestamp = nowIso();
        const passwordHash = hashPassword(password);
        const token = crypto.randomBytes(32).toString("base64url");
        const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;

        await database.transaction(async tx => {
            await tx.query(
                `INSERT INTO users (id, full_name, email, phone, password_hash, role, account_status, created_at, updated_at)
                 VALUES ($1, $2, $3, $4, $5, $6, 'active', $7, $7)`,
                [id, fullName, email, phone, passwordHash, role, timestamp]
            );
            await tx.query(
                "INSERT INTO user_roles (user_id, role, created_at) VALUES ($1, $2, $3) ON CONFLICT (user_id, role) DO NOTHING",
                [id, role, timestamp]
            );
            if (role === "owner") {
                await tx.query(
                    "INSERT INTO owner_profiles (user_id, business_name, verification_status, updated_at) VALUES ($1, $2, 'pending', $3)",
                    [id, businessName, timestamp]
                );
            }
            await tx.query(
                "INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES ($1, $2, $3, $4)",
                [tokenHash(token), id, expiresAt, timestamp]
            );
        });

        return { userId: id, token };
    }

    async function login({ email, password, adminOnly = false }) {
        const result = await database.query(
            `SELECT u.id, u.password_hash AS "passwordHash", u.account_status AS "accountStatus",
                    u.role AS "primaryRole",
                    EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role = 'admin') AS "isAdmin"
             FROM users u WHERE lower(u.email) = lower($1) LIMIT 1`,
            [email]
        );
        const account = result.rows[0];
        if (!account || !verifyPassword(password, account.passwordHash)) return null;
        if (account.accountStatus !== "active") return { suspended: true };
        if (adminOnly && !(account.isAdmin || account.primaryRole === "admin")) return null;

        const token = crypto.randomBytes(32).toString("base64url");
        const timestamp = nowIso();
        const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
        await database.query(
            "INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES ($1, $2, $3, $4)",
            [tokenHash(token), account.id, expiresAt, timestamp]
        );
        return { userId: account.id, token };
    }

    async function getSessionUser(token) {
        if (!token || token.length > 200) return null;
        const result = await database.query(
            `SELECT u.id, u.full_name AS "fullName", u.email, u.phone, u.role,
                    u.account_status AS "accountStatus",
                    op.business_name AS "businessName",
                    op.verification_status AS "verificationStatus",
                    op.verification_note AS "verificationNote"
             FROM sessions s
             JOIN users u ON u.id = s.user_id
             LEFT JOIN owner_profiles op ON op.user_id = u.id
             WHERE s.token_hash = $1 AND s.expires_at > $2 AND u.account_status = 'active'
             LIMIT 1`,
            [tokenHash(token), Date.now()]
        );
        const user = result.rows[0];
        if (!user) return null;
        const roles = await database.query(
            `SELECT role FROM user_roles WHERE user_id = $1
             ORDER BY CASE role WHEN 'admin' THEN 0 WHEN 'owner' THEN 1 ELSE 2 END`,
            [user.id]
        );
        user.roles = roles.rows.length ? roles.rows.map(row => row.role) : [user.role];
        return user;
    }

    async function becomeOwner({ userId, businessName }) {
        const timestamp = nowIso();
        await database.transaction(async tx => {
            await tx.query("INSERT INTO user_roles (user_id, role, created_at) VALUES ($1, 'owner', $2) ON CONFLICT (user_id, role) DO NOTHING", [userId, timestamp]);
            const updated = await tx.query("UPDATE users SET role = 'owner', updated_at = $1 WHERE id = $2 AND account_status = 'active' AND role <> 'admin' RETURNING id", [timestamp, userId]);
            if (!updated.rows.length) throw new Error("Owner onboarding could not update this account.");
            await tx.query("INSERT INTO owner_profiles (user_id, business_name, verification_status, updated_at) VALUES ($1, $2, 'pending', $3) ON CONFLICT (user_id) DO UPDATE SET business_name = EXCLUDED.business_name, updated_at = EXCLUDED.updated_at", [userId, businessName, timestamp]);
        });
        return getUserById(userId);
    }

    async function getUserById(userId) {
        const result = await database.query('SELECT u.id, u.full_name AS "fullName", u.email, u.phone, u.role, u.account_status AS "accountStatus", op.business_name AS "businessName", op.verification_status AS "verificationStatus", op.verification_note AS "verificationNote" FROM users u LEFT JOIN owner_profiles op ON op.user_id = u.id WHERE u.id = $1 AND u.account_status = \'active\' LIMIT 1', [userId]);
        const user = result.rows[0];
        if (!user) return null;
        const roles = await database.query("SELECT role FROM user_roles WHERE user_id = $1 ORDER BY CASE role WHEN 'admin' THEN 0 WHEN 'owner' THEN 1 ELSE 2 END", [user.id]);
        user.roles = roles.rows.length ? roles.rows.map(row => row.role) : [user.role];
        return user;
    }

    async function bootstrapAdmin(env = process.env) {
        const email = String(env.FLEXILODGING_ADMIN_EMAIL || "").trim().toLowerCase();
        const password = String(env.FLEXILODGING_ADMIN_PASSWORD || "");
        if (!email && !password) return { created: false, skipped: true };
        if (!email || password.length < 12) {
            throw new Error("Set both FLEXILODGING_ADMIN_EMAIL and FLEXILODGING_ADMIN_PASSWORD (12+ characters) to bootstrap an administrator.");
        }
        const existing = await database.query(
            "SELECT id, role FROM users WHERE lower(email) = lower($1) LIMIT 1",
            [email]
        );
        if (existing.rows.length) {
            const user = existing.rows[0];
            const roles = await database.query("SELECT role FROM user_roles WHERE user_id = $1", [user.id]);
            const isAdmin = roles.rows.length ? roles.rows.some(row => row.role === "admin") : user.role === "admin";
            if (!isAdmin) throw new Error("FLEXILODGING_ADMIN_EMAIL already belongs to a non-administrator account.");
            return { created: false, skipped: false };
        }
        const timestamp = nowIso();
        const id = crypto.randomUUID();
        const name = String(env.FLEXILODGING_ADMIN_NAME || "FlexiLodging Administrator").trim().slice(0, 100);
        const passwordHash = hashPassword(password);
        await database.transaction(async tx => {
            await tx.query(
                "INSERT INTO users (id, full_name, email, phone, password_hash, role, account_status, created_at, updated_at) VALUES ($1, $2, $3, '', $4, 'admin', 'active', $5, $5)",
                [id, name || "FlexiLodging Administrator", email, passwordHash, timestamp]
            );
            await tx.query(
                "INSERT INTO user_roles (user_id, role, created_at) VALUES ($1, 'admin', $2) ON CONFLICT (user_id, role) DO NOTHING",
                [id, timestamp]
            );
        });
        return { created: true, skipped: false };
    }

    async function logout(token) {
        if (!token || token.length > 200) return false;
        await database.query("DELETE FROM sessions WHERE token_hash = $1", [tokenHash(token)]);
        return true;
    }

    return Object.freeze({ register, login, getSessionUser, becomeOwner, bootstrapAdmin, logout });
}

module.exports = { createAuthRepository };
