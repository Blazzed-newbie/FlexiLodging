"use strict";

const crypto = require("node:crypto");
const { transaction } = require("../database");
const { hashPassword, verifyPassword, createSession } = require("../auth");
const { PROPERTY_SELECT, formatProperty, setAmenities } = require("./owner");
const { HAS_PENDING_CHANGES_SQL, hasPendingChanges, approvePendingChanges, rejectPendingChanges } = require("../listing-review");
const { PAYMENT_STATUS_SQL, reviewPayment, emailReceipt } = require("../qr-payments");
const {
    HttpError, nowIso, sendJson, readJson, requireRole, requiredString, optionalString,
    validEmail, validPhone, parsePage, sessionCookie
} = require("../api-utils");

const LISTING_STATUSES = new Set(["draft", "pending_approval", "published", "rejected", "suspended"]);
const ACCOUNT_STATUSES = new Set(["active", "suspended"]);
const DECISIONS = {
    approve: { from: ["pending_approval", "rejected"], note: false },
    reject: { from: ["pending_approval", "published", "suspended"], note: true },
    suspend: { from: ["pending_approval", "published", "rejected", "draft"], note: true },
    reinstate: { from: ["suspended"], note: true },
    approve_changes: { from: ["published"], note: false },
    reject_changes: { from: ["published"], note: true }
};

// Runs inside a transaction. Returns the resulting listing status.
function applyDecision(db, admin, property, decision, note, timestamp) {
    const needsPendingChanges = decision === "approve_changes" || decision === "reject_changes";
    if (!DECISIONS[decision].from.includes(property.listing_status)) {
        throw new HttpError(409, property.listing_status === "suspended"
            ? "This listing is suspended. Lift the suspension or reject it instead."
            : "That decision is not available while the listing is " + property.listing_status.replace("_", " ") + ".");
    }
    if (needsPendingChanges && !hasPendingChanges(db, property.id)) throw new HttpError(409, "This listing has no changes waiting for review.");
    if (decision === "approve") {
        const roomCount = Number(db.prepare(`SELECT COUNT(*) AS count FROM rooms
            WHERE property_id = ? AND deleted_at IS NULL AND enabled = 1 AND review_status <> 'rejected'`).get(property.id).count);
        if (!roomCount) throw new HttpError(409, "This property needs at least one enabled room before approval.");
    }

    let status = property.listing_status;
    if (decision === "approve") {
        status = "published";
        approvePendingChanges(db, property.id, setAmenities);
        db.prepare(`UPDATE properties SET listing_status = 'published', is_active = 1, approval_note = '',
            approved_by = ?, approved_at = ?, rejected_by = NULL, rejected_at = NULL, rejection_reason = '', updated_at = ? WHERE id = ?`)
            .run(admin.id, timestamp, timestamp, property.id);
    } else if (decision === "reject") {
        status = "rejected";
        db.prepare(`UPDATE properties SET listing_status = 'rejected', is_active = 0, approval_note = ?, approved_by = NULL,
            approved_at = NULL, rejected_by = ?, rejected_at = ?, rejection_reason = ?, updated_at = ? WHERE id = ?`)
            .run(note, admin.id, timestamp, note, timestamp, property.id);
    } else if (decision === "suspend") {
        status = "suspended";
        db.prepare("UPDATE properties SET listing_status = 'suspended', approval_note = ?, updated_at = ? WHERE id = ?")
            .run(note, timestamp, property.id);
    } else if (decision === "reinstate") {
        // Only a listing that was approved before the suspension returns to the public site directly.
        status = property.approved_at ? "published" : "pending_approval";
        db.prepare("UPDATE properties SET listing_status = ?, approval_note = '', updated_at = ? WHERE id = ?")
            .run(status, timestamp, property.id);
    } else if (decision === "approve_changes") {
        approvePendingChanges(db, property.id, setAmenities);
        db.prepare("UPDATE properties SET approved_by = ?, approved_at = ?, updated_at = ? WHERE id = ?")
            .run(admin.id, timestamp, timestamp, property.id);
    } else {
        rejectPendingChanges(db, property.id, note);
        db.prepare("UPDATE properties SET updated_at = ? WHERE id = ?").run(timestamp, property.id);
    }
    recordActivity(db, admin.id, "property_" + decision, "property", property.id,
        "Property " + decision.replace("_", " ") + ": " + property.name + (note ? " · " + note : ""), timestamp);
    return status;
}

function recordActivity(db, adminId, action, entityType, entityId, summary, timestamp) {
    db.prepare(`INSERT INTO admin_activity (id, actor_id, action, entity_type, entity_id, summary, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)`).run(crypto.randomUUID(), adminId, action, entityType, entityId, summary, timestamp || nowIso());
}

function queryText(url, key, maximum) {
    return String(url.searchParams.get(key) || "").trim().slice(0, maximum || 100);
}

function logModeration(event, details) {
    console.warn("[admin-moderation] " + event, JSON.stringify(details));
}

function overviewData(db, admin) {
    const raw = db.prepare(`SELECT
        (SELECT COUNT(*) FROM users) AS totalUsers,
        (SELECT COUNT(*) FROM user_roles WHERE role = 'traveller') AS travellers,
        (SELECT COUNT(*) FROM user_roles WHERE role = 'owner') AS owners,
        (SELECT COUNT(*) FROM properties WHERE deleted_at IS NULL) AS totalProperties,
        (SELECT COUNT(*) FROM properties WHERE listing_status = 'pending_approval' AND deleted_at IS NULL) AS pendingProperties,
        (SELECT COUNT(*) FROM properties p WHERE p.listing_status = 'published' AND p.deleted_at IS NULL AND ${HAS_PENDING_CHANGES_SQL}) AS pendingChanges,
        (SELECT COUNT(*) FROM properties WHERE listing_status = 'suspended' AND deleted_at IS NULL) AS suspendedProperties,
        (SELECT COUNT(*) FROM properties WHERE listing_status = 'published' AND deleted_at IS NULL) AS approvedProperties,
        (SELECT COUNT(*) FROM properties WHERE listing_status = 'rejected' AND deleted_at IS NULL) AS rejectedProperties,
        (SELECT COUNT(*) FROM bookings) AS totalBookings,
        (SELECT COUNT(*) FROM bookings WHERE status = 'pending') AS pendingBookings,
        (SELECT COUNT(*) FROM qr_payments qp JOIN bookings b ON b.id = qp.booking_id WHERE qp.status = 'submitted' AND b.status = 'pending') AS paymentsToCheck,
        (SELECT COUNT(*) FROM owner_profiles WHERE verification_status = 'pending') AS pendingOwners`).get();
    const stats = Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, Number(value)]));
    const recentActivity = db.prepare(`SELECT action, summary, created_at AS createdAt, actorName FROM (
        SELECT 'account_created' AS action, 'New account: ' || u.full_name || ' · ' || u.role AS summary,
            u.created_at AS created_at, u.full_name AS actorName FROM users u
        UNION ALL
        SELECT 'property_' || p.listing_status AS action, 'Property ' || p.name || ' · ' || replace(p.listing_status, '_', ' ') AS summary,
            p.updated_at AS created_at, u.full_name AS actorName FROM properties p JOIN users u ON u.id = p.owner_user_id WHERE p.deleted_at IS NULL
        UNION ALL
        SELECT 'booking_created' AS action, 'Booking ' || b.reference || ' · ' || p.name AS summary,
            b.created_at AS created_at, b.guest_name AS actorName FROM bookings b JOIN properties p ON p.id = b.property_id
        UNION ALL
        SELECT aa.action, aa.summary, aa.created_at, u.full_name AS actorName
            FROM admin_activity aa JOIN users u ON u.id = aa.actor_id
    ) ORDER BY created_at DESC LIMIT 20`).all();
    return { stats, recentActivity, administrator: { id: admin.id, fullName: admin.fullName, email: admin.email } };
}

async function handleAdmin(req, res, ctx, url) {
    const route = url.pathname;
    if (!route.startsWith("/api/admin/")) return false;
    const admin = requireRole(req, ctx.db, ["admin"]);
    const db = ctx.db;

    if (req.method === "GET" && route === "/api/admin/overview") {
        sendJson(res, 200, overviewData(db, admin));
        return true;
    }

    if (req.method === "GET" && route === "/api/admin/profile") {
        sendJson(res, 200, { user: admin });
        return true;
    }
    if (req.method === "POST" && route === "/api/admin/profile") {
        const body = await readJson(req);
        const fullName = requiredString(body.fullName, "Full name", 100, 2);
        const email = validEmail(body.email);
        const phone = body.phone == null || body.phone === "" ? "" : validPhone(body.phone);
        try {
            db.prepare("UPDATE users SET full_name = ?, email = ?, phone = ?, updated_at = ? WHERE id = ?")
                .run(fullName, email, phone, nowIso(), admin.id);
        } catch (error) {
            if (String(error.message).includes("users.email")) throw new HttpError(409, "That email is already used by another account.");
            throw error;
        }
        sendJson(res, 200, { user: requireRole(req, db, ["admin"]) });
        return true;
    }
    if (req.method === "POST" && route === "/api/admin/password") {
        const body = await readJson(req);
        const currentPassword = requiredString(body.currentPassword, "Current password", 200, 1);
        const newPassword = requiredString(body.newPassword, "New password", 200, 10);
        if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) throw new HttpError(400, "New password must contain at least one letter and one number.");
        const stored = db.prepare("SELECT password_hash FROM users WHERE id = ?").get(admin.id);
        if (!stored || !verifyPassword(currentPassword, stored.password_hash)) throw new HttpError(400, "Current password is incorrect.");
        const token = transaction(db, () => {
            db.prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?").run(hashPassword(newPassword), nowIso(), admin.id);
            db.prepare("DELETE FROM sessions WHERE user_id = ?").run(admin.id);
            return createSession(db, admin.id);
        });
        sendJson(res, 200, { ok: true }, { "Set-Cookie": sessionCookie(token, ctx.secureCookie) });
        return true;
    }

    if (req.method === "GET" && route === "/api/admin/owners") {
        const { page, limit, offset } = parsePage(url.searchParams);
        const status = url.searchParams.get("status");
        const search = queryText(url, "search", 120);
        const clauses = ["EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role = 'owner')"];
        const params = [];
        if (["pending", "verified", "rejected"].includes(status)) { clauses.push("op.verification_status = ?"); params.push(status); }
        if (search) { clauses.push("(u.full_name LIKE ? OR u.email LIKE ? COLLATE NOCASE OR op.business_name LIKE ?)"); params.push("%" + search + "%", "%" + search + "%", "%" + search + "%"); }
        const where = clauses.join(" AND ");
        const total = Number(db.prepare(`SELECT COUNT(*) AS count FROM users u JOIN owner_profiles op ON op.user_id = u.id WHERE ${where}`).get(...params).count);
        const owners = db.prepare(`SELECT u.id, u.full_name AS fullName, u.email, u.phone, u.account_status AS accountStatus, u.created_at AS createdAt,
            op.business_name AS businessName, op.verification_status AS verificationStatus, op.verification_note AS verificationNote,
            op.updated_at AS verificationUpdatedAt,
            (SELECT COUNT(*) FROM properties p WHERE p.owner_user_id = u.id AND p.deleted_at IS NULL) AS propertyCount
            FROM users u JOIN owner_profiles op ON op.user_id = u.id WHERE ${where} ORDER BY
            CASE op.verification_status WHEN 'pending' THEN 0 ELSE 1 END, u.created_at DESC LIMIT ? OFFSET ?`)
            .all(...params, limit, offset);
        sendJson(res, 200, { data: owners, total, page, limit });
        return true;
    }

    const ownerVerification = route.match(/^\/api\/admin\/owners\/([^/]+)\/verification$/);
    if (req.method === "POST" && ownerVerification) {
        const body = await readJson(req);
        const status = requiredString(body.status, "Verification status", 20);
        if (!["verified", "rejected"].includes(status)) throw new HttpError(400, "Choose verified or rejected.");
        const note = optionalString(body.note, "Verification note", 1000);
        if (status === "rejected" && note.length < 3) throw new HttpError(400, "Provide a reason for rejecting owner verification.");
        const profile = db.prepare(`SELECT u.id, u.full_name AS fullName, op.verification_status AS previousStatus
            FROM owner_profiles op JOIN users u ON u.id = op.user_id WHERE op.user_id = ?`).get(ownerVerification[1]);
        if (!profile) throw new HttpError(404, "Property owner not found.");
        const timestamp = nowIso();
        transaction(db, () => {
            db.prepare("UPDATE owner_profiles SET verification_status = ?, verification_note = ?, updated_at = ? WHERE user_id = ?")
                .run(status, note, timestamp, profile.id);
            recordActivity(db, admin.id, "owner_verification_" + status, "owner", profile.id,
                "Owner verification " + status + ": " + profile.fullName, timestamp);
        });
        sendJson(res, 200, { ok: true, verificationStatus: status, verificationNote: note, verifiedAt: status === "verified" ? timestamp : null });
        return true;
    }

    if (req.method === "GET" && route === "/api/admin/users") {
        const { page, limit, offset } = parsePage(url.searchParams);
        const search = queryText(url, "search", 120);
        const type = url.searchParams.get("type");
        const status = url.searchParams.get("status");
        const clauses = ["1 = 1"];
        const params = [];
        if (["traveller", "owner", "admin"].includes(type)) {
            clauses.push("EXISTS (SELECT 1 FROM user_roles filter_role WHERE filter_role.user_id = u.id AND filter_role.role = ?)");
            params.push(type);
        }
        if (ACCOUNT_STATUSES.has(status)) { clauses.push("u.account_status = ?"); params.push(status); }
        if (search) { clauses.push("(u.full_name LIKE ? OR u.email LIKE ? COLLATE NOCASE)"); params.push("%" + search + "%", "%" + search + "%"); }
        const where = clauses.join(" AND ");
        const total = Number(db.prepare(`SELECT COUNT(*) AS count FROM users u WHERE ${where}`).get(...params).count);
        const users = db.prepare(`SELECT u.id, u.full_name AS fullName, u.email, u.phone, u.account_status AS accountStatus,
            u.created_at AS createdAt, GROUP_CONCAT(ur.role, ',') AS roles,
            op.business_name AS businessName, op.verification_status AS verificationStatus,
            (SELECT COUNT(*) FROM properties p WHERE p.owner_user_id = u.id AND p.deleted_at IS NULL) AS propertyCount,
            (SELECT COUNT(*) FROM bookings b WHERE b.traveller_user_id = u.id) AS bookingCount
            FROM users u JOIN user_roles ur ON ur.user_id = u.id LEFT JOIN owner_profiles op ON op.user_id = u.id
            WHERE ${where} GROUP BY u.id ORDER BY u.created_at DESC LIMIT ? OFFSET ?`)
            .all(...params, limit, offset).map(user => ({ ...user, roles: String(user.roles || "").split(",").filter(Boolean), isSelf: user.id === admin.id }));
        sendJson(res, 200, { data: users, total, page, limit });
        return true;
    }

    const userStatus = route.match(/^\/api\/admin\/users\/([^/]+)\/status$/);
    if (req.method === "POST" && userStatus) {
        const body = await readJson(req);
        const status = requiredString(body.status, "Account status", 20);
        if (!ACCOUNT_STATUSES.has(status)) throw new HttpError(400, "Choose active or suspended.");
        const target = db.prepare(`SELECT id, full_name AS fullName, account_status AS accountStatus,
            EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = users.id AND ur.role = 'admin') AS isAdmin
            FROM users WHERE id = ?`).get(userStatus[1]);
        if (!target) throw new HttpError(404, "User not found.");
        if (Number(target.isAdmin) && status === "suspended") throw new HttpError(409, "Administrator accounts cannot be suspended through user management.");
        const timestamp = nowIso();
        transaction(db, () => {
            db.prepare("UPDATE users SET account_status = ?, updated_at = ? WHERE id = ?").run(status, timestamp, target.id);
            if (status === "suspended") db.prepare("DELETE FROM sessions WHERE user_id = ?").run(target.id);
            recordActivity(db, admin.id, "account_" + status, "user", target.id,
                "Account " + status + ": " + target.fullName, timestamp);
        });
        sendJson(res, 200, { ok: true, accountStatus: status, sessionsRevoked: status === "suspended" });
        return true;
    }

    if (req.method === "GET" && route === "/api/admin/properties") {
        const { page, limit, offset } = parsePage(url.searchParams);
        const status = url.searchParams.get("status");
        const search = queryText(url, "search", 120);
        const clauses = [url.searchParams.get("includeArchived") === "true" ? "1 = 1" : "p.deleted_at IS NULL"];
        const params = [];
        if (LISTING_STATUSES.has(status)) { clauses.push("p.listing_status = ?"); params.push(status); }
        if (status === "review_queue") clauses.push(`(p.listing_status = 'pending_approval' OR (p.listing_status = 'published' AND ${HAS_PENDING_CHANGES_SQL}))`);
        if (search) {
            clauses.push("(p.name LIKE ? OR p.municipality LIKE ? OR p.district LIKE ? OR d.name LIKE ? OR u.full_name LIKE ? OR u.email LIKE ? COLLATE NOCASE)");
            for (let i = 0; i < 6; i++) params.push("%" + search + "%");
        }
        const where = clauses.join(" AND ");
        const total = Number(db.prepare(`SELECT COUNT(*) AS count FROM properties p JOIN users u ON u.id = p.owner_user_id JOIN destinations d ON d.id = p.destination_id WHERE ${where}`).get(...params).count);
        const properties = db.prepare(`SELECT p.id, p.name, p.property_type AS propertyType, p.description, p.listing_status AS listingStatus,
            p.is_active AS isActive, p.deleted_at AS deletedAt, p.created_at AS createdAt, p.updated_at AS updatedAt, p.approval_note AS approvalNote,
            p.approved_by AS approvedBy, p.approved_at AS approvedAt, p.rejected_by AS rejectedBy, p.rejected_at AS rejectedAt,
            p.rejection_reason AS rejectionReason, d.name AS destinationName, p.province, p.district, p.municipality, p.street_address AS streetAddress,
            u.id AS ownerId, u.full_name AS ownerName, u.email AS ownerEmail, u.phone AS ownerPhone, u.account_status AS ownerAccountStatus,
            op.business_name AS businessName, op.verification_status AS ownerVerificationStatus,
            (p.listing_status = 'published' AND ${HAS_PENDING_CHANGES_SQL}) AS hasPendingChanges,
            (SELECT COUNT(*) FROM rooms r WHERE r.property_id = p.id AND r.deleted_at IS NULL AND r.enabled = 1) AS enabledRoomCount,
            (SELECT pi.file_key FROM property_images pi WHERE pi.property_id = p.id ORDER BY pi.is_primary DESC, pi.created_at, pi.id LIMIT 1) AS coverImage
            FROM properties p JOIN users u ON u.id = p.owner_user_id JOIN owner_profiles op ON op.user_id = u.id
            JOIN destinations d ON d.id = p.destination_id WHERE ${where}
            ORDER BY CASE p.listing_status WHEN 'pending_approval' THEN 0 WHEN 'published' THEN 1 WHEN 'rejected' THEN 2 ELSE 3 END, p.created_at DESC LIMIT ? OFFSET ?`)
            .all(...params, limit, offset).map(item => ({ ...item, isActive: Boolean(item.isActive), hasPendingChanges: Boolean(item.hasPendingChanges), isArchived: Boolean(item.deletedAt), coverImage: item.coverImage ? "/uploads/" + item.coverImage : null }));
        sendJson(res, 200, { data: properties, total, page, limit });
        return true;
    }

    const propertyDecision = route.match(/^\/api\/admin\/properties\/([^/]+)\/decision$/);
    if (req.method === "POST" && propertyDecision) {
        const body = await readJson(req);
        const decision = requiredString(body.decision, "Decision", 20);
        if (!Object.hasOwn(DECISIONS, decision)) {
            logModeration("rejected-invalid-decision", { adminId: admin.id, propertyId: propertyDecision[1], decision });
            throw new HttpError(400, "Choose approve, reject, suspend, reinstate, approve_changes or reject_changes.");
        }
        const note = optionalString(body.note, "Decision note", 1000);
        const property = db.prepare("SELECT * FROM properties WHERE id = ? AND deleted_at IS NULL").get(propertyDecision[1]);
        if (!property) {
            logModeration("rejected-property-not-found", { adminId: admin.id, propertyId: propertyDecision[1], decision });
            throw new HttpError(404, "Property not found.");
        }
        if (DECISIONS[decision].note && note.length < 3) {
            logModeration("rejected-missing-reason", { adminId: admin.id, propertyId: property.id, decision });
            throw new HttpError(400, "Provide a reason for this decision (at least 3 characters).");
        }
        const timestamp = nowIso();
        if (body.expectedUpdatedAt != null && body.expectedUpdatedAt !== property.updated_at) {
            throw new HttpError(409, "The owner changed this listing after you opened it. Review the latest version and decide again.");
        }
        const status = transaction(db, () => applyDecision(db, admin, property, decision, note, timestamp));
        logModeration("persisted", { adminId: admin.id, propertyId: property.id, decision, listingStatus: status });
        sendJson(res, 200, { ok: true, listingStatus: status, approvedBy: decision === "approve" ? admin.id : null,
            approvedAt: decision === "approve" ? timestamp : null, rejectedBy: decision === "reject" ? admin.id : null,
            rejectedAt: decision === "reject" ? timestamp : null, rejectionReason: decision === "reject" ? note : "" });
        return true;
    }

    const propertyDetail = route.match(/^\/api\/admin\/properties\/([^/]+)$/);
    if (req.method === "GET" && propertyDetail) {
        const row = db.prepare(PROPERTY_SELECT + " WHERE p.id = ?").get(propertyDetail[1]);
        if (!row) throw new HttpError(404, "Property not found.");
        const property = formatProperty(db, row, true);
        property.approvedBy = row.approved_by;
        property.approvedAt = row.approved_at;
        property.rejectedBy = row.rejected_by;
        property.rejectedAt = row.rejected_at;
        property.rejectionReason = row.rejection_reason || "";
        property.deletedAt = row.deleted_at;
        property.owner = db.prepare(`SELECT u.id, u.full_name AS fullName, u.email, u.phone, u.account_status AS accountStatus,
            op.business_name AS businessName, op.verification_status AS verificationStatus, op.verification_note AS verificationNote
            FROM users u LEFT JOIN owner_profiles op ON op.user_id = u.id WHERE u.id = ?`).get(row.owner_user_id);
        property.moderationHistory = db.prepare(`SELECT aa.action, aa.summary, aa.created_at AS createdAt, u.full_name AS actorName
            FROM admin_activity aa JOIN users u ON u.id = aa.actor_id
            WHERE aa.entity_type = 'property' AND aa.entity_id = ? ORDER BY aa.created_at DESC LIMIT 50`).all(row.id);
        sendJson(res, 200, { property });
        return true;
    }

    if (req.method === "GET" && route === "/api/admin/bookings") {
        const { page, limit, offset } = parsePage(url.searchParams);
        const search = queryText(url, "search", 120);
        const status = url.searchParams.get("status");
        const clauses = ["1 = 1"];
        const params = [];
        if (["pending", "confirmed", "rejected", "cancelled", "completed"].includes(status)) { clauses.push("b.status = ?"); params.push(status); }
        if (search) { clauses.push("(b.reference LIKE ? OR b.guest_name LIKE ? OR b.guest_email LIKE ? COLLATE NOCASE OR p.name LIKE ?)"); for (let i = 0; i < 4; i++) params.push("%" + search + "%"); }
        const where = clauses.join(" AND ");
        const total = Number(db.prepare(`SELECT COUNT(*) AS count FROM bookings b JOIN properties p ON p.id = b.property_id WHERE ${where}`).get(...params).count);
        const bookings = db.prepare(`SELECT b.id, b.reference, b.property_id AS propertyId, p.name AS propertyName,
            b.room_id AS roomId, r.name AS roomName, b.traveller_user_id AS travellerUserId,
            b.guest_name AS guestName, b.guest_email AS guestEmail, b.guest_phone AS guestPhone,
            b.checkin_date AS checkinDate, b.checkout_date AS checkoutDate, b.adults, b.children, b.room_count AS roomCount,
            b.nightly_price_npr AS nightlyPriceNpr, b.total_price_npr AS totalPriceNpr, b.status,
            ${PAYMENT_STATUS_SQL} AS paymentStatus, qp.amount_inr AS amountInr, qp.payer_reference AS payerReference,
            qp.received_inr AS receivedInr, qp.email_status AS emailStatus, qp.email_error AS emailError, b.status_reason AS statusReason, b.created_at AS createdAt, b.updated_at AS updatedAt
            FROM bookings b JOIN properties p ON p.id = b.property_id JOIN rooms r ON r.id = b.room_id
            LEFT JOIN qr_payments qp ON qp.booking_id = b.id WHERE ${where}
            ORDER BY (qp.status = 'submitted' AND b.status = 'pending') DESC, b.created_at DESC LIMIT ? OFFSET ?`).all(...params, limit, offset);
        sendJson(res, 200, { data: bookings, total, page, limit });
        return true;
    }

    if (req.method === "GET" && route === "/api/admin/payments-to-check") {
        sendJson(res, 200, { count: overviewData(db, admin).stats.paymentsToCheck });
        return true;
    }

    const paymentAction = route.match(/^\/api\/admin\/bookings\/([^/]+)\/payment(\/email)?$/);
    if (req.method === "POST" && paymentAction) {
        const body = await readJson(req);
        const reference = paymentAction[1];
        if (!paymentAction[2]) {
            transaction(db, () => {
                const summary = reviewPayment(db, admin.id, reference, body);
                recordActivity(db, admin.id, "payment_" + body.decision, "booking", reference, summary);
            });
            if (body.decision !== "received") {
                sendJson(res, 200, { ok: true });
                return true;
            }
        }
        sendJson(res, 200, { ok: true, email: await emailReceipt(db, ctx.env, reference) });
        return true;
    }

    if (req.method === "GET" && route === "/api/admin/reports") {
        const propertyStatus = db.prepare(`SELECT listing_status AS status, COUNT(*) AS count FROM properties WHERE deleted_at IS NULL GROUP BY listing_status ORDER BY listing_status`).all();
        const bookingStatus = db.prepare("SELECT status, COUNT(*) AS count FROM bookings GROUP BY status ORDER BY status").all();
        const propertyDestinations = db.prepare(`SELECT d.name AS destination, COUNT(p.id) AS properties,
            SUM(CASE WHEN p.listing_status = 'published' AND p.is_active = 1 THEN 1 ELSE 0 END) AS publishedProperties
            FROM destinations d LEFT JOIN properties p ON p.destination_id = d.id AND p.deleted_at IS NULL
            GROUP BY d.id ORDER BY properties DESC, d.name LIMIT 12`).all();
        const monthlyBookings = db.prepare(`SELECT substr(created_at, 1, 7) AS month, COUNT(*) AS bookings,
            SUM(total_price_npr) AS estimatedValueNpr FROM bookings WHERE created_at >= date('now', '-11 months')
            GROUP BY substr(created_at, 1, 7) ORDER BY month`).all().map(item => ({ ...item, bookings: Number(item.bookings), estimatedValueNpr: Number(item.estimatedValueNpr || 0) }));
        const totals = db.prepare(`SELECT COUNT(*) AS bookings, COALESCE(SUM(total_price_npr), 0) AS estimatedBookingValueNpr,
            COALESCE(SUM(CASE WHEN payment_status = 'simulated_recorded' THEN total_price_npr ELSE 0 END), 0) AS simulatedRecordedNpr
            FROM bookings`).get();
        const receivedInr = Number(db.prepare("SELECT COALESCE(SUM(received_inr), 0) AS total FROM qr_payments WHERE status = 'received'").get().total);
        sendJson(res, 200, {
            propertyStatus: propertyStatus.map(item => ({ status: item.status, count: Number(item.count) })),
            bookingStatus: bookingStatus.map(item => ({ status: item.status, count: Number(item.count) })),
            propertyDestinations: propertyDestinations.map(item => ({ ...item, properties: Number(item.properties), publishedProperties: Number(item.publishedProperties || 0) })),
            monthlyBookings, totals: { bookings: Number(totals.bookings), estimatedBookingValueNpr: Number(totals.estimatedBookingValueNpr), simulatedRecordedNpr: Number(totals.simulatedRecordedNpr), receivedInr },
            note: "Booking values are stored in NPR and are estimates. Received by QR is the total in Indian rupees that an administrator marked as received."
        });
        return true;
    }

    throw new HttpError(404, "Administrator API route not found.");
}

module.exports = { handleAdmin };
