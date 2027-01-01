"use strict";

const crypto = require("node:crypto");
const { transaction, openDatabase } = require("./database");
const { nowIso, hasRole } = require("./api-utils");

function hashPassword(password) {
    const salt = crypto.randomBytes(16);
    const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
    return "scrypt$" + salt.toString("base64url") + "$" + derived.toString("base64url");
}

function verifyPassword(password, stored) {
    const parts = String(stored || "").split("$");
    if (parts.length !== 3 || parts[0] !== "scrypt") return false;
    try {
        const salt = Buffer.from(parts[1], "base64url");
        const expected = Buffer.from(parts[2], "base64url");
        const actual = crypto.scryptSync(password, salt, expected.length, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
        return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
    } catch {
        return false;
    }
}

function createSession(db, userId) {
    const token = crypto.randomBytes(32).toString("base64url");
    db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(Date.now());
    const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
    db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)")
        .run(crypto.createHash("sha256").update(token).digest("hex"), userId, expiresAt, nowIso());
    return token;
}

function bootstrapAdmin(db, env) {
    const email = String(env.FLEXILODGING_ADMIN_EMAIL || "").trim().toLowerCase();
    const password = String(env.FLEXILODGING_ADMIN_PASSWORD || "");
    if (!email && !password) return;
    // Removing the one-time password after the first start must not stop later starts.
    if (email && !password && db.prepare(`SELECT 1 FROM users u JOIN user_roles ur ON ur.user_id = u.id
        WHERE u.email = ? COLLATE NOCASE AND ur.role = 'admin'`).get(email)) return;
    if (!email || password.length < 12) {
        throw new Error("Set both FLEXILODGING_ADMIN_EMAIL and FLEXILODGING_ADMIN_PASSWORD (12+ characters) to bootstrap an administrator.");
    }
    const existing = db.prepare("SELECT id, role FROM users WHERE email = ? COLLATE NOCASE").get(email);
    if (existing) {
        const roles = db.prepare("SELECT role FROM user_roles WHERE user_id = ?").all(existing.id).map(row => row.role);
        if (!(roles.length ? roles.includes("admin") : hasRole(existing, "admin"))) throw new Error("FLEXILODGING_ADMIN_EMAIL already belongs to a non-administrator account.");
        return;
    }
    const timestamp = nowIso();
    const id = crypto.randomUUID();
    transaction(db, () => {
        db.prepare("INSERT INTO users (id, full_name, email, phone, password_hash, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'admin', ?, ?)")
            .run(id, String(env.FLEXILODGING_ADMIN_NAME || "FlexiLodging Administrator").trim().slice(0, 100), email, "", hashPassword(password), timestamp, timestamp);
        db.prepare("INSERT INTO user_roles (user_id, role, created_at) VALUES (?, 'admin', ?)").run(id, timestamp);
    });
    console.log("Bootstrapped administrator account:", email);
}

module.exports = { hashPassword, verifyPassword, createSession, bootstrapAdmin };
