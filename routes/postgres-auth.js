"use strict";

const {
    HttpError, sendJson, readJson, sessionCookie, clearSessionCookie,
    cookieValue, hasRole, requiredString, validEmail, validPhone
} = require("../api-utils");
const { createAuthRepository } = require("../database/postgres-auth");

const loginAttempts = new Map();
const MAX_ATTEMPTS = 12;
const WINDOW_MS = 15 * 60 * 1000;

function repository(ctx) {
    if (!ctx.authRepository) ctx.authRepository = createAuthRepository(ctx.db);
    return ctx.authRepository;
}

function publicUser(user) {
    if (!user) return null;
    return {
        id: user.id, fullName: user.fullName, email: user.email, phone: user.phone, role: user.role,
        roles: Array.isArray(user.roles) ? user.roles : [user.role],
        isTraveller: hasRole(user, "traveller"), isOwner: hasRole(user, "owner"), isAdmin: hasRole(user, "admin"),
        accountStatus: user.accountStatus || "active", businessName: user.businessName || "",
        verificationStatus: user.verificationStatus || null, verificationNote: user.verificationNote || ""
    };
}

function clientKey(req, email) {
    return (req.socket && req.socket.remoteAddress || "unknown") + ":" + String(email || "").toLowerCase();
}

async function handlePostgresAuth(req, res, ctx, url) {
    const auth = repository(ctx);
    if (!ctx.adminBootstrapPromise) ctx.adminBootstrapPromise = auth.bootstrapAdmin(ctx.env || process.env);
    await ctx.adminBootstrapPromise;
    const secureCookie = ctx.secureCookie !== false;

    if (req.method === "GET" && url.pathname === "/api/auth/me") {
        const token = cookieValue(req, "flexilodging_session");
        sendJson(res, 200, { user: publicUser(await auth.getSessionUser(token)) });
        return true;
    }

    if (req.method === "POST" && ["/api/auth/register-owner", "/api/auth/register-traveller"].includes(url.pathname)) {
        const body = await readJson(req);
        const fullName = requiredString(body.fullName, "Full name", 100, 2);
        const email = validEmail(body.email);
        const phone = validPhone(body.phone);
        const password = typeof body.password === "string" ? body.password : "";
        if (password.length < 10 || password.length > 200) throw new HttpError(400, "Password must be between 10 and 200 characters.");
        if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) throw new HttpError(400, "Password must contain at least one letter and one number.");
        const role = url.pathname.endsWith("register-owner") ? "owner" : "traveller";
        const businessName = role === "owner" ? requiredString(body.businessName, "Business name", 120, 2) : "";
        let created;
        try {
            created = await auth.register({ fullName, email, phone, password, role, businessName });
        } catch (error) {
            if (error && error.code === "23505") throw new HttpError(409, "An account with this email already exists.");
            throw error;
        }
        const user = await auth.getSessionUser(created.token);
        sendJson(res, 201, { user: publicUser(user) }, { "Set-Cookie": sessionCookie(created.token, secureCookie) });
        return true;
    }

    if (req.method === "POST" && url.pathname === "/api/auth/become-owner") {
        const token = cookieValue(req, "flexilodging_session");
        const currentUser = await auth.getSessionUser(token);
        if (!currentUser) throw new HttpError(401, "Please sign in before becoming a host.");
        if (hasRole(currentUser, "owner")) {
            sendJson(res, 200, { user: publicUser(currentUser), alreadyOwner: true });
            return true;
        }
        if (hasRole(currentUser, "admin")) throw new HttpError(403, "Administrator accounts cannot be converted through host onboarding.");
        const body = await readJson(req);
        const businessName = requiredString(body.businessName, "Business name", 120, 2);
        const user = await auth.becomeOwner({ userId: currentUser.id, businessName });
        sendJson(res, 200, {
            user: publicUser(user), ownerCreated: true, verificationStatus: user.verificationStatus || "pending",
            message: "Owner access is ready. Verification is pending administrator review."
        });
        return true;
    }

    if (req.method === "POST" && ["/api/auth/login", "/api/auth/admin-login"].includes(url.pathname)) {
        const adminOnly = url.pathname === "/api/auth/admin-login";
        const body = await readJson(req);
        const email = validEmail(body.email);
        const key = clientKey(req, email);
        const current = loginAttempts.get(key);
        if (current && Date.now() - current.startedAt < WINDOW_MS && current.count >= MAX_ATTEMPTS) {
            throw new HttpError(429, "Too many sign-in attempts. Please wait 15 minutes and try again.");
        }
        const password = typeof body.password === "string" ? body.password : "";
        const account = await auth.login({ email, password, adminOnly });
        if (!account) {
            if (!current || Date.now() - current.startedAt >= WINDOW_MS) loginAttempts.set(key, { startedAt: Date.now(), count: 1 });
            else current.count++;
            throw new HttpError(401, adminOnly ? "Administrator ID or password is incorrect." : "Email or password is incorrect.");
        }
        if (account.suspended) throw new HttpError(403, "This account is suspended. Contact the site administrator.");
        loginAttempts.delete(key);
        const user = await auth.getSessionUser(account.token);
        sendJson(res, 200, { user: publicUser(user) }, { "Set-Cookie": sessionCookie(account.token, secureCookie) });
        return true;
    }

    if (req.method === "POST" && url.pathname === "/api/auth/logout") {
        const token = cookieValue(req, "flexilodging_session");
        if (token) await auth.logout(token);
        sendJson(res, 200, { ok: true }, { "Set-Cookie": clearSessionCookie(secureCookie) });
        return true;
    }

    return false;
}

module.exports = { handlePostgresAuth, publicUser };
