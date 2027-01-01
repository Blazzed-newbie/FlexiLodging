"use strict";

// The QR payment flow on a real server with a throwaway database and a fake local mail server.

const assert = require("node:assert/strict");
const fs = require("node:fs");
const net = require("node:net");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { test, before, after } = require("node:test");

const project = path.resolve(__dirname, "..");
const skip = fs.existsSync(path.join(project, "payment-qr.svg")) ? false : "payment-qr.svg is not in this copy";
const mails = [];
let directory, server, mailServer, base, admin, traveller, other, roomId, rejectMail = false, sequence = 0;

const day = offset => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);

async function api(method, pathname, cookie, body) {
    const response = await fetch(base + pathname, {
        method, headers: { Origin: base, ...(cookie ? { Cookie: cookie } : {}), "Content-Type": "application/json" }, body: body && JSON.stringify(body)
    });
    return { status: response.status, data: await response.json(), cookie: (response.headers.get("set-cookie") || "").split(";")[0] };
}

async function ok(call, status = 200) {
    const result = await call;
    assert.equal(result.status, status, JSON.stringify(result.data));
    return result.data;
}

const register = async name => (await api("POST", "/api/auth/register-traveller", null, { fullName: "Test <" + name + ">", email: name + "@example.test", phone: "+977-9800000001", password: "Payment-Password-123" })).cookie;
const book = async extra => (await ok(api("POST", "/api/traveller/bookings", traveller, {
    roomId, checkinDate: day(20), checkoutDate: day(22), adults: 1, children: 0, roomCount: 1, idempotencyKey: "qr-payment-test-" + ++sequence, paymentMethod: "upi_qr", ...extra
}), 201)).booking;
const send = (booking, reference, cookie) => api("POST", "/api/traveller/bookings/" + booking.bookingReference + "/payment-reference", cookie || traveller, { reference });
const review = (booking, body, cookie) => api("POST", "/api/admin/bookings/" + booking.bookingReference + "/payment", cookie || admin, body);
const read = async booking => (await ok(api("GET", "/api/traveller/bookings/" + booking.bookingReference, traveller))).booking;

before(async () => {
    if (skip) return;
    mailServer = net.createServer(socket => {
        let data = null;
        let buffer = "";
        socket.on("error", () => {});
        socket.write("220 test\r\n");
        socket.on("data", chunk => {
            buffer += chunk;
            for (let end; (end = buffer.indexOf("\r\n")) >= 0;) {
                const line = buffer.slice(0, end);
                buffer = buffer.slice(end + 2);
                if (data) {
                    if (line === ".") { mails.push(data.join("\n")); data = null; socket.write("250 ok\r\n"); } else data.push(line);
                } else if (/^EHLO/i.test(line)) socket.write("250-test\r\n250 AUTH PLAIN\r\n");
                else if (/^AUTH/i.test(line)) socket.write(rejectMail ? "535 bad credentials\r\n" : "235 ok\r\n");
                else if (/^DATA/i.test(line)) { data = []; socket.write("354 go\r\n"); }
                else if (/^QUIT/i.test(line)) socket.end("221 bye\r\n");
                else socket.write("250 ok\r\n");
            }
        });
    });
    await new Promise(resolve => mailServer.listen(0, "127.0.0.1", resolve));
    const probe = net.createServer();
    await new Promise(resolve => probe.listen(0, "127.0.0.1", resolve));
    const { port } = probe.address();
    await new Promise(resolve => probe.close(resolve));
    base = "http://127.0.0.1:" + port;
    directory = fs.mkdtempSync(path.join(os.tmpdir(), "flexilodging-qr-"));
    server = spawn(process.execPath, [path.join(project, "server.js")], {
        cwd: project, stdio: "ignore",
        env: {
            ...process.env, HOST: "127.0.0.1", PORT: String(port), NODE_ENV: "test", FLEXILODGING_DB_PATH: path.join(directory, "test.sqlite"), FLEXILODGING_UPLOAD_DIR: path.join(directory, "uploads"),
            FLEXILODGING_ADMIN_EMAIL: "admin@example.test", FLEXILODGING_ADMIN_PASSWORD: "Regression-Admin-123",
            FLEXILODGING_UPI_ID: "test@upi", FLEXILODGING_UPI_NAME: "Test Payee", FLEXILODGING_NPR_PER_INR: "1.6",
            SMTP_USER: "site@example.test", SMTP_PASSWORD: "abcd efgh", SMTP_HOST: "127.0.0.1", SMTP_PORT: String(mailServer.address().port)
        }
    });
    for (let tries = 0; ; tries++) {
        try { if ((await fetch(base + "/api/health")).ok) break; } catch {}
        assert.ok(tries < 100, "server did not start");
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    admin = (await api("POST", "/api/auth/admin-login", null, { email: "admin@example.test", password: "Regression-Admin-123" })).cookie;
    traveller = await register("payer");
    other = await register("other");
    roomId = (await ok(api("GET", "/api/public/properties/hotel-vajra"))).property.rooms[0].id;
});

after(async () => {
    if (server) { server.kill(); await new Promise(resolve => server.once("exit", resolve)); }
    if (mailServer) mailServer.close();
    if (directory) fs.rmSync(directory, { recursive: true, force: true });
});

test("a QR payment is confirmed, notified and emailed only after the administrator marks it", { skip }, async () => {
    const booking = await book();
    assert.equal(booking.bookingStatus, "pending");
    assert.equal(booking.paymentStatus, "qr_awaiting_payment");
    assert.equal(booking.payment.amountInr, Math.ceil(booking.totalAmount / 1.6));
    assert.equal(booking.payment.upiId, "test@upi");
    assert.equal((await fetch(base + booking.payment.qrImage)).headers.get("content-type"), "image/svg+xml");
    const claim = { decision: "received", payerReference: "512345678901", receivedInr: 1 };
    assert.equal((await review(booking, claim)).status, 409, "nothing to confirm before a reference is sent");

    assert.equal((await send(booking, "512345678901", other)).status, 404);
    assert.equal((await send(booking, "<script>x</script>")).status, 400);
    const sent = await ok(send(booking, "5123 4567 8901"));
    assert.equal(sent.booking.paymentStatus, "qr_submitted");
    assert.equal(sent.booking.bookingStatus, "pending", "a reference is a claim, not a payment");
    assert.equal((await ok(api("GET", "/api/traveller/notifications", traveller))).unread, 0);
    assert.equal(mails.length, 0);
    assert.equal((await ok(api("GET", "/api/admin/payments-to-check", admin))).count, 1);

    assert.equal((await review(booking, claim, traveller)).status, 403);
    assert.equal((await review(booking, { ...claim, payerReference: "000000000000" })).status, 409);
    assert.equal((await review(booking, { ...claim, receivedInr: 0 })).status, 400);
    assert.equal((await ok(review(booking, claim))).email.status, "sent");
    const paid = await read(booking);
    assert.equal(paid.bookingStatus, "confirmed");
    assert.equal(paid.paymentStatus, "qr_received");
    assert.equal(paid.payment.receivedInr, 1);
    assert.equal((await review(booking, claim)).status, 409);

    const inbox = await ok(api("GET", "/api/traveller/notifications", traveller));
    assert.equal(inbox.unread, 1);
    assert.match(inbox.data[0].body, /₹1 received/);
    assert.equal((await ok(api("GET", "/api/traveller/notifications", other))).data.length, 0);
    await ok(api("POST", "/api/traveller/notifications/read", traveller, {}));
    assert.equal((await ok(api("GET", "/api/traveller/notifications", traveller))).unread, 0);

    assert.equal(mails.length, 1);
    assert.match(mails[0], /To: payer@example\.test/);
    assert.ok(mails[0].includes(booking.bookingReference));
    assert.ok(!mails[0].includes("<payer>,</p>"), "names are escaped in the email");
});

test("a payment that is not found can be sent again, and references are not reused", { skip }, async () => {
    const booking = await book({ checkinDate: day(30), checkoutDate: day(31) });
    assert.equal((await send(booking, "512345678901")).status, 409, "the reference belongs to another booking");
    await ok(send(booking, "600000000001"));
    await ok(review(booking, { decision: "not_received", payerReference: "600000000001", note: "No such payment." }));
    const missing = await read(booking);
    assert.equal(missing.bookingStatus, "pending");
    assert.equal(missing.paymentStatus, "qr_not_received");
    assert.equal((await ok(api("GET", "/api/traveller/notifications", traveller))).data[0].title, "Payment not found");

    await ok(send(booking, "600000000002"));
    rejectMail = true;
    const result = await ok(review(booking, { decision: "received", payerReference: "600000000002", receivedInr: booking.payment.amountInr }));
    assert.equal(result.email.status, "failed");
    assert.match(result.email.error, /app password/);
    assert.equal((await read(booking)).bookingStatus, "confirmed", "a failed email does not undo the payment");
    rejectMail = false;
    assert.equal((await ok(api("POST", "/api/admin/bookings/" + booking.bookingReference + "/payment/email", admin, {}))).email.status, "sent");
});

test("pay at property is refused while QR is on, and a cancelled booking cannot be paid", { skip }, async () => {
    assert.equal((await api("POST", "/api/traveller/bookings", traveller, { roomId, checkinDate: day(40), checkoutDate: day(41), adults: 1, children: 0, roomCount: 1, idempotencyKey: "qr-payment-test-old", paymentMethod: "pay_at_property" })).status, 400);
    const booking = await book({ checkinDate: day(40), checkoutDate: day(41) });
    await ok(send(booking, "700000000001"));
    await ok(api("POST", "/api/public/bookings/" + booking.bookingReference + "/cancel", traveller, { reason: "Changed plans" }));
    assert.equal((await send(booking, "700000000002")).status, 409);
    assert.equal((await review(booking, { decision: "received", payerReference: "700000000001", receivedInr: 1 })).status, 409);
});
