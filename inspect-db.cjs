
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { DatabaseSync } = require("node:sqlite");

const candidates = [
  path.join(os.homedir(), "Desktop", "FlexiLodging-Backup", "data", "flexilodging.sqlite"),
  path.join(os.homedir(), "OneDrive", "Desktop", "FlexiLodging-Backup", "data", "flexilodging.sqlite")
];

const dbPath = candidates.find(fs.existsSync);

if (!dbPath) {
  console.log("Backup database not found. Check its folder location.");
  process.exit(1);
}

const db = new DatabaseSync(dbPath, { readOnly: true });

try {
  console.log("DATABASE:", dbPath);
  console.log("INTEGRITY:", db.prepare("PRAGMA integrity_check").get());

  const tables = db.prepare(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
  ).all();

  console.log("\nTABLE COUNTS:");
  for (const { name } of tables) {
    const safeName = '"' + name.replace(/"/g, '""') + '"';
    const result = db.prepare(`SELECT COUNT(*) AS total FROM ${safeName}`).get();
    console.log(`${name}: ${result.total}`);
  }
} finally {
  db.close();
}
