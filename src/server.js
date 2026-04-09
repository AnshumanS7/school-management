// ============================================================
// Server Entry Point
// ============================================================
// Bootstraps Express, registers middleware and routes, verifies
// the database connection, and starts listening.
// ============================================================

require("dotenv").config();

const express = require("express");
const { testConnection, initDatabase } = require("./config/db");
const schoolRoutes = require("./routes/schoolRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// ── Global Middleware ──────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Health-check ───────────────────────────────────────────
app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "School Management API is running.",
  });
});

// ── API Routes ─────────────────────────────────────────────
app.use("/api", schoolRoutes);

// ── Start Server ───────────────────────────────────────────
(async () => {
  try {
    // Verify MySQL is reachable before accepting traffic
    await testConnection();

    // Auto-create the schools table if it doesn't exist
    await initDatabase();

    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
      console.log(`   POST  http://localhost:${PORT}/api/addSchool`);
      console.log(`   GET   http://localhost:${PORT}/api/listSchools?latitude=28.6139&longitude=77.2090`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error.message);
    process.exit(1);
  }
})();
