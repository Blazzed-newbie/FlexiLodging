"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { postgresConfigFromEnv } = require("../database/postgres");
const { requestOriginAllowed, createVercelApiHandler } = require("../database/vercel-runtime");

function response() {
    return {
        status: null, headers: {}, body: null, headersSent: false,
        setHeader(name, value) { this.headers[name] = value; },
        writeHead(status, headers = {}) { this.status = status; Object.assign(this.headers, headers); this.headersSent = true; },
        end(body) { this.body = body ? JSON.parse(Buffer.from(body).toString("utf8")) : null; }
    };
}

test("PostgreSQL config accepts DATABASE_URL or POSTGRES_URL and keeps a small pool", () => {
    const config = postgresConfigFromEnv({ POSTGRES_URL: "postgresql://example.invalid/db" });
    assert.equal(config.connectionString, "postgresql://example.invalid/db");
    assert.equal(config.max, 1);
    assert.equal(config.ssl.rejectUnauthorized, true);
    assert.equal(config.allowExitOnIdle, true);
    assert.throws(() => postgresConfigFromEnv({}), /DATABASE_URL is not configured/);
});

test("API origin guard permits same-host and rejects cross-origin mutations", () => {
    assert.equal(requestOriginAllowed({ headers: { host: "flexi-lodging.vercel.app", origin: "https://flexi-lodging.vercel.app" } }), true);
    assert.equal(requestOriginAllowed({ headers: { host: "flexi-lodging.vercel.app", origin: "https://attacker.example" } }), false);
    assert.equal(requestOriginAllowed({ headers: { host: "flexi-lodging.vercel.app", origin: "null" } }), false);
    assert.equal(requestOriginAllowed({ headers: { host: "flexi-lodging.vercel.app" } }), true);
});

test("Vercel API handler dispatches health checks without exposing database details", async () => {
    const res = response();
    const handler = createVercelApiHandler({
        contextFactory: async () => ({ db: { query: async sql => {
            assert.equal(sql, "SELECT 1");
            return { rows: [{ "?column?": 1 }] };
        } } })
    });
    await handler({ method: "GET", url: "/api/health", headers: { host: "example.test" } }, res);
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { ok: true, database: "postgres" });
    assert.equal(res.headers["X-Frame-Options"], "DENY");
});

test("Vercel API handler blocks cross-origin state-changing requests", async () => {
    const res = response();
    let invoked = false;
    const handler = createVercelApiHandler({
        contextFactory: async () => ({}),
        dispatch: async () => { invoked = true; }
    });
    await handler({
        method: "POST", url: "/api/auth/login",
        headers: { host: "example.test", origin: "https://attacker.example" }
    }, res);
    assert.equal(res.status, 403);
    assert.equal(invoked, false);
});


test("Vercel config preserves root and administrator workspace static routes", () => {
    const root = path.join(__dirname, "..");
    const config = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
    assert.ok(config.rewrites.some(rule => rule.source === "/" && rule.destination === "/index.html"));
    assert.ok(config.rewrites.some(rule => rule.source === "/admin.html" && rule.destination === "/owner.html"));
    assert.ok(fs.existsSync(path.join(root, "api", "[...path].js")));
});
