"use strict";

// One regression test (or more) for every bug fixed in the security and data-integrity audit. Runs the real server on a throwaway database.

const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const net = require("node:net");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const { spawn, spawnSync } = require("node:child_process");
const { DatabaseSync } = require("node:sqlite");
const { test, before, after } = require("node:test");

const project = path.resolve(__dirname, "..");
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/dWQAAAAASUVORK5CYII=";
let directory;
let server;
let base;
let output = "";
let database;
let admin;
let owner;
let otherOwner;
let traveller;
let otherTraveller;
let sequence = 0;

const nepalDate = now => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu", year: "numeric", month: "2-digit", day: "2-digit" }).format(now || new Date());

function day(offset) {
    const date = new Date(nepalDate() + "T00:00:00Z");
    date.setUTCDate(date.getUTCDate() + offset);
    return date.toISOString().slice(0, 10);
}

async function api(method, pathname, cookie, body) {
    const response = await fetch(base + pathname, {
        method,
        headers: { Origin: base, ...(cookie ? { Cookie: cookie } : {}), ...(body !== undefined ? { "Content-Type": "application/json" } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body)
    });
    let data = {};
    try { data = await response.json(); } catch {}
    return { status: response.status, data, cookie: (response.headers.get("set-cookie") || "").split(";")[0] };
}

async function ok(call, status = 200) {
    const result = await call;
    assert.equal(result.status, status, JSON.stringify(result.data));
    return result.data;
}

async function register(kind, name) {
    const email = name + "@example.test";
    const result = await api("POST", "/api/auth/register-" + kind, null, {
        fullName: "Test " + name, businessName: "Business " + name, email, phone: "+977-9800000001", password: "Regression-Password-123"
    });
    assert.equal(result.status, 201, JSON.stringify(result.data));
    return { cookie: result.cookie, id: result.data.user.id, email };
}

function propertyBody(overrides) {
    return {
        name: "Regression Lodge", propertyType: "Lodge", description: "A regression test lodge with a clear and honest description.",
        contactPhone: "+977-9800000001", contactEmail: "host@example.test", destinationId: "pokhara", province: "Gandaki", district: "Kaski",
        municipality: "Pokhara", streetAddress: "12 Lakeside Road", latitude: 28.2096, longitude: 83.9856, checkinTime: "14:00", checkoutTime: "11:00",
        maxGuestCapacity: 10, amenities: ["Wi-Fi"], houseRules: "Quiet hours after 10 PM.", submit: false, ...overrides
    };
}

function roomBody(propertyId, overrides) {
    return {
        propertyId, name: "Double", description: "A double room.", roomType: "Double", maxAdults: 2, maxChildren: 0, unitCount: 2,
        nightlyPriceNpr: 5000, enabled: true, amenities: ["Heater"], ...overrides
    };
}

const decide = (propertyId, decision, note, extra) => api("POST", "/api/admin/properties/" + propertyId + "/decision", admin, { decision, note, ...extra });

async function publishedListing(options = {}) {
    const name = "Regression Lodge " + ++sequence;
    const property = (await ok(api("POST", "/api/owner/properties", owner.cookie, propertyBody({ name, ...options.property })), 201)).property;
    const room = (await ok(api("POST", "/api/owner/rooms", owner.cookie, roomBody(property.id, options.room)), 201)).room;
    await ok(api("POST", "/api/owner/properties/" + property.id + "/submit", owner.cookie, {}));
    await ok(decide(property.id, "approve"));
    return { propertyId: property.id, roomId: room.id, name };
}

function bookingBody(roomId, overrides) {
    return {
        roomId, checkinDate: day(20), checkoutDate: day(22), adults: 2, children: 0, roomCount: 1,
        idempotencyKey: "regression-key-" + String(++sequence).padStart(8, "0"), ...overrides
    };
}

async function book(roomId, overrides, cookie) {
    return (await ok(api("POST", "/api/traveller/bookings", cookie || traveller.cookie, bookingBody(roomId, overrides)), 201)).booking;
}

const publicProperty = id => api("GET", "/api/public/properties/" + id);
async function search(query) {
    const result = await ok(api("GET", "/api/public/properties?limit=100&" + new URLSearchParams(query)));
    return result.data.map(item => item.id);
}

before(async () => {
    directory = await fs.mkdtemp(path.join(os.tmpdir(), "flexilodging-regressions-"));
    const probe = net.createServer();
    await new Promise(resolve => probe.listen(0, "127.0.0.1", resolve));
    const { port } = probe.address();
    await new Promise(resolve => probe.close(resolve));
    base = "http://127.0.0.1:" + port;
    const databasePath = path.join(directory, "regressions.sqlite");
    server = spawn(process.execPath, [path.join(project, "server.js")], {
        cwd: project, stdio: ["ignore", "pipe", "pipe"],
        env: {
            ...process.env, HOST: "127.0.0.1", PORT: String(port), NODE_ENV: "test",
            FLEXILODGING_UPI_ID: "", SMTP_USER: "", SMTP_PASSWORD: "", // a real .env must not reach the tests
            FLEXILODGING_DB_PATH: databasePath, FLEXILODGING_UPLOAD_DIR: path.join(directory, "uploads"),
            FLEXILODGING_ADMIN_EMAIL: "admin@example.test", FLEXILODGING_ADMIN_PASSWORD: "Regression-Admin-123", FLEXILODGING_ADMIN_NAME: "Regression Admin"
        }
    });
    server.stdout.on("data", chunk => { output += chunk; });
    server.stderr.on("data", chunk => { output += chunk; });
    const deadline = Date.now() + 15000;
    for (;;) {
        if (server.exitCode != null || Date.now() > deadline) throw new Error("Server did not start: " + output);
        try { if ((await fetch(base + "/api/health")).ok) break; } catch {}
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    database = new DatabaseSync(databasePath);
    database.exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000");

    const login = await api("POST", "/api/auth/admin-login", null, { email: "admin@example.test", password: "Regression-Admin-123" });
    assert.equal(login.status, 200, JSON.stringify(login.data));
    admin = login.cookie;
    owner = await register("owner", "owner");
    otherOwner = await register("owner", "otherowner");
    traveller = await register("traveller", "traveller");
    otherTraveller = await register("traveller", "othertraveller");
    await ok(api("POST", "/api/admin/owners/" + owner.id + "/verification", admin, { status: "verified" }));
});

after(async () => {
    if (database) database.close();
    if (server && server.exitCode == null) {
        server.kill("SIGTERM");
        await new Promise(resolve => server.once("exit", resolve));
    }
    if (directory) await fs.rm(directory, { recursive: true, force: true });
});

test("bug 1: malformed cookies are treated as signed out and never stop the server", async () => {
    for (const value of ["%", "%E0%A4%A", "%zz", "%".repeat(500), "abc%"]) {
        for (const pathname of ["/", "/owner.html", "/admin.html", "/api/auth/me", "/api/owner/dashboard", "/uploads/" + "a".repeat(32) + ".png"]) {
            const response = await fetch(base + pathname, { headers: { Cookie: "flexilodging_session=" + value }, redirect: "manual" });
            await response.arrayBuffer();
            assert.ok(response.status < 500, pathname + " with " + value.slice(0, 10) + " returned " + response.status);
        }
    }
    assert.equal((await api("GET", "/api/owner/dashboard", "flexilodging_session=%")).status, 401);
    assert.equal((await ok(api("GET", "/api/auth/me", "flexilodging_session=%"))).user, null);
    for (const pathname of ["/%", "/%E0%A4%A", "/uploads/%", "/api/public/properties/%"]) {
        const response = await fetch(base + pathname, { redirect: "manual" });
        await response.arrayBuffer();
        assert.ok(response.status >= 200 && response.status < 600);
    }
    for (const body of ["null", "[]", "5", "\"text\"", "{"]) {
        const response = await fetch(base + "/api/auth/login", { method: "POST", headers: { Origin: base, "Content-Type": "application/json" }, body });
        assert.equal(response.status, 400, "body " + body);
    }
    assert.equal(server.exitCode, null, "the process is still running");
    assert.equal((await api("GET", "/api/health")).status, 200);
});

test("bug 2: a suspended listing cannot be changed or resubmitted through any owner route", async () => {
    const { propertyId, roomId } = await publishedListing();
    const images = await ok(api("POST", "/api/owner/rooms/" + roomId + "/images", owner.cookie, { images: [{ fileName: "a.png", mimeType: "image/png", data: PNG }] }), 201);
    await ok(decide(propertyId, "approve_changes"));
    await ok(decide(propertyId, "suspend", "Safety complaint under investigation"));
    const at = "/api/owner/properties/" + propertyId;
    const attempts = [
        ["PUT", at, propertyBody({ submit: true })], ["PUT", at, propertyBody({ submit: false })], ["POST", at + "/submit", {}],
        ["POST", at + "/activation", { active: true }], ["DELETE", at, undefined],
        ["PUT", at, { ...propertyBody({ submit: true }), listingStatus: "published", approvedAt: "2020-01-01" }],
        ["POST", at + "/images", { images: [{ fileName: "b.png", mimeType: "image/png", data: PNG }] }],
        ["POST", "/api/owner/rooms", roomBody(propertyId)], ["PUT", "/api/owner/rooms/" + roomId, roomBody(propertyId, { nightlyPriceNpr: 1 })],
        ["DELETE", "/api/owner/rooms/" + roomId, undefined],
        ["POST", "/api/owner/rooms/" + roomId + "/images", { images: [{ fileName: "b.png", mimeType: "image/png", data: PNG }] }],
        ["DELETE", "/api/owner/rooms/" + roomId + "/images/" + images.images[0].id, undefined],
        ["POST", "/api/owner/rooms/" + roomId + "/images/" + images.images[0].id + "/primary", {}]
    ];
    for (const [method, pathname, body] of attempts) {
        const result = await api(method, pathname, owner.cookie, body);
        assert.equal(result.status, 409, method + " " + pathname + " " + JSON.stringify(result.data));
    }
    const { property } = await ok(api("GET", at, owner.cookie));
    assert.equal(property.listingStatus, "suspended");
    assert.equal(property.approvalNote, "Safety complaint under investigation");
    assert.equal(property.rooms.find(room => room.id === roomId).nightlyPriceNpr, 5000);
    assert.equal((await publicProperty(propertyId)).status, 404);
    assert.equal((await api("POST", "/api/admin/properties/" + propertyId + "/decision", owner.cookie, { decision: "reinstate", note: "me please" })).status, 403);
    assert.equal((await decide(propertyId, "approve")).status, 409, "a suspension is lifted explicitly, not overwritten by approval");
});

test("bug 3: rooms with active bookings cannot be archived and bookings stay manageable", async () => {
    const { roomId } = await publishedListing({ room: { unitCount: 3 } });
    const confirmed = await book(roomId);
    const pending = await book(roomId, { checkinDate: day(30), checkoutDate: day(31) });
    database.prepare("UPDATE bookings SET status = 'pending' WHERE reference = ?").run(pending.bookingReference);

    const blocked = await api("DELETE", "/api/owner/rooms/" + roomId, owner.cookie);
    assert.equal(blocked.status, 409);
    assert.match(blocked.data.error, /2 active bookings/);

    await ok(api("POST", "/api/owner/bookings/" + confirmed.bookingReference + "/status", owner.cookie, { status: "cancelled", reason: "Maintenance" }));
    assert.equal((await api("DELETE", "/api/owner/rooms/" + roomId, owner.cookie)).status, 409, "a pending request also protects the room");
    await ok(api("POST", "/api/owner/bookings/" + pending.bookingReference + "/status", owner.cookie, { status: "rejected", reason: "Maintenance" }));
    await ok(api("DELETE", "/api/owner/rooms/" + roomId, owner.cookie));

    const history = await ok(api("GET", "/api/owner/bookings?limit=100", owner.cookie));
    for (const booking of [confirmed, pending]) assert.ok(history.data.some(item => item.reference === booking.bookingReference));
    const trips = await ok(api("GET", "/api/traveller/bookings", traveller.cookie));
    assert.ok(trips.data.some(item => item.bookingReference === confirmed.bookingReference && item.roomName === "Double"));
});

test("bug 3: bookings already trapped in an archived room can be released, but not confirmed", async () => {
    const { roomId } = await publishedListing({ room: { unitCount: 3 } });
    const confirmed = await book(roomId);
    const pending = await book(roomId);
    const finished = await book(roomId);
    database.prepare("UPDATE bookings SET status = 'pending' WHERE reference = ?").run(pending.bookingReference);
    database.prepare("UPDATE bookings SET checkin_date = ?, checkout_date = ? WHERE reference = ?").run(day(-3), day(-1), finished.bookingReference);
    database.prepare("UPDATE rooms SET enabled = 0, deleted_at = ? WHERE id = ?").run(new Date().toISOString(), roomId);
    const status = (booking, next) => api("POST", "/api/owner/bookings/" + booking.bookingReference + "/status", owner.cookie, { status: next, reason: "Room closed" });
    assert.equal((await status(pending, "confirmed")).status, 409);
    await ok(status(pending, "rejected"));
    await ok(status(confirmed, "cancelled"));
    await ok(status(finished, "completed"));
    assert.equal((await status(confirmed, "completed")).status, 409, "a cancelled booking cannot be revived");
});

test("bug 4: price, detail, room and photo changes stay private until approved", async () => {
    const { propertyId, roomId, name } = await publishedListing();
    const at = "/api/owner/properties/" + propertyId;
    const edit = await ok(api("PUT", at, owner.cookie, propertyBody({ name: "Renamed Without Review", amenities: ["Wi-Fi", "Helipad"] })));
    assert.equal(edit.changesPendingReview, true);
    const price = await ok(api("PUT", "/api/owner/rooms/" + roomId, owner.cookie, roomBody(propertyId, { nightlyPriceNpr: 99000 })));
    assert.equal(price.changesPendingReview, true);
    const newRoom = (await ok(api("POST", "/api/owner/rooms", owner.cookie, roomBody(propertyId, { name: "Unreviewed Suite", nightlyPriceNpr: 1 })), 201)).room;
    const photo = (await ok(api("POST", at + "/images", owner.cookie, { images: [{ fileName: "new.png", mimeType: "image/png", data: PNG }] }), 201)).images[0];

    let live = (await ok(publicProperty(propertyId))).property;
    assert.equal(live.name, name, "the approved version stays public");
    assert.deepEqual(live.rooms.map(room => [room.id, room.nightlyPriceNpr]), [[roomId, 5000]]);
    assert.equal(live.images.length, 0);
    assert.ok(!live.amenities.includes("Helipad"));
    assert.ok(!JSON.stringify(live).includes("pendingChanges") && !JSON.stringify(live).includes("99000"), "proposals never leak to the public API");
    assert.equal((await fetch(base + photo.url)).status, 404, "an unreviewed photo file is private");
    assert.equal((await fetch(base + photo.url, { headers: { Cookie: admin } })).status, 200);
    const quote = await ok(api("POST", "/api/traveller/booking-quote", traveller.cookie, bookingBody(roomId)));
    assert.equal(quote.quote.nightlyPriceNpr, 5000, "bookings use the approved price");
    assert.ok((await api("POST", "/api/traveller/booking-quote", traveller.cookie, bookingBody(newRoom.id))).status >= 400);

    const queue = await ok(api("GET", "/api/admin/properties?status=review_queue&limit=100", admin));
    assert.ok(queue.data.some(item => item.id === propertyId && item.hasPendingChanges));
    const detail = (await ok(api("GET", "/api/admin/properties/" + propertyId, admin))).property;
    assert.equal(detail.pendingChanges.name, "Renamed Without Review");
    assert.equal(detail.owner.email, owner.email);

    assert.equal((await decide(propertyId, "approve_changes", "", { expectedUpdatedAt: "2020-01-01T00:00:00.000Z" })).status, 409, "a stale review is refused");
    await ok(decide(propertyId, "approve_changes", "", { expectedUpdatedAt: detail.updatedAt }));
    live = (await ok(publicProperty(propertyId))).property;
    assert.equal(live.name, "Renamed Without Review");
    assert.ok(live.amenities.includes("Helipad"));
    assert.equal(live.images.length, 1);
    assert.equal(live.rooms.find(room => room.id === roomId).nightlyPriceNpr, 99000);
    assert.ok(live.rooms.some(room => room.id === newRoom.id));
    assert.equal((await decide(propertyId, "approve_changes")).status, 409, "nothing is left to approve");
});

test("bug 4: rejected changes keep the approved version, and harmless changes need no review", async () => {
    const { propertyId, roomId, name } = await publishedListing();
    const at = "/api/owner/properties/" + propertyId;
    const harmless = await ok(api("PUT", at, owner.cookie, propertyBody({ name, checkinTime: "15:30" })));
    assert.equal(harmless.changesPendingReview, false);
    const units = await ok(api("PUT", "/api/owner/rooms/" + roomId, owner.cookie, roomBody(propertyId, { unitCount: 4 })));
    assert.equal(units.changesPendingReview, false);
    let live = (await ok(publicProperty(propertyId))).property;
    assert.equal(live.checkinTime, "15:30");
    assert.equal(live.rooms[0].unitCount, 4);

    await ok(api("PUT", "/api/owner/rooms/" + roomId, owner.cookie, roomBody(propertyId, { unitCount: 4, nightlyPriceNpr: 7000 })));
    assert.equal((await decide(propertyId, "reject_changes")).status, 400, "a reason is required");
    await ok(decide(propertyId, "reject_changes", "Price needs an explanation"));
    live = (await ok(publicProperty(propertyId))).property;
    assert.equal(live.rooms[0].nightlyPriceNpr, 5000);
    const mine = (await ok(api("GET", at, owner.cookie))).property;
    assert.equal(mine.listingStatus, "published");
    assert.equal(mine.changesNote, "Price needs an explanation");
    assert.equal(mine.rooms[0].pendingChanges.nightlyPriceNpr, 7000, "the owner keeps the draft");
    const reverted = await ok(api("PUT", "/api/owner/rooms/" + roomId, owner.cookie, roomBody(propertyId, { unitCount: 4 })));
    assert.equal(reverted.room.pendingChanges, null, "restoring the approved values clears the proposal");
});

test("bug 5: blocked dates are saved, returned by the calendar, and refused without changing anything when invalid", async () => {
    const { roomId } = await publishedListing();
    const block = body => api("POST", "/api/owner/availability-blocks", owner.cookie, { roomId, unitsBlocked: 2, reason: "Painting", ...body });
    await ok(block({ startDate: day(40), endDate: day(42) }), 201);
    const month = await ok(api("GET", "/api/owner/availability?month=" + day(40).slice(0, 7) + "&roomId=" + roomId, owner.cookie));
    assert.equal(month.rooms[0].days[day(40)].blocked, 2);
    assert.equal(month.rooms[0].blocks.length, 1);
    assert.ok((await block({ startDate: day(42), endDate: day(42) })).status === 400);
    assert.ok((await block({ startDate: day(-2), endDate: day(1) })).status === 400);
    assert.ok((await block({ startDate: "2999-01-01", endDate: "9999-01-01" })).status === 400, "an unbounded range is refused");
    assert.equal((await block({ startDate: day(41), endDate: day(43) })).status, 409, "the same units cannot be blocked twice");
    assert.equal(Number(database.prepare("SELECT COUNT(*) AS n FROM availability_blocks WHERE room_id = ?").get(roomId).n), 1);
});

test("bug 6: public search respects dates, guests, price and validation", async () => {
    const { propertyId, roomId } = await publishedListing({ room: { unitCount: 2, maxAdults: 2, nightlyPriceNpr: 4321 } });
    const stay = { checkIn: day(50), checkOut: day(53) };
    assert.ok((await search({ ...stay, guestCount: 4 })).includes(propertyId));
    assert.ok(!(await search({ ...stay, guestCount: 5 })).includes(propertyId), "two double rooms cannot hold five adults");
    await book(roomId, { checkinDate: day(51), checkoutDate: day(52) });
    assert.ok((await search({ ...stay, guestCount: 2 })).includes(propertyId), "one unit is still free");
    assert.ok(!(await search({ ...stay, guestCount: 4 })).includes(propertyId), "one night with one unit left rules out four guests");
    await book(roomId, { checkinDate: day(51), checkoutDate: day(52) });
    assert.ok(!(await search({ ...stay, guestCount: 1 })).includes(propertyId), "fully booked on one night");
    assert.ok((await search({ checkIn: day(52), checkOut: day(54), guestCount: 2 })).includes(propertyId), "check-out day is free again");
    assert.ok((await search({ minPriceNpr: 4000, maxPriceNpr: 4500 })).includes(propertyId));
    assert.ok(!(await search({ minPriceNpr: 4400, maxPriceNpr: 4500 })).includes(propertyId));

    for (const query of [
        { checkIn: day(5) }, { checkIn: day(-1), checkOut: day(2) }, { checkIn: day(5), checkOut: day(5) }, { checkIn: day(5), checkOut: day(200) },
        { checkIn: "2027-02-30", checkOut: "2027-03-02" }, { guestCount: 0 }, { guestCount: 2.5 }, { guestCount: "abc" }
    ]) assert.equal((await api("GET", "/api/public/properties?" + new URLSearchParams(query))).status, 400, JSON.stringify(query));
});

test("bug 6: simultaneous requests cannot double book the last unit", async () => {
    const { roomId } = await publishedListing({ room: { unitCount: 1 } });
    const results = await Promise.all(Array.from({ length: 8 }, () => api("POST", "/api/traveller/bookings", traveller.cookie, bookingBody(roomId))));
    assert.equal(results.filter(result => result.status === 201).length, 1);
    assert.equal(results.filter(result => result.status === 409).length, 7);
    const tampered = await ok(api("POST", "/api/traveller/bookings", traveller.cookie, {
        ...bookingBody(roomId, { checkinDate: day(25), checkoutDate: day(27) }), nightlyPriceNpr: 1, totalPriceNpr: 1, totalAmount: 1
    }), 201);
    assert.equal(tampered.booking.totalAmount, 10000, "the price always comes from the server");
    assert.equal((await api("POST", "/api/traveller/bookings", traveller.cookie, bookingBody(roomId, { checkoutDate: "9000-01-01" }))).status, 400);
});

test("traveller cancellation: only the guest, only before the stay, and the room is released", async () => {
    const { propertyId, roomId } = await publishedListing({ room: { unitCount: 1 } });
    const booking = await book(roomId);
    const at = "/api/public/bookings/" + booking.bookingReference + "/cancel";
    assert.equal(booking.canCancel, true);
    assert.equal(booking.canReview, false);
    assert.equal((await api("POST", at, otherTraveller.cookie, {})).status, 404);
    assert.equal((await api("POST", at, null, {})).status, 404);
    assert.ok(!(await search({ checkIn: day(20), checkOut: day(22) })).includes(propertyId));
    await ok(api("POST", at, traveller.cookie, { reason: "Plans changed" }));
    assert.equal((await api("POST", at, traveller.cookie, {})).status, 409);
    const trip = (await ok(api("GET", "/api/traveller/bookings/" + booking.bookingReference, traveller.cookie))).booking;
    assert.deepEqual([trip.bookingStatus, trip.statusReason, trip.canCancel], ["cancelled", "Plans changed", false]);
    assert.ok((await search({ checkIn: day(20), checkOut: day(22) })).includes(propertyId));

    const started = await book(roomId);
    database.prepare("UPDATE bookings SET checkin_date = ? WHERE reference = ?").run(day(-1), started.bookingReference);
    assert.equal((await api("POST", "/api/public/bookings/" + started.bookingReference + "/cancel", traveller.cookie, {})).status, 409);
});

test("traveller reviews: only completed stays, only the guest, only once", async () => {
    const { propertyId, roomId } = await publishedListing();
    const booking = await book(roomId);
    const at = "/api/public/bookings/" + booking.bookingReference + "/review";
    const review = { rating: 5, comment: "A genuinely lovely and quiet stay." };
    assert.equal((await api("POST", at, traveller.cookie, review)).status, 409, "an upcoming stay cannot be reviewed");
    database.prepare("UPDATE bookings SET checkin_date = ?, checkout_date = ? WHERE reference = ?").run(day(-3), day(-1), booking.bookingReference);
    assert.equal((await api("POST", at, traveller.cookie, review)).status, 409, "the host must complete the stay first");
    await ok(api("POST", "/api/owner/bookings/" + booking.bookingReference + "/status", owner.cookie, { status: "completed" }));
    const trip = async () => (await ok(api("GET", "/api/traveller/bookings/" + booking.bookingReference, traveller.cookie))).booking;
    assert.equal((await trip()).canReview, true);
    assert.equal((await api("POST", at, otherTraveller.cookie, review)).status, 404);
    for (const bad of [{ rating: 6 }, { rating: 0 }, { rating: 4.5 }, { comment: "short" }]) assert.equal((await api("POST", at, traveller.cookie, { ...review, ...bad })).status, 400);
    const results = await Promise.all([1, 2, 3].map(() => api("POST", at, traveller.cookie, review)));
    assert.deepEqual(results.map(result => result.status).sort(), [201, 409, 409]);
    const reviewed = await trip();
    assert.equal(reviewed.canReview, false);
    assert.equal(reviewed.review.rating, 5);
    const listed = (await ok(api("GET", "/api/public/properties/" + propertyId))).property;
    assert.deepEqual([listed.rating, listed.reviewCount], [5, 1], "the public listing shows only the real guest rating");
});

test("destination pages: every destination has a complete guide and every page file is served", async () => {
    const context = { window: {} };
    for (const file of ["site-data.js", "destination-guides.js"]) vm.runInNewContext(await fs.readFile(path.join(project, file), "utf8"), context);
    const { destinations } = context.window.FlexiLodgingSite;
    const guides = context.window.FlexiLodgingGuides;
    assert.deepEqual(Object.keys(guides).sort(), Array.from(destinations, item => item.id).sort());
    for (const destination of destinations) {
        const guide = guides[destination.id];
        assert.ok(guide.places.length >= 4 && guide.experiences.length >= 3 && guide.plan.length >= 3 && guide.facts.length >= 3, destination.id);
        for (const item of [...guide.places, ...guide.experiences]) {
            assert.equal(item.length, 4, item[0]);
            assert.ok(item[3].length === 3 && item[3].every(Boolean), item[0] + " needs a photo, photographer and licence");
        }
    }
    for (const file of ["/destination.html?id=pokhara", "/destination.js", "/destination.css", "/destination-guides.js", "/site-data.js"]) {
        assert.equal((await fetch(base + file)).status, 200, file);
    }
});

test("real hotels: every destination has some, each is on the map, and a booking says no room is reserved", async () => {
    const { HOTELS } = require("../hotels");
    const { data: destinations } = await ok(api("GET", "/api/public/destinations"));
    assert.equal(new Set(HOTELS.map(hotel => hotel.id)).size, HOTELS.length);
    for (const destination of destinations) {
        const listed = (await ok(api("GET", "/api/public/properties?limit=100&destinationId=" + destination.id))).data.filter(item => item.projectListing);
        assert.equal(listed.length, HOTELS.filter(hotel => hotel.destinationId === destination.id).length);
        assert.ok(listed.length && listed.every(item => item.hasCoordinates && !item.reviewCount && !item.rating), destination.id);
        for (const item of listed) {
            assert.ok(!item.coverImage || item.photoCredit && item.photoSource, item.id);
            if (item.coverImage) assert.equal((await fetch(base + item.coverImage)).headers.get("content-type"), "image/jpeg", item.id);
        }
    }
    const { property } = await ok(publicProperty("hotel-vajra"));
    const result = await ok(api("POST", "/api/traveller/bookings", traveller.cookie, bookingBody(property.rooms[0].id)), 201);
    assert.equal(result.booking.projectListing, true);
    assert.match(result.message, /No room is reserved with the hotel/);
    const { propertyId } = await publishedListing();
    assert.equal((await ok(publicProperty(propertyId))).property.projectListing, undefined);
    assert.ok([401, 403].includes((await api("POST", "/api/auth/login", null, { email: "hotels@flexilodging.test", password: "disabled" })).status));
});

test("admin suspension removal: admins only, reason required, history kept", async () => {
    const { propertyId } = await publishedListing();
    await ok(decide(propertyId, "suspend", "Reported photos"));
    for (const cookie of [owner.cookie, otherOwner.cookie, traveller.cookie]) {
        assert.equal((await api("POST", "/api/admin/properties/" + propertyId + "/decision", cookie, { decision: "reinstate", note: "please" })).status, 403);
    }
    assert.equal((await api("POST", "/api/admin/properties/" + propertyId + "/decision", null, { decision: "reinstate", note: "please" })).status, 401);
    assert.equal((await decide(propertyId, "reinstate")).status, 400);
    assert.equal((await ok(decide(propertyId, "reinstate", "Photos verified"))).listingStatus, "published");
    assert.equal((await publicProperty(propertyId)).status, 200);
    const detail = (await ok(api("GET", "/api/admin/properties/" + propertyId, admin))).property;
    const actions = detail.moderationHistory.map(item => item.action);
    assert.ok(actions.includes("property_suspend") && actions.includes("property_reinstate"));
    assert.ok(detail.moderationHistory.some(item => item.summary.includes("Reported photos")));
    assert.equal((await decide(propertyId, "reinstate", "again")).status, 409);

    const draft = (await ok(api("POST", "/api/owner/properties", owner.cookie, propertyBody({ submit: true })), 201)).property;
    await ok(decide(draft.id, "suspend", "Suspicious details"));
    assert.equal((await ok(decide(draft.id, "reinstate", "Checked"))).listingStatus, "pending_approval", "a never-approved listing is not published by lifting a suspension");
});

test("owner account suspension hides listings and can be lifted by an admin", async () => {
    const { propertyId } = await publishedListing();
    const at = "/api/admin/users/" + owner.id + "/status";
    assert.equal((await api("POST", at, otherOwner.cookie, { status: "suspended" })).status, 403);
    await ok(api("POST", at, admin, { status: "suspended" }));
    assert.equal((await api("GET", "/api/owner/dashboard", owner.cookie)).status, 401);
    assert.equal((await publicProperty(propertyId)).status, 404);
    await ok(api("POST", at, admin, { status: "active" }));
    const login = await api("POST", "/api/auth/login", null, { email: owner.email, password: "Regression-Password-123" });
    assert.equal(login.status, 200);
    owner.cookie = login.cookie;
    assert.equal((await publicProperty(propertyId)).status, 200);
});

test("owners cannot read or change another owner's records", async () => {
    const { propertyId, roomId } = await publishedListing();
    const booking = await book(roomId);
    for (const [method, pathname, body] of [
        ["GET", "/api/owner/properties/" + propertyId, undefined], ["PUT", "/api/owner/properties/" + propertyId, propertyBody()],
        ["DELETE", "/api/owner/properties/" + propertyId, undefined], ["PUT", "/api/owner/rooms/" + roomId, roomBody(propertyId)],
        ["DELETE", "/api/owner/rooms/" + roomId, undefined], ["POST", "/api/owner/rooms", roomBody(propertyId)],
        ["POST", "/api/owner/bookings/" + booking.bookingReference + "/status", { status: "cancelled", reason: "Not mine" }],
        ["POST", "/api/owner/availability-blocks", { roomId, startDate: day(1), endDate: day(2), unitsBlocked: 1 }]
    ]) assert.equal((await api(method, pathname, otherOwner.cookie, body)).status, 404, method + " " + pathname);
});

test("the database stays consistent after every workflow above", () => {
    assert.equal(database.prepare("PRAGMA integrity_check").get().integrity_check, "ok");
    assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
    assert.equal(server.exitCode, null);
    assert.ok(!/unhandled|URIError/i.test(output), output.slice(-500));
});

test("deployment: the one-time administrator password can be removed after the first start", () => {
    const { openDatabase } = require("../database");
    const { bootstrapAdmin } = require("../auth");
    const db = openDatabase(path.join(directory, "bootstrap.sqlite"));
    try {
        const email = "first-admin@example.test";
        assert.throws(() => bootstrapAdmin(db, { FLEXILODGING_ADMIN_EMAIL: email }), /Set both/);
        bootstrapAdmin(db, { FLEXILODGING_ADMIN_EMAIL: email, FLEXILODGING_ADMIN_PASSWORD: "Bootstrap-Password-1" });
        bootstrapAdmin(db, { FLEXILODGING_ADMIN_EMAIL: email });
        assert.equal(Number(db.prepare("SELECT COUNT(*) AS count FROM users").get().count), 1);
    } finally { db.close(); }
});

test("deployment: visitor IPs come from the proxy header only when it is configured and valid", () => {
    const { clientAddress } = require("../api-utils");
    const env = { FLEXILODGING_CLIENT_IP_HEADER: "CF-Connecting-IP" };
    const request = value => ({ headers: { "cf-connecting-ip": value }, socket: { remoteAddress: "10.0.0.1" } });
    assert.equal(clientAddress(request("203.0.113.7"), env), "203.0.113.7");
    assert.equal(clientAddress(request("203.0.113.7"), {}), "10.0.0.1");
    assert.equal(clientAddress(request("not-an-ip"), env), "10.0.0.1");
});

test("public site: hotels are listed without their photos, and QR payments stay off even if they are set up", () => {
    const script = `const { HOTELS } = require("./hotels"); const { qrSettings } = require("./qr-payments");
        console.log(JSON.stringify([HOTELS.length, HOTELS.filter(hotel => hotel.photo).length, qrSettings(process.env)]));`;
    const result = spawnSync(process.execPath, ["-e", script], { cwd: project, env: { ...process.env, NODE_ENV: "production", FLEXILODGING_UPI_ID: "test@upi" }, encoding: "utf8" });
    assert.deepEqual(JSON.parse(result.stdout), [55, 0, null], result.stderr);
});
