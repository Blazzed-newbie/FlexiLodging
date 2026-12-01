"use strict";

const { HttpError, sendJson } = require("../api-utils");
const { handleAuth } = require("./auth");
const { handlePublic } = require("./public");
const { handleOwner } = require("./owner");
const { handleBookings } = require("./bookings");
const { handleReviews } = require("./reviews");
const { handleAdmin } = require("./admin");
const { handleAi } = require("./ai");

async function handleApi(req, res, ctx, url) {
    try {
        if (req.method === "GET" && url.pathname === "/api/health") {
            sendJson(res, 200, { ok: true, database: "sqlite" });
            return;
        }
        if (await handleAuth(req, res, ctx, url)) return;
        if (await handlePublic(req, res, ctx, url)) return;
        if (await handleAi(req, res, ctx, url)) return;
        if (await handleOwner(req, res, ctx, url)) return;
        if (await handleBookings(req, res, ctx, url)) return;
        if (await handleReviews(req, res, ctx, url)) return;
        if (await handleAdmin(req, res, ctx, url)) return;
        throw new HttpError(404, "API route not found.");
    } catch (error) {
        const { errorResponse } = require("../api-utils");
        if (!res.headersSent) errorResponse(res, error);
        else res.destroy();
    }
}

module.exports = { handleApi };
