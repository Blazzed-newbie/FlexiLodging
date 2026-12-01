"use strict";

const crypto = require("node:crypto");

class HttpError extends Error {
    constructor(status, message, details) {
        super(message);
        this.status = status;
        this.details = details || null;
    }
}

function nowIso() {
    return new Date().toISOString();
}

function sendJson(res, status, value, extraHeaders) {
    const body = Buffer.from(JSON.stringify(value));
    res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Length": body.length,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        ...extraHeaders
    });
    res.end(body);
}

function sendText(res, status, value, contentType) {
    const body = Buffer.from(value);
    res.writeHead(status, {
        "Content-Type": contentType || "text/plain; charset=utf-8",
        "Content-Length": body.length,
        "X-Content-Type-Options": "nosniff"
    });
    res.end(body);
}

function readJson(req, limitBytes) {
    const maxBytes = limitBytes || 2 * 1024 * 1024;
    return new Promise((resolve, reject) => {
        const chunks = [];
        let size = 0;
        let tooLarge = false;
        req.on("data", chunk => {
            if (tooLarge) return;
            size += chunk.length;
            if (size > maxBytes) {
                tooLarge = true;
                chunks.length = 0;
                return;
            }
            chunks.push(chunk);
        });
        req.on("end", () => {
            if (tooLarge) {
                reject(new HttpError(413, "Request body is too large."));
                return;
            }
            try {
                const raw = Buffer.concat(chunks).toString("utf8");
                resolve(raw ? JSON.parse(raw) : {});
            } catch {
                reject(new HttpError(400, "Request body must contain valid JSON."));
            }
        });
        req.on("error", reject);
    });
}

function cookieValue(req, key) {
    const raw = req.headers.cookie || "";
    for (const entry of raw.split(";")) {
        const [name, ...rest] = entry.trim().split("=");
        if (name === key) return decodeURIComponent(rest.join("="));
    }
    return "";
}

function sessionCookie(token, secure) {
    const flags = ["flexilodging_session=" + encodeURIComponent(token), "Path=/", "HttpOnly", "SameSite=Strict", "Max-Age=604800"];
    if (secure) flags.push("Secure");
    return flags.join("; ");
}

function clearSessionCookie(secure) {
    const flags = ["flexilodging_session=", "Path=/", "HttpOnly", "SameSite=Strict", "Max-Age=0"];
    if (secure) flags.push("Secure");
    return flags.join("; ");
}

function tokenHash(token) {
    return crypto.createHash("sha256").update(token).digest("hex");
}

function hasRole(user, role) {
    if (!user) return false;
    return Array.isArray(user.roles) ? user.roles.includes(role) : user.role === role;
}

function readSessionUser(req, db) {
    const token = cookieValue(req, "flexilodging_session");
    if (!token || token.length > 200) return null;
    const user = db.prepare(`
        SELECT u.id, u.full_name AS fullName, u.email, u.phone, u.role, u.account_status AS accountStatus,
                op.business_name AS businessName, op.verification_status AS verificationStatus,
                op.verification_note AS verificationNote
        FROM sessions s JOIN users u ON u.id = s.user_id
        LEFT JOIN owner_profiles op ON op.user_id = u.id
        WHERE s.token_hash = ? AND s.expires_at > ?
    `).get(tokenHash(token), Date.now());
    if (!user || user.accountStatus !== "active") return null;
    const roleRows = db.prepare("SELECT role FROM user_roles WHERE user_id = ? ORDER BY CASE role WHEN 'admin' THEN 0 WHEN 'owner' THEN 1 ELSE 2 END").all(user.id);
    user.roles = roleRows.length ? roleRows.map(row => row.role) : [user.role];
    user.isOwner = hasRole(user, "owner");
    user.isAdmin = hasRole(user, "admin");
    user.isTraveller = hasRole(user, "traveller");
    return user;
}

function requireRole(req, db, roles) {
    const user = readSessionUser(req, db);
    if (!user) throw new HttpError(401, "Please sign in to continue.");
    if (!roles.some(role => hasRole(user, role))) throw new HttpError(403, "You do not have permission to do that.");
    return user;
}

function requiredString(value, label, maxLength, minLength) {
    if (typeof value !== "string") throw new HttpError(400, label + " is required.");
    const result = value.trim();
    if (result.length < (minLength || 1) || result.length > maxLength) {
        throw new HttpError(400, label + " must be between " + (minLength || 1) + " and " + maxLength + " characters.");
    }
    return result;
}

function optionalString(value, label, maxLength) {
    if (value == null || value === "") return "";
    return requiredString(value, label, maxLength, 0);
}

function validEmail(value) {
    const email = requiredString(value, "Email", 254).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "Enter a valid email address.");
    return email;
}

function validPhone(value) {
    const phone = requiredString(value, "Phone number", 30, 7);
    if (!/^[+()\-\s\d.]+$/.test(phone) || phone.replace(/\D/g, "").length < 7) {
        throw new HttpError(400, "Enter a valid phone number.");
    }
    return phone;
}

function parsePage(query) {
    const page = Math.max(1, Math.floor(Number(query.get("page")) || 1));
    const limit = Math.min(100, Math.max(1, Math.floor(Number(query.get("limit")) || 20)));
    return { page, limit, offset: (page - 1) * limit };
}

function asInteger(value, label, min, max) {
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed < min || parsed > max) throw new HttpError(400, label + " is out of range.");
    return parsed;
}

function validDate(value, label) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new HttpError(400, label + " must be a valid date.");
    const date = new Date(value + "T00:00:00.000Z");
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new HttpError(400, label + " must be a valid date.");
    return value;
}

function parseJsonArray(value, label, maxItems) {
    if (value == null) return [];
    if (!Array.isArray(value) || value.length > maxItems) throw new HttpError(400, label + " must be a list with at most " + maxItems + " items.");
    return value;
}

function errorResponse(res, error) {
    const status = Number.isInteger(error.status) ? error.status : 500;
    if (status >= 500) {
        if (error.exposeMessage) console.error("Handled service error", status);
        else console.error(error);
    }
    const message = status >= 500 && !error.exposeMessage ? "An unexpected server error occurred." : error.message;
    const code = error.publicCode || (status === 400 ? "INVALID_REQUEST" :
        status === 401 ? "UNAUTHENTICATED" : status === 403 ? "FORBIDDEN" :
            status === 404 ? "NOT_FOUND" : status === 405 ? "METHOD_NOT_ALLOWED" : status === 429 ? "RATE_LIMITED" :
                status >= 500 ? "INTERNAL_SERVER_ERROR" : "REQUEST_FAILED");
    sendJson(res, status, { error: message, code, details: error.details || undefined });
}

module.exports = {
    HttpError, nowIso, sendJson, sendText, readJson, cookieValue, sessionCookie, clearSessionCookie, tokenHash,
    readSessionUser, hasRole, requireRole, requiredString, optionalString, validEmail, validPhone, parsePage,
    asInteger, validDate, parseJsonArray, errorResponse
};
