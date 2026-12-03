"use strict";

/**
 * PostgreSQL connection/transaction boundary for the Vercel migration.
 *
 * This module accepts a Pool-like object instead of importing a driver or
 * opening a connection at module load time. The application can inject a
 * pg.Pool (or compatible test double) after configuration is supplied.
 * No database is contacted by importing this file.
 *
 * IMPORTANT: Existing route modules still use synchronous SQLite statements.
 * This adapter is only the first async foundation; routes must be migrated
 * before it can replace database.js.
 */

function createPostgresDatabase(pool) {
    if (!pool || typeof pool.query !== "function" || typeof pool.connect !== "function") {
        throw new TypeError("A PostgreSQL Pool-compatible object is required.");
    }

    let closed = false;

    function assertOpen() {
        if (closed) throw new Error("The PostgreSQL database adapter is closed.");
    }

    async function query(text, values = []) {
        assertOpen();
        if (typeof text !== "string" || !text.trim()) {
            throw new TypeError("SQL query text must be a non-empty string.");
        }
        if (!Array.isArray(values)) {
            throw new TypeError("SQL query values must be an array.");
        }
        return pool.query(text, values);
    }

    async function transaction(callback) {
        assertOpen();
        if (typeof callback !== "function") {
            throw new TypeError("Transaction callback must be a function.");
        }

        const client = await pool.connect();
        let began = false;
        try {
            await client.query("BEGIN");
            began = true;
            const result = await callback({
                query: (text, values = []) => {
                    if (typeof text !== "string" || !text.trim()) {
                        throw new TypeError("SQL query text must be a non-empty string.");
                    }
                    if (!Array.isArray(values)) {
                        throw new TypeError("SQL query values must be an array.");
                    }
                    return client.query(text, values);
                }
            });
            await client.query("COMMIT");
            began = false;
            return result;
        } catch (error) {
            if (began) {
                try {
                    await client.query("ROLLBACK");
                } catch (rollbackError) {
                    error.rollbackError = rollbackError;
                }
            }
            throw error;
        } finally {
            client.release();
        }
    }

    async function close() {
        if (closed) return;
        closed = true;
        if (typeof pool.end === "function") await pool.end();
    }

    return Object.freeze({ query, transaction, close });
}

function postgresConfigFromEnv(env = process.env) {
    const connectionString = typeof env.DATABASE_URL === "string" && env.DATABASE_URL.trim()
        ? env.DATABASE_URL.trim()
        : typeof env.POSTGRES_URL === "string" ? env.POSTGRES_URL.trim() : "";
    if (!connectionString) {
        throw new Error("DATABASE_URL is not configured. Set it in the deployment environment; never commit it.");
    }
    return {
        connectionString,
        // Keep TLS certificate verification enabled for hosted PostgreSQL.
        ssl: env.PGSSLMODE === "disable" ? false : { rejectUnauthorized: true },
        // Vercel instances are short-lived; Supabase transaction-pooler mode is recommended.
        // Keep one client per warm function instance and avoid session-scoped prepared statements.
        max: 1,
        idleTimeoutMillis: 10000,
        connectionTimeoutMillis: 8000,
        allowExitOnIdle: true
    };
}

module.exports = { createPostgresDatabase, postgresConfigFromEnv };
