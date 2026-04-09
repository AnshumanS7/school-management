# School Management API

A production-grade REST API for managing schools with proximity-based listing, built with **Node.js**, **Express.js**, and **MySQL**.

---

## Features

| Feature | Description |
|---|---|
| **Add School** | `POST /api/addSchool` — create a new school with validated coordinates |
| **List Schools** | `GET /api/listSchools` — retrieve all schools sorted by distance from the user |
| **Input Validation** | Strict request validation using [Zod](https://zod.dev/) |
| **Haversine Distance** | Great-circle distance calculation for accurate proximity sorting |

---

## Project Structure

```
school-management/
├── schema.sql                  # SQL to create the schools table
├── .env.example                # Template for environment variables
├── package.json
└── src/
    ├── server.js               # Express app entry point
    ├── config/
    │   └── db.js               # MySQL connection pool
    ├── controllers/
    │   └── schoolController.js # Business logic (add & list)
    ├── routes/
    │   └── schoolRoutes.js     # Route definitions
    ├── utils/
    │   └── haversine.js        # Haversine distance formula
    └── validators/
        └── schoolValidator.js  # Zod validation schemas & middleware
```

---

## Prerequisites

- **Node.js** ≥ 18
- **MySQL** ≥ 8.0 (or 5.7)
- **npm** (comes with Node.js)

---

## Setup Instructions

### 1. Clone the repository

```bash
git clone <repo-url>
cd school-management
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example file and fill in your MySQL credentials:

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=school_management
```

### 4. Create the database and table

Log into your MySQL server and run:

```sql
CREATE DATABASE IF NOT EXISTS school_management;
USE school_management;
```

Then execute the schema file:

```bash
mysql -u root -p school_management < schema.sql
```

### 5. Start the server

**Development** (auto-restarts on file changes):

```bash
npm run dev
```

**Production**:

```bash
npm start
```

You should see:

```
✅ MySQL connected successfully.
🚀 Server is running on http://localhost:3000
```

---

## API Endpoints

### `POST /api/addSchool`

Creates a new school record.

**Request Body** (`application/json`):

```json
{
  "name": "Delhi Public School",
  "address": "Sector 24, Mathura Road, New Delhi",
  "latitude": 28.5672,
  "longitude": 77.2410
}
```

**Success Response** (`201 Created`):

```json
{
  "success": true,
  "message": "School added successfully.",
  "data": {
    "id": 1,
    "name": "Delhi Public School",
    "address": "Sector 24, Mathura Road, New Delhi",
    "latitude": 28.5672,
    "longitude": 77.241
  }
}
```

**Validation Error** (`400 Bad Request`):

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    { "field": "latitude", "message": "Latitude must be ≤ 90." }
  ]
}
```

---

### `GET /api/listSchools`

Returns all schools sorted by distance (closest first) from the provided coordinates.

**Query Parameters**:

| Parameter | Type | Required | Description |
|---|---|---|---|
| `latitude` | number | ✅ | User's latitude (-90 to 90) |
| `longitude` | number | ✅ | User's longitude (-180 to 180) |

**Example Request**:

```
GET /api/listSchools?latitude=28.6139&longitude=77.2090
```

**Success Response** (`200 OK`):

```json
{
  "success": true,
  "message": "Schools retrieved and sorted by proximity.",
  "count": 2,
  "data": [
    {
      "id": 1,
      "name": "Delhi Public School",
      "address": "Sector 24, Mathura Road, New Delhi",
      "latitude": 28.5672,
      "longitude": 77.241,
      "distance_km": 5.98
    },
    {
      "id": 2,
      "name": "St. Mary's Academy",
      "address": "Civil Lines, Jaipur",
      "latitude": 26.9124,
      "longitude": 75.7873,
      "distance_km": 233.12
    }
  ]
}
```

---

## Testing with cURL

**Add a school:**

```bash
curl -X POST http://localhost:3000/api/addSchool \
  -H "Content-Type: application/json" \
  -d '{"name":"Delhi Public School","address":"Mathura Road, New Delhi","latitude":28.5672,"longitude":77.2410}'
```

**List schools sorted by proximity:**

```bash
curl "http://localhost:3000/api/listSchools?latitude=28.6139&longitude=77.2090"
```

---

## Testing with Postman

1. **Import** both endpoints into a Postman collection.
2. For `POST /api/addSchool`, set the body type to **raw → JSON**.
3. For `GET /api/listSchools`, add `latitude` and `longitude` as query parameters in the **Params** tab.

---

## Technical Notes

- **Haversine Calculation**: Performed in Node.js (not MySQL) for database portability and simplicity. See comments in `src/utils/haversine.js` for the full rationale.
- **Connection Pooling**: `mysql2` pool with 10 concurrent connections, configurable for production load.
- **Validation**: Zod schemas run as Express middleware *before* controllers, ensuring only clean data reaches the database layer.

---

## License

ISC
