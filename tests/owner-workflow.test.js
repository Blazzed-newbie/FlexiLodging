"use strict";

const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const net = require("node:net");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { DatabaseSync } = require("node:sqlite");
const { test, before, after } = require("node:test");
const { openDatabase } = require("../database");

const project = path.resolve(__dirname, "..");
let tempDirectory;
let serverProcess;
let baseUrl;
let serverPort;
let serverEnvironment;
let processOutput = "";

async function freePort() {
    const server = net.createServer();
    await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
    const { port } = server.address();
    await new Promise(resolve => server.close(resolve));
    return port;
}

async function waitForServer() {
    const deadline = Date.now() + 15000;
    while (Date.now() < deadline) {
        if (serverProcess.exitCode != null) throw new Error("Server exited early: " + processOutput);
        try {
            const response = await fetch(baseUrl + "/api/health");
            if (response.ok) return;
        } catch {}
        await new Promise(resolve => setTimeout(resolve, 150));
    }
    throw new Error("Server did not start: " + processOutput);
}

function startTestServer() {
    serverProcess = spawn(process.execPath, [path.join(project, "server.js")], {
        cwd: project,
        env: serverEnvironment,
        stdio: ["ignore", "pipe", "pipe"]
    });
    serverProcess.stdout.on("data", chunk => { processOutput += chunk.toString(); });
    serverProcess.stderr.on("data", chunk => { processOutput += chunk.toString(); });
}

async function restartTestServer() {
    const previous = serverProcess;
    if (previous && previous.exitCode == null) {
        previous.kill("SIGTERM");
        await new Promise(resolve => previous.once("exit", resolve));
    }
    startTestServer();
    await waitForServer();
}

async function request(pathname, options) {
    const opts = options || {};
    const headers = { Origin: baseUrl, ...(opts.cookie ? { Cookie: opts.cookie } : {}), ...(opts.headers || {}) };
    let body = opts.body;
    if (body != null && typeof body !== "string") {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(body);
    }
    const response = await fetch(baseUrl + pathname, { method: opts.method || "GET", headers, body });
    let data = {};
    try { data = await response.json(); } catch {}
    return { response, data, cookie: response.headers.get("set-cookie")?.split(";")[0] || opts.cookie || "" };
}

async function pageRequest(pathname, cookie) {
    const response = await fetch(baseUrl + pathname, {
        redirect: "manual",
        headers: { ...(cookie ? { Cookie: cookie } : {}) }
    });
    return { response, html: await response.text() };
}

function dateAfter(days) {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
}

before(async () => {
    tempDirectory = await fs.mkdtemp(path.join(os.tmpdir(), "flexilodging-owner-"));
    serverPort = await freePort();
    baseUrl = "http://127.0.0.1:" + serverPort;
    serverEnvironment = {
        FLEXILODGING_UPI_ID: "", SMTP_USER: "", SMTP_PASSWORD: "", // a real .env must not reach the tests
        ...process.env,
        HOST: "127.0.0.1",
        PORT: String(serverPort),
        NODE_ENV: "test",
        FLEXILODGING_HOTELS: "off",
        FLEXILODGING_DB_PATH: path.join(tempDirectory, "workflow.sqlite"),
        FLEXILODGING_UPLOAD_DIR: path.join(tempDirectory, "uploads"),
        FLEXILODGING_ADMIN_EMAIL: "admin@example.test",
        FLEXILODGING_ADMIN_PASSWORD: "Smoke-Admin-Password-123",
        FLEXILODGING_ADMIN_NAME: "Smoke Test Admin"
    };
    startTestServer();
    await waitForServer();
});

after(async () => {
    if (serverProcess && serverProcess.exitCode == null) {
        serverProcess.kill("SIGTERM");
        await new Promise(resolve => serverProcess.once("exit", resolve));
    }
    if (tempDirectory) await fs.rm(tempDirectory, { recursive: true, force: true });
});

test("owner, moderator, traveller booking, inventory, reviews, and history workflow", async () => {
    const loginGate = await pageRequest("/");
    assert.equal(loginGate.response.status, 200);
    assert.match(loginGate.html, /travellerAuthGate/);
    const unauthenticatedOwnerPage = await pageRequest("/owner.html");
    assert.equal(unauthenticatedOwnerPage.response.status, 302);
    assert.equal(unauthenticatedOwnerPage.response.headers.get("location"), "/");

    const unauthenticated = await request("/api/owner/dashboard");
    assert.equal(unauthenticated.response.status, 401);

    const ownerRegistration = await request("/api/auth/register-owner", {
        method: "POST", body: {
            fullName: "Test Property Owner", businessName: "Himalayan Test Lodge", email: "owner@example.test",
            phone: "+977-9800000001", password: "Owner-Test-Password-123", role: "admin"
        }
    });
    assert.equal(ownerRegistration.response.status, 201, JSON.stringify(ownerRegistration.data));
    assert.equal(ownerRegistration.data.user.role, "owner", "registration must not accept a client-selected role");
    assert.equal(ownerRegistration.data.user.verificationStatus, "pending");
    let ownerCookie = ownerRegistration.cookie;
    const ownerPage = await pageRequest("/owner.html", ownerCookie);
    assert.equal(ownerPage.response.status, 200);
    assert.match(ownerPage.html, /Owner workspace/);

    const travellerRegistration = await request("/api/auth/register-traveller", {
        method: "POST", body: { fullName: "Test Traveller", email: "traveller@example.test", phone: "+977-9800000002", password: "Traveller-Test-Password-123" }
    });
    assert.equal(travellerRegistration.response.status, 201);
    assert.equal(travellerRegistration.data.user.role, "traveller");
    const travellerCookie = travellerRegistration.cookie;
    const travellerOwnerPage = await pageRequest("/owner.html", travellerCookie);
    assert.equal(travellerOwnerPage.response.status, 302);
    assert.equal(travellerOwnerPage.response.headers.get("location"), "/index.html");
    const wrongRole = await request("/api/owner/dashboard", { cookie: travellerCookie });
    assert.equal(wrongRole.response.status, 403);

    const onboardingTraveller = await request("/api/auth/register-traveller", {
        method: "POST", body: { fullName: "Host Onboarding Traveller", email: "onboarding@example.test", phone: "+977-9800000098", password: "Onboarding-Test-Password-123" }
    });
    assert.equal(onboardingTraveller.response.status, 201);
    const onboardingBefore = await request("/api/owner/dashboard", { cookie: onboardingTraveller.cookie });
    assert.equal(onboardingBefore.response.status, 403);
    const onboarding = await request("/api/auth/become-owner", {
        method: "POST", cookie: onboardingTraveller.cookie, body: { businessName: "Onboarding Test Homestay" }
    });
    assert.equal(onboarding.response.status, 200, JSON.stringify(onboarding.data));
    assert.equal(onboarding.data.ownerCreated, true);
    assert.equal(onboarding.data.user.id, onboardingTraveller.data.user.id, "onboarding must reuse the traveller account");
    assert.deepEqual(new Set(onboarding.data.user.roles), new Set(["traveller", "owner"]));
    assert.equal(onboarding.data.user.verificationStatus, "pending");
    const onboardingMe = await request("/api/auth/me", { cookie: onboardingTraveller.cookie });
    assert.deepEqual(new Set(onboardingMe.data.user.roles), new Set(["traveller", "owner"]));
    const onboardingOwnerApi = await request("/api/owner/dashboard", { cookie: onboardingTraveller.cookie });
    assert.equal(onboardingOwnerApi.response.status, 200);
    const onboardingRepeat = await request("/api/auth/become-owner", { method: "POST", cookie: onboardingTraveller.cookie, body: {} });
    assert.equal(onboardingRepeat.response.status, 200);
    assert.equal(onboardingRepeat.data.alreadyOwner, true);

    const destinations = await request("/api/public/destinations");
    assert.equal(destinations.data.data.length, 16);

    const propertyResponse = await request("/api/owner/properties", {
        method: "POST", cookie: ownerCookie, body: {
            name: "Lakeside Verification Lodge", propertyType: "Lodge", description: "A locally operated test lodge near the lake with comfortable rooms and clear guest rules.",
            contactPhone: "+977-9800000001", contactEmail: "owner@example.test", destinationId: "pokhara", province: "Gandaki",
            district: "Kaski", municipality: "Pokhara", streetAddress: "12 Lakeside Road", latitude: 28.2096, longitude: 83.9856,
            checkinTime: "14:00", checkoutTime: "11:00", maxGuestCapacity: 10,
            amenities: ["Wi-Fi", "Breakfast"], houseRules: "No smoking indoors. Quiet hours after 10 PM.", submit: false
        }
    });
    assert.equal(propertyResponse.response.status, 201, JSON.stringify(propertyResponse.data));
    const propertyId = propertyResponse.data.property.id;
    assert.equal(propertyResponse.data.property.listingStatus, "draft");

    const roomResponse = await request("/api/owner/rooms", {
        method: "POST", cookie: ownerCookie, body: {
            propertyId, name: "Lake View Double", description: "Double room with a private bathroom.", roomType: "Double",
            maxAdults: 2, maxChildren: 1, unitCount: 2, nightlyPriceNpr: 8000, enabled: true, amenities: ["Private bathroom", "Lake view"]
        }
    });
    assert.equal(roomResponse.response.status, 201, JSON.stringify(roomResponse.data));
    const roomId = roomResponse.data.room.id;

    const tinyPng = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/dWQAAAAASUVORK5CYII=";
    const imageResponse = await request("/api/owner/properties/" + propertyId + "/images", {
        method: "POST", cookie: ownerCookie, body: { images: [
            { fileName: "cover.png", mimeType: "image/png", data: "data:image/png;base64," + tinyPng, primary: true },
            { fileName: "room-scene.png", mimeType: "image/png", data: "data:image/png;base64," + tinyPng, primary: false }
        ] }
    });
    assert.equal(imageResponse.response.status, 201, JSON.stringify(imageResponse.data));
    assert.equal(imageResponse.data.images[0].isPrimary, true);
    const propertyImages = imageResponse.data.images;
    const setCover = await request("/api/owner/properties/" + propertyId + "/images/" + propertyImages[1].id + "/primary", {
        method: "POST", cookie: ownerCookie, body: {}
    });
    assert.equal(setCover.response.status, 200);
    const removeImage = await request("/api/owner/properties/" + propertyId + "/images/" + propertyImages[0].id, {
        method: "DELETE", cookie: ownerCookie
    });
    assert.equal(removeImage.response.status, 200);
    const remainingImages = await request("/api/owner/properties/" + propertyId, { cookie: ownerCookie });
    assert.equal(remainingImages.data.property.images.length, 1);
    assert.equal(remainingImages.data.property.images[0].id, propertyImages[1].id);
    assert.equal(remainingImages.data.property.images[0].isPrimary, true);
    const privateImage = await request(imageResponse.data.images[0].url);
    assert.equal(privateImage.response.status, 404, "removed and unapproved property photos are not publicly accessible");
    const imageFile = await request(propertyImages[1].url, { cookie: ownerCookie });
    assert.equal(imageFile.response.status, 200);
    assert.equal(imageFile.response.headers.get("content-type"), "image/png");
    const roomImage = await request("/api/owner/rooms/" + roomId + "/images", {
        method: "POST", cookie: ownerCookie, body: { images: [{ fileName: "double-room.png", mimeType: "image/png", data: "data:image/png;base64," + tinyPng, primary: true }] }
    });
    assert.equal(roomImage.response.status, 201, JSON.stringify(roomImage.data));
    assert.equal(roomImage.data.images[0].isPrimary, true);

    const submit = await request("/api/owner/properties/" + propertyId + "/submit", { method: "POST", cookie: ownerCookie, body: {} });
    assert.equal(submit.response.status, 200, JSON.stringify(submit.data));
    assert.equal(submit.data.listingStatus, "pending_approval");
    assert.equal((await request("/api/public/properties")).data.total, 0, "pending listings must remain private");

    const invalidAdminLogin = await request("/api/auth/admin-login", {
        method: "POST", body: { email: "admin@example.test", password: "not-the-admin-password" }
    });
    assert.equal(invalidAdminLogin.response.status, 401);
    const travellerAdminLogin = await request("/api/auth/admin-login", {
        method: "POST", body: { email: "traveller@example.test", password: "Traveller-Test-Password-123" }
    });
    assert.equal(travellerAdminLogin.response.status, 401);
    const travellerAdminApi = await request("/api/admin/overview", { cookie: travellerCookie });
    assert.equal(travellerAdminApi.response.status, 403);
    const adminLogin = await request("/api/auth/admin-login", {
        method: "POST", body: { email: "admin@example.test", password: "Smoke-Admin-Password-123" }
    });
    assert.equal(adminLogin.response.status, 200, JSON.stringify(adminLogin.data));
    const adminCookie = adminLogin.cookie;
    assert.equal(adminLogin.data.user.role, "admin");
    const adminOverview = await request("/api/admin/overview", { cookie: adminCookie });
    assert.equal(adminOverview.response.status, 200);
    assert.equal(typeof adminOverview.data.stats.totalUsers, "number");
    const adminUsers = await request("/api/admin/users?type=owner", { cookie: adminCookie });
    assert.equal(adminUsers.response.status, 200);
    assert.ok(adminUsers.data.total >= 2);

    const rejectionProperty = await request("/api/owner/properties", {
        method: "POST", cookie: onboardingTraveller.cookie, body: {
            name: "Rejected Workflow Homestay", propertyType: "Homestay", description: "A deliberately rejected workflow property with enough detail for validation and review.",
            contactPhone: "+977-9800000098", contactEmail: "onboarding@example.test", destinationId: "kathmandu", province: "Bagmati",
            district: "Kathmandu", municipality: "Kathmandu", streetAddress: "45 Review Lane", checkinTime: "14:00", checkoutTime: "11:00",
            maxGuestCapacity: 6, amenities: ["Wi-Fi"], houseRules: "Quiet hours after 10 PM.", submit: false
        }
    });
    assert.equal(rejectionProperty.response.status, 201, JSON.stringify(rejectionProperty.data));
    const rejectionPropertyId = rejectionProperty.data.property.id;
    const rejectionRoom = await request("/api/owner/rooms", {
        method: "POST", cookie: onboardingTraveller.cookie, body: {
            propertyId: rejectionPropertyId, name: "Review Double", description: "A test room for moderation.", roomType: "Double",
            maxAdults: 2, maxChildren: 0, unitCount: 1, nightlyPriceNpr: 4500, enabled: true, amenities: []
        }
    });
    assert.equal(rejectionRoom.response.status, 201);
    const rejectionSubmit = await request("/api/owner/properties/" + rejectionPropertyId + "/submit", { method: "POST", cookie: onboardingTraveller.cookie, body: {} });
    assert.equal(rejectionSubmit.response.status, 200);
    const rejectionDecision = await request("/api/admin/properties/" + rejectionPropertyId + "/decision", {
        method: "POST", cookie: adminCookie, body: { decision: "reject", note: "Please add clearer local contact and safety information." }
    });
    assert.equal(rejectionDecision.response.status, 200, JSON.stringify(rejectionDecision.data));
    assert.equal(rejectionDecision.data.listingStatus, "rejected");
    const rejectedOwnerView = await request("/api/owner/properties/" + rejectionPropertyId, { cookie: onboardingTraveller.cookie });
    assert.equal(rejectedOwnerView.data.property.rejectionReason, "Please add clearer local contact and safety information.");
    const resubmission = await request("/api/owner/properties/" + rejectionPropertyId, {
        method: "PUT", cookie: onboardingTraveller.cookie, body: {
            name: "Rejected Workflow Homestay Updated", propertyType: "Homestay", description: "An updated workflow property with clearer local contact and safety information for review.",
            contactPhone: "+977-9800000098", contactEmail: "onboarding@example.test", destinationId: "kathmandu", province: "Bagmati",
            district: "Kathmandu", municipality: "Kathmandu", streetAddress: "45 Review Lane", checkinTime: "14:00", checkoutTime: "11:00",
            maxGuestCapacity: 6, amenities: ["Wi-Fi"], houseRules: "Quiet hours after 10 PM.", submit: true
        }
    });
    assert.equal(resubmission.response.status, 200);
    assert.equal(resubmission.data.property.listingStatus, "pending_approval");
    assert.equal(resubmission.data.property.rejectionReason, "");

    const createPendingOwnerProperty = async (email, ownerName, propertyName) => {
        const registration = await request("/api/auth/register-owner", {
            method: "POST", body: { fullName: ownerName, businessName: propertyName, email, phone: "+977-9800000066", password: "Moderation-Owner-123" }
        });
        assert.equal(registration.response.status, 201, JSON.stringify(registration.data));
        const property = await request("/api/owner/properties", {
            method: "POST", cookie: registration.cookie, body: {
                name: propertyName, propertyType: "Guesthouse", description: "A moderation test guesthouse with complete listing information for administrator review.",
                contactPhone: "+977-9800000066", contactEmail: email, destinationId: "pokhara", province: "Gandaki", district: "Kaski",
                municipality: "Pokhara", streetAddress: "88 Moderation Road", checkinTime: "14:00", checkoutTime: "11:00", maxGuestCapacity: 4,
                amenities: ["Wi-Fi"], houseRules: "Quiet hours after 10 PM.", submit: false
            }
        });
        assert.equal(property.response.status, 201, JSON.stringify(property.data));
        const room = await request("/api/owner/rooms", {
            method: "POST", cookie: registration.cookie, body: {
                propertyId: property.data.property.id, name: "Moderation Double", description: "Moderation test room.", roomType: "Double",
                maxAdults: 2, maxChildren: 0, unitCount: 1, nightlyPriceNpr: 5000, enabled: true, amenities: []
            }
        });
        assert.equal(room.response.status, 201, JSON.stringify(room.data));
        const submitProperty = await request("/api/owner/properties/" + property.data.property.id + "/submit", { method: "POST", cookie: registration.cookie, body: {} });
        assert.equal(submitProperty.response.status, 200);
        return { email, cookie: registration.cookie, propertyId: property.data.property.id };
    };

    const inactiveVerified = await createPendingOwnerProperty("inactive-verified@example.test", "Inactive Verified Owner", "Inactive Verified Lodge");
    const inactiveUnverified = await createPendingOwnerProperty("inactive-unverified@example.test", "Inactive Unverified Owner", "Inactive Unverified Lodge");
    const moderationDb = new DatabaseSync(path.join(tempDirectory, "workflow.sqlite"));
    moderationDb.prepare("UPDATE users SET account_status = 'suspended' WHERE email IN (?, ?)").run(inactiveVerified.email, inactiveUnverified.email);
    moderationDb.prepare("UPDATE owner_profiles SET verification_status = 'verified' WHERE user_id = (SELECT id FROM users WHERE email = ?)").run(inactiveVerified.email);
    moderationDb.close();

    const activeUnverifiedApproval = await request("/api/admin/properties/" + rejectionPropertyId + "/decision", {
        method: "POST", cookie: adminCookie, body: { decision: "approve", note: "Approved for moderation workflow test." }
    });
    assert.equal(activeUnverifiedApproval.response.status, 200, JSON.stringify(activeUnverifiedApproval.data));
    const inactiveVerifiedApproval = await request("/api/admin/properties/" + inactiveVerified.propertyId + "/decision", {
        method: "POST", cookie: adminCookie, body: { decision: "approve", note: "Approved despite inactive owner for workflow test." }
    });
    assert.equal(inactiveVerifiedApproval.response.status, 200, JSON.stringify(inactiveVerifiedApproval.data));
    const inactiveUnverifiedApproval = await request("/api/admin/properties/" + inactiveUnverified.propertyId + "/decision", {
        method: "POST", cookie: adminCookie, body: { decision: "approve", note: "Approved despite inactive and unverified owner for workflow test." }
    });
    assert.equal(inactiveUnverifiedApproval.response.status, 200, JSON.stringify(inactiveUnverifiedApproval.data));
    const statusAfterApproval = new DatabaseSync(path.join(tempDirectory, "workflow.sqlite"));
    const ownerStatuses = statusAfterApproval.prepare(`SELECT u.email, u.account_status AS accountStatus, op.verification_status AS verificationStatus
        FROM users u JOIN owner_profiles op ON op.user_id = u.id WHERE u.email IN (?, ?, ?)
        ORDER BY u.email`).all(rejectionProperty.data.property.contactEmail, inactiveVerified.email, inactiveUnverified.email);
    statusAfterApproval.close();
    assert.deepEqual(ownerStatuses.map(item => [item.accountStatus, item.verificationStatus]), [["suspended", "pending"], ["suspended", "verified"], ["active", "pending"]]);
    assert.equal((await request("/api/public/properties/" + rejectionPropertyId)).response.status, 404, "approved but unverified owner listing remains hidden by publication eligibility");
    assert.equal((await request("/api/public/properties/" + inactiveVerified.propertyId)).response.status, 404, "approved but inactive owner listing remains hidden by publication eligibility");
    assert.equal((await request("/api/public/properties/" + inactiveUnverified.propertyId)).response.status, 404, "approved but inactive/unverified owner listing remains hidden by publication eligibility");

    const unverifiedReject = await request("/api/admin/properties/" + rejectionPropertyId + "/decision", {
        method: "POST", cookie: adminCookie, body: { decision: "reject", note: "Rejection test for an unverified owner." }
    });
    assert.equal(unverifiedReject.response.status, 200);
    const inactiveVerifiedReject = await request("/api/admin/properties/" + inactiveVerified.propertyId + "/decision", {
        method: "POST", cookie: adminCookie, body: { decision: "reject", note: "Rejection test for an inactive owner." }
    });
    assert.equal(inactiveVerifiedReject.response.status, 200);
    const inactiveUnverifiedReject = await request("/api/admin/properties/" + inactiveUnverified.propertyId + "/decision", {
        method: "POST", cookie: adminCookie, body: { decision: "reject", note: "Rejection test for an inactive and unverified owner." }
    });
    assert.equal(inactiveUnverifiedReject.response.status, 200);
    const statusAfterRejection = new DatabaseSync(path.join(tempDirectory, "workflow.sqlite"));
    const unchangedStatuses = statusAfterRejection.prepare(`SELECT u.email, u.account_status AS accountStatus, op.verification_status AS verificationStatus
        FROM users u JOIN owner_profiles op ON op.user_id = u.id WHERE u.email IN (?, ?, ?) ORDER BY u.email`).all(rejectionProperty.data.property.contactEmail, inactiveVerified.email, inactiveUnverified.email);
    statusAfterRejection.close();
    assert.deepEqual(unchangedStatuses.map(item => [item.accountStatus, item.verificationStatus]), [["suspended", "pending"], ["suspended", "verified"], ["active", "pending"]]);

    const ownerReviewQueue = await request("/api/admin/owners?status=pending", { cookie: adminCookie });
    assert.equal(ownerReviewQueue.data.total, 3);
    const verify = await request("/api/admin/owners/" + ownerRegistration.data.user.id + "/verification", {
        method: "POST", cookie: adminCookie, body: { status: "verified", note: "Identity checked for workflow test." }
    });
    assert.equal(verify.response.status, 200);
    const approval = await request("/api/admin/properties/" + propertyId + "/decision", {
        method: "POST", cookie: adminCookie, body: { decision: "approve", note: "" }
    });
    assert.equal(approval.response.status, 200, JSON.stringify(approval.data));
    assert.equal(approval.data.approvedBy, adminLogin.data.user.id);
    assert.ok(approval.data.approvedAt);
    assert.equal((await request("/api/public/properties")).data.total, 1);
    const publicDetails = await request("/api/public/properties/" + propertyId);
    assert.equal(publicDetails.response.status, 200);
    assert.equal(publicDetails.data.property.rooms[0].unitCount, 2);
    assert.equal(publicDetails.data.property.hasCoordinates, true);
    const mapSearch = await request("/api/public/properties?minLat=28&maxLat=28.3&minLng=83.8&maxLng=84.1&maxPriceNpr=9000&amenities=Wi-Fi");
    assert.equal(mapSearch.response.status, 200, JSON.stringify(mapSearch.data));
    assert.equal(mapSearch.data.total, 1, "geographical, price and amenity filters should match the published listing");
    assert.equal(mapSearch.data.data[0].id, propertyId);
    const outsideMapBounds = await request("/api/public/properties?minLat=27&maxLat=27.9&minLng=85&maxLng=86");
    assert.equal(outsideMapBounds.response.status, 200);
    assert.equal(outsideMapBounds.data.total, 0, "properties outside the map bounds must not be returned");
    const textSearch = await request("/api/public/properties?q=Pokhara");
    assert.equal(textSearch.response.status, 200, JSON.stringify(textSearch.data));
    assert.equal(textSearch.data.total, 1, "destination text search includes its joined destination record");
    const publishedImage = await request(propertyImages[1].url);
    assert.equal(publishedImage.response.status, 200, "approved listing photos are publicly served");

    const unauthenticatedQuote = await request("/api/traveller/booking-quote", {
        method: "POST", body: { roomId, checkinDate: dateAfter(12), checkoutDate: dateAfter(14), adults: 2, children: 0, roomCount: 1 }
    });
    assert.equal(unauthenticatedQuote.response.status, 401, "checkout quotes require a signed-in traveller");
    const unauthenticatedCreate = await request("/api/traveller/bookings", {
        method: "POST", body: {
            roomId, checkinDate: dateAfter(12), checkoutDate: dateAfter(14), adults: 2, children: 0, roomCount: 1,
            idempotencyKey: crypto.randomUUID(), paymentMethod: "pay_at_property"
        }
    });
    assert.equal(unauthenticatedCreate.response.status, 401, "unauthenticated customers cannot create bookings");
    const invalidCustomerDates = await request("/api/traveller/booking-quote", {
        method: "POST", cookie: travellerCookie, body: { roomId, checkinDate: "2026-02-30", checkoutDate: "2026-03-02", adults: 1, children: 0, roomCount: 1 }
    });
    assert.equal(invalidCustomerDates.response.status, 400, "invalid customer booking dates are rejected by the backend");
    const bookingDetails = { roomId, checkinDate: dateAfter(12), checkoutDate: dateAfter(14), adults: 2, children: 0, roomCount: 1 };
    const quote = await request("/api/traveller/booking-quote", { method: "POST", cookie: travellerCookie, body: bookingDetails });
    assert.equal(quote.response.status, 200, JSON.stringify(quote.data));
    assert.equal(quote.data.quote.totalAmount, 16000, "server quote must calculate two nights at the saved NPR nightly rate");
    assert.equal(quote.data.quote.availability, "available");
    const idempotencyKey = crypto.randomUUID();
    const confirmedBooking = await request("/api/traveller/bookings", {
        method: "POST", cookie: travellerCookie, body: { ...bookingDetails, idempotencyKey, paymentMethod: "pay_at_property" }
    });
    assert.equal(confirmedBooking.response.status, 201, JSON.stringify(confirmedBooking.data));
    assert.equal(confirmedBooking.data.booking.customerId, travellerRegistration.data.user.id);
    assert.equal(confirmedBooking.data.booking.bookingStatus, "confirmed");
    assert.equal(confirmedBooking.data.booking.paymentStatus, "pending");
    assert.equal(confirmedBooking.data.booking.paymentMethod, "pay_at_property");
    assert.equal(confirmedBooking.data.booking.totalAmount, 16000);
    assert.match(confirmedBooking.data.booking.bookingReference, /^FL-\d{4}-[A-F0-9]{24}$/);
    await restartTestServer();
    const persistedDb = new DatabaseSync(path.join(tempDirectory, "workflow.sqlite"));
    assert.equal(Number(persistedDb.prepare("PRAGMA user_version").get().user_version), 7);
    persistedDb.close();
    const persistedTrips = await request("/api/traveller/bookings", { cookie: travellerCookie });
    assert.equal(persistedTrips.response.status, 200, JSON.stringify(persistedTrips.data));
    assert.ok(persistedTrips.data.data.some(item => item.id === confirmedBooking.data.booking.id),
        "the authenticated booking must persist and remain visible after a server restart");
    const duplicateBooking = await request("/api/traveller/bookings", {
        method: "POST", cookie: travellerCookie, body: { ...bookingDetails, idempotencyKey, paymentMethod: "pay_at_property" }
    });
    assert.equal(duplicateBooking.response.status, 200, "a retry with the same idempotency key must not create another booking");
    assert.equal(duplicateBooking.data.idempotent, true);
    assert.equal(duplicateBooking.data.booking.id, confirmedBooking.data.booking.id);
    const trips = await request("/api/traveller/bookings", { cookie: travellerCookie });
    assert.equal(trips.response.status, 200, JSON.stringify(trips.data));
    assert.equal(trips.data.total, 1);
    assert.equal(trips.data.data[0].propertyId, propertyId);
    const bookingDetailsResponse = await request("/api/traveller/bookings/" + confirmedBooking.data.booking.bookingReference, { cookie: travellerCookie });
    assert.equal(bookingDetailsResponse.response.status, 200);
    assert.equal(bookingDetailsResponse.data.booking.customerName, "Test Traveller");
    const confirmation = await request("/api/traveller/bookings/" + confirmedBooking.data.booking.bookingReference + "/confirmation", { cookie: travellerCookie });
    assert.equal(confirmation.response.status, 200);
    assert.equal(confirmation.data.confirmation.bookingStatus, "confirmed");
    assert.equal(confirmation.data.confirmation.paymentStatus, "pending");
    const checkoutPage = await pageRequest("/payment.html", travellerCookie);
    assert.equal(checkoutPage.response.status, 200);
    assert.match(checkoutPage.html, /Confirm Booking/);
    const unauthenticatedCheckoutPage = await pageRequest("/payment.html");
    assert.equal(unauthenticatedCheckoutPage.response.status, 302);
    const otherTravellerRegistration = await request("/api/auth/register-traveller", {
        method: "POST", body: { fullName: "Other Traveller", email: "other-traveller@example.test", phone: "+977-9800000012", password: "Other-Traveller-Password-123" }
    });
    assert.equal(otherTravellerRegistration.response.status, 201);
    const otherBookingDetail = await request("/api/traveller/bookings/" + confirmedBooking.data.booking.bookingReference, { cookie: otherTravellerRegistration.cookie });
    assert.equal(otherBookingDetail.response.status, 404, "customers must not access another customer's booking details");
    const otherTrips = await request("/api/traveller/bookings", { cookie: otherTravellerRegistration.cookie });
    assert.equal(otherTrips.data.total, 0, "My Trips must only return the signed-in customer's actual bookings");
    const overbookedRequest = await request("/api/traveller/bookings", {
        method: "POST", cookie: travellerCookie, body: {
            ...bookingDetails, roomCount: 2, idempotencyKey: crypto.randomUUID(), paymentMethod: "pay_at_property"
        }
    });
    assert.equal(overbookedRequest.response.status, 409, "confirmed customer bookings must reserve inventory and prevent overbooking");

    const checkin = dateAfter(2);
    const checkout = dateAfter(4);
    const booking = await request("/api/public/bookings", {
        method: "POST", cookie: travellerCookie, body: {
            roomId, checkinDate: checkin, checkoutDate: checkout, adults: 2, children: 0, roomCount: 2,
            guestName: "Ignored while traveller is signed in", guestEmail: "ignored@example.test", guestPhone: "+977-9800000099"
        }
    });
    assert.equal(booking.response.status, 201, JSON.stringify(booking.data));
    assert.equal(booking.data.booking.totalPriceNpr, 32000, "server must calculate two rooms for two nights at NPR 8,000");
    assert.equal(booking.data.booking.status, "pending");
    const overlap = await request("/api/public/bookings", {
        method: "POST", cookie: travellerCookie, body: { roomId, checkinDate: checkin, checkoutDate: checkout, adults: 1, children: 0, roomCount: 1 }
    });
    assert.equal(overlap.response.status, 409, "pending booking requests hold inventory and prevent overbooking");
    const backToBack = await request("/api/public/bookings", {
        method: "POST", cookie: travellerCookie, body: { roomId, checkinDate: checkout, checkoutDate: dateAfter(6), adults: 2, children: 0, roomCount: 2 }
    });
    assert.equal(backToBack.response.status, 201, "a checkout date is exclusive, so another stay may begin that date");
    const cancelBackToBack = await request("/api/public/bookings/" + backToBack.data.booking.reference + "/cancel", {
        method: "POST", body: { guestEmail: "traveller@example.test", reason: "Boundary test cleanup." }
    });
    assert.equal(cancelBackToBack.response.status, 200);

    const rejectRequest = await request("/api/public/bookings", {
        method: "POST", cookie: travellerCookie, body: { roomId, checkinDate: dateAfter(5), checkoutDate: dateAfter(6), adults: 1, children: 0, roomCount: 1 }
    });
    assert.equal(rejectRequest.response.status, 201);
    const rejectWithoutReason = await request("/api/owner/bookings/" + rejectRequest.data.booking.reference + "/status", {
        method: "POST", cookie: ownerCookie, body: { status: "rejected" }
    });
    assert.equal(rejectWithoutReason.response.status, 400);
    const rejected = await request("/api/owner/bookings/" + rejectRequest.data.booking.reference + "/status", {
        method: "POST", cookie: ownerCookie, body: { status: "rejected", reason: "The property is not available for those dates." }
    });
    assert.equal(rejected.response.status, 200);

    const ownerBookings = await request("/api/owner/bookings?status=pending", { cookie: ownerCookie });
    assert.equal(ownerBookings.response.status, 200, JSON.stringify(ownerBookings.data));
    assert.equal(ownerBookings.data.total, 1);
    assert.equal(ownerBookings.data.data[0].guestEmail, "traveller@example.test");
    const dashboard = await request("/api/owner/dashboard", { cookie: ownerCookie });
    assert.equal(dashboard.data.counts.pending, 1);
    assert.equal(dashboard.data.counts.estimated_revenue_npr, 16000, "only the already-confirmed customer booking is included in the estimate");
    const confirmed = await request("/api/owner/bookings/" + booking.data.booking.reference + "/status", {
        method: "POST", cookie: ownerCookie, body: { status: "confirmed" }
    });
    assert.equal(confirmed.response.status, 200, JSON.stringify(confirmed.data));
    assert.equal(confirmed.data.booking.status, "confirmed");
    assert.equal(confirmed.data.booking.paymentStatus, "simulated_unpaid");
    const earnings = await request("/api/owner/earnings", { cookie: ownerCookie });
    assert.equal(earnings.data.totals.estimatedValueNpr, 48000, "confirmed bookings contribute estimated value, never collected payments");
    assert.equal(earnings.data.totals.simulatedRecordedNpr, 0);
    const adminBookings = await request("/api/admin/bookings?status=confirmed", { cookie: adminCookie });
    assert.equal(adminBookings.response.status, 200);
    const adminReports = await request("/api/admin/reports", { cookie: adminCookie });
    assert.equal(adminReports.response.status, 200);

    const shrinkRoom = await request("/api/owner/rooms/" + roomId, {
        method: "PUT", cookie: ownerCookie, body: {
            name: "Lake View Double", description: "Double room with a private bathroom.", roomType: "Double", maxAdults: 2,
            maxChildren: 1, unitCount: 1, nightlyPriceNpr: 8000, enabled: true, amenities: []
        }
    });
    assert.equal(shrinkRoom.response.status, 409, "physical unit count cannot shrink below an existing reservation");
    const overlappingBlock = await request("/api/owner/availability-blocks", {
        method: "POST", cookie: ownerCookie, body: { roomId, startDate: checkin, endDate: checkout, unitsBlocked: 1, reason: "Conflict check" }
    });
    assert.equal(overlappingBlock.response.status, 409, "manual blocks cannot overlap reserved inventory");

    const blockStart = dateAfter(8);
    const blockEnd = dateAfter(10);
    const block = await request("/api/owner/availability-blocks", {
        method: "POST", cookie: ownerCookie, body: { roomId, startDate: blockStart, endDate: blockEnd, unitsBlocked: 2, reason: "Maintenance" }
    });
    assert.equal(block.response.status, 201, JSON.stringify(block.data));
    const blockedCustomerQuote = await request("/api/traveller/booking-quote", {
        method: "POST", cookie: travellerCookie, body: { roomId, checkinDate: blockStart, checkoutDate: blockEnd, adults: 1, children: 0, roomCount: 1 }
    });
    assert.equal(blockedCustomerQuote.response.status, 409, "customer checkout quotes reject manually blocked inventory");
    const blockedBooking = await request("/api/public/bookings", {
        method: "POST", cookie: travellerCookie, body: { roomId, checkinDate: blockStart, checkoutDate: blockEnd, adults: 1, children: 0, roomCount: 1 }
    });
    assert.equal(blockedBooking.response.status, 409, "manual blocks must affect public booking availability");
    const calendar = await request("/api/owner/availability?month=" + blockStart.slice(0, 7) + "&roomId=" + roomId, { cookie: ownerCookie });
    assert.equal(calendar.response.status, 200);
    assert.equal(calendar.data.rooms[0].blocks.length, 1);

    const secondOwner = await request("/api/auth/register-owner", {
        method: "POST", body: { fullName: "Second Owner", businessName: "Other Lodge", email: "second@example.test", phone: "+977-9800000003", password: "Second-Owner-Password-123" }
    });
    assert.equal(secondOwner.response.status, 201);
    const crossProperty = await request("/api/owner/properties/" + propertyId, { cookie: secondOwner.cookie });
    assert.equal(crossProperty.response.status, 404, "other owners cannot enumerate property records");
    const crossUpdate = await request("/api/owner/properties/" + propertyId, { method: "PUT", cookie: secondOwner.cookie, body: { name: "Unauthorized edit" } });
    assert.equal(crossUpdate.response.status, 404, "other owners cannot modify a property by guessing its ID");
    const crossBooking = await request("/api/owner/bookings/" + booking.data.booking.reference, { cookie: secondOwner.cookie });
    assert.equal(crossBooking.response.status, 404, "other owners cannot access booking or guest details");
    const crossBookingUpdate = await request("/api/owner/bookings/" + booking.data.booking.reference + "/status", {
        method: "POST", cookie: secondOwner.cookie, body: { status: "cancelled", reason: "Not my booking." }
    });
    assert.equal(crossBookingUpdate.response.status, 404, "other owners cannot change another owner's booking");

    const db = new DatabaseSync(path.join(tempDirectory, "workflow.sqlite"));
    db.prepare("UPDATE bookings SET checkin_date = '2020-01-01', checkout_date = '2020-01-03' WHERE id = ?").run(booking.data.booking.id);
    db.close();
    const completed = await request("/api/owner/bookings/" + booking.data.booking.reference + "/status", {
        method: "POST", cookie: ownerCookie, body: { status: "completed" }
    });
    assert.equal(completed.response.status, 200, JSON.stringify(completed.data));
    const review = await request("/api/public/bookings/" + booking.data.booking.reference + "/review", {
        method: "POST", cookie: travellerCookie, body: { guestEmail: "traveller@example.test", rating: 5, comment: "A comfortable stay with a very helpful local host." }
    });
    assert.equal(review.response.status, 201, JSON.stringify(review.data));
    const reviews = await request("/api/owner/reviews", { cookie: ownerCookie });
    assert.equal(reviews.data.summary.averageRating, 5);
    const reply = await request("/api/owner/reviews/" + review.data.id + "/reply", {
        method: "POST", cookie: ownerCookie, body: { response: "Thank you for staying with us." }
    });
    assert.equal(reply.response.status, 200);
    const secondReview = await request("/api/public/bookings/" + booking.data.booking.reference + "/review", {
        method: "POST", cookie: travellerCookie, body: { guestEmail: "traveller@example.test", rating: 3, comment: "Another review should not be accepted." }
    });
    assert.equal(secondReview.response.status, 409, "one verified review is allowed for each completed booking");

    const invalidDate = await request("/api/public/bookings", {
        method: "POST", cookie: travellerCookie, body: { roomId, checkinDate: "2026-13-50", checkoutDate: "2026-13-51", adults: 1, children: 0, roomCount: 1 }
    });
    assert.equal(invalidDate.response.status, 400);
    const invalidBookingStatus = await request("/api/owner/bookings/" + booking.data.booking.reference + "/status", {
        method: "POST", cookie: ownerCookie, body: { status: "confirmed" }
    });
    assert.equal(invalidBookingStatus.response.status, 409, "completed booking transitions cannot be reversed");

    const profileUpdate = await request("/api/owner/profile", {
        method: "POST", cookie: ownerCookie, body: {
            fullName: "Test Property Owner Updated", businessName: "Himalayan Test Lodge", email: "owner@example.test", phone: "+977-9800000001"
        }
    });
    assert.equal(profileUpdate.response.status, 200);
    assert.equal(profileUpdate.data.user.fullName, "Test Property Owner Updated");
    const passwordChange = await request("/api/owner/password", {
        method: "POST", cookie: ownerCookie, body: { currentPassword: "Owner-Test-Password-123", newPassword: "Owner-New-Password-456" }
    });
    assert.equal(passwordChange.response.status, 200);
    ownerCookie = passwordChange.cookie;
    const oldPasswordLogin = await request("/api/auth/login", { method: "POST", body: { email: "owner@example.test", password: "Owner-Test-Password-123" } });
    assert.equal(oldPasswordLogin.response.status, 401);
    const newPasswordLogin = await request("/api/auth/login", { method: "POST", body: { email: "owner@example.test", password: "Owner-New-Password-456" } });
    assert.equal(newPasswordLogin.response.status, 200);

    const archive = await request("/api/owner/properties/" + propertyId, { method: "DELETE", cookie: ownerCookie });
    assert.equal(archive.response.status, 200);
    assert.equal(archive.data.historyPreserved, true);
    const hiddenListing = await request("/api/public/properties/" + propertyId);
    assert.equal(hiddenListing.response.status, 404);
    const customerBookedProperty = await request("/api/public/properties/" + propertyId, { cookie: travellerCookie });
    assert.equal(customerBookedProperty.response.status, 200, "a customer can reopen a booked property after it is no longer public");
    assert.equal(customerBookedProperty.data.property.id, propertyId);
    const customerBookedImage = await request(propertyImages[1].url, { cookie: travellerCookie });
    assert.equal(customerBookedImage.response.status, 200, "a customer can still view a photo for their own historical booking");
    const customerTripsAfterArchive = await request("/api/traveller/bookings", { cookie: travellerCookie });
    assert.equal(customerTripsAfterArchive.data.data.some(item => item.id === confirmedBooking.data.booking.id), true,
        "archiving a property must not remove its customer's trip history");
    const history = await request("/api/owner/bookings?search=" + booking.data.booking.reference, { cookie: ownerCookie });
    assert.equal(history.data.total, 1, "archiving a property must not delete historical bookings");

    const adminFromOwner = await request("/api/admin/overview", { cookie: ownerCookie });
    assert.equal(adminFromOwner.response.status, 403);
    const adminLogout = await request("/api/auth/logout", { method: "POST", cookie: adminCookie, body: {} });
    assert.equal(adminLogout.response.status, 200);
    const adminAfterLogout = await request("/api/admin/overview", { cookie: adminCookie });
    assert.equal(adminAfterLogout.response.status, 401);

    const migrationCopyPath = path.join(tempDirectory, "migration-copy.sqlite");
    const migrationSource = new DatabaseSync(path.join(tempDirectory, "workflow.sqlite"));
    const preservedCounts = {
        bookings: Number(migrationSource.prepare("SELECT COUNT(*) AS count FROM bookings").get().count),
        payments: Number(migrationSource.prepare("SELECT COUNT(*) AS count FROM payment_records").get().count),
        reviews: Number(migrationSource.prepare("SELECT COUNT(*) AS count FROM reviews").get().count)
    };
    migrationSource.exec("VACUUM INTO '" + migrationCopyPath.replace(/'/g, "''") + "'");
    migrationSource.close();
    const downgradeVersion = new DatabaseSync(migrationCopyPath);
    downgradeVersion.exec("PRAGMA user_version = 4");
    downgradeVersion.close();
    const migratedDb = openDatabase(migrationCopyPath);
    assert.equal(Number(migratedDb.prepare("PRAGMA user_version").get().user_version), 7);
    assert.equal(Number(migratedDb.prepare("SELECT COUNT(*) AS count FROM bookings").get().count), preservedCounts.bookings);
    assert.equal(Number(migratedDb.prepare("SELECT COUNT(*) AS count FROM payment_records").get().count), preservedCounts.payments);
    assert.equal(Number(migratedDb.prepare("SELECT COUNT(*) AS count FROM reviews").get().count), preservedCounts.reviews);
    assert.deepEqual(migratedDb.prepare("PRAGMA foreign_key_check").all(), [], "schema migration must preserve valid customer, property, payment, and review references");
    migratedDb.close();
});
