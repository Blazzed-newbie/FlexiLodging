"use strict";

const crypto = require("node:crypto");
const { transaction } = require("../database");
const { hashPassword, verifyPassword, createSession } = require("../auth");
const {
    HttpError, nowIso, sendJson, readJson, sessionCookie, clearSessionCookie, tokenHash,
    readSessionUser, hasRole, requiredString, validEmail, validPhone, cookieValue, clientAddress
} = require("../api-utils");

const loginAttempts = new Map();
const MAX_ATTEMPTS = 12;
const WINDOW_MS = 15 * 60 * 1000;
const registrations = new Map();
// High enough for a whole class on one college network.
const MAX_REGISTRATIONS = 40;
const REGISTRATION_WINDOW_MS = 60 * 60 * 1000;

// Public site only: stops one visitor from filling the database with accounts.
function limitRegistrations(req, env) {
    if (!env || env.NODE_ENV !== "production") return;
    const now = Date.now();
    for (const [key, record] of registrations) if (now - record.startedAt >= REGISTRATION_WINDOW_MS) registrations.delete(key);
    const address = clientAddress(req, env);
    const record = registrations.get(address) || { startedAt: now, count: 0 };
    if (record.count >= MAX_REGISTRATIONS) throw new HttpError(429, "Too many new accounts from this network. Please try again in an hour.");
    record.count++;
    registrations.set(address, record);
}

function clientKey(req, email, env) {
    return clientAddress(req, env) + ":" + String(email || "").toLowerCase();
}

function recordFailedLogin(key) {
    const now = Date.now();
    const current = loginAttempts.get(key);
    if (current && now - current.startedAt < WINDOW_MS) current.count++;
    else loginAttempts.set(key, { startedAt: now, count: 1 });
    if (loginAttempts.size > 2000) {
        for (const [storedKey, record] of loginAttempts) if (now - record.startedAt >= WINDOW_MS) loginAttempts.delete(storedKey);
    }
}

function publicUser(user) {
    if (!user) return null;
    return {
        id: user.id, fullName: user.fullName, email: user.email, phone: user.phone, role: user.role,
        roles: Array.isArray(user.roles) ? user.roles : [user.role],
        isTraveller: hasRole(user, "traveller"), isOwner: hasRole(user, "owner"), isAdmin: hasRole(user, "admin"),
        accountStatus: user.accountStatus || "active",
        businessName: user.businessName || "", verificationStatus: user.verificationStatus || null,
        verificationNote: user.verificationNote || ""
    };
}

async function handleAuth(req, res, ctx, url) {
    const { db, secureCookie } = ctx;
    if (req.method === "GET" && url.pathname === "/api/auth/me") {
        sendJson(res, 200, { user: publicUser(readSessionUser(req, db)) });
        return true;
    }

    if (req.method === "POST" && ["/api/auth/register-owner", "/api/auth/register-traveller"].includes(url.pathname)) {
        limitRegistrations(req, ctx.env);
        const body = await readJson(req);
        const fullName = requiredString(body.fullName, "Full name", 100, 2);
        const email = validEmail(body.email);
        const phone = validPhone(body.phone);
        const password = typeof body.password === "string" ? body.password : "";
        if (password.length < 10 || password.length > 200) throw new HttpError(400, "Password must be between 10 and 200 characters.");
        if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) throw new HttpError(400, "Password must contain at least one letter and one number.");
        const role = url.pathname.endsWith("register-owner") ? "owner" : "traveller";
        const businessName = body.businessName == null ? "" : requiredString(body.businessName, "Business name", 120, 2);
        const id = crypto.randomUUID();
        const timestamp = nowIso();
        let token;
        try {
            transaction(db, () => {
                db.prepare("INSERT INTO users (id, full_name, email, phone, password_hash, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
                    .run(id, fullName, email, phone, hashPassword(password), role, timestamp, timestamp);
                db.prepare("INSERT INTO user_roles (user_id, role, created_at) VALUES (?, ?, ?)").run(id, role, timestamp);
                if (role === "owner") {
                    db.prepare("INSERT INTO owner_profiles (user_id, business_name, verification_status, updated_at) VALUES (?, ?, 'pending', ?)")
                        .run(id, businessName, timestamp);
                }
                token = createSession(db, id);
            });
        } catch (error) {
            if (String(error.message).includes("users.email")) throw new HttpError(409, "An account with this email already exists.");
            throw error;
        }
        const user = readSessionUser({ headers: { cookie: "flexilodging_session=" + token } }, db);
        sendJson(res, 201, { user: publicUser(user) }, { "Set-Cookie": sessionCookie(token, secureCookie) });
        return true;
    }

    if (req.method === "POST" && url.pathname === "/api/auth/become-owner") {
        const currentUser = readSessionUser(req, db);
        if (!currentUser) throw new HttpError(401, "Please sign in before becoming a host.");
        if (hasRole(currentUser, "owner")) {
            sendJson(res, 200, { user: publicUser(currentUser), alreadyOwner: true });
            return true;
        }
        if (hasRole(currentUser, "admin")) throw new HttpError(403, "Administrator accounts cannot be converted through host onboarding.");
        const body = await readJson(req);
        const businessName = requiredString(body.businessName, "Business name", 120, 2);
        const timestamp = nowIso();
        transaction(db, () => {
            db.prepare("INSERT OR IGNORE INTO user_roles (user_id, role, created_at) VALUES (?, 'owner', ?)").run(currentUser.id, timestamp);
            db.prepare("UPDATE users SET role = 'owner', updated_at = ? WHERE id = ?").run(timestamp, currentUser.id);
            const profile = db.prepare("SELECT user_id FROM owner_profiles WHERE user_id = ?").get(currentUser.id);
            if (profile) {
                db.prepare("UPDATE owner_profiles SET business_name = ?, updated_at = ? WHERE user_id = ?")
                    .run(businessName, timestamp, currentUser.id);
            } else {
                db.prepare("INSERT INTO owner_profiles (user_id, business_name, verification_status, updated_at) VALUES (?, ?, 'pending', ?)")
                    .run(currentUser.id, businessName, timestamp);
            }
        });
        const user = readSessionUser(req, db);
        sendJson(res, 200, {
            user: publicUser(user),
            ownerCreated: true,
            verificationStatus: user.verificationStatus || "pending",
            message: "Owner access is ready. Verification is pending administrator review."
        });
        return true;
    }

    if (req.method === "POST" && ["/api/auth/login", "/api/auth/admin-login"].includes(url.pathname)) {
        const adminOnly = url.pathname === "/api/auth/admin-login";
        const body = await readJson(req);
        const email = validEmail(body.email);
        const key = clientKey(req, email, ctx.env);
        const current = loginAttempts.get(key);
        if (current && Date.now() - current.startedAt < WINDOW_MS && current.count >= MAX_ATTEMPTS) {
            throw new HttpError(429, "Too many sign-in attempts. Please wait 15 minutes and try again.");
        }
        const account = db.prepare(`
            SELECT u.id, u.password_hash, u.account_status,
                EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role = 'admin') AS is_admin,
                u.role AS primary_role
            FROM users u WHERE u.email = ? COLLATE NOCASE
        `).get(email);
        const password = typeof body.password === "string" ? body.password : "";
        if (!account || !verifyPassword(password, account.password_hash)) {
            recordFailedLogin(key);
            throw new HttpError(401, adminOnly ? "Administrator ID or password is incorrect." : "Email or password is incorrect.");
        }
        if (adminOnly && !(Number(account.is_admin) || account.primary_role === "admin")) {
            recordFailedLogin(key);
            throw new HttpError(401, "Administrator ID or password is incorrect.");
        }
        if (account.account_status !== "active") {
            throw new HttpError(403, "This account is suspended. Contact the site administrator.");
        }
        loginAttempts.delete(key);
        const token = transaction(db, () => createSession(db, account.id));
        const user = readSessionUser({ headers: { cookie: "flexilodging_session=" + token } }, db);
        sendJson(res, 200, { user: publicUser(user) }, { "Set-Cookie": sessionCookie(token, secureCookie) });
        return true;
    }

    if (req.method === "POST" && url.pathname === "/api/auth/logout") {
        const token = cookieValue(req, "flexilodging_session");
        if (token) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash(token));
        sendJson(res, 200, { ok: true }, { "Set-Cookie": clearSessionCookie(secureCookie) });
        return true;
    }

    return false;
}

module.exports = { handleAuth, publicUser };
