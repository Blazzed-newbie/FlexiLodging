"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { handlePostgresPublicBookings, eachNight } = require("../routes/postgres-public-bookings");

function response() {
    return { status: null, body: null, writeHead(status) { this.status = status; }, end(body) { this.body = JSON.parse(Buffer.from(body).toString("utf8")); } };
}

function request(method, cookie, body) {
    const raw = Buffer.from(JSON.stringify(body || {}));
    return {
        method, headers: cookie ? { cookie } : {},
        on(event, callback) {
            if (event === "data") queueMicrotask(() => callback(raw));
            if (event === "end") queueMicrotask(callback);
            return this;
        }
    };
}

test("eachNight enumerates check-in inclusive and check-out exclusive dates", () => {
    const dates = [];
    eachNight("2027-01-01", "2027-01-04", date => dates.push(date));
    assert.deepEqual(dates, ["2027-01-01", "2027-01-02", "2027-01-03"]);
});

test("public booking locks room inventory before checking and inserting", async () => {
    const calls = [];
    const db = {
        async query(sql, values = []) {
            calls.push({ sql, values });
            if (sql.includes("FROM sessions s")) return { rows: [] };
            if (sql.startsWith("SELECT r.*")) return { rows: [{
                id: "room-1", property_id: "property-1", listing_status: "published", is_active: 1,
                property_deleted: null, max_guest_capacity: 4, verification_status: "verified",
                owner_account_status: "active", max_adults: 2, max_children: 2,
                unit_count: 3, nightly_price_npr: 1500
            }] };
            if (sql.includes("AS booked")) return { rows: [{ booked: 0, blocked: 0 }] };
            return { rows: [], rowCount: 1 };
        },
        async transaction(callback) {
            return callback({ query: async (sql, values = []) => {
                calls.push({ sql, values });
                if (sql.startsWith("SELECT r.*")) return { rows: [{
                    id: "room-1", property_id: "property-1", listing_status: "published", is_active: 1,
                    property_deleted: null, max_guest_capacity: 4, verification_status: "verified",
                    owner_account_status: "active", max_adults: 2, max_children: 2,
                    unit_count: 3, nightly_price_npr: 1500
                }] };
                if (sql.includes("AS booked")) return { rows: [{ booked: 0, blocked: 0 }] };
                return { rows: [], rowCount: 1 };
            } });
        }
    };
    const res = response();
    await handlePostgresPublicBookings(
        request("POST", "", { roomId: "room-1", checkinDate: "2027-01-10", checkoutDate: "2027-01-12", adults: 2, children: 0, roomCount: 1, guestName: "Guest Test", guestEmail: "guest@example.test", guestPhone: "+9779800000000" }),
        res, { db }, new URL("https://example.test/api/public/bookings")
    );
    assert.equal(res.status, 201);
    assert.equal(res.body.booking.totalPriceNpr, 3000);
    const lock = calls.find(call => call.sql.startsWith("SELECT r.*"));
    assert.match(lock.sql, /FOR UPDATE OF r/);
    assert.equal(calls.some(call => call.sql.startsWith("INSERT INTO bookings")), true);
    assert.equal(calls.some(call => call.sql.startsWith("INSERT INTO payment_records")), true);
});

test("public booking rejects an invalid date range before database access", async () => {
    const db = { async query() { throw new Error("unexpected query"); } };
    await assert.rejects(
        handlePostgresPublicBookings(
            request("POST", "", { roomId: "room-1", checkinDate: "2027-01-11", checkoutDate: "2027-01-10", adults: 1, roomCount: 1, guestName: "Guest Test", guestEmail: "guest@example.test", guestPhone: "+9779800000000" }),
            response(), { db }, new URL("https://example.test/api/public/bookings")
        ),
        /Check-out must be after check-in/
    );
});
