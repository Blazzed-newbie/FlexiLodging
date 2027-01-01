"use strict";

// Run with: node reset-admin.js
// Creates a new administrator and removes old ones. Backs the database up first. The site may stay running.

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const readline = require("node:readline");
const { Writable } = require("node:stream");

const envFile = path.join(__dirname, ".env");
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
const { openDatabase, transaction } = require("./database");
const { hashPassword } = require("./auth");
const { nowIso } = require("./api-utils");

const databasePath = path.resolve(process.env.FLEXILODGING_DB_PATH || path.join(__dirname, "data", "flexilodging.sqlite"));
let hidden = false;
const output = new Writable({ write(chunk, encoding, done) { if (!hidden) process.stdout.write(chunk); done(); } });
const input = readline.createInterface({ input: process.stdin, output, terminal: Boolean(process.stdin.isTTY) });
const lines = input[Symbol.asyncIterator]();

async function ask(question, secret) {
    process.stdout.write(question);
    hidden = Boolean(secret);
    const line = await lines.next();
    hidden = false;
    if (secret) process.stdout.write("\n");
    if (line.done) throw new Error("Stopped. Nothing was changed.");
    return line.value.trim();
}

const rolesOf = (db, id) => db.prepare("SELECT role FROM user_roles WHERE user_id = ?").all(id).map(row => row.role);

function removeAdmin(db, admin) {
    const others = rolesOf(db, admin.id).filter(role => role !== "admin");
    if (others.length) {
        // The same person is also an owner or traveller: keep that account and take away only its admin access.
        db.prepare("DELETE FROM user_roles WHERE user_id = ? AND role = 'admin'").run(admin.id);
        db.prepare("UPDATE users SET role = ?, updated_at = ? WHERE id = ?").run(others.includes("owner") ? "owner" : others[0], nowIso(), admin.id);
        db.prepare("DELETE FROM sessions WHERE user_id = ?").run(admin.id);
        return;
    }
    db.prepare("DELETE FROM admin_activity WHERE actor_id = ?").run(admin.id);
    db.prepare("DELETE FROM users WHERE id = ?").run(admin.id);
}

async function main() {
    if (!fs.existsSync(databasePath)) throw new Error("The database was not found at " + databasePath);
    const db = openDatabase(databasePath);
    try {
        const admins = db.prepare("SELECT u.id, u.email FROM users u JOIN user_roles ur ON ur.user_id = u.id WHERE ur.role = 'admin' ORDER BY u.created_at").all();
        console.log("\nAdministrators now: " + (admins.map(admin => admin.email).join(", ") || "none") + "\n");
        const removing = [];
        for (const admin of admins) if (/^y(es)?$/i.test(await ask("Remove " + admin.email + "? Type y or n: "))) removing.push(admin);

        const removed = new Set(removing.filter(admin => rolesOf(db, admin.id).length === 1).map(admin => admin.email.toLowerCase()));
        let email = "";
        let password = "";
        for (;;) {
            email = (await ask("\nEmail for the new administrator" + (removing.length < admins.length ? " (press Enter to skip)" : "") + ": ")).toLowerCase();
            if (!email && removing.length < admins.length) break;
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) console.log("Enter a full email address.");
            else if (!removed.has(email) && db.prepare("SELECT 1 FROM users WHERE email = ? COLLATE NOCASE").get(email)) console.log("That email already has an account on the site. Use a different one.");
            else break;
        }
        while (email) {
            password = await ask("New password, at least 12 characters (it stays hidden while you type): ", true);
            if (password.length < 12 || password.length > 200) console.log("Use at least 12 characters.");
            else if (await ask("Type the password again: ", true) !== password) console.log("Those did not match. Try again.");
            else break;
        }
        if (!email && !removing.length) { console.log("Nothing was changed."); return; }

        const folder = path.join(path.dirname(__dirname), "FlexiLodging-backup-before-admin-change");
        fs.mkdirSync(folder, { recursive: true });
        const backup = path.join(folder, "flexilodging-" + nowIso().replace(/[:.]/g, "-") + ".sqlite");
        db.exec("VACUUM INTO '" + backup.replace(/'/g, "''") + "'");
        transaction(db, () => {
            removing.forEach(admin => removeAdmin(db, admin));
            if (!email) return;
            const id = crypto.randomUUID();
            const timestamp = nowIso();
            db.prepare("INSERT INTO users (id, full_name, email, phone, password_hash, role, created_at, updated_at) VALUES (?, 'FlexiLodging Administrator', ?, '', ?, 'admin', ?, ?)")
                .run(id, email, hashPassword(password), timestamp, timestamp);
            db.prepare("INSERT INTO user_roles (user_id, role, created_at) VALUES (?, 'admin', ?)").run(id, timestamp);
        });
        console.log("\nDone." + (removing.length ? " Removed: " + removing.map(admin => admin.email).join(", ") + "." : "") + (email ? " New administrator: " + email + "." : ""));
        console.log("Backup: " + backup);
    } finally {
        db.close();
    }
}

main().catch(error => { console.error("\n" + error.message); process.exitCode = 1; }).finally(() => input.close());
