"use strict";

// Approved listings stay public exactly as approved. Owner edits that affect what travellers see are staged
// here (pending_changes / review_status) and only reach the live columns when an administrator approves them.

const { HttpError, nowIso } = require("./api-utils");

const PROPERTY_REVIEW_COLUMNS = {
    name: "name", propertyType: "property_type", description: "description", contactPhone: "contact_phone",
    contactEmail: "contact_email", destinationId: "destination_id", province: "province", district: "district",
    municipality: "municipality", streetAddress: "street_address", latitude: "latitude", longitude: "longitude",
    maxGuestCapacity: "max_guest_capacity", houseRules: "house_rules"
};
const ROOM_REVIEW_COLUMNS = {
    name: "name", description: "description", roomType: "room_type", maxAdults: "max_adults",
    maxChildren: "max_children", nightlyPriceNpr: "nightly_price_npr"
};

// Requires the property to be aliased as "p".
const HAS_PENDING_CHANGES_SQL = `(p.changes_status = 'pending'
    OR EXISTS (SELECT 1 FROM rooms cr WHERE cr.property_id = p.id AND cr.deleted_at IS NULL
        AND (cr.changes_status = 'pending' OR cr.review_status = 'pending'))
    OR EXISTS (SELECT 1 FROM property_images cpi WHERE cpi.property_id = p.id AND cpi.review_status = 'pending')
    OR EXISTS (SELECT 1 FROM room_images cri JOIN rooms crr ON crr.id = cri.room_id
        WHERE crr.property_id = p.id AND crr.deleted_at IS NULL AND cri.review_status = 'pending'))`;

function assertNotSuspended(property) {
    if (property.listing_status === "suspended") {
        throw new HttpError(409, "This property is suspended and cannot be changed or submitted. Contact an administrator.");
    }
}

function parseChanges(raw) {
    if (!raw) return null;
    try {
        const value = JSON.parse(raw);
        return value && typeof value === "object" && !Array.isArray(value) ? value : null;
    } catch {
        return null;
    }
}

function amenityKey(names) {
    return [...new Set(names.map(name => String(name).trim().toLocaleLowerCase()))].sort().join("\n");
}

function changedFields(row, liveAmenities, fields, columns) {
    const changes = {};
    for (const [key, column] of Object.entries(columns)) {
        if ((row[column] ?? null) !== (fields[key] ?? null)) changes[key] = fields[key] ?? null;
    }
    if (amenityKey(liveAmenities) !== amenityKey(fields.amenities)) changes.amenities = fields.amenities;
    return changes;
}

function stageChanges(db, table, id, changes) {
    const hasChanges = Object.keys(changes).length > 0;
    db.prepare(`UPDATE ${table} SET pending_changes = ?, changes_status = ? WHERE id = ?`)
        .run(hasChanges ? JSON.stringify(changes) : null, hasChanges ? "pending" : "none", id);
    return hasChanges;
}

function touchProperty(db, propertyId, clearNote) {
    db.prepare(`UPDATE properties SET updated_at = ?${clearNote ? ", changes_note = ''" : ""} WHERE id = ?`).run(nowIso(), propertyId);
}

function hasPendingChanges(db, propertyId) {
    return Boolean(Number(db.prepare(`SELECT ${HAS_PENDING_CHANGES_SQL} AS pending FROM properties p WHERE p.id = ?`).get(propertyId).pending));
}

function applyRow(db, table, row, columns, setAmenities) {
    const changes = parseChanges(row.pending_changes);
    if (changes && row.changes_status === "pending") {
        const keys = Object.keys(columns).filter(key => Object.hasOwn(changes, key));
        if (keys.length) {
            db.prepare(`UPDATE ${table} SET ${keys.map(key => columns[key] + " = ?").join(", ")} WHERE id = ?`)
                .run(...keys.map(key => changes[key]), row.id);
        }
        if (Array.isArray(changes.amenities)) setAmenities(row.id, changes.amenities);
        db.prepare(`UPDATE ${table} SET pending_changes = NULL, changes_status = 'none' WHERE id = ?`).run(row.id);
    }
}

function eachRoom(db, propertyId, callback) {
    db.prepare("SELECT * FROM rooms WHERE property_id = ? AND deleted_at IS NULL").all(propertyId).forEach(callback);
}

// Call inside a transaction.
function approvePendingChanges(db, propertyId, setAmenities) {
    applyRow(db, "properties", db.prepare("SELECT * FROM properties WHERE id = ?").get(propertyId), PROPERTY_REVIEW_COLUMNS,
        (id, names) => setAmenities(db, "property_amenities", "property_id", id, names));
    db.prepare("UPDATE property_images SET review_status = 'live' WHERE property_id = ? AND review_status = 'pending'").run(propertyId);
    eachRoom(db, propertyId, room => {
        applyRow(db, "rooms", room, ROOM_REVIEW_COLUMNS, (id, names) => setAmenities(db, "room_amenities", "room_id", id, names));
        db.prepare("UPDATE rooms SET review_status = 'live' WHERE id = ? AND review_status = 'pending'").run(room.id);
        db.prepare("UPDATE room_images SET review_status = 'live' WHERE room_id = ? AND review_status = 'pending'").run(room.id);
    });
    db.prepare("UPDATE properties SET changes_note = '' WHERE id = ?").run(propertyId);
}

// Call inside a transaction. The owner's draft is kept so it can be corrected and resubmitted.
function rejectPendingChanges(db, propertyId, note) {
    db.prepare(`UPDATE properties SET changes_note = ?, changes_status = CASE changes_status WHEN 'pending' THEN 'rejected' ELSE changes_status END
        WHERE id = ?`).run(note, propertyId);
    db.prepare("UPDATE property_images SET review_status = 'rejected' WHERE property_id = ? AND review_status = 'pending'").run(propertyId);
    eachRoom(db, propertyId, room => {
        db.prepare(`UPDATE rooms SET changes_status = CASE changes_status WHEN 'pending' THEN 'rejected' ELSE changes_status END,
            review_status = CASE review_status WHEN 'pending' THEN 'rejected' ELSE review_status END WHERE id = ?`).run(room.id);
        db.prepare("UPDATE room_images SET review_status = 'rejected' WHERE room_id = ? AND review_status = 'pending'").run(room.id);
    });
}

module.exports = {
    PROPERTY_REVIEW_COLUMNS, ROOM_REVIEW_COLUMNS, HAS_PENDING_CHANGES_SQL, assertNotSuspended, parseChanges, changedFields,
    stageChanges, touchProperty, hasPendingChanges, approvePendingChanges, rejectPendingChanges
};
