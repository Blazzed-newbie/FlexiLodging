"use strict";

const crypto = require("node:crypto");
const { HttpError } = require("../api-utils");

const IMAGE_LIMIT = 3 * 1024 * 1024;

function storageConfig(env = process.env) {
    const baseUrl = String(env.SUPABASE_URL || "").trim().replace(/\/$/, "");
    const secretKey = String(env.SUPABASE_SECRET_KEY || "").trim();
    const serviceRoleKey = String(env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
    const apiKey = secretKey || serviceRoleKey;
    const legacyAuthorization = !secretKey && Boolean(serviceRoleKey);
    const bucket = String(env.SUPABASE_STORAGE_BUCKET || "flexilodging-images").trim();
    if (!baseUrl || !apiKey || !bucket) {
        throw new HttpError(503, "Image storage is not configured yet. Ask an administrator to finish the Supabase Storage setup.");
    }
    return { baseUrl, apiKey, legacyAuthorization, bucket };
}

function decodeImage(image) {
    if (!image || typeof image !== "object" || Array.isArray(image)) throw new HttpError(400, "An image upload is invalid.");
    const mime = typeof image.mimeType === "string" ? image.mimeType.trim() : "";
    const signatures = {
        "image/jpeg": buffer => buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
        "image/png": buffer => buffer.length > 8 && buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])),
        "image/webp": buffer => buffer.length > 12 && buffer.toString("ascii",0,4) === "RIFF" && buffer.toString("ascii",8,12) === "WEBP"
    };
    if (!signatures[mime]) throw new HttpError(400, "Only JPEG, PNG, and WebP images are accepted.");
    const encoded = String(image.data || "").replace(/^data:image\/(?:jpeg|png|webp);base64,/i, "");
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(encoded) || encoded.length > Math.ceil(IMAGE_LIMIT * 1.4)) {
        throw new HttpError(400, "An uploaded image is invalid or too large.");
    }
    const buffer = Buffer.from(encoded, "base64");
    if (!buffer.length || buffer.length > IMAGE_LIMIT || !signatures[mime](buffer)) {
        throw new HttpError(400, "An uploaded image is invalid or exceeds the 3 MB application limit.");
    }
    const extension = { "image/jpeg":"jpg", "image/png":"png", "image/webp":"webp" }[mime];
    return { buffer, mime, key: crypto.randomUUID() + "." + extension };
}

function objectPath(value) {
    return String(value).split("/").map(segment => encodeURIComponent(segment)).join("/");
}

async function storageRequest(env, method, path, body, contentType) {
    const config = storageConfig(env);
    const response = await fetch(config.baseUrl + "/storage/v1/" + path, {
        method,
        headers: {
            apikey: config.apiKey,
            ...(config.legacyAuthorization ? { Authorization: "Bearer " + config.apiKey } : {}),
            ...(contentType ? { "Content-Type": contentType } : {}),
            ...(method === "POST" && path.startsWith("object/") && !path.startsWith("object/sign/") ? { "x-upsert": "false" } : {})
        },
        body
    });
    if (!response.ok) {
        const detail = (await response.text()).slice(0, 500);
        const error = new Error("Supabase Storage request failed (" + response.status + "): " + detail);
        error.status = response.status;
        throw error;
    }
    return response;
}

async function uploadObject(env, key, buffer, mime) {
    const config = storageConfig(env);
    const path = "object/" + encodeURIComponent(config.bucket) + "/" + objectPath(key);
    await storageRequest(env, "POST", path, buffer, mime);
    return key;
}

async function deleteObject(env, key) {
    const config = storageConfig(env);
    const path = "object/" + encodeURIComponent(config.bucket);
    await storageRequest(env, "DELETE", path, JSON.stringify({ prefixes: [key] }), "application/json");
}

async function signedObjectUrl(env, key, expiresIn = 3600) {
    if (!Number.isInteger(expiresIn) || expiresIn < 60 || expiresIn > 86400) {
        throw new TypeError("Signed image URL lifetime must be between 60 seconds and 24 hours.");
    }
    const config = storageConfig(env);
    const path = "object/sign/" + encodeURIComponent(config.bucket) + "/" + objectPath(key);
    const response = await storageRequest(env, "POST", path, JSON.stringify({ expiresIn }), "application/json");
    const payload = await response.json();
    const signedPath = payload.signedURL || payload.signedUrl || payload.signed_url;
    if (typeof signedPath !== "string" || !signedPath) throw new Error("Supabase Storage did not return a signed image URL.");
    if (/^https?:\/\//i.test(signedPath)) return signedPath;
    const baseUrl = config.baseUrl;
    if (signedPath.startsWith("/storage/v1/")) return baseUrl + signedPath;
    if (signedPath.startsWith("/")) return baseUrl + "/storage/v1" + signedPath;
    return baseUrl + "/storage/v1/" + signedPath;
}

module.exports = { IMAGE_LIMIT, storageConfig, decodeImage, uploadObject, deleteObject, signedObjectUrl };
