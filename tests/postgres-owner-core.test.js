"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { handlePostgresOwnerCore } = require("../routes/postgres-owner-core");
const { tokenHash } = require("../api-utils");

function response() {
    return { status: null, body: null, headers: null, writeHead(status, headers) { this.status = status; this.headers = headers; }, end(body) { this.body = JSON.parse(Buffer.from(body).toString("utf8")); } };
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
function dbMock() {
    const calls = [];
    return {
        calls,
        async query(sql, values = []) {
            calls.push({ sql, values });
            if (sql.includes("FROM sessions s")) return { rows: [{
                id: "owner-1", fullName: "Owner", email: "owner@example.test", phone: "+9779800000000",
                role: "owner", accountStatus: "active", businessName: "Lodge", verificationStatus: "verified"
            }] };
            if (sql.includes("SELECT role FROM user_roles")) return { rows: [{ role: "owner" }] };
            if (sql.includes("AS properties")) return { rows: [{
                properties: 1, rooms: 2, bookings: 3, pending: 1, confirmed: 1, completed: 1,
                rejected: 0, cancelled: 0, estimated_revenue_npr: "4000"
            }] };
            if (sql.includes('AS "bookingCount"')) return { rows: [{ bookingCount: 3, estimatedValueNpr: "4000", simulatedRecordedNpr: "0" }] };
            if (sql.includes("SELECT password_hash")) return { rows: [] };
            return { rows: [] };
        },
        async transaction(callback) {
            return callback({ query: async (sql, values = []) => {
                calls.push({ sql, values });
                return { rows: [], rowCount: 1 };
            } });
        }
    };
}

test("owner dashboard returns scoped metrics and estimated revenue disclaimer", async () => {
    const db = dbMock();
    const res = response();
    await handlePostgresOwnerCore(req("GET"), res, { db }, new URL("https://example.test/api/owner/dashboard"));
    assert.equal(res.status, 200);
    assert.equal(res.body.counts.properties, 1);
    assert.match(res.body.revenueNote, /Payments are simulated/);
    assert.equal(db.calls[0].values[0], tokenHash("owner-session"));
});

test("owner profile rejects duplicate email and does not leak SQL errors", async () => {
    const db = dbMock();
    db.transaction = async callback => callback({ query: async (sql, values) => {
        db.calls.push({ sql, values });
        const error = new Error("duplicate");
        error.code = "23505";
        throw error;
    } });
    await assert.rejects(
        handlePostgresOwnerCore(req("POST", {
            fullName: "Owner Name", email: "taken@example.test", phone: "+9779800000000", businessName: "Lodge"
        }), response(), { db }, new URL("https://example.test/api/owner/profile")),
        /That email is already used/
    );
});

test("owner password endpoint is scoped behind owner session", async () => {
    const db = { async query(sql) {
        if (sql.includes("FROM sessions s")) return { rows: [{
            id: "owner-1", fullName: "Owner", email: "owner@example.test", phone: "+9779800000000",
            role: "owner", accountStatus: "active"
        }] };
        if (sql.includes("SELECT role FROM user_roles")) return { rows: [{ role: "owner" }] };
        if (sql.includes("SELECT password_hash")) return { rows: [] };
        return { rows: [] };
    } };
    await assert.rejects(
        handlePostgresOwnerCore(req("POST", { currentPassword: "current-password", newPassword: "New-Password-123" }),
            response(), { db }, new URL("https://example.test/api/owner/password")),
        /Current password is incorrect/
    );
});
