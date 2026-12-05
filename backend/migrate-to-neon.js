require("dotenv").config();
const { Pool } = require("pg");
const fs = require("fs");
const path = require("path");

async function migrate() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    const file = path.join(__dirname, "data", "store.json");
    const data = JSON.parse(fs.readFileSync(file, "utf8"));

    await pool.query(
      `INSERT INTO store_data (id, data)
       VALUES (1, $1::jsonb)
       ON CONFLICT (id)
       DO UPDATE SET data = EXCLUDED.data`,
      [JSON.stringify(data)]
    );

    console.log("Migration successful!");
    console.log("Products:", data.products.length);
    console.log("Customers:", data.users.filter(u => u.role === "customer").length);
    console.log("Orders:", data.orders.length);
  } catch (error) {
    console.error("Migration failed:", error.message);
  } finally {
    await pool.end();
  }
}

migrate();