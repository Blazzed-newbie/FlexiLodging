"use strict";

const crypto = require("node:crypto");

/**
 * Database-independent password primitives shared by the SQLite and
 * PostgreSQL authentication implementations.
 *
 * Keep this format and scrypt parameters compatible with existing accounts:
 * scrypt$<base64url salt>$<base64url derived key>
 */
function hashPassword(password) {
    const salt = crypto.randomBytes(16);
    const derived = crypto.scryptSync(password, salt, 64, {
        N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024
    });
    return "scrypt$" + salt.toString("base64url") + "$" + derived.toString("base64url");
}

function verifyPassword(password, stored) {
    const parts = String(stored || "").split("$");
    if (parts.length !== 3 || parts[0] !== "scrypt") return false;
    try {
        const salt = Buffer.from(parts[1], "base64url");
        const expected = Buffer.from(parts[2], "base64url");
        if (salt.length !== 16 || expected.length !== 64) return false;
        const actual = crypto.scryptSync(password, salt, expected.length, {
            N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024
        });
        return crypto.timingSafeEqual(expected, actual);
    } catch {
        return false;
    }
}

module.exports = { hashPassword, verifyPassword };
