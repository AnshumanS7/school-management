// ============================================================
// School Routes
// ============================================================
// Maps HTTP verbs + paths to their validation middleware and
// controller functions. Keeps routing declarative and concise.
// ============================================================

const express = require("express");
const router = express.Router();

const { addSchool, listSchools } = require("../controllers/schoolController");
const {
  addSchoolSchema,
  listSchoolsQuerySchema,
  validate,
} = require("../validators/schoolValidator");

// POST /addSchool — validate body, then create
router.post("/addSchool", validate(addSchoolSchema, "body"), addSchool);

// GET /listSchools — validate query params, then list
router.get("/listSchools", validate(listSchoolsQuerySchema, "query"), listSchools);

module.exports = router;
