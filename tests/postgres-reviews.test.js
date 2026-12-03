"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { handlePostgresReviews } = require("../routes/postgres-reviews");
const { tokenHash } = require("../api-utils");

function response() {
    return {
        status: null, body: null,
        writeHead(status) { this.status = status; },
        end(body) { this.body = JSON.parse(Buffer.from(body).toString("utf8")); }
    };
}

function ownerDb() {
    const calls = [];
    const db = {
        async query(sql, values = []) {
            calls.push({ sql, values });
            if (sql.includes("FROM sessions s")) return { rows: [{
                id: "owner-1", fullName: "Owner", email: "owner@example.test", phone: "+9779800000000",
                role: "owner", accountStatus: "active", businessName: "Lodge", verificationStatus: "verified"
            }] };
            if (sql.includes("SELECT role FROM user_roles")) return { rows: [{ role: "owner" }] };
            if (sql.includes("average_rating")) return { rows: [{ count: 1, average_rating: "5.0" }] };
            if (sql.startsWith("SELECT COUNT(*)::int AS count")) return { rows: [{ count: 1 }] };
            if (sql.includes("SELECT rv.id, rv.property_id")) return { rows: [{
                id: "review-1", propertyId: "property-1", propertyName: "Lodge", rating: 5, comment: "Great stay"
            }] };
            if (sql.startsWith("SELECT rv.id FROM reviews")) return { rows: [{ id: "review-1" }] };
            return { rows: [], rowCount: 1 };
        }
    };
    return { db, calls };
}

test("owner review list requires an authenticated owner and returns paginated summary", async () => {
    const { db, calls } = ownerDb();
    const res = response();
    const req = { method: "GET", headers: { cookie: "flexilodging_session=plain-session-token" } };
    const handled = await handlePostgresReviews(req, res, { db }, new URL("https://example.test/api/owner/reviews?page=1&limit=10"));
    assert.equal(handled, true);
    assert.equal(res.status, 200);
    assert.equal(res.body.data[0].id, "review-1");
    assert.deepEqual(res.body.summary, { count: 1, averageRating: 5 });
    assert.equal(calls[0].values[0], tokenHash("plain-session-token"));
});

test("owner review reply is scoped to the signed-in owner's property", async () => {
    const { db, calls } = ownerDb();
    const res = response();
    const req = {
        method: "POST", headers: { cookie: "flexilodging_session=plain-session-token" },
        on(event, callback) {
            if (event === "data") queueMicrotask(() => callback(Buffer.from(JSON.stringify({ response: "Thank you for visiting!" }))));
            if (event === "end") queueMicrotask(callback);
            return this;
        }
    };
    await handlePostgresReviews(req, res, { db }, new URL("https://example.test/api/owner/reviews/review-1/reply"));
    assert.equal(res.status, 200);
    assert.equal(res.body.ok, true);
    const upsert = calls.find(call => call.sql.includes("ON CONFLICT (review_id)"));
    assert.ok(upsert);
    assert.equal(upsert.values[1], "review-1");
    assert.equal(upsert.values[2], "owner-1");
});

test("owner review route rejects requests without a session", async () => {
    const db = { async query() { return { rows: [] }; } };
    const req = { method: "GET", headers: {} };
    const res = response();
    await assert.rejects(
        handlePostgresReviews(req, res, { db }, new URL("https://example.test/api/owner/reviews")),
        /Please sign in/
    );
});
