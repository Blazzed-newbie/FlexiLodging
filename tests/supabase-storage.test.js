"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { storageConfig, decodeImage, signedObjectUrl } = require("../database/supabase-storage");

test("storage configuration requires server-side credentials", () => {
    assert.throws(() => storageConfig({ SUPABASE_URL: "https://project.supabase.co" }), /not configured/);
    const config = storageConfig({
        SUPABASE_URL: "https://project.supabase.co",
        SUPABASE_SERVICE_ROLE_KEY: "server-only-test-key",
        SUPABASE_STORAGE_BUCKET: "flexilodging-images"
    });
    assert.equal(config.bucket, "flexilodging-images");
});

test("image decoder accepts supported file signatures and rejects spoofed MIME", () => {
    const jpeg = Buffer.from([0xff,0xd8,0xff,0xe0,0x00,0x10]);
    const decoded = decodeImage({ mimeType: "image/jpeg", data: jpeg.toString("base64") });
    assert.equal(decoded.mime, "image/jpeg");
    assert.match(decoded.key, /^[0-9a-f-]+\.jpg$/i);
    assert.throws(() => decodeImage({ mimeType: "image/png", data: jpeg.toString("base64") }), /invalid or exceeds/);
    assert.throws(() => decodeImage({ mimeType: "image/gif", data: "R0lGODlh" }), /Only JPEG/);
});

test("private Storage signed URL uses server credentials and an expiry", async () => {
    const originalFetch = global.fetch;
    let request;
    global.fetch = async (url, options) => {
        request = { url, options };
        return new Response(JSON.stringify({
            signedURL: "/object/sign/flexilodging-images/property-1/a%20photo.jpg?token=short-lived"
        }), { status: 200, headers: { "Content-Type": "application/json" } });
    };
    try {
        const url = await signedObjectUrl({
            SUPABASE_URL: "https://project.supabase.co",
            SUPABASE_SERVICE_ROLE_KEY: "server-only-test-key",
            SUPABASE_STORAGE_BUCKET: "flexilodging-images"
        }, "property-1/a photo.jpg", 3600);
        assert.equal(url, "https://project.supabase.co/storage/v1/object/sign/flexilodging-images/property-1/a%20photo.jpg?token=short-lived");
        assert.deepEqual(JSON.parse(request.options.body), { expiresIn: 3600 });
        assert.equal(request.options.headers.Authorization, "Bearer server-only-test-key");
    } finally {
        global.fetch = originalFetch;
    }
});


test("modern Supabase secret key is sent as apikey without legacy bearer authorization", async () => {
    const originalFetch = global.fetch;
    let headers;
    global.fetch = async (_url, options) => {
        headers = options.headers;
        return new Response(JSON.stringify({
            signedURL: "/object/sign/flexilodging-images/photo.jpg?token=temporary"
        }), { status: 200, headers: { "Content-Type": "application/json" } });
    };
    try {
        await signedObjectUrl({
            SUPABASE_URL: "https://project.supabase.co",
            SUPABASE_SECRET_KEY: "sb_secret_example",
            SUPABASE_SERVICE_ROLE_KEY: "legacy-service-role-should-not-be-used",
            SUPABASE_STORAGE_BUCKET: "flexilodging-images"
        }, "photo.jpg");
        assert.equal(headers.apikey, "sb_secret_example");
        assert.equal(headers.Authorization, undefined);
    } finally {
        global.fetch = originalFetch;
    }
});
