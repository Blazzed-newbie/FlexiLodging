"use strict";

const crypto = require("node:crypto");
const { hashPassword, verifyPassword } = require("../auth-password");
const { HttpError, nowIso, sendJson, readJson, requiredString, optionalString, validEmail, validPhone, parsePage, sessionCookie, tokenHash } = require("../api-utils");
const { requirePostgresRole } = require("../database/postgres-api-auth");
const { signedObjectUrl } = require("../database/supabase-storage");

const LISTING_STATUSES = new Set(["draft", "pending_approval", "published", "rejected", "suspended"]);
const ACCOUNT_STATUSES = new Set(["active", "suspended"]);

async function activity(tx, adminId, action, type, id, summary, timestamp) {
    await tx.query(
        "INSERT INTO admin_activity (id,actor_id,action,entity_type,entity_id,summary,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)",
        [crypto.randomUUID(), adminId, action, type, id, summary, timestamp]
    );
}

async function handlePostgresAdmin(req, res, ctx, url) {
    const route = url.pathname;
    if (!route.startsWith("/api/admin/")) return false;
    const db = ctx.db;
    const admin = await requirePostgresRole(req, db, ["admin"]);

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
            await db.query("UPDATE users SET full_name=$1,email=$2,phone=$3,updated_at=$4 WHERE id=$5", [fullName, email, phone, nowIso(), admin.id]);
        } catch (error) {
            if (error && error.code === "23505") throw new HttpError(409, "That email is already used by another account.");
            throw error;
        }
        const result = await db.query('SELECT id,full_name AS "fullName",email,phone,role,account_status AS "accountStatus" FROM users WHERE id=$1', [admin.id]);
        sendJson(res, 200, { user: { ...result.rows[0], roles: admin.roles } });
        return true;
    }

    if (req.method === "POST" && route === "/api/admin/password") {
        const body = await readJson(req);
        const currentPassword = requiredString(body.currentPassword, "Current password", 200, 1);
        const newPassword = requiredString(body.newPassword, "New password", 200, 10);
        if (!/[A-Za-z]/.test(newPassword) || !/\\d/.test(newPassword)) throw new HttpError(400, "New password must contain at least one letter and one number.");
        const stored = await db.query("SELECT password_hash FROM users WHERE id=$1", [admin.id]);
        if (!stored.rows.length || !verifyPassword(currentPassword, stored.rows[0].password_hash)) throw new HttpError(400, "Current password is incorrect.");
        const token = crypto.randomBytes(32).toString("base64url");
        const timestamp = nowIso();
        await db.transaction(async tx => {
            await tx.query("UPDATE users SET password_hash=$1,updated_at=$2 WHERE id=$3", [hashPassword(newPassword), timestamp, admin.id]);
            await tx.query("DELETE FROM sessions WHERE user_id=$1", [admin.id]);
            await tx.query("INSERT INTO sessions (token_hash,user_id,expires_at,created_at) VALUES ($1,$2,$3,$4)",
                [tokenHash(token), admin.id, Date.now() + 7 * 24 * 60 * 60 * 1000, timestamp]);
        });
        sendJson(res, 200, { ok: true }, { "Set-Cookie": sessionCookie(token, ctx.secureCookie !== false) });
        return true;
    }

    if (req.method === "GET" && route === "/api/admin/overview") {
        const [counts, activityRows] = await Promise.all([
            db.query(`SELECT
                (SELECT COUNT(*) FROM users)::int AS "totalUsers",
                (SELECT COUNT(*) FROM user_roles WHERE role='traveller')::int AS travellers,
                (SELECT COUNT(*) FROM user_roles WHERE role='owner')::int AS owners,
                (SELECT COUNT(*) FROM properties WHERE deleted_at IS NULL)::int AS "totalProperties",
                (SELECT COUNT(*) FROM properties WHERE listing_status='pending_approval' AND deleted_at IS NULL)::int AS "pendingProperties",
                (SELECT COUNT(*) FROM properties WHERE listing_status='published' AND deleted_at IS NULL)::int AS "approvedProperties",
                (SELECT COUNT(*) FROM properties WHERE listing_status='rejected' AND deleted_at IS NULL)::int AS "rejectedProperties",
                (SELECT COUNT(*) FROM bookings)::int AS "totalBookings",
                (SELECT COUNT(*) FROM bookings WHERE status='pending')::int AS "pendingBookings",
                (SELECT COUNT(*) FROM owner_profiles WHERE verification_status='pending')::int AS "pendingOwnersVerification"`),
            db.query(`SELECT action,summary,created_at AS "createdAt",actor_name AS "actorName" FROM (
                SELECT 'account_created' AS action,'New account: '||u.full_name||' · '||u.role AS summary,u.created_at,u.full_name AS actor_name FROM users u
                UNION ALL
                SELECT 'property_'||p.listing_status,'Property '||p.name||' · '||replace(p.listing_status,'_',' '),p.updated_at,u.full_name
                FROM properties p JOIN users u ON u.id=p.owner_user_id WHERE p.deleted_at IS NULL
                UNION ALL
                SELECT 'booking_created','Booking '||b.reference||' · '||p.name,b.created_at,b.guest_name
                FROM bookings b JOIN properties p ON p.id=b.property_id
                UNION ALL
                SELECT aa.action,aa.summary,aa.created_at,u.full_name FROM admin_activity aa JOIN users u ON u.id=aa.actor_id
            ) events ORDER BY created_at DESC LIMIT 20`)
        ]);
        const stats = counts.rows[0];
        sendJson(res, 200, { stats, recentActivity: activityRows.rows, administrator: { id: admin.id, fullName: admin.fullName, email: admin.email } });
        return true;
    }

    if (req.method === "GET" && route === "/api/admin/owners") {
        const { page, limit, offset } = parsePage(url.searchParams);
        const values = [];
        const clauses = ["EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id=u.id AND ur.role='owner')"];
        const status = url.searchParams.get("status");
        if (["pending", "verified", "rejected"].includes(status)) { values.push(status); clauses.push("op.verification_status=$" + values.length); }
        const search = String(url.searchParams.get("search") || "").trim().slice(0, 120);
        if (search) {
            values.push("%" + search + "%");
            const n = values.length;
            clauses.push("(u.full_name ILIKE $" + n + " OR u.email ILIKE $" + n + " OR op.business_name ILIKE $" + n + ")");
        }
        const where = clauses.join(" AND ");
        const count = await db.query("SELECT COUNT(*)::int AS count FROM users u JOIN owner_profiles op ON op.user_id=u.id WHERE " + where, values);
        const rows = await db.query(
            `SELECT u.id,u.full_name AS "fullName",u.email,u.phone,u.account_status AS "accountStatus",u.created_at AS "createdAt",
                    op.business_name AS "businessName",op.verification_status AS "verificationStatus",
                    op.verification_note AS "verificationNote",op.updated_at AS "verificationUpdatedAt",
                    (SELECT COUNT(*)::int FROM properties p WHERE p.owner_user_id=u.id AND p.deleted_at IS NULL) AS "propertyCount"
             FROM users u JOIN owner_profiles op ON op.user_id=u.id WHERE ${where}
             ORDER BY CASE op.verification_status WHEN 'pending' THEN 0 ELSE 1 END,u.created_at DESC
             LIMIT $${values.length+1} OFFSET $${values.length+2}`,
            [...values, limit, offset]
        );
        sendJson(res, 200, { data: rows.rows, total: Number(count.rows[0].count), page, limit });
        return true;
    }

    const verification = route.match(/^\/api\/admin\/owners\/([^/]+)\/verification$/);
    if (req.method === "POST" && verification) {
        const body = await readJson(req);
        const status = requiredString(body.status, "Verification status", 20);
        if (!["verified", "rejected"].includes(status)) throw new HttpError(400, "Choose verified or rejected.");
        const note = optionalString(body.note, "Verification note", 1000);
        if (status === "rejected" && note.length < 3) throw new HttpError(400, "Provide a reason for rejecting owner verification.");
        const timestamp = nowIso();
        await db.transaction(async tx => {
            const found = await tx.query("SELECT u.id,u.full_name AS name FROM owner_profiles op JOIN users u ON u.id=op.user_id WHERE op.user_id=$1 FOR UPDATE OF op", [verification[1]]);
            if (!found.rows.length) throw new HttpError(404, "Property owner not found.");
            await tx.query("UPDATE owner_profiles SET verification_status=$1,verification_note=$2,updated_at=$3 WHERE user_id=$4", [status, note, timestamp, verification[1]]);
            await activity(tx, admin.id, "owner_verification_" + status, "owner", verification[1], "Owner verification " + status + ": " + found.rows[0].name, timestamp);
        });
        sendJson(res, 200, { ok: true, verificationStatus: status, verificationNote: note, verifiedAt: status === "verified" ? timestamp : null });
        return true;
    }

    if (req.method === "GET" && route === "/api/admin/users") {
        const { page, limit, offset } = parsePage(url.searchParams);
        const values = [];
        const clauses = ["1=1"];
        const type = url.searchParams.get("type");
        if (["traveller", "owner", "admin"].includes(type)) { values.push(type); clauses.push("EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id=u.id AND ur.role=$" + values.length + ")"); }
        const status = url.searchParams.get("status");
        if (ACCOUNT_STATUSES.has(status)) { values.push(status); clauses.push("u.account_status=$" + values.length); }
        const search = String(url.searchParams.get("search") || "").trim().slice(0, 120);
        if (search) { values.push("%" + search + "%"); clauses.push("(u.full_name ILIKE $" + values.length + " OR u.email ILIKE $" + values.length + ")"); }
        const where = clauses.join(" AND ");
        const count = await db.query("SELECT COUNT(*)::int AS count FROM users u WHERE " + where, values);
        const rows = await db.query(
            `SELECT u.id,u.full_name AS "fullName",u.email,u.phone,u.account_status AS "accountStatus",u.created_at AS "createdAt",
                    COALESCE(array_agg(DISTINCT ur.role) FILTER (WHERE ur.role IS NOT NULL),'{}') AS roles,
                    op.business_name AS "businessName",op.verification_status AS "verificationStatus",
                    (SELECT COUNT(*)::int FROM properties p WHERE p.owner_user_id=u.id AND p.deleted_at IS NULL) AS "propertyCount",
                    (SELECT COUNT(*)::int FROM bookings b WHERE b.traveller_user_id=u.id) AS "bookingCount"
             FROM users u LEFT JOIN user_roles ur ON ur.user_id=u.id LEFT JOIN owner_profiles op ON op.user_id=u.id
             WHERE ${where} GROUP BY u.id,op.business_name,op.verification_status
             ORDER BY u.created_at DESC LIMIT $${values.length+1} OFFSET $${values.length+2}`,
            [...values, limit, offset]
        );
        sendJson(res, 200, { data: rows.rows.map(row => ({ ...row, roles: row.roles || [], isSelf: row.id === admin.id })), total: Number(count.rows[0].count), page, limit });
        return true;
    }

    const userStatus = route.match(/^\/api\/admin\/users\/([^/]+)\/status$/);
    if (req.method === "POST" && userStatus) {
        const body = await readJson(req);
        const status = requiredString(body.status, "Account status", 20);
        if (!ACCOUNT_STATUSES.has(status)) throw new HttpError(400, "Choose active or suspended.");
        if (userStatus[1] === admin.id && status === "suspended") throw new HttpError(409, "You cannot suspend your own administrator account.");
        const timestamp = nowIso();
        await db.transaction(async tx => {
            const target = await tx.query(
                `SELECT u.id,u.full_name AS name,u.account_status AS status,
                    EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id=u.id AND ur.role='admin') AS is_admin
                 FROM users u WHERE u.id=$1 FOR UPDATE`, [userStatus[1]]
            );
            if (!target.rows.length) throw new HttpError(404, "User not found.");
            if (target.rows[0].is_admin && status === "suspended") throw new HttpError(409, "Administrator accounts cannot be suspended through user management.");
            await tx.query("UPDATE users SET account_status=$1,updated_at=$2 WHERE id=$3", [status, timestamp, userStatus[1]]);
            if (status === "suspended") await tx.query("DELETE FROM sessions WHERE user_id=$1", [userStatus[1]]);
            await activity(tx, admin.id, "account_" + status, "user", userStatus[1], "Account " + status + ": " + target.rows[0].name, timestamp);
        });
        sendJson(res, 200, { ok: true, accountStatus: status, sessionsRevoked: status === "suspended" });
        return true;
    }

    if (req.method === "GET" && route === "/api/admin/properties") {
        const { page, limit, offset } = parsePage(url.searchParams);
        const values = [];
        const clauses = [url.searchParams.get("includeArchived") === "true" ? "TRUE" : "p.deleted_at IS NULL"];
        const status = url.searchParams.get("status");
        if (LISTING_STATUSES.has(status)) { values.push(status); clauses.push("p.listing_status=$" + values.length); }
        const search = String(url.searchParams.get("search") || "").trim().slice(0, 120);
        if (search) {
            values.push("%" + search + "%");
            const n = values.length;
            clauses.push("(p.name ILIKE $" + n + " OR p.municipality ILIKE $" + n + " OR p.district ILIKE $" + n + " OR d.name ILIKE $" + n + " OR u.full_name ILIKE $" + n + " OR u.email ILIKE $" + n + ")");
        }
        const where = clauses.join(" AND ");
        const count = await db.query("SELECT COUNT(*)::int AS count FROM properties p JOIN users u ON u.id=p.owner_user_id JOIN destinations d ON d.id=p.destination_id WHERE " + where, values);
        const rows = await db.query(
            `SELECT p.id,p.name,p.property_type AS "propertyType",p.description,p.listing_status AS "listingStatus",
                    p.is_active AS "isActive",p.deleted_at AS "deletedAt",p.created_at AS "createdAt",p.updated_at AS "updatedAt",
                    p.approval_note AS "approvalNote",p.approved_by AS "approvedBy",p.approved_at AS "approvedAt",
                    p.rejected_by AS "rejectedBy",p.rejected_at AS "rejectedAt",p.rejection_reason AS "rejectionReason",
                    d.name AS "destinationName",p.province,p.district,p.municipality,p.street_address AS "streetAddress",
                    u.id AS "ownerId",u.full_name AS "ownerName",u.email AS "ownerEmail",u.phone AS "ownerPhone",
                    u.account_status AS "ownerAccountStatus",op.business_name AS "businessName",op.verification_status AS "ownerVerificationStatus",
                    (SELECT COUNT(*)::int FROM rooms r WHERE r.property_id=p.id AND r.deleted_at IS NULL AND r.enabled=1) AS "enabledRoomCount",
                    (SELECT file_key FROM property_images pi WHERE pi.property_id=p.id ORDER BY pi.is_primary DESC,pi.created_at,pi.id LIMIT 1) AS "coverImageKey"
             FROM properties p JOIN users u ON u.id=p.owner_user_id JOIN owner_profiles op ON op.user_id=u.id
             JOIN destinations d ON d.id=p.destination_id WHERE ${where}
             ORDER BY CASE p.listing_status WHEN 'pending_approval' THEN 0 WHEN 'published' THEN 1 WHEN 'rejected' THEN 2 ELSE 3 END,
                      p.created_at DESC LIMIT $${values.length+1} OFFSET $${values.length+2}`,
            [...values, limit, offset]
        );
        const data = await Promise.all(rows.rows.map(async row => ({
            ...row, isActive: Boolean(row.isActive), isArchived: Boolean(row.deletedAt),
            coverImage: row.coverImageKey ? await signedObjectUrl(ctx.env || process.env, row.coverImageKey) : null
        })));
        sendJson(res, 200, { data, total: Number(count.rows[0].count), page, limit });
        return true;
    }

    const decision = route.match(/^\/api\/admin\/properties\/([^/]+)\/decision$/);
    if (req.method === "POST" && decision) {
        const body = await readJson(req);
        const choice = requiredString(body.decision, "Decision", 20);
        if (!["approve", "reject", "suspend"].includes(choice)) throw new HttpError(400, "Choose approve, reject, or suspend.");
        const note = optionalString(body.note, "Decision note", 1000);
        if (choice !== "approve" && note.length < 3) throw new HttpError(400, "Provide a reason for rejection or suspension.");
        const timestamp = nowIso();
        await db.transaction(async tx => {
            const found = await tx.query("SELECT * FROM properties WHERE id=$1 AND deleted_at IS NULL FOR UPDATE", [decision[1]]);
            const property = found.rows[0];
            if (!property) throw new HttpError(404, "Property not found.");
            if (choice === "approve") {
                const rooms = await tx.query("SELECT COUNT(*)::int AS count FROM rooms WHERE property_id=$1 AND deleted_at IS NULL AND enabled=1", [property.id]);
                if (!Number(rooms.rows[0].count)) throw new HttpError(409, "This property needs at least one enabled room before approval.");
                await tx.query(`UPDATE properties SET listing_status='published',is_active=1,approval_note='',
                    approved_by=$1,approved_at=$2,rejected_by=NULL,rejected_at=NULL,rejection_reason='',updated_at=$2 WHERE id=$3`,
                    [admin.id, timestamp, property.id]);
            } else if (choice === "reject") {
                await tx.query(`UPDATE properties SET listing_status='rejected',is_active=0,approval_note=$1,
                    approved_by=NULL,approved_at=NULL,rejected_by=$2,rejected_at=$3,rejection_reason=$1,updated_at=$3 WHERE id=$4`,
                    [note, admin.id, timestamp, property.id]);
            } else {
                await tx.query("UPDATE properties SET listing_status='suspended',is_active=0,approval_note=$1,updated_at=$2 WHERE id=$3", [note, timestamp, property.id]);
            }
            await activity(tx, admin.id, "property_" + choice, "property", property.id, "Property " + choice + ": " + property.name + (note ? " · " + note : ""), timestamp);
        });
        sendJson(res, 200, {
            ok: true, listingStatus: choice === "approve" ? "published" : choice === "reject" ? "rejected" : "suspended",
            approvedBy: choice === "approve" ? admin.id : null, approvedAt: choice === "approve" ? timestamp : null,
            rejectedBy: choice === "reject" ? admin.id : null, rejectedAt: choice === "reject" ? timestamp : null,
            rejectionReason: choice === "reject" ? note : ""
        });
        return true;
    }

    const propertyDetail = route.match(/^\/api\/admin\/properties\/([^/]+)$/);
    if (req.method === "GET" && propertyDetail) {
        const found = await db.query(
            `SELECT p.*,d.name AS destination_name,d.region AS destination_region,
                    u.full_name,u.email,u.phone,u.account_status,
                    op.business_name,op.verification_status,op.verification_note,
                    COALESCE((SELECT json_agg(json_build_object('id',pi.id,'fileKey',pi.file_key,'mimeType',pi.mime_type,
                        'byteSize',pi.byte_size,'isPrimary',(pi.is_primary=1),'url','/uploads/'||pi.file_key)
                        ORDER BY pi.is_primary DESC,pi.created_at,pi.id) FROM property_images pi WHERE pi.property_id=p.id),'[]'::json) AS images,
                    COALESCE((SELECT json_agg(a.name ORDER BY a.name) FROM property_amenities pa JOIN amenities a ON a.id=pa.amenity_id
                        WHERE pa.property_id=p.id),'[]'::json) AS amenities,
                    (SELECT COUNT(*)::int FROM rooms r WHERE r.property_id=p.id AND r.deleted_at IS NULL) AS room_count
             FROM properties p JOIN destinations d ON d.id=p.destination_id
             JOIN users u ON u.id=p.owner_user_id JOIN owner_profiles op ON op.user_id=u.id
             WHERE p.id=$1 LIMIT 1`,
            [propertyDetail[1]]
        );
        const row = found.rows[0];
        if (!row) throw new HttpError(404, "Property not found.");
        const roomRows = await db.query(
            `SELECT r.*,
                    COALESCE((SELECT json_agg(a.name ORDER BY a.name) FROM room_amenities ra JOIN amenities a ON a.id=ra.amenity_id WHERE ra.room_id=r.id),'[]'::json) AS amenities,
                    COALESCE((SELECT json_agg(json_build_object('id',ri.id,'fileKey',ri.file_key,'mimeType',ri.mime_type,
                        'byteSize',ri.byte_size,'isPrimary',(ri.is_primary=1),'url','/uploads/'||ri.file_key)
                        ORDER BY ri.is_primary DESC,ri.created_at,ri.id) FROM room_images ri WHERE ri.room_id=r.id),'[]'::json) AS images
             FROM rooms r WHERE r.property_id=$1 AND r.deleted_at IS NULL ORDER BY r.created_at,r.name`,
            [row.id]
        );
        const propertyImages = await Promise.all((row.images || []).map(async image => ({
            ...image, isPrimary: Boolean(image.isPrimary), url: await signedObjectUrl(ctx.env || process.env, image.fileKey)
        })));
        const mappedRooms = await Promise.all(roomRows.rows.map(async room => ({
            id:room.id,propertyId:room.property_id,name:room.name,description:room.description,roomType:room.room_type,
            maxAdults:room.max_adults,maxChildren:room.max_children,unitCount:room.unit_count,
            nightlyPriceNpr:room.nightly_price_npr,enabled:Boolean(room.enabled),
            amenities:room.amenities || [],
            images:await Promise.all((room.images || []).map(async image => ({
                ...image, isPrimary: Boolean(image.isPrimary), url: await signedObjectUrl(ctx.env || process.env, image.fileKey)
            }))),
            deleted:Boolean(room.deleted_at)
        })));
        const property = {
            id:row.id,ownerUserId:row.owner_user_id,name:row.name,propertyType:row.property_type,description:row.description,
            contactPhone:row.contact_phone,contactEmail:row.contact_email,destinationId:row.destination_id,
            destinationName:row.destination_name,destinationRegion:row.destination_region,province:row.province,district:row.district,
            municipality:row.municipality,streetAddress:row.street_address,latitude:row.latitude,longitude:row.longitude,
            checkinTime:row.checkin_time,checkoutTime:row.checkout_time,maxGuestCapacity:row.max_guest_capacity,
            houseRules:row.house_rules,listingStatus:row.listing_status,isActive:Boolean(row.is_active),
            approvalNote:row.approval_note,approvedBy:row.approved_by,approvedAt:row.approved_at,
            rejectedBy:row.rejected_by,rejectedAt:row.rejected_at,rejectionReason:row.rejection_reason || "",
            createdAt:row.created_at,updatedAt:row.updated_at,deletedAt:row.deleted_at,
            amenities:row.amenities || [],images:propertyImages,
            roomCount:Number(row.room_count || 0),archived:Boolean(row.deleted_at),
            owner:{
                id:row.owner_user_id,fullName:row.full_name,email:row.email,phone:row.phone,
                accountStatus:row.account_status,businessName:row.business_name,
                verificationStatus:row.verification_status,verificationNote:row.verification_note
            },
            rooms:mappedRooms
        };
        sendJson(res,200,{property});
        return true;
    }

    if (req.method === "GET" && route === "/api/admin/bookings") {
        const { page, limit, offset } = parsePage(url.searchParams);
        const values = [];
        const clauses = ["TRUE"];
        const status = url.searchParams.get("status");
        if (["pending", "confirmed", "rejected", "cancelled", "completed"].includes(status)) { values.push(status); clauses.push("b.status=$" + values.length); }
        const search = String(url.searchParams.get("search") || "").trim().slice(0, 120);
        if (search) {
            values.push("%" + search + "%");
            const n = values.length;
            clauses.push("(b.reference ILIKE $" + n + " OR b.guest_name ILIKE $" + n + " OR b.guest_email ILIKE $" + n + " OR p.name ILIKE $" + n + ")");
        }
        const where = clauses.join(" AND ");
        const count = await db.query("SELECT COUNT(*)::int AS count FROM bookings b JOIN properties p ON p.id=b.property_id WHERE " + where, values);
        const rows = await db.query(
            `SELECT b.id,b.reference,b.property_id AS "propertyId",p.name AS "propertyName",b.room_id AS "roomId",r.name AS "roomName",
                    b.traveller_user_id AS "travellerUserId",b.guest_name AS "guestName",b.guest_email AS "guestEmail",b.guest_phone AS "guestPhone",
                    b.checkin_date AS "checkinDate",b.checkout_date AS "checkoutDate",b.adults,b.children,b.room_count AS "roomCount",
                    b.nightly_price_npr AS "nightlyPriceNpr",b.total_price_npr AS "totalPriceNpr",b.status,
                    b.payment_status AS "paymentStatus",b.status_reason AS "statusReason",b.created_at AS "createdAt",b.updated_at AS "updatedAt"
             FROM bookings b JOIN properties p ON p.id=b.property_id JOIN rooms r ON r.id=b.room_id
             WHERE ${where} ORDER BY b.created_at DESC LIMIT $${values.length+1} OFFSET $${values.length+2}`,
            [...values, limit, offset]
        );
        sendJson(res, 200, { data: rows.rows, total: Number(count.rows[0].count), page, limit });
        return true;
    }

    if (req.method === "GET" && route === "/api/admin/reports") {
        const [propertyStatus, bookingStatus, destinations, monthly, totals] = await Promise.all([
            db.query("SELECT listing_status AS status,COUNT(*)::int AS count FROM properties WHERE deleted_at IS NULL GROUP BY listing_status ORDER BY listing_status"),
            db.query("SELECT status,COUNT(*)::int AS count FROM bookings GROUP BY status ORDER BY status"),
            db.query(`SELECT d.name AS destination,COUNT(p.id)::int AS properties,
                SUM(CASE WHEN p.listing_status='published' AND p.is_active=1 THEN 1 ELSE 0 END)::int AS "publishedProperties"
                FROM destinations d LEFT JOIN properties p ON p.destination_id=d.id AND p.deleted_at IS NULL
                GROUP BY d.id ORDER BY properties DESC,d.name LIMIT 12`),
            db.query(`SELECT substr(created_at,1,7) AS month,COUNT(*)::int AS bookings,
                COALESCE(SUM(total_price_npr),0)::bigint AS "estimatedValueNpr"
                FROM bookings WHERE created_at >= to_char(current_date - interval '11 months','YYYY-MM') || '-01'
                GROUP BY substr(created_at,1,7) ORDER BY month`),
            db.query(`SELECT COUNT(*)::int AS bookings,COALESCE(SUM(total_price_npr),0)::bigint AS "estimatedBookingValueNpr",
                COALESCE(SUM(CASE WHEN payment_status='simulated_recorded' THEN total_price_npr ELSE 0 END),0)::bigint AS "simulatedRecordedNpr"
                FROM bookings`)
        ]);
        sendJson(res, 200, {
            propertyStatus: propertyStatus.rows, bookingStatus: bookingStatus.rows,
            propertyDestinations: destinations.rows, monthlyBookings: monthly.rows,
            totals: totals.rows[0],
            note: "Booking values are stored in NPR; payment records are simulated and do not represent money collected."
        });
        return true;
    }

    throw new HttpError(404, "Administrator API route not found.");
}

module.exports = { handlePostgresAdmin };
