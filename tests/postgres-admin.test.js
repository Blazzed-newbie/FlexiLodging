"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { handlePostgresAdmin } = require("../routes/postgres-admin");
const { tokenHash } = require("../api-utils");

function response() {
    return { status: null, body: null, headers: null, writeHead(status, headers) { this.status = status; this.headers = headers; }, end(body) { this.body = JSON.parse(Buffer.from(body).toString("utf8")); } };
}
function request(method, body) {
    const raw = Buffer.from(JSON.stringify(body || {}));
    return {
        method, headers: { cookie: "flexilodging_session=admin-session" },
        on(event, callback) {
            if (event === "data") queueMicrotask(() => callback(raw));
            if (event === "end") queueMicrotask(callback);
            return this;
        }
    };
}
function adminDb() {
    const calls = [];
    const db = {
        calls,
        async query(sql, values = []) {
            calls.push({ sql, values });
            if (sql.includes("FROM sessions s")) return { rows: [{
                id: "admin-1", fullName: "Admin", email: "admin@example.test", phone: "",
                role: "admin", accountStatus: "active"
            }] };
            if (sql.includes("SELECT role FROM user_roles")) return { rows: [{ role: "admin" }] };
            if (sql.startsWith("SELECT COUNT(*)::int AS count FROM users")) return { rows: [{ count: 0 }] };
            if (sql.startsWith("SELECT u.id,u.full_name")) return { rows: [{ id: "owner-1", fullName: "Owner", email: "owner@example.test", accountStatus: "active", businessName: "Lodge", verificationStatus: "pending" }] };
            if (sql.startsWith("SELECT password_hash")) return { rows: [] };
            return { rows: [], rowCount: 1 };
        },
        async transaction(callback) {
            return callback({ query: async (sql, values = []) => {
                calls.push({ sql, values });
                if (sql.startsWith("SELECT u.id,u.full_name AS name")) return { rows: [{ id: "owner-1", name: "Owner" }] };
                return { rows: [], rowCount: 1 };
            } });
        }
    };
    return db;
}

test("administrator owner verification is transactional and audited", async () => {
    const db = adminDb();
    const res = response();
    await handlePostgresAdmin(
        request("POST", { status: "verified", note: "Documents checked" }),
        res, { db }, new URL("https://example.test/api/admin/owners/owner-1/verification")
    );
    assert.equal(res.status, 200);
    assert.equal(res.body.verificationStatus, "verified");
    assert.ok(db.calls.some(call => call.sql.includes("FOR UPDATE OF op")));
    assert.ok(db.calls.some(call => call.sql.startsWith("INSERT INTO admin_activity")));
});

test("administrator user status rejects invalid status before writing", async () => {
    const db = adminDb();
    await assert.rejects(
        handlePostgresAdmin(
            request("POST", { status: "deleted" }),
            response(), { db }, new URL("https://example.test/api/admin/users/user-2/status")
        ),
        /Choose active or suspended/
    );
    assert.equal(db.calls.some(call => call.sql.startsWith("UPDATE users SET account_status")), false);
});

test("administrator overview is protected by the admin session", async () => {
    const db = adminDb();
    const res = response();
    await handlePostgresAdmin(
        request("GET"), res, { db }, new URL("https://example.test/api/admin/overview")
    );
    assert.equal(res.status, 200);
    assert.equal(res.body.administrator.id, "admin-1");
    assert.equal(db.calls[0].values[0], tokenHash("admin-session"));
});
