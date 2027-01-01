"use strict";

// Sends email through the account in .env (Gmail by default). Without one, the site keeps working and says so.

function mailSettings(env) {
    const user = String(env.SMTP_USER || "").trim();
    // Google shows app passwords in groups of four; the spaces are not part of the password.
    const password = String(env.SMTP_PASSWORD || "").replace(/\s+/g, "");
    if (!user || !password) return null;
    const host = String(env.SMTP_HOST || "smtp.gmail.com").trim();
    const port = Number(env.SMTP_PORT) || 465;
    const local = ["127.0.0.1", "localhost"].includes(host);
    return { host, port, secure: port === 465, requireTLS: port !== 465 && !local, user, password };
}

function failureReason(error) {
    if (error.code === "EAUTH") return "The email account refused the sign-in. Check SMTP_USER and SMTP_PASSWORD in .env (Gmail needs an app password).";
    if (["ECONNECTION", "ETIMEDOUT", "EDNS", "ESOCKET", "ECONNREFUSED", "ENOTFOUND"].includes(error.code)) return "The email server could not be reached. Check the internet connection.";
    if (error.code === "EENVELOPE") return "The email server did not accept the customer's address.";
    if (error.code === "MODULE_NOT_FOUND") return "The email package is missing. Run npm.cmd install and restart the site.";
    return "The email could not be sent.";
}

// Never throws: a failed email must not undo a recorded payment.
async function sendMail(env, message) {
    const settings = mailSettings(env);
    if (!settings) return { status: "not_configured", error: "No sending account is set in .env." };
    try {
        const transport = require("nodemailer").createTransport({
            host: settings.host, port: settings.port, secure: settings.secure, requireTLS: settings.requireTLS,
            auth: { user: settings.user, pass: settings.password },
            connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000
        });
        try {
            await transport.sendMail({ from: { name: "FlexiLodging", address: settings.user }, ...message });
        } finally {
            transport.close();
        }
        return { status: "sent", error: "" };
    } catch (error) {
        console.error("Email was not sent:", error.code || error.name);
        return { status: "failed", error: failureReason(error) };
    }
}

module.exports = { mailSettings, sendMail };
