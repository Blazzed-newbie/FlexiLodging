"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { storageConfig, decodeImage, publicObjectUrl } = require("../database/supabase-storage");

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

test("public URL builder does not require exposing or supplying a service credential", () => {
    assert.equal(publicObjectUrl({
        SUPABASE_URL: "https://project.supabase.co",
        SUPABASE_STORAGE_BUCKET: "flexilodging-images"
    }, "property-1/a photo.jpg"), "https://project.supabase.co/storage/v1/object/public/flexilodging-images/property-1/a%20photo.jpg");
});
