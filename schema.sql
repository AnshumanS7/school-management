-- ============================================================
-- School Management API — Database Schema
-- ============================================================
-- Run this script against your MySQL database to create the
-- required table before starting the API server.
--
--   mysql -u <user> -p <database_name> < schema.sql
-- ============================================================

CREATE TABLE IF NOT EXISTS schools (
    id          INT             NOT NULL AUTO_INCREMENT,
    name        VARCHAR(255)    NOT NULL,
    address     VARCHAR(500)    NOT NULL,

    -- FLOAT gives ~7 significant digits of precision, which is
    -- accurate to roughly ±1 m at the equator — more than
    -- sufficient for school-level geolocation.
    latitude    FLOAT           NOT NULL,
    longitude   FLOAT           NOT NULL,

    created_at  TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
