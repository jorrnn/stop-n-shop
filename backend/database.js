const fs = require("fs");
const path = require("path");

const DATA_FILE = path.join(__dirname, "data", "store.json");

function ensureDatabase() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ users: [], products: [], orders: [] }, null, 2));
  }
}
function readDB() {
  ensureDatabase();
  try {
    const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    return {
      users: Array.isArray(data.users) ? data.users : [],
      products: Array.isArray(data.products) ? data.products : [],
      orders: Array.isArray(data.orders) ? data.orders : []
    };
  } catch (error) {
    throw new Error("Could not read store database: " + error.message);
  }
}
function writeDB(data) {
  ensureDatabase();
  const temp = DATA_FILE + ".tmp";
  fs.writeFileSync(temp, JSON.stringify(data, null, 2));
  fs.renameSync(temp, DATA_FILE);
}
module.exports = { readDB, writeDB };
