// ============================================================
// School Validator — Zod Schemas
// ============================================================
// Centralises all input validation rules using Zod.
// Each schema is exported alongside a reusable Express
// middleware factory (`validate`) so routes stay clean.
// ============================================================

const { z } = require("zod");

// ── Add School — request body schema ───────────────────────
const addSchoolSchema = z.object({
  name: z
    .string({ required_error: "School name is required." })
    .trim()
    .min(1, "School name cannot be empty.")
    .max(255, "School name must be 255 characters or fewer."),

  address: z
    .string({ required_error: "Address is required." })
    .trim()
    .min(1, "Address cannot be empty.")
    .max(500, "Address must be 500 characters or fewer."),

  // Latitude must be between -90 and +90
  latitude: z
    .number({ required_error: "Latitude is required.", invalid_type_error: "Latitude must be a number." })
    .min(-90, "Latitude must be ≥ -90.")
    .max(90, "Latitude must be ≤ 90."),

  // Longitude must be between -180 and +180
  longitude: z
    .number({ required_error: "Longitude is required.", invalid_type_error: "Longitude must be a number." })
    .min(-180, "Longitude must be ≥ -180.")
    .max(180, "Longitude must be ≤ 180."),
});

// ── List Schools — query parameter schema ──────────────────
const listSchoolsQuerySchema = z.object({
  latitude: z
    .string({ required_error: "Latitude query parameter is required." })
    .transform((val) => parseFloat(val))
    .refine((val) => !isNaN(val), { message: "Latitude must be a valid number." })
    .refine((val) => val >= -90 && val <= 90, { message: "Latitude must be between -90 and 90." }),

  longitude: z
    .string({ required_error: "Longitude query parameter is required." })
    .transform((val) => parseFloat(val))
    .refine((val) => !isNaN(val), { message: "Longitude must be a valid number." })
    .refine((val) => val >= -180 && val <= 180, { message: "Longitude must be between -180 and 180." }),
});

// ── Generic validation middleware factory ───────────────────
/**
 * Returns an Express middleware that validates `req[source]`
 * against the given Zod schema.
 *
 * @param {z.ZodSchema} schema  — Zod schema to validate against
 * @param {"body"|"query"}  source — which part of the request to validate
 */
function validate(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      // Flatten Zod's error structure into a simple { field: message } map
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors,
      });
    }

    // Attach the validated & coerced data so controllers
    // don't have to parse again.
    req.validated = result.data;
    next();
  };
}

module.exports = {
  addSchoolSchema,
  listSchoolsQuerySchema,
  validate,
};
