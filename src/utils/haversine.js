// ============================================================
// Haversine Distance Utility
// ============================================================
// Calculates the great-circle distance (in km) between two
// points on Earth given their latitude and longitude.
//
// ── Why calculate in Node.js instead of MySQL? ─────────────
// 1. MySQL's built-in spatial functions (ST_Distance_Sphere)
//    require POINT columns and spatial indexes, adding schema
//    complexity that isn't warranted for small-to-medium
//    datasets.
// 2. Performing the calculation in Node.js makes the code
//    database-agnostic — switching to PostgreSQL, SQLite, or
//    any other store requires zero changes to this logic.
// 3. For very large datasets (millions of rows), offloading
//    the math to MySQL with spatial indexes would be more
//    efficient. At typical school-directory scale, fetching
//    all rows and sorting in-memory is perfectly acceptable.
// ============================================================

/**
 * Converts degrees to radians.
 * @param {number} degrees
 * @returns {number}
 */
function toRadians(degrees) {
  return degrees * (Math.PI / 180);
}

/**
 * Computes the Haversine distance between two geographic
 * coordinates.
 *
 * ── How the Haversine Formula Works ────────────────────────
 *
 * The Haversine formula determines the shortest distance over
 * the Earth's surface between two points (ignoring elevation).
 *
 * Given two points (lat1, lon1) and (lat2, lon2):
 *
 *   a = sin²(Δlat / 2)
 *     + cos(lat1) · cos(lat2) · sin²(Δlon / 2)
 *
 *   c = 2 · atan2(√a, √(1 − a))
 *
 *   distance = R · c
 *
 * Where:
 *   Δlat = lat2 − lat1        (difference in latitudes)
 *   Δlon = lon2 − lon1        (difference in longitudes)
 *   R    = 6371 km             (mean radius of the Earth)
 *   a    = the square of half the chord length between the
 *          points
 *   c    = the angular distance in radians
 *
 * @param {number} lat1 — Latitude of point 1 (degrees)
 * @param {number} lon1 — Longitude of point 1 (degrees)
 * @param {number} lat2 — Latitude of point 2 (degrees)
 * @param {number} lon2 — Longitude of point 2 (degrees)
 * @returns {number}    — Distance in kilometres
 */
function haversineDistance(lat1, lon1, lat2, lon2) {
  const EARTH_RADIUS_KM = 6371;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const radLat1 = toRadians(lat1);
  const radLat2 = toRadians(lat2);

  // "a" represents the square of half the chord length
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radLat1) * Math.cos(radLat2) * Math.sin(dLon / 2) ** 2;

  // "c" is the angular distance in radians
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_KM * c;
}

module.exports = { haversineDistance };
