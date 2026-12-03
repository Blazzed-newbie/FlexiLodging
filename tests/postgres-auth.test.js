"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { createAuthRepository } = require("../database/postgres-auth");
const { verifyPassword } = require("../auth-password");
const { tokenHash } = require("../api-utils");

function makeDatabase() {
    const state = { users: [], roles: [], profiles: [], sessions: [], queries: [] };
    const database = {
        async query(sql, values = []) {
            state.queries.push({ sql, values });
            if (sql.includes("INSERT INTO sessions")) {
                state.sessions.push({ token_hash: values[0], user_id: values[1], expires_at: values[2], created_at: values[3] });
                return { rows: [], rowCount: 1 };
            }
            if (sql.includes("DELETE FROM sessions")) {
                state.sessions = state.sessions.filter(s => s.token_hash !== values[0]);
                return { rows: [], rowCount: 1 };
            }
            if (sql.includes("FROM sessions s")) {
                const session = state.sessions.find(s => s.token_hash === values[0] && s.expires_at > values[1]);
                const user = state.users.find(u => u.id === session?.user_id && u.account_status === "active");
                if (!user) return { rows: [] };
                const profile = state.profiles.find(p => p.user_id === user.id);
                return { rows: [{
                    id: user.id, fullName: user.full_name, email: user.email, phone: user.phone, role: user.role,
                    accountStatus: user.account_status, businessName: profile?.business_name || "",
                    verificationStatus: profile?.verification_status || null, verificationNote: ""
                }] };
            }
            if (sql.includes("SELECT role FROM user_roles")) {
                return { rows: state.roles.filter(r => r.user_id === values[0]).map(r => ({ role: r.role })) };
            }
            if (sql.includes("FROM users u")) {
                const user = state.users.find(u => u.email.toLowerCase() === String(values[0]).toLowerCase());
                return { rows: user ? [{
                    id: user.id, passwordHash: user.password_hash, accountStatus: user.account_status,
                    primaryRole: user.role, isAdmin: state.roles.some(r => r.user_id === user.id && r.role === "admin")
                }] : [] };
            }
            return { rows: [], rowCount: 1 };
        },
        async transaction(callback) {
            const snapshot = structuredClone(state);
            try {
                return await callback({ query: async (sql, values = []) => {
                    state.queries.push({ sql, values });
                    if (sql.includes("INSERT INTO users")) {
                        state.users.push({
                            id: values[0], full_name: values[1], email: values[2], phone: values[3],
                            password_hash: values[4], role: values[5], account_status: "active"
                        });
                    } else if (sql.includes("INSERT INTO user_roles")) {
                        state.roles.push({ user_id: values[0], role: values[1] });
                    } else if (sql.includes("INSERT INTO owner_profiles")) {
                        state.profiles.push({ user_id: values[0], business_name: values[1], verification_status: "pending" });
                    } else if (sql.includes("INSERT INTO sessions")) {
                        state.sessions.push({ token_hash: values[0], user_id: values[1], expires_at: values[2], created_at: values[3] });
                    }
                    return { rows: [], rowCount: 1 };
                } });
            } catch (error) {
                Object.assign(state, snapshot);
                throw error;
            }
        }
    };
    return { database, state };
}

test("owner registration stores a verifiable scrypt hash and persistent session hash", async () => {
    const { database, state } = makeDatabase();
    const auth = createAuthRepository(database);
    const result = await auth.register({
        fullName: "Example Owner", email: "owner@example.test", phone: "+9779800000000",
        password: "Owner-Test-Password-123", role: "owner", businessName: "Test Lodge"
    });
    assert.equal(state.users.length, 1);
    assert.equal(state.users[0].email, "owner@example.test");
    assert.equal(verifyPassword("Owner-Test-Password-123", state.users[0].password_hash), true);
    assert.equal(state.roles[0].role, "owner");
    assert.equal(state.profiles[0].business_name, "Test Lodge");
    assert.equal(state.sessions[0].token_hash, tokenHash(result.token));
    assert.notEqual(state.sessions[0].token_hash, result.token);
});

test("login verifies existing password hash and creates a session", async () => {
    const { database, state } = makeDatabase();
    const auth = createAuthRepository(database);
    const registered = await auth.register({
        fullName: "Example Traveller", email: "traveller@example.test", phone: "+9779800000000",
        password: "Traveller-Test-Password-123", role: "traveller"
    });
    state.sessions = [];
    const login = await auth.login({ email: "TRAVELLER@example.test", password: "Traveller-Test-Password-123" });
    assert.equal(login.userId, registered.userId);
    assert.equal(state.sessions.length, 1);
    assert.equal(state.sessions[0].token_hash, tokenHash(login.token));
});

test("login rejects wrong password and admin-only rejects traveller", async () => {
    const { database } = makeDatabase();
    const auth = createAuthRepository(database);
    await auth.register({
        fullName: "Example Traveller", email: "traveller@example.test", phone: "+9779800000000",
        password: "Traveller-Test-Password-123", role: "traveller"
    });
    assert.equal(await auth.login({ email: "traveller@example.test", password: "wrong-password" }), null);
    assert.equal(await auth.login({ email: "traveller@example.test", password: "Traveller-Test-Password-123", adminOnly: true }), null);
});

test("session lookup returns role list and logout revokes token", async () => {
    const { database, state } = makeDatabase();
    const auth = createAuthRepository(database);
    const registered = await auth.register({
        fullName: "Example Traveller", email: "traveller@example.test", phone: "+9779800000000",
        password: "Traveller-Test-Password-123", role: "traveller"
    });
    const user = await auth.getSessionUser(registered.token);
    assert.equal(user.email, "traveller@example.test");
    assert.deepEqual(user.roles, ["traveller"]);
    assert.equal(await auth.logout(registered.token), true);
    assert.equal(await auth.getSessionUser(registered.token), null);
});

test("self-registration cannot create an administrator", async () => {
    const { database } = makeDatabase();
    const auth = createAuthRepository(database);
    await assert.rejects(auth.register({
        fullName: "Attacker", email: "admin@example.test", phone: "+9779800000000",
        password: "Long-Password-123", role: "admin"
    }), /Unsupported self-registration role/);
});

test("owner onboarding adds owner role and upserts the owner profile transactionally", async () => {
    const calls = [];
    const database = {
        async transaction(callback) {
            return callback({
                async query(sql, values) {
                    calls.push({ sql, values });
                    if (sql.startsWith("UPDATE users")) return { rows: [{ id: values[1] }], rowCount: 1 };
                    return { rows: [], rowCount: 1 };
                }
            });
        },
        async query(sql, values) {
            calls.push({ sql, values });
            if (sql.includes("FROM users u LEFT JOIN owner_profiles")) {
                return { rows: [{
                    id: values[0], fullName: "New Host", email: "host@example.test", phone: "+9779800000000",
                    role: "owner", accountStatus: "active", businessName: "Mountain Lodge",
                    verificationStatus: "pending", verificationNote: ""
                }] };
            }
            if (sql.includes("FROM user_roles")) return { rows: [{ role: "traveller" }, { role: "owner" }] };
            return { rows: [], rowCount: 1 };
        }
    };
    const auth = createAuthRepository(database);
    const user = await auth.becomeOwner({ userId: "user-1", businessName: "Mountain Lodge" });
    assert.equal(user.role, "owner");
    assert.deepEqual(user.roles, ["traveller", "owner"]);
    assert.equal(user.verificationStatus, "pending");
    assert.equal(calls.filter(call => call.sql.includes("INSERT INTO user_roles")).length, 1);
    assert.equal(calls.filter(call => call.sql.startsWith("UPDATE users")).length, 1);
    assert.equal(calls.filter(call => call.sql.includes("INSERT INTO owner_profiles")).length, 1);
});

test("PostgreSQL admin bootstrap creates a role and verifiable password hash", async () => {
    const calls = [];
    const state = { user: null, roles: [] };
    const database = {
        async query(sql, values = []) {
            calls.push({ sql, values });
            if (sql.startsWith("SELECT id, role FROM users")) {
                return { rows: state.user ? [{ id: state.user.id, role: state.user.role }] : [] };
            }
            if (sql.startsWith("SELECT role FROM user_roles")) {
                return { rows: state.roles.map(role => ({ role })) };
            }
            return { rows: [], rowCount: 1 };
        },
        async transaction(callback) {
            return callback({ query: async (sql, values = []) => {
                calls.push({ sql, values });
                if (sql.startsWith("INSERT INTO users")) {
                    state.user = { id: values[0], role: "admin", password_hash: values[3] };
                }
                if (sql.startsWith("INSERT INTO user_roles")) state.roles.push("admin");
                return { rows: [], rowCount: 1 };
            } });
        }
    };
    const auth = createAuthRepository(database);
    const result = await auth.bootstrapAdmin({
        FLEXILODGING_ADMIN_EMAIL: "admin@example.test",
        FLEXILODGING_ADMIN_PASSWORD: "Strong-Admin-Password-123",
        FLEXILODGING_ADMIN_NAME: "Test Administrator"
    });
    assert.deepEqual(result, { created: true, skipped: false });
    assert.deepEqual(state.roles, ["admin"]);
    assert.equal(verifyPassword("Strong-Admin-Password-123", state.user.password_hash), true);
    assert.equal(calls.some(call => call.sql.includes("INSERT INTO users")), true);
});

test("PostgreSQL admin bootstrap refuses to elevate an existing traveller", async () => {
    const database = {
        async query(sql) {
            if (sql.startsWith("SELECT id, role FROM users")) return { rows: [{ id: "u1", role: "traveller" }] };
            if (sql.startsWith("SELECT role FROM user_roles")) return { rows: [{ role: "traveller" }] };
            return { rows: [] };
        },
        async transaction(callback) { return callback({ query: async () => ({ rows: [] }) }); }
    };
    const auth = createAuthRepository(database);
    await assert.rejects(auth.bootstrapAdmin({
        FLEXILODGING_ADMIN_EMAIL: "traveller@example.test",
        FLEXILODGING_ADMIN_PASSWORD: "Strong-Admin-Password-123"
    }), /already belongs to a non-administrator/);
});
