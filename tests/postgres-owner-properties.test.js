"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { handlePostgresOwnerProperties, parsePropertyInput, parseRoomInput, storageSignedUrl } = require("../routes/postgres-owner-properties");

function response() {
    return { status: null, body: null, writeHead(status) { this.status = status; }, end(body) { this.body = JSON.parse(Buffer.from(body).toString("utf8")); } };
}
function req(method, body) {
    const raw = Buffer.from(JSON.stringify(body || {}));
    return {
        method, headers: { cookie: "flexilodging_session=owner-session" },
        on(event, callback) {
            if (event === "data") queueMicrotask(() => callback(raw));
            if (event === "end") queueMicrotask(callback);
            return this;
        }
    };
}
function ownerDb() {
    const calls = [];
    return {
        calls,
        async query(sql, values = []) {
            calls.push({ sql, values });
            if (sql.includes("FROM sessions s")) return { rows: [{
                id: "owner-1", fullName: "Owner", email: "owner@example.test", phone: "+9779800000000",
                role: "owner", accountStatus: "active"
            }] };
            if (sql.includes("SELECT role FROM user_roles")) return { rows: [{ role: "owner" }] };
            if (sql.startsWith("SELECT id,province,district FROM destinations")) return { rows: [{ id: "pokhara", province: "Gandaki", district: "Kaski" }] };
            if (sql.startsWith("SELECT p.*,d.name AS destination_name")) return { rows: [{
                id: "property-1", owner_user_id: "owner-1", name: "Mountain Lodge", property_type: "Hotel",
                description: "A comfortable mountain lodge for travellers.", contact_phone: "+9779800000000",
                contact_email: "stay@example.test", destination_id: "pokhara", destination_name: "Pokhara",
                destination_region: "Gandaki", province: "Gandaki", district: "Kaski", municipality: "Pokhara",
                street_address: "Lakeside", max_guest_capacity: 10, checkin_time: "14:00", checkout_time: "11:00",
                house_rules: "", listing_status: "draft", is_active: 1, room_count: 0, created_at: "2026-12-01", updated_at: "2026-12-01"
            }] };
            if (sql.startsWith("SELECT COUNT(*)::int AS count FROM rooms")) return { rows: [{ count: 0 }] };
            if (sql.startsWith("SELECT a.name FROM property_amenities")) return { rows: [] };
            if (sql.startsWith("SELECT id,file_key")) return { rows: [] };
            return { rows: [], rowCount: 1 };
        },
        async transaction(callback) {
            return callback({ query: async (sql, values = []) => {
                calls.push({ sql, values });
                if (sql.startsWith("SELECT id FROM amenities")) return { rows: [{ id: 1 }] };
                return { rows: [], rowCount: 1 };
            } });
        }
    };
}
const propertyBody = {
    name: "Mountain Lodge", propertyType: "Hotel",
    description: "A comfortable mountain lodge for travellers.",
    contactPhone: "+9779800000000", contactEmail: "stay@example.test",
    destinationId: "pokhara", municipality: "Pokhara", streetAddress: "Lakeside",
    maxGuestCapacity: 10, amenities: ["WiFi", "Breakfast"]
};

test("property validation rejects unsupported types and invalid coordinates", () => {
    assert.throws(() => parsePropertyInput({ ...propertyBody, propertyType: "Spaceship" }, {
        id: "pokhara", province: "Gandaki", district: "Kaski"
    }), /Choose a supported property type/);
    assert.throws(() => parsePropertyInput({ ...propertyBody, latitude: 91, longitude: 84 }, {
        id: "pokhara", province: "Gandaki", district: "Kaski"
    }), /valid map coordinates/);
});

test("room validation enforces occupancy and price ranges", () => {
    assert.equal(parseRoomInput({
        name: "Deluxe Double", roomType: "Double", maxAdults: 2, maxChildren: 1,
        unitCount: 3, nightlyPriceNpr: 2500, amenities: []
    }).nightlyPriceNpr, 2500);
    assert.throws(() => parseRoomInput({
        name: "Deluxe Double", roomType: "Double", maxAdults: 2, maxChildren: 0,
        unitCount: 3, nightlyPriceNpr: 0
    }), /Nightly price in NPR is out of range/);
});

test("owner property create persists metadata and amenities in one transaction", async () => {
    const db = ownerDb();
    const res = response();
    await handlePostgresOwnerProperties(req("POST", propertyBody), res, { db, env: {} },
        new URL("https://example.test/api/owner/properties"));
    assert.equal(res.status, 201);
    assert.equal(res.body.property.name, "Mountain Lodge");
    assert.ok(db.calls.some(call => call.sql.startsWith("INSERT INTO properties")));
    assert.ok(db.calls.some(call => call.sql.startsWith("DELETE FROM property_amenities")));
});

test("owner room inventory reduction is checked inside the update transaction", async () => {
    const db = ownerDb();
    db.transaction = async callback => callback({ query: async (sql, values = []) => {
        db.calls.push({ sql, values });
        if (sql.startsWith("SELECT r.* FROM rooms")) return { rows: [{
            id: "room-1", property_id: "property-1", unit_count: 3, max_adults: 2, max_children: 0
        }] };
        if (sql.startsWith("SELECT * FROM properties")) return { rows: [{ id: "property-1", max_guest_capacity: 10 }] };
        if (sql.includes("UNION ALL")) return { rows: [{ start: "2027-01-10", end: "2027-01-11" }] };
        if (sql.includes("AS booked")) return { rows: [{ booked: 3, blocked: 0 }] };
        return { rows: [], rowCount: 1 };
    } });
    await assert.rejects(
        handlePostgresOwnerProperties(req("PUT", {
            name: "Deluxe", roomType: "Double", maxAdults: 2, maxChildren: 0,
            unitCount: 2, nightlyPriceNpr: 2500, amenities: []
        }), response(), { db, env: {} }, new URL("https://example.test/api/owner/rooms/room-1")),
        /Available units cannot be reduced/
    );
});

test("owner image URLs are signed by private Supabase Storage", async () => {
    const originalFetch = global.fetch;
    let request;
    global.fetch = async (url, options) => {
        request = { url, options };
        return new Response(JSON.stringify({
            signedURL: "/object/sign/flexilodging-images/property-1/photo.jpg?token=temporary"
        }), { status: 200, headers: { "Content-Type": "application/json" } });
    };
    try {
        const url = await storageSignedUrl("property-1/photo.jpg", {
            SUPABASE_URL: "https://example.supabase.co",
            SUPABASE_SERVICE_ROLE_KEY: "server-only-test-key",
            SUPABASE_STORAGE_BUCKET: "flexilodging-images"
        });
        assert.equal(url, "https://example.supabase.co/storage/v1/object/sign/flexilodging-images/property-1/photo.jpg?token=temporary");
        assert.equal(request.options.headers.Authorization, "Bearer server-only-test-key");
    } finally {
        global.fetch = originalFetch;
    }
});
