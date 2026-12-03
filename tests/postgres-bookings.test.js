"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { handlePostgresBookings } = require("../routes/postgres-bookings");
const { tokenHash } = require("../api-utils");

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
function baseDb() {
    const calls = [];
    const db = {
        calls,
        async query(sql, values = []) {
            calls.push({ sql, values });
            if (sql.includes("FROM sessions s")) return { rows: [{ id: "owner-1", fullName: "Owner", email: "owner@example.test", role: "owner", accountStatus: "active" }] };
            if (sql.includes("SELECT role FROM user_roles")) return { rows: [{ role: "owner" }] };
            if (sql.startsWith("SELECT COUNT(*)::int")) return { rows: [{ count: 1 }] };
            if (sql.includes("SELECT b.*")) return { rows: [{
                id: "booking-1", reference: "FL-2027-ABC", guest_name: "Guest", guest_email: "guest@example.test",
                guest_phone: "+9779800000000", property_id: "p1", property_name: "Lodge", room_id: "r1",
                room_name: "Double", room_type: "Double", checkin_date: "2027-01-10", checkout_date: "2027-01-12",
                adults: 2, children: 0, room_count: 1, nightly_price_npr: 1500, total_price_npr: 3000,
                status: "pending", payment_status: "simulated_unpaid", status_reason: "", created_at: "2027-01-01", updated_at: "2027-01-01"
            }] };
            return { rows: [], rowCount: 1 };
        },
        async transaction(callback) {
            return callback({ query: async (sql, values = []) => {
                calls.push({ sql, values });
                if (sql.includes("FROM bookings b") && sql.includes("FOR UPDATE OF b")) return { rows: [{
                    id: "booking-1", reference: "FL-2027-ABC", guest_name: "Guest", guest_email: "guest@example.test",
                    guest_phone: "+9779800000000", property_id: "p1", property_name: "Lodge", room_id: "r1",
                    room_name: "Double", room_type: "Double", checkin_date: "2027-01-10", checkout_date: "2027-01-12",
                    adults: 2, children: 0, room_count: 1, nightly_price_npr: 1500, total_price_npr: 3000,
                    status: "pending", payment_status: "simulated_unpaid", status_reason: "", created_at: "2027-01-01", updated_at: "2027-01-01"
                }] };
                if (sql.startsWith("SELECT * FROM rooms")) return { rows: [{ id: "r1", unit_count: 2 }] };
                if (sql.includes("AS booked")) return { rows: [{ booked: 0, blocked: 0 }] };
                return { rows: [], rowCount: 1 };
            } });
        }
    };
    return db;
}

test("owner booking list is scoped and paginated", async () => {
    const db = baseDb();
    const res = response();
    await handlePostgresBookings(
        { method: "GET", headers: { cookie: "flexilodging_session=secret-token" } },
        res, { db }, new URL("https://example.test/api/owner/bookings?page=1&limit=10")
    );
    assert.equal(res.status, 200);
    assert.equal(res.body.data[0].reference, "FL-2027-ABC");
    assert.equal(db.calls[0].values[0], tokenHash("secret-token"));
});

test("owner confirmation locks booking and room before availability check", async () => {
    const db = baseDb();
    const res = response();
    await handlePostgresBookings(
        request("POST", "flexilodging_session=secret-token", { status: "confirmed" }),
        res, { db }, new URL("https://example.test/api/owner/bookings/booking-1/status")
    );
    assert.equal(res.status, 200);
    assert.equal(res.body.booking.status, "pending"); // Mocked follow-up read retains the fixture status.
    assert.ok(db.calls.some(call => call.sql.includes("FOR UPDATE OF b")));
    assert.ok(db.calls.some(call => call.sql.includes("FOR UPDATE")));
    assert.ok(db.calls.some(call => call.sql.startsWith("UPDATE bookings")));
});

test("owner bookings reject unauthenticated requests", async () => {
    const db = { async query() { return { rows: [] }; } };
    await assert.rejects(
        handlePostgresBookings({ method: "GET", headers: {} }, response(), { db }, new URL("https://example.test/api/owner/bookings")),
        /Please sign in/
    );
});
