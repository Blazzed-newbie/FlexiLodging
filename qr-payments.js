"use strict";

// Payments by scanning the project owner's own UPI QR.
// A personal QR reports nothing back to a website, so a payment counts as received only after an administrator
// has found it in their payment app and marked it. Nothing here may claim a payment arrived before that.

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { transaction } = require("./database");
const { HttpError, nowIso, requiredString } = require("./api-utils");
const { sendMail } = require("./mailer");
const { HOTELS } = require("./hotels");

const QR_FILE = "payment-qr.svg";
const DEFAULT_NPR_PER_INR = 1.6;
const PROJECT_LISTINGS = new Set(HOTELS.map(hotel => hotel.id));

// What a booking row (alias b) shows as its payment status, whichever way it is paid.
const PAYMENT_STATUS_SQL = "COALESCE((SELECT 'qr_' || qp.status FROM qr_payments qp WHERE qp.booking_id = b.id), b.payment_status)";

// The public site never takes QR payments: most listings are hotels that have not joined.
function qrSettings(env) {
    if (env && env.NODE_ENV === "production") return null;
    const upiId = String(env && env.FLEXILODGING_UPI_ID || "").trim();
    if (!upiId || !fs.existsSync(path.join(__dirname, QR_FILE))) return null;
    const rate = Number(env.FLEXILODGING_NPR_PER_INR);
    return { upiId, payeeName: String(env.FLEXILODGING_UPI_NAME || "").trim() || "the project owner", nprPerInr: rate > 0 ? rate : DEFAULT_NPR_PER_INR };
}

const toInr = (npr, settings) => Math.ceil(Number(npr) / settings.nprPerInr);
const inr = value => "₹" + Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const npr = value => "NPR " + Number(value).toLocaleString("en-IN");

function paymentOffer(env, amountNpr) {
    const settings = qrSettings(env);
    return settings && { method: "upi_qr", qrImage: "/" + QR_FILE, upiId: settings.upiId, payeeName: settings.payeeName, nprPerInr: settings.nprPerInr, amountInr: toInr(amountNpr, settings) };
}

function startPayment(db, settings, bookingId, amountNpr, timestamp) {
    db.prepare("INSERT INTO qr_payments (booking_id, amount_npr, amount_inr, created_at, updated_at) VALUES (?, ?, ?, ?, ?)")
        .run(bookingId, amountNpr, toInr(amountNpr, settings), timestamp, timestamp);
}

// The payment part of a traveller's booking, or null when it is not paid by QR.
function bookingPayment(db, env, bookingId) {
    const row = db.prepare("SELECT * FROM qr_payments WHERE booking_id = ?").get(bookingId);
    if (!row) return null;
    return {
        ...paymentOffer(env, row.amount_npr), method: "upi_qr", amountInr: row.amount_inr, status: row.status, payerReference: row.payer_reference,
        receivedInr: row.received_inr, note: row.note, emailStatus: row.email_status
    };
}

function notify(db, booking, kind, title, body, timestamp) {
    if (!booking.traveller_user_id) return;
    db.prepare("INSERT INTO notifications (id, user_id, booking_id, kind, title, body, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
        .run(crypto.randomUUID(), booking.traveller_user_id, booking.id, kind, title, body, timestamp);
}

// The customer says they have paid. This is a claim to check, not a payment.
function submitReference(db, userId, bookingReference, value) {
    const reference = requiredString(value, "Transaction reference", 40, 8).replace(/\s+/g, "").toUpperCase();
    if (!/^[A-Z0-9]{8,35}$/.test(reference)) throw new HttpError(400, "Enter the UPI transaction reference from your payment app. It has only letters and numbers, usually 12 digits.");
    transaction(db, () => {
        const row = db.prepare(`SELECT b.id, b.status AS booking_status, qp.status FROM bookings b JOIN qr_payments qp ON qp.booking_id = b.id
            WHERE b.reference = ? AND b.traveller_user_id = ?`).get(bookingReference, userId);
        if (!row) throw new HttpError(404, "Booking not found.");
        if (row.status === "received") throw new HttpError(409, "This payment is already marked as received.");
        if (row.booking_status !== "pending") throw new HttpError(409, "This booking is no longer waiting for a payment.");
        if (db.prepare("SELECT 1 FROM qr_payments WHERE payer_reference = ? AND booking_id <> ? AND status IN ('submitted', 'received')").get(reference, row.id)) {
            throw new HttpError(409, "That transaction reference was already used for another booking.");
        }
        const timestamp = nowIso();
        db.prepare("UPDATE qr_payments SET status = 'submitted', payer_reference = ?, submitted_at = ?, note = '', updated_at = ? WHERE booking_id = ?")
            .run(reference, timestamp, timestamp, row.id);
    });
}

function paymentRow(db, bookingReference) {
    const row = db.prepare(`SELECT b.*, p.name AS property_name, r.name AS room_name, qp.status AS qr_status, qp.amount_inr, qp.payer_reference, qp.received_inr,
        qp.email_status, qp.email_error FROM bookings b JOIN qr_payments qp ON qp.booking_id = b.id
        JOIN properties p ON p.id = b.property_id JOIN rooms r ON r.id = b.room_id WHERE b.reference = ?`).get(bookingReference);
    if (!row) throw new HttpError(404, "This booking has no QR payment.");
    return row;
}

// Must run inside a transaction.
function reviewPayment(db, adminId, bookingReference, body) {
    const row = paymentRow(db, bookingReference);
    if (row.qr_status === "received") throw new HttpError(409, "This payment is already marked as received.");
    if (row.status !== "pending") throw new HttpError(409, "This booking is " + row.status + ", so its payment can no longer be reviewed.");
    if (row.qr_status !== "submitted") throw new HttpError(409, "The customer has not sent a transaction reference yet.");
    if (body.payerReference !== row.payer_reference) throw new HttpError(409, "The customer changed the transaction reference. Refresh and check the new one.");
    const timestamp = nowIso();
    const review = db.prepare(`UPDATE qr_payments SET status = ?, received_inr = ?, note = ?, reviewed_by = ?, reviewed_at = ?, updated_at = ? WHERE booking_id = ?`);
    if (body.decision === "received") {
        const amount = Math.round(Number(body.receivedInr) * 100) / 100;
        if (!(amount > 0 && amount <= 100000000)) throw new HttpError(400, "Enter the amount you received in Indian rupees.");
        review.run("received", amount, "", adminId, timestamp, timestamp, row.id);
        db.prepare("UPDATE bookings SET status = 'confirmed', updated_at = ? WHERE id = ?").run(timestamp, row.id);
        notify(db, row, "payment_received", "Payment received", inr(amount) + " received for " + row.property_name + ". Booking " + row.reference + " is confirmed and saved in My Trips.", timestamp);
        return "Payment received: " + inr(amount) + " · " + row.reference;
    }
    if (body.decision === "not_received") {
        const note = requiredString(body.note, "Reason", 300, 3);
        review.run("not_received", null, note, adminId, timestamp, timestamp, row.id);
        notify(db, row, "payment_not_found", "Payment not found", "We could not find your payment for " + row.property_name + ": " + note + " Open the booking to check the reference and send it again.", timestamp);
        return "Payment not found: " + row.reference + " · " + note;
    }
    throw new HttpError(400, "Choose received or not received.");
}

const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);

function receiptEmail(row) {
    const notice = "FlexiLodging is a college project. This payment went to the project owner" +
        (PROJECT_LISTINGS.has(row.property_id) ? ", not to the hotel, and no room is reserved with the hotel." : ".");
    const details = [
        ["Booking", row.reference], ["Stay", row.property_name], ["Room", row.room_name], ["Check-in", row.checkin_date], ["Check-out", row.checkout_date],
        ["Booking total", npr(row.total_price_npr) + " (" + inr(row.amount_inr) + ")"], ["Amount received", inr(row.received_inr)], ["Transaction reference", row.payer_reference]
    ];
    const intro = "Your payment has been received and your booking is saved in My Trips.";
    return {
        to: row.guest_email,
        subject: "Payment received · " + row.reference,
        text: "Hello " + row.guest_name + ",\n\n" + intro + "\n\n" + details.map(([label, value]) => label + ": " + value).join("\n") + "\n\n" + notice + "\n",
        html: '<div style="max-width:520px;font-family:Arial,sans-serif;color:#20251f;line-height:1.5"><h2 style="color:#295b45">Payment received</h2><p>Hello ' + escapeHtml(row.guest_name) + ',</p><p>' + intro +
            '</p><table style="width:100%;border-collapse:collapse">' + details.map(([label, value]) => '<tr><td style="padding:8px 0;border-bottom:1px solid #e7e8e1;color:#737970">' + label +
            '</td><td style="padding:8px 0;border-bottom:1px solid #e7e8e1;text-align:right"><strong>' + escapeHtml(value) + '</strong></td></tr>').join("") +
            '</table><p style="color:#737970;font-size:13px">' + notice + '</p></div>'
    };
}

async function emailReceipt(db, env, bookingReference) {
    const row = paymentRow(db, bookingReference);
    if (row.qr_status !== "received") throw new HttpError(409, "The email is sent only after the payment is marked as received.");
    const result = await sendMail(env, receiptEmail(row));
    db.prepare("UPDATE qr_payments SET email_status = ?, email_error = ?, updated_at = ? WHERE booking_id = ?").run(result.status, result.error, nowIso(), row.id);
    return { ...result, to: row.guest_email };
}

function listNotifications(db, userId) {
    const data = db.prepare(`SELECT n.id, n.kind, n.title, n.body, n.created_at AS createdAt, n.read_at AS readAt, b.reference AS bookingReference
        FROM notifications n JOIN bookings b ON b.id = n.booking_id WHERE n.user_id = ? ORDER BY n.created_at DESC, n.rowid DESC LIMIT 30`).all(userId);
    const unread = Number(db.prepare("SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND read_at IS NULL").get(userId).count);
    return { data, unread };
}

function markNotificationsRead(db, userId) {
    db.prepare("UPDATE notifications SET read_at = ? WHERE user_id = ? AND read_at IS NULL").run(nowIso(), userId);
}

module.exports = {
    QR_FILE, PAYMENT_STATUS_SQL, qrSettings, paymentOffer, startPayment, bookingPayment, submitReference, reviewPayment, emailReceipt, listNotifications, markNotificationsRead
};
