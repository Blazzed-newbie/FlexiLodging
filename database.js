"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const DEFAULT_DESTINATIONS = [
    ["kathmandu", "Kathmandu", "Kathmandu District · Bagmati", "Bagmati", "Kathmandu"],
    ["pokhara", "Pokhara", "Kaski District · Gandaki", "Gandaki", "Kaski"],
    ["bhaktapur", "Bhaktapur", "Bhaktapur District · Bagmati", "Bagmati", "Bhaktapur"],
    ["lalitpur", "Lalitpur (Patan)", "Lalitpur District · Bagmati", "Bagmati", "Lalitpur"],
    ["nagarkot", "Nagarkot", "Bhaktapur District · Bagmati", "Bagmati", "Bhaktapur"],
    ["chitwan", "Chitwan", "Chitwan District · Bagmati", "Bagmati", "Chitwan"],
    ["lumbini", "Lumbini", "Rupandehi District · Lumbini", "Lumbini", "Rupandehi"],
    ["mustang", "Mustang", "Mustang District · Gandaki", "Gandaki", "Mustang"],
    ["manang", "Manang", "Manang District · Gandaki", "Gandaki", "Manang"],
    ["bandipur", "Bandipur", "Tanahun District · Gandaki", "Gandaki", "Tanahun"],
    ["ghandruk", "Ghandruk", "Kaski District · Gandaki", "Gandaki", "Kaski"],
    ["dhulikhel", "Dhulikhel", "Kavrepalanchok District · Bagmati", "Bagmati", "Kavrepalanchok"],
    ["ilam", "Ilam", "Ilam District · Koshi", "Koshi", "Ilam"],
    ["janakpur", "Janakpur", "Dhanusha District · Madhesh", "Madhesh", "Dhanusha"],
    ["rara", "Rara Lake", "Mugu District · Karnali", "Karnali", "Mugu"],
    ["everest-region", "Everest Region", "Solukhumbu District · Koshi", "Koshi", "Solukhumbu"]
];

const DEFAULT_AMENITIES = [
    "Wi-Fi", "Free parking", "Breakfast", "Restaurant", "Heating", "Air conditioning", "Private bathroom",
    "Mountain view", "Lake view", "Balcony", "Family rooms", "Kitchen", "Laundry", "24-hour reception",
    "Accessible entrance", "Garden", "Hot water", "Airport transfer", "Workspace", "Pet friendly"
];

const SCHEMA = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL COLLATE NOCASE UNIQUE,
    phone TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('traveller', 'owner', 'admin')),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS owner_profiles (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    business_name TEXT NOT NULL DEFAULT '',
    verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    verification_note TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id);
CREATE TABLE IF NOT EXISTS destinations (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    region TEXT NOT NULL,
    province TEXT NOT NULL,
    district TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS amenities (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL COLLATE NOCASE UNIQUE
);
CREATE TABLE IF NOT EXISTS properties (
    id TEXT PRIMARY KEY,
    owner_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    name TEXT NOT NULL,
    property_type TEXT NOT NULL CHECK (property_type IN ('Hotel', 'Resort', 'Homestay', 'Guesthouse', 'Hostel', 'Villa', 'Lodge')),
    description TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    contact_email TEXT NOT NULL COLLATE NOCASE,
    destination_id TEXT NOT NULL REFERENCES destinations(id) ON DELETE RESTRICT,
    province TEXT NOT NULL,
    district TEXT NOT NULL,
    municipality TEXT NOT NULL,
    street_address TEXT NOT NULL,
    latitude REAL,
    longitude REAL,
    checkin_time TEXT NOT NULL DEFAULT '14:00',
    checkout_time TEXT NOT NULL DEFAULT '11:00',
    max_guest_capacity INTEGER NOT NULL CHECK (max_guest_capacity BETWEEN 1 AND 2000),
    house_rules TEXT NOT NULL DEFAULT '',
    listing_status TEXT NOT NULL DEFAULT 'draft' CHECK (listing_status IN ('draft', 'pending_approval', 'published', 'rejected', 'suspended')),
    is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    approval_note TEXT NOT NULL DEFAULT '',
    deleted_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS properties_owner_idx ON properties(owner_user_id, deleted_at, created_at DESC);
CREATE INDEX IF NOT EXISTS properties_public_idx ON properties(listing_status, is_active, deleted_at, destination_id);
CREATE TABLE IF NOT EXISTS property_amenities (
    property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    amenity_id INTEGER NOT NULL REFERENCES amenities(id) ON DELETE RESTRICT,
    PRIMARY KEY (property_id, amenity_id)
);
CREATE TABLE IF NOT EXISTS property_images (
    id TEXT PRIMARY KEY,
    property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    file_key TEXT NOT NULL UNIQUE,
    mime_type TEXT NOT NULL,
    byte_size INTEGER NOT NULL,
    is_primary INTEGER NOT NULL DEFAULT 0 CHECK (is_primary IN (0, 1)),
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS property_images_property_idx ON property_images(property_id, is_primary DESC, created_at);
CREATE TABLE IF NOT EXISTS rooms (
    id TEXT PRIMARY KEY,
    property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    room_type TEXT NOT NULL CHECK (room_type IN ('Single', 'Double', 'Twin', 'Family', 'Suite', 'Dormitory', 'Cottage', 'Other')),
    max_adults INTEGER NOT NULL CHECK (max_adults BETWEEN 1 AND 50),
    max_children INTEGER NOT NULL DEFAULT 0 CHECK (max_children BETWEEN 0 AND 50),
    unit_count INTEGER NOT NULL CHECK (unit_count BETWEEN 1 AND 500),
    nightly_price_npr INTEGER NOT NULL CHECK (nightly_price_npr > 0),
    enabled INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
    deleted_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS rooms_property_idx ON rooms(property_id, deleted_at, enabled);
CREATE TABLE IF NOT EXISTS room_amenities (
    room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    amenity_id INTEGER NOT NULL REFERENCES amenities(id) ON DELETE RESTRICT,
    PRIMARY KEY (room_id, amenity_id)
);
CREATE TABLE IF NOT EXISTS room_images (
    id TEXT PRIMARY KEY,
    room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    file_key TEXT NOT NULL UNIQUE,
    mime_type TEXT NOT NULL,
    byte_size INTEGER NOT NULL,
    is_primary INTEGER NOT NULL DEFAULT 0 CHECK (is_primary IN (0, 1)),
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS room_images_room_idx ON room_images(room_id, is_primary DESC, created_at);
CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    reference TEXT NOT NULL UNIQUE,
    property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
    room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,
    traveller_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    guest_name TEXT NOT NULL,
    guest_email TEXT NOT NULL COLLATE NOCASE,
    guest_phone TEXT NOT NULL,
    checkin_date TEXT NOT NULL,
    checkout_date TEXT NOT NULL,
    adults INTEGER NOT NULL CHECK (adults >= 1),
    children INTEGER NOT NULL DEFAULT 0 CHECK (children >= 0),
    room_count INTEGER NOT NULL CHECK (room_count >= 1),
    nightly_price_npr INTEGER NOT NULL CHECK (nightly_price_npr > 0),
    total_price_npr INTEGER NOT NULL CHECK (total_price_npr > 0),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'rejected', 'cancelled', 'completed')),
    payment_status TEXT NOT NULL DEFAULT 'simulated_unpaid' CHECK (payment_status IN ('simulated_unpaid', 'simulated_recorded', 'not_applicable')),
    status_reason TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    CHECK (checkout_date > checkin_date)
);
CREATE INDEX IF NOT EXISTS bookings_property_status_dates_idx ON bookings(property_id, status, checkin_date, checkout_date);
CREATE INDEX IF NOT EXISTS bookings_room_status_dates_idx ON bookings(room_id, status, checkin_date, checkout_date);
CREATE INDEX IF NOT EXISTS bookings_reference_idx ON bookings(reference);
CREATE TABLE IF NOT EXISTS availability_blocks (
    id TEXT PRIMARY KEY,
    room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    units_blocked INTEGER NOT NULL CHECK (units_blocked > 0),
    reason TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    CHECK (end_date > start_date)
);
CREATE INDEX IF NOT EXISTS availability_room_dates_idx ON availability_blocks(room_id, start_date, end_date);
CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    booking_id TEXT NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE RESTRICT,
    property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
    traveller_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    guest_name TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL,
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS reviews_property_idx ON reviews(property_id, created_at DESC);
CREATE TABLE IF NOT EXISTS review_replies (
    id TEXT PRIMARY KEY,
    review_id TEXT NOT NULL UNIQUE REFERENCES reviews(id) ON DELETE CASCADE,
    owner_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    response TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS payment_records (
    id TEXT PRIMARY KEY,
    booking_id TEXT NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE RESTRICT,
    amount_npr INTEGER NOT NULL CHECK (amount_npr >= 0),
    status TEXT NOT NULL DEFAULT 'simulated_unpaid' CHECK (status IN ('simulated_unpaid', 'simulated_recorded', 'not_applicable')),
    note TEXT NOT NULL DEFAULT 'No payment processing is connected.',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
`;

const CURRENT_SCHEMA_VERSION = 7;

function migrateToRoles(db) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS user_roles (
            user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            role TEXT NOT NULL CHECK (role IN ('traveller', 'owner', 'admin')),
            created_at TEXT NOT NULL,
            PRIMARY KEY (user_id, role)
        );
        CREATE INDEX IF NOT EXISTS user_roles_role_idx ON user_roles(role, user_id);
    `);
    db.prepare(`INSERT OR IGNORE INTO user_roles (user_id, role, created_at)
        SELECT id, role, created_at FROM users`).run();
}

function migrateToAdministration(db) {
    db.exec(`
        ALTER TABLE users ADD COLUMN account_status TEXT NOT NULL DEFAULT 'active'
            CHECK (account_status IN ('active', 'suspended'));
        ALTER TABLE properties ADD COLUMN approved_by TEXT REFERENCES users(id) ON DELETE SET NULL;
        ALTER TABLE properties ADD COLUMN approved_at TEXT;
        ALTER TABLE properties ADD COLUMN rejected_by TEXT REFERENCES users(id) ON DELETE SET NULL;
        ALTER TABLE properties ADD COLUMN rejected_at TEXT;
        ALTER TABLE properties ADD COLUMN rejection_reason TEXT NOT NULL DEFAULT '';
        CREATE TABLE admin_activity (
            id TEXT PRIMARY KEY,
            actor_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
            action TEXT NOT NULL,
            entity_type TEXT NOT NULL,
            entity_id TEXT NOT NULL,
            summary TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE INDEX admin_activity_created_idx ON admin_activity(created_at DESC);
        CREATE INDEX admin_activity_entity_idx ON admin_activity(entity_type, entity_id, created_at DESC);
        CREATE INDEX users_account_status_idx ON users(account_status, created_at DESC);
        UPDATE properties SET approved_at = updated_at
            WHERE listing_status = 'published' AND approved_at IS NULL;
        UPDATE properties SET rejection_reason = approval_note, rejected_at = updated_at
            WHERE listing_status = 'rejected' AND rejection_reason = '';
    `);
}

function migrateToMapSearch(db) {
    db.exec(`
        CREATE INDEX IF NOT EXISTS properties_geo_search_idx
            ON properties(latitude, longitude, listing_status, is_active, deleted_at);
    `);
}

function migrateToCustomerBookings(db) {
    db.exec(`
            CREATE TABLE payment_records_v5 (
                id TEXT PRIMARY KEY,
                booking_id TEXT NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE RESTRICT,
                amount_npr INTEGER NOT NULL CHECK (amount_npr >= 0),
                status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'simulated_unpaid', 'simulated_recorded', 'not_applicable')),
                note TEXT NOT NULL DEFAULT 'No payment processing is connected.',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
            INSERT INTO payment_records_v5 (id, booking_id, amount_npr, status, note, created_at, updated_at)
                SELECT id, booking_id, amount_npr, status, note, created_at, updated_at FROM payment_records;

            CREATE TABLE bookings_v5 (
                id TEXT PRIMARY KEY,
                reference TEXT NOT NULL UNIQUE,
                property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
                room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,
                traveller_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
                guest_name TEXT NOT NULL,
                guest_email TEXT NOT NULL COLLATE NOCASE,
                guest_phone TEXT NOT NULL,
                checkin_date TEXT NOT NULL,
                checkout_date TEXT NOT NULL,
                adults INTEGER NOT NULL CHECK (adults >= 1),
                children INTEGER NOT NULL DEFAULT 0 CHECK (children >= 0),
                room_count INTEGER NOT NULL CHECK (room_count >= 1),
                nightly_price_npr INTEGER NOT NULL CHECK (nightly_price_npr > 0),
                total_price_npr INTEGER NOT NULL CHECK (total_price_npr > 0),
                status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'rejected', 'cancelled', 'completed')),
                payment_method TEXT NOT NULL DEFAULT 'pay_at_property' CHECK (payment_method IN ('pay_at_property')),
                payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'simulated_unpaid', 'simulated_recorded', 'not_applicable')),
                idempotency_key TEXT,
                status_reason TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                CHECK (checkout_date > checkin_date)
            );
            INSERT INTO bookings_v5 (id, reference, property_id, room_id, traveller_user_id, guest_name, guest_email, guest_phone,
                checkin_date, checkout_date, adults, children, room_count, nightly_price_npr, total_price_npr, status,
                payment_method, payment_status, status_reason, created_at, updated_at)
                SELECT id, reference, property_id, room_id, traveller_user_id, guest_name, guest_email, guest_phone,
                    checkin_date, checkout_date, adults, children, room_count, nightly_price_npr, total_price_npr, status,
                    'pay_at_property', payment_status, status_reason, created_at, updated_at FROM bookings;

            DROP TABLE payment_records;
            DROP TABLE bookings;
            ALTER TABLE bookings_v5 RENAME TO bookings;
            ALTER TABLE payment_records_v5 RENAME TO payment_records;

            CREATE INDEX bookings_property_status_dates_idx ON bookings(property_id, status, checkin_date, checkout_date);
            CREATE INDEX bookings_room_status_dates_idx ON bookings(room_id, status, checkin_date, checkout_date);
            CREATE INDEX bookings_reference_idx ON bookings(reference);
            CREATE UNIQUE INDEX bookings_idempotency_key_idx ON bookings(idempotency_key) WHERE idempotency_key IS NOT NULL;
    `);
    const violations = db.prepare("PRAGMA foreign_key_check").all();
    if (violations.length) throw new Error("Customer booking migration found invalid database references.");
}

function addMissingColumns(db, table, columns) {
    const existing = new Set(db.prepare(`PRAGMA table_info(${table})`).all().map(column => column.name));
    for (const [name, definition] of Object.entries(columns)) {
        if (!existing.has(name)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${definition}`);
    }
}

function migrateToStagedListingChanges(db) {
    const changesStatus = "TEXT NOT NULL DEFAULT 'none' CHECK (changes_status IN ('none', 'pending', 'rejected'))";
    const reviewStatus = "TEXT NOT NULL DEFAULT 'live' CHECK (review_status IN ('live', 'pending', 'rejected'))";
    addMissingColumns(db, "properties", {
        pending_changes: "TEXT", changes_status: changesStatus, changes_note: "TEXT NOT NULL DEFAULT ''"
    });
    addMissingColumns(db, "rooms", { pending_changes: "TEXT", changes_status: changesStatus, review_status: reviewStatus });
    addMissingColumns(db, "property_images", { review_status: reviewStatus });
    addMissingColumns(db, "room_images", { review_status: reviewStatus });
}

function migrateToQrPayments(db) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS qr_payments (
            booking_id TEXT PRIMARY KEY REFERENCES bookings(id) ON DELETE RESTRICT,
            amount_npr INTEGER NOT NULL CHECK (amount_npr > 0),
            amount_inr INTEGER NOT NULL CHECK (amount_inr > 0),
            status TEXT NOT NULL DEFAULT 'awaiting_payment' CHECK (status IN ('awaiting_payment', 'submitted', 'received', 'not_received')),
            payer_reference TEXT NOT NULL DEFAULT '',
            submitted_at TEXT,
            received_inr REAL,
            note TEXT NOT NULL DEFAULT '',
            reviewed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
            reviewed_at TEXT,
            email_status TEXT NOT NULL DEFAULT '' CHECK (email_status IN ('', 'sent', 'failed', 'not_configured')),
            email_error TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS qr_payments_status_idx ON qr_payments(status, submitted_at);
        CREATE TABLE IF NOT EXISTS notifications (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
            kind TEXT NOT NULL,
            title TEXT NOT NULL,
            body TEXT NOT NULL,
            created_at TEXT NOT NULL,
            read_at TEXT
        );
        CREATE INDEX IF NOT EXISTS notifications_user_idx ON notifications(user_id, created_at DESC);
    `);
}

function openDatabase(databasePath) {
    fs.mkdirSync(path.dirname(databasePath), { recursive: true });
    const db = new DatabaseSync(databasePath);
    db.exec("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;");
    const currentVersion = Number(db.prepare("PRAGMA user_version").get().user_version);
    if (currentVersion > CURRENT_SCHEMA_VERSION) {
        db.close();
        throw new Error("The FlexiLodging database was created by a newer application version.");
    }
    if (currentVersion < 1) {
        db.exec("BEGIN EXCLUSIVE");
        try {
            db.exec(SCHEMA);
            db.exec("PRAGMA user_version = 1");
            db.exec("COMMIT");
        } catch (error) {
            db.exec("ROLLBACK");
            db.close();
            throw error;
        }
    }
    if (currentVersion < 2) {
        db.exec("BEGIN EXCLUSIVE");
        try {
            migrateToRoles(db);
            db.exec("PRAGMA user_version = 2");
            db.exec("COMMIT");
        } catch (error) {
            db.exec("ROLLBACK");
            db.close();
            throw error;
        }
    }
    if (currentVersion < 3) {
        db.exec("BEGIN EXCLUSIVE");
        try {
            migrateToAdministration(db);
            db.exec("PRAGMA user_version = 3");
            db.exec("COMMIT");
        } catch (error) {
            db.exec("ROLLBACK");
            db.close();
            throw error;
        }
    }
    if (currentVersion < 4) {
        db.exec("BEGIN EXCLUSIVE");
        try {
            migrateToMapSearch(db);
            db.exec("PRAGMA user_version = 4");
            db.exec("COMMIT");
        } catch (error) {
            db.exec("ROLLBACK");
            db.close();
            throw error;
        }
    }
    if (currentVersion < 5) {
        db.exec("PRAGMA foreign_keys = OFF");
        try {
            db.exec("BEGIN EXCLUSIVE");
            migrateToCustomerBookings(db);
            db.exec("PRAGMA user_version = 5");
            db.exec("COMMIT");
        } catch (error) {
            try { db.exec("ROLLBACK"); } catch {}
            db.close();
            throw error;
        } finally {
            try { db.exec("PRAGMA foreign_keys = ON"); } catch {}
        }
    }
    if (currentVersion < 6) {
        db.exec("BEGIN EXCLUSIVE");
        try {
            migrateToStagedListingChanges(db);
            db.exec("PRAGMA user_version = 6");
            db.exec("COMMIT");
        } catch (error) {
            db.exec("ROLLBACK");
            db.close();
            throw error;
        }
    }
    if (currentVersion < 7) {
        db.exec("BEGIN EXCLUSIVE");
        try {
            migrateToQrPayments(db);
            db.exec("PRAGMA user_version = 7");
            db.exec("COMMIT");
        } catch (error) {
            db.exec("ROLLBACK");
            db.close();
            throw error;
        }
    }
    const insertDestination = db.prepare("INSERT OR IGNORE INTO destinations (id, name, region, province, district) VALUES (?, ?, ?, ?, ?)");
    for (const destination of DEFAULT_DESTINATIONS) insertDestination.run(...destination);
    const insertAmenity = db.prepare("INSERT OR IGNORE INTO amenities (name) VALUES (?)");
    for (const amenity of DEFAULT_AMENITIES) insertAmenity.run(amenity);
    return db;
}

function transaction(db, callback) {
    db.exec("BEGIN IMMEDIATE");
    try {
        const result = callback();
        db.exec("COMMIT");
        return result;
    } catch (error) {
        db.exec("ROLLBACK");
        throw error;
    }
}

module.exports = { openDatabase, transaction };
