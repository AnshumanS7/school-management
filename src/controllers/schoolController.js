// ============================================================
// School Controller — Business Logic
// ============================================================
// Each exported function handles a single responsibility.
// Controllers receive validated data from req.validated
// (populated by the validation middleware) and interact with
// the database through the shared connection pool.
// ============================================================

const { pool } = require("../config/db");
const { haversineDistance } = require("../utils/haversine");

// ────────────────────────────────────────────────────────────
// POST /addSchool
// ────────────────────────────────────────────────────────────
/**
 * Inserts a new school record into the database.
 * Expects validated fields on `req.validated`.
 */
async function addSchool(req, res) {
  try {
    const { name, address, latitude, longitude } = req.validated;

    const [result] = await pool.execute(
      "INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)",
      [name, address, latitude, longitude]
    );

    return res.status(201).json({
      success: true,
      message: "School added successfully.",
      data: {
        id: result.insertId,
        name,
        address,
        latitude,
        longitude,
      },
    });
  } catch (error) {
    console.error("❌ Error adding school:", error.message);
    return res.status(500).json({
      success: false,
      message: "An internal server error occurred while adding the school.",
    });
  }
}

// ────────────────────────────────────────────────────────────
// GET /listSchools
// ────────────────────────────────────────────────────────────
/**
 * Returns all schools sorted by their distance (ascending)
 * from the user's provided coordinates.
 *
 * The distance is computed in Node.js using the Haversine
 * formula — see src/utils/haversine.js for a full explanation
 * of why this approach was chosen over MySQL spatial functions.
 */
async function listSchools(req, res) {
  try {
    const { latitude: userLat, longitude: userLon } = req.validated;

    // Fetch every school (lightweight query — no math in SQL)
    const [schools] = await pool.execute(
      "SELECT id, name, address, latitude, longitude FROM schools"
    );

    // Attach the computed distance to each school record
    const schoolsWithDistance = schools.map((school) => {
      const distance = haversineDistance(
        userLat,
        userLon,
        school.latitude,
        school.longitude
      );

      return {
        ...school,
        // Round to 2 decimal places for readability (e.g. 12.34 km)
        distance_km: parseFloat(distance.toFixed(2)),
      };
    });

    // Sort ascending — closest school first
    schoolsWithDistance.sort((a, b) => a.distance_km - b.distance_km);

    return res.status(200).json({
      success: true,
      message: "Schools retrieved and sorted by proximity.",
      count: schoolsWithDistance.length,
      data: schoolsWithDistance,
    });
  } catch (error) {
    console.error("❌ Error listing schools:", error.message);
    return res.status(500).json({
      success: false,
      message: "An internal server error occurred while listing schools.",
    });
  }
}

module.exports = { addSchool, listSchools };
