"use strict";

const { Pool } = require("pg");
const { createPostgresDatabase, postgresConfigFromEnv } = require("./postgres");
const { HttpError, sendJson, errorResponse } = require("../api-utils");
const { handlePostgresAuth } = require("../routes/postgres-auth");
const { handlePostgresPublic } = require("../routes/postgres-public");
const { handlePostgresAi } = require("../routes/postgres-ai");
const { handlePostgresOwnerCore } = require("../routes/postgres-owner-core");
const { handlePostgresOwnerProperties } = require("../routes/postgres-owner-properties");
const { handlePostgresBookings } = require("../routes/postgres-bookings");
const { handlePostgresReviews } = require("../routes/postgres-reviews");
const { handlePostgresPublicBookings } = require("../routes/postgres-public-bookings");
const { handlePostgresAdmin } = require("../routes/postgres-admin");

let runtimeContext;

function createRuntimeContext(env = process.env) {
    const config = postgresConfigFromEnv(env);
    const pool = new Pool(config);
    const db = createPostgresDatabase(pool);
    return {
        db,
        pool,
        env,
        secureCookie: true
    };
}

function getRuntimeContext() {
    if (!runtimeContext) runtimeContext = createRuntimeContext();
    return runtimeContext;
}

function requestOriginAllowed(req) {
    const origin = req.headers && req.headers.origin;
    if (!origin) return true;
    if (origin === "null") return false;
    const host = req.headers["x-forwarded-host"] || req.headers.host;
    if (!host) return false;
    try {
        return new URL(origin).host.toLowerCase() === String(host).toLowerCase();
    } catch {
        return false;
    }
}

function setSecurityHeaders(res) {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
}

async function dispatchPostgresApi(req, res, ctx, url) {
    if (req.method === "GET" && url.pathname === "/api/health") {
        try {
            await ctx.db.query("SELECT 1");
            sendJson(res, 200, { ok: true, database: "postgres" });
        } catch {
            sendJson(res, 503, { ok: false, database: "unavailable" });
        }
        return;
    }

    if (await handlePostgresAuth(req, res, ctx, url)) return;
    if (await handlePostgresPublic(req, res, ctx, url)) return;
    if (await handlePostgresAi(req, res, ctx, url)) return;
    if (await handlePostgresPublicBookings(req, res, ctx, url)) return;
    if (await handlePostgresOwnerCore(req, res, ctx, url)) return;
    if (await handlePostgresOwnerProperties(req, res, ctx, url)) return;
    if (await handlePostgresBookings(req, res, ctx, url)) return;
    if (await handlePostgresReviews(req, res, ctx, url)) return;
    if (await handlePostgresAdmin(req, res, ctx, url)) return;
    throw new HttpError(404, "API route not found.");
}

function createVercelApiHandler(options = {}) {
    const contextFactory = options.contextFactory || getRuntimeContext;
    const dispatch = options.dispatch || dispatchPostgresApi;
    return async function vercelApiHandler(req, res) {
        setSecurityHeaders(res);
        let url;
        try {
            url = new URL(req.url || "/", "https://" + (req.headers.host || "localhost"));
        } catch {
            sendJson(res, 400, { error: "Invalid request URL." });
            return;
        }
        if (!url.pathname.startsWith("/api/")) {
            sendJson(res, 404, { error: "API route not found." });
            return;
        }
        if (![ "GET", "HEAD", "OPTIONS" ].includes(req.method) && !requestOriginAllowed(req)) {
            sendJson(res, 403, { error: "Request origin is not allowed." });
            return;
        }
        try {
            const ctx = await contextFactory();
            await dispatch(req, res, ctx, url);
        } catch (error) {
            if (!res.headersSent) errorResponse(res, error);
            else if (typeof res.destroy === "function") res.destroy();
        }
    };
}

module.exports = {
    createRuntimeContext,
    getRuntimeContext,
    requestOriginAllowed,
    dispatchPostgresApi,
    createVercelApiHandler
};
