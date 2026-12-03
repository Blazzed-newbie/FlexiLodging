"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { searchPostgresPublicProperties } = require("../routes/postgres-ai");

test("PostgreSQL Flexi AI search applies public eligibility, amenities, prices, guests and dates", async () => {
    const calls = [];
    const db = {
        async query(sql, values = []) {
            calls.push({ sql, values });
            if (sql.trimStart().startsWith("SELECT p.*")) return { rows: [{
                id: "property-1", name: "Mountain Lodge", property_type: "Hotel",
                destination_id: "pokhara", destination_name: "Pokhara", destination_region: "Gandaki",
                municipality: "Pokhara", district: "Kaski", province: "Gandaki",
                latitude: 28.2, longitude: 83.9, max_guest_capacity: 8,
                images: [], amenities: ["WiFi"], price_from_npr: 2500, price_to_npr: 5000,
                total_units: 3, room_types: 1
            }] };
            if (sql.startsWith("SELECT * FROM rooms")) return { rows: [{
                id: "room-1", nightly_price_npr: 3000, max_adults: 2, max_children: 1, unit_count: 3
            }] };
            if (sql.includes("SELECT DISTINCT a.name")) return { rows: [{ name: "Breakfast" }] };
            return { rows: [] };
        }
    };
    const result = await searchPostgresPublicProperties(db, {
        destination: "Pokhara", keywords: "mountain", propertyType: "Hotel",
        minPriceNpr: 2000, maxPriceNpr: 4000, amenities: ["WiFi", "Breakfast"],
        guests: 3, checkIn: "2027-01-10", checkOut: "2027-01-12"
    }, { SUPABASE_URL: "https://project.supabase.co" });
    assert.equal(result.total, 1);
    assert.equal(result.data[0].name, "Mountain Lodge");
    assert.equal(result.data[0].matchedPriceFromNpr, 3000);
    assert.equal(result.data[0].availableForDates, true);
    assert.deepEqual(result.data[0].amenities, ["WiFi", "Breakfast"]);
    assert.ok(calls[0].sql.includes("verification_status = 'verified'"));
    assert.ok(calls[0].sql.includes("lower(a.name)=lower($"));
    assert.ok(calls[1].sql.includes("generate_series"));
    assert.deepEqual(calls[1].values, ["property-1", 2000, 4000, 3, "2027-01-10", "2027-01-12"]);
});

test("PostgreSQL Flexi AI search returns no matches when no eligible candidate exists", async () => {
    const db = { async query() { return { rows: [] }; } };
    const result = await searchPostgresPublicProperties(db, { keywords: "no match" });
    assert.deepEqual(result, { total: 0, data: [], truncated: false });
});
