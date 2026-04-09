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

module.exports = { pool, testConnection };
