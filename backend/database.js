
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

let database = null;
let saveQueue = Promise.resolve();

async function initializeDatabase() {
  const result = await pool.query(
    "SELECT data FROM store_data WHERE id = 1"
  );

  if (!result.rows.length) {
    throw new Error("STOP N SHOP data was not found in Neon.");
  }

  database = result.rows[0].data;
  console.log("Neon database connected successfully.");
}

function readDB() {
  if (!database) {
    throw new Error("Database has not been initialized.");
  }

  return database;
}

function writeDB(data) {
  const snapshot = JSON.stringify(data);

  saveQueue = saveQueue.then(async () => {
    await pool.query(
      `UPDATE store_data
       SET data = $1::jsonb
       WHERE id = 1`,
      [snapshot]
    );

    database = JSON.parse(snapshot);
  });

  return saveQueue;
}

module.exports = {
  initializeDatabase,
  readDB,
  writeDB,
  pool
};
