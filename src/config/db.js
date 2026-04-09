// ============================================================
// Database Configuration — MySQL Connection Pool
// ============================================================
// Uses mysql2/promise for async/await support and a connection
// pool for efficient connection reuse under concurrent load.
// ============================================================

const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  // Pool tuning — adjust for production traffic volume
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,

  // Aiven (and most cloud MySQL providers) require SSL.
  // Setting rejectUnauthorized to false allows self-signed certs.
  ssl: { rejectUnauthorized: false },
});

/**
 * Verifies database connectivity at startup.
 * Called once from server.js; throws on failure so the process
 * exits early instead of serving broken requests.
 */
async function testConnection() {
  const connection = await pool.getConnection();
  console.log("✅ MySQL connected successfully.");
  connection.release();
}

/**
 * Auto-creates the schools table if it doesn't already exist.
 * This removes the need to manually run schema.sql on new
 * databases (e.g. cloud-hosted Aiven).
 */
async function initDatabase() {
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS schools (
      id          INT             NOT NULL AUTO_INCREMENT,
      name        VARCHAR(255)    NOT NULL,
      address     VARCHAR(500)    NOT NULL,
      latitude    FLOAT           NOT NULL,
      longitude   FLOAT           NOT NULL,
      created_at  TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `;
  await pool.execute(createTableSQL);
  console.log("✅ Schools table is ready.");
}

module.exports = { pool, testConnection, initDatabase };
