"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { handlePostgresPublic } = require("../routes/postgres-public");

function response() {
    return {
        status: null, headers: null, body: null,
        writeHead(status, headers) { this.status = status; this.headers = headers; },
        end(body) { this.body = JSON.parse(Buffer.from(body).toString("utf8")); }
    };
}

test("PostgreSQL public destinations returns seeded destination rows", async () => {
    const calls = [];
    const ctx = { db: { async query(sql, values) { calls.push({ sql, values }); return { rows: [{ id: "pokhara", name: "Pokhara", region: "Kaski", province: "Gandaki", district: "Kaski" }] }; } } };
    const res = response();
    assert.equal(await handlePostgresPublic({ method: "GET" }, res, ctx, new URL("https://example.test/api/public/destinations")), true);
    assert.equal(res.status, 200);
    assert.equal(res.body.data[0].id, "pokhara");
    assert.match(calls[0].sql, /ORDER BY name/);
});

test("PostgreSQL public property search uses parameterized filters and pagination", async () => {
    const calls = [];
    const ctx = { db: { async query(sql, values) {
        calls.push({ sql, values });
        if (sql.startsWith("SELECT COUNT")) return { rows: [{ count: 1 }] };
        return { rows: [{
            id: "property-1", name: "Lake Stay", property_type: "Hotel", destination_id: "pokhara",
            destination_name: "Pokhara", destination_region: "Kaski", province: "Gandaki", district: "Kaski",
            municipality: "Pokhara", latitude: 28.2, longitude: 83.9, images: [], amenities: [],
            price_from_npr: 1000, price_to_npr: 2000, total_units: 3, room_types: 1
        }] };
    } } };
    const res = response();
    const url = new URL("https://example.test/api/public/properties?q=Lake&destinationId=pokhara&page=2&limit=5");
    await handlePostgresPublic({ method: "GET" }, res, ctx, url);
    assert.equal(res.status, 200);
    assert.equal(res.body.total, 1);
    assert.equal(res.body.page, 2);
    assert.equal(res.body.data[0].name, "Lake Stay");
    assert.equal(calls.length, 2);
    assert.equal(calls[0].values[0], "pokhara");
    assert.equal(calls[0].values[1], "%Lake%");
    assert.match(calls[1].sql, /LIMIT \$3 OFFSET \$4/);
});

test("PostgreSQL property search validates paired dates and map bounds", async () => {
    const ctx = { db: { async query() { throw new Error("query should not run"); } } };
    const res = response();
    await assert.rejects(
        handlePostgresPublic({ method: "GET" }, res, ctx, new URL("https://example.test/api/public/properties?checkIn=2027-01-01")),
        /Enter both check-in and check-out dates/
    );
    await assert.rejects(
        handlePostgresPublic({ method: "GET" }, res, ctx, new URL("https://example.test/api/public/properties?minLat=1")),
        /Map bounds must include/
    );
});

test("PostgreSQL property detail returns 404 for unpublished or missing listings", async () => {
    const ctx = { db: { async query() { return { rows: [] }; } } };
    const res = response();
    await assert.rejects(
        handlePostgresPublic({ method: "GET" }, res, ctx, new URL("https://example.test/api/public/properties/missing")),
        /Published property not found/
    );
});


test("PostgreSQL public discovery handler leaves booking endpoints for booking handler", async () => {
    const ctx = { db: { async query() { throw new Error("public discovery must not query booking routes"); } } };
    const res = response();
    assert.equal(
        await handlePostgresPublic({ method: "POST" }, res, ctx, new URL("https://example.test/api/public/bookings")),
        false
    );
});
