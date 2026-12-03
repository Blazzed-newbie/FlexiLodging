"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { createPostgresDatabase, postgresConfigFromEnv } = require("../database/postgres");

function makePool() {
    const calls = [];
    let released = 0;
    let ended = 0;
    const client = {
        async query(text, values) {
            calls.push({ text, values });
            if (text === "SELECT fail") throw new Error("query failed");
            return { rows: [{ ok: true }] };
        },
        release() { released++; }
    };
    return {
        calls,
        get released() { return released; },
        get ended() { return ended; },
        async query(text, values) {
            calls.push({ text, values });
            return { rows: [{ ok: true }] };
        },
        async connect() { return client; },
        async end() { ended++; }
    };
}

test("adapter runs parameterized queries through the pool", async () => {
    const pool = makePool();
    const db = createPostgresDatabase(pool);
    const result = await db.query("SELECT $1::int AS value", [7]);
    assert.deepEqual(result.rows, [{ ok: true }]);
    assert.deepEqual(pool.calls[0], { text: "SELECT $1::int AS value", values: [7] });
});

test("transaction commits and releases its client", async () => {
    const pool = makePool();
    const db = createPostgresDatabase(pool);
    const result = await db.transaction(async tx => {
        await tx.query("INSERT INTO example(id) VALUES ($1)", ["a"]);
        return "saved";
    });
    assert.equal(result, "saved");
    assert.deepEqual(pool.calls.map(call => call.text), [
        "BEGIN",
        "INSERT INTO example(id) VALUES ($1)",
        "COMMIT"
    ]);
    assert.equal(pool.released, 1);
});

test("transaction rolls back on failure and releases its client", async () => {
    const pool = makePool();
    const db = createPostgresDatabase(pool);
    await assert.rejects(
        db.transaction(async tx => {
            await tx.query("SELECT fail");
        }),
        /query failed/
    );
    assert.deepEqual(pool.calls.map(call => call.text), ["BEGIN", "SELECT fail", "ROLLBACK"]);
    assert.equal(pool.released, 1);
});

test("adapter rejects use after close", async () => {
    const pool = makePool();
    const db = createPostgresDatabase(pool);
    await db.close();
    await db.close();
    assert.equal(pool.ended, 1);
    await assert.rejects(db.query("SELECT 1"), /closed/);
});

test("database config requires DATABASE_URL and keeps TLS verification enabled", () => {
    assert.throws(() => postgresConfigFromEnv({}), /DATABASE_URL/);
    const config = postgresConfigFromEnv({ DATABASE_URL: "postgres://example", NODE_ENV: "production" });
    assert.deepEqual(config.ssl, { rejectUnauthorized: true });
    assert.equal(config.connectionString, "postgres://example");
});
