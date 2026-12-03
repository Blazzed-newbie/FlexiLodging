"use strict";

const crypto = require("node:crypto");

let lastCleanupAt = Date.now();
const CLEANUP_INTERVAL_MS = 6 * 60 * 60 * 1000;
const RETAIN_RATE_LIMIT_MS = 48 * 60 * 60 * 1000;

function bucketHash(identity, secret = "") {
    const value = String(identity || "unknown").slice(0, 512);
    return secret
        ? crypto.createHmac("sha256", secret).update(value).digest("hex")
        : crypto.createHash("sha256").update(value).digest("hex");
}

function requestIdentity(req, user) {
    if (user && user.id) return "user:" + user.id;
    const forwarded = req.headers && (req.headers["x-vercel-forwarded-for"] || req.headers["x-real-ip"]);
    const address = typeof forwarded === "string" ? forwarded.split(",")[0].trim() : "";
    return "ip:" + (address || "unknown");
}

async function consumeRateLimit(db, {
    req, user, route, limit, windowMs, env = process.env, now = Date.now()
}) {
    if (!db || typeof db.query !== "function") throw new TypeError("A PostgreSQL database adapter is required.");
    if (!Number.isInteger(limit) || limit < 1 || !Number.isInteger(windowMs) || windowMs < 1000) {
        throw new TypeError("Rate limit settings are invalid.");
    }
    const identity = requestIdentity(req, user);
    const key = bucketHash(identity, env.RATE_LIMIT_HASH_SECRET || "");
    const timestamp = new Date(now).toISOString();
    const result = await db.query(
        `INSERT INTO api_rate_limits (bucket_key,route_key,window_started_at,request_count,updated_at)
         VALUES ($1,$2,$3,1,$4)
         ON CONFLICT (bucket_key,route_key) DO UPDATE SET
           window_started_at = CASE
             WHEN api_rate_limits.window_started_at <= $3 - $5 THEN $3
             ELSE api_rate_limits.window_started_at
           END,
           request_count = CASE
             WHEN api_rate_limits.window_started_at <= $3 - $5 THEN 1
             ELSE api_rate_limits.request_count + 1
           END,
           updated_at = EXCLUDED.updated_at
         RETURNING request_count,window_started_at`,
        [key, route, now, timestamp, windowMs]
    );
    const row = result.rows[0];
    if (now - lastCleanupAt >= CLEANUP_INTERVAL_MS) {
        lastCleanupAt = now;
        try {
            await db.query("DELETE FROM api_rate_limits WHERE updated_at < $1", [
                new Date(now - RETAIN_RATE_LIMIT_MS).toISOString()
            ]);
        } catch {
            // Cleanup is best-effort; the current request's atomic limit decision remains authoritative.
            lastCleanupAt = now - CLEANUP_INTERVAL_MS + 60 * 60 * 1000;
        }
    }
    return {
        allowed: Number(row.request_count) <= limit,
        count: Number(row.request_count),
        remaining: Math.max(0, limit - Number(row.request_count)),
        resetAt: Number(row.window_started_at) + windowMs
    };
}

module.exports = { bucketHash, requestIdentity, consumeRateLimit };
