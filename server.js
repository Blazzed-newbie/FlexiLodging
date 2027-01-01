"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = __dirname;
const envFilePath = path.join(ROOT, ".env");
if (fs.existsSync(envFilePath)) {
    if (typeof process.loadEnvFile !== "function") {
        throw new Error("This project requires Node.js 24 or newer to load its root .env file.");
    }
    process.loadEnvFile(envFilePath);
}

require("./hosting").applyHostDefaults(process.env);
const { openDatabase } = require("./database");
const { bootstrapAdmin } = require("./auth");
const { addHotels, HOTELS } = require("./hotels");
const { sendJson, sendText, readSessionUser, hasRole } = require("./api-utils");
const { handleApi } = require("./routes");
const { QR_FILE, qrSettings } = require("./qr-payments");
const { mailSettings } = require("./mailer");
const { aiStatus } = require("./routes/ai");

const databasePath = path.resolve(process.env.FLEXILODGING_DB_PATH || path.join(ROOT, "data", "flexilodging.sqlite"));
const uploadsDir = path.resolve(process.env.FLEXILODGING_UPLOAD_DIR || path.join(ROOT, "uploads"));
const uploadLimit = 4 * 1024 * 1024;
const db = openDatabase(databasePath);
bootstrapAdmin(db, process.env);
addHotels(db, process.env);
fs.mkdirSync(uploadsDir, { recursive: true });

const secureCookieByDefault = process.env.NODE_ENV === "production";
const ctx = { db, uploadsDir, secureCookie: secureCookieByDefault, env: process.env };
const STATIC_FILES = new Map([
    ["/", "index.html"], ["/index.html", "index.html"], ["/styles.css", "styles.css"], ["/app.js", "app.js"],
    ["/site-data.js", "site-data.js"], ["/destination.html", "destination.html"], ["/destination.css", "destination.css"],
    ["/destination.js", "destination.js"], ["/destination-guides.js", "destination-guides.js"],
    ["/owner.html", "owner.html"], ["/admin.html", "owner.html"], ["/owner.css", "owner.css"], ["/owner.js", "owner.js"],
    ["/payment.html", "payment.html"], ["/payment.css", "payment.css"], ["/payment.js", "payment.js"],
    ["/SOURCES.md", "SOURCES.md"]
]);
if (qrSettings(process.env)) STATIC_FILES.set("/" + QR_FILE, QR_FILE);
for (const { photo } of HOTELS) if (photo) STATIC_FILES.set("/hotel-photos/" + photo.file, path.join("hotel-photos", photo.file));
const CONTENT_TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".md": "text/markdown; charset=utf-8", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };

function safeOrigin(req) {
    const origin = req.headers.origin;
    if (!origin) return true;
    if (origin === "null") return false;
    try {
        return new URL(origin).host === req.headers.host;
    } catch {
        return false;
    }
}

function serveStatic(res, pathname) {
    const fileName = STATIC_FILES.get(pathname);
    if (!fileName) return false;
    const filePath = path.join(ROOT, fileName);
    fs.readFile(filePath, (error, data) => {
        if (error) {
            sendText(res, 404, "Not found.");
            return;
        }
        const type = CONTENT_TYPES[path.extname(fileName)] || "application/octet-stream";
        res.writeHead(200, {
            "Content-Type": type,
            "Content-Length": data.length,
            "Cache-Control": "no-cache",
            "X-Content-Type-Options": "nosniff",
            "X-Frame-Options": "DENY",
            "Referrer-Policy": "strict-origin-when-cross-origin"
        });
        res.end(data);
    });
    return true;
}

function redirectPage(res, location) {
    res.writeHead(302, { "Location": location, "Cache-Control": "no-store" });
    res.end();
}

function serveUpload(req, res, pathname) {
    const match = pathname.match(/^\/uploads\/([a-f0-9-]{36}\.(?:jpg|png|webp))$/i);
    if (!match) return false;
    const key = match[1];
    const image = db.prepare(`SELECT p.id AS property_id, p.owner_user_id, p.listing_status, p.is_active, p.deleted_at,
        op.verification_status, u.account_status AS owner_account_status, 1 AS room_enabled, pi.review_status = 'live' AS image_live
        FROM property_images pi JOIN properties p ON p.id = pi.property_id JOIN owner_profiles op ON op.user_id = p.owner_user_id
        JOIN users u ON u.id = p.owner_user_id
        WHERE pi.file_key = ?
        UNION ALL
        SELECT p.id AS property_id, p.owner_user_id, p.listing_status, p.is_active, p.deleted_at,
        op.verification_status, u.account_status AS owner_account_status, (r.enabled AND r.deleted_at IS NULL) AS room_enabled,
        (ri.review_status = 'live' AND r.review_status = 'live') AS image_live
        FROM room_images ri JOIN rooms r ON r.id = ri.room_id JOIN properties p ON p.id = r.property_id
        JOIN owner_profiles op ON op.user_id = p.owner_user_id JOIN users u ON u.id = p.owner_user_id
        WHERE ri.file_key = ? LIMIT 1`).get(key, key);
    if (!image) {
        sendText(res, 404, "Image not found.");
        return true;
    }
    const visible = image.listing_status === "published" && Boolean(image.is_active) && !image.deleted_at &&
        image.verification_status === "verified" && image.owner_account_status === "active" && Boolean(image.room_enabled) && Boolean(image.image_live);
    const sessionUser = readSessionUser(req, db);
    const hasCustomerBooking = Boolean(image.image_live && sessionUser && hasRole(sessionUser, "traveller") &&
        db.prepare("SELECT 1 FROM bookings WHERE traveller_user_id = ? AND property_id = ? LIMIT 1").get(sessionUser.id, image.property_id));
    if (!visible && !hasCustomerBooking && !(sessionUser && (hasRole(sessionUser, "admin") || (hasRole(sessionUser, "owner") && sessionUser.id === image.owner_user_id)))) {
        sendText(res, 404, "Image not found.");
        return true;
    }
    const filePath = path.join(uploadsDir, key);
    fs.readFile(filePath, (error, data) => {
        if (error) {
            sendText(res, 404, "Image not found.");
            return;
        }
        const extension = path.extname(filePath).toLowerCase();
        const contentType = extension === ".jpg" ? "image/jpeg" : extension === ".png" ? "image/png" : "image/webp";
        if (data.length > uploadLimit) {
            sendText(res, 413, "Image exceeds the supported size.");
            return;
        }
        res.writeHead(200, { "Content-Type": contentType, "Content-Length": data.length, "Cache-Control": visible ? "public, max-age=86400" : "private, no-store", "X-Content-Type-Options": "nosniff" });
        res.end(data);
    });
    return true;
}

async function handleRequest(req, res) {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    if (secureCookieByDefault) res.setHeader("Strict-Transport-Security", "max-age=31536000");
    if (req.socket.encrypted) ctx.secureCookie = true;
    let url;
    try {
        url = new URL(req.url, "http://" + (req.headers.host || "localhost"));
    } catch {
        sendJson(res, 400, { error: "Invalid request URL." });
        return;
    }
    if (url.pathname.startsWith("/api/")) {
        if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && !safeOrigin(req)) {
            sendJson(res, 403, { error: "Request origin is not allowed." });
            return;
        }
        await handleApi(req, res, ctx, url);
        return;
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
        sendText(res, 405, "Method not allowed.");
        return;
    }
    if (["/", "/index.html"].includes(url.pathname)) {
        const sessionUser = readSessionUser(req, db);
        if (sessionUser && hasRole(sessionUser, "admin")) {
            redirectPage(res, "/admin.html");
            return;
        }
    }
    if (url.pathname === "/admin.html") {
        const sessionUser = readSessionUser(req, db);
        if (!sessionUser) {
            redirectPage(res, "/");
            return;
        }
        if (!hasRole(sessionUser, "admin")) {
            redirectPage(res, "/index.html");
            return;
        }
    }
    if (url.pathname === "/owner.html") {
        const sessionUser = readSessionUser(req, db);
        if (!sessionUser) {
            redirectPage(res, "/");
            return;
        }
        if (hasRole(sessionUser, "admin")) {
            redirectPage(res, "/admin.html");
            return;
        }
        if (!hasRole(sessionUser, "owner")) {
            redirectPage(res, "/index.html");
            return;
        }
    }
    if (url.pathname === "/payment.html") {
        const sessionUser = readSessionUser(req, db);
        if (!sessionUser) {
            redirectPage(res, "/");
            return;
        }
        // Owner accounts may open the page; the booking APIs still require a traveller and say so.
        if (hasRole(sessionUser, "admin") && !hasRole(sessionUser, "traveller")) {
            redirectPage(res, "/admin.html");
            return;
        }
    }
    if (serveUpload(req, res, url.pathname)) return;
    if (serveStatic(res, url.pathname)) return;
    sendText(res, 404, "Not found.");
}

const server = http.createServer((req, res) => {
    handleRequest(req, res).catch(error => {
        console.error("Unhandled request error", error);
        if (res.headersSent) res.destroy();
        else sendJson(res, 500, { error: "An unexpected server error occurred.", code: "INTERNAL_SERVER_ERROR" });
    });
});

const port = Math.max(1, Math.min(65535, Number(process.env.PORT) || 3000));
const host = process.env.HOST || "127.0.0.1";
server.listen(port, host, () => {
    console.log(`FlexiLodging is running at http://${host}:${port}`);
    console.log(`SQLite database: ${databasePath}`);
    console.log(`Flexi AI: ${aiStatus(process.env)}`);
    console.log(`Owner workspace: http://${host}:${port}/owner.html`);
    console.log(`QR payments: ${qrSettings(process.env) ? "on" : "off; set FLEXILODGING_UPI_ID in .env and add " + QR_FILE}`);
    console.log(`Payment emails: ${mailSettings(process.env) ? "on" : "off; set SMTP_USER and SMTP_PASSWORD in .env"}`);
    if (process.env.FLEXILODGING_ADMIN_EMAIL) console.log(`Administrator workspace: http://${host}:${port}/admin.html`);
});

function shutdown() {
    server.close(() => {
        db.close();
        process.exit(0);
    });
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
