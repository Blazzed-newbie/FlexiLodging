"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { bucketHash, requestIdentity, consumeRateLimit } = require("../database/postgres-rate-limit");

test("rate-limit identity is hashed and user identity takes precedence", () => {
    assert.match(bucketHash("user:123"), /^[a-f0-9]{64}$/);
    assert.notEqual(bucketHash("user:123"), bucketHash("user:456"));
    assert.equal(requestIdentity({ headers: { "x-real-ip": "203.0.113.4" } }, null), "ip:203.0.113.4");
    assert.equal(requestIdentity({ headers: { "x-real-ip": "203.0.113.4" } }, { id: "u1" }), "user:u1");
});

test("PostgreSQL rate limiter increments atomically and reports the limit", async () => {
    let call;
    const db = { async query(sql, values) {
        call = { sql, values };
        return { rows: [{ request_count: 4, window_started_at: 1000 }] };
    } };
    const result = await consumeRateLimit(db, {
        req: { headers: { "x-real-ip": "203.0.113.4" } }, route: "ai-chat",
        limit: 3, windowMs: 60000, now: 5000, env: { RATE_LIMIT_HASH_SECRET: "test-secret" }
    });
    assert.equal(result.allowed, false);
    assert.equal(result.count, 4);
    assert.equal(result.remaining, 0);
    assert.equal(result.resetAt, 61000);
    assert.match(call.sql, /ON CONFLICT \(bucket_key,route_key\) DO UPDATE/);
    assert.equal(call.values[1], "ai-chat");
    assert.equal(call.values[4], 60000);
});

test("rate limiter rejects invalid settings before database access", async () => {
    await assert.rejects(consumeRateLimit({ query: async () => { throw new Error("must not query"); } }, {
        req: { headers: {} }, route: "x", limit: 0, windowMs: 60000
    }), /Rate limit settings are invalid/);
});
