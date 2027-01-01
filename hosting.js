"use strict";

// Settings for a Railway deployment, so only the administrator login and the AI key are typed there.
// Values set by hand win. Other hosts, and a local computer, are not affected.

const path = require("node:path");

function applyHostDefaults(env) {
    if (!env.RAILWAY_PROJECT_ID) return;
    const volume = env.RAILWAY_VOLUME_MOUNT_PATH;
    if (!volume) throw new Error("Add a volume with the mount path /data to this service. Without it, every account and booking would be lost on restart.");
    const defaults = {
        NODE_ENV: "production",
        HOST: "0.0.0.0",
        FLEXILODGING_DB_PATH: path.posix.join(volume, "flexilodging.sqlite"),
        FLEXILODGING_UPLOAD_DIR: path.posix.join(volume, "uploads"),
        FLEXILODGING_CLIENT_IP_HEADER: "x-real-ip", // Railway's edge overwrites this header.
        FLEXILODGING_HOTELS: "on"
    };
    for (const [key, value] of Object.entries(defaults)) if (!env[key]) env[key] = value;
}

module.exports = { applyHostDefaults };
