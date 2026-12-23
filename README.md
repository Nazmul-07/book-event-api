# Event Booking API

A TypeScript REST API for creating events and booking seats. Seat counts are reserved with an atomic MongoDB update, and a unique database index prevents the same email from booking the same event twice.

## Features

- Create and list events.
- Validate request bodies and event IDs with Zod.
- Prevent overbooking with an atomic conditional seat decrement.
- Enforce one booking per email/event with a compound unique index.
- Return consistent JSON success and error responses.

## Technology stack

Node.js 20+, Express 5, TypeScript, MongoDB, Mongoose, Zod, dotenv, cors, and tsx.

## Installation

1. Install Node.js 20+ and run MongoDB locally, or obtain a MongoDB connection URI.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env` and set `MONGODB_URI` to your MongoDB connection string. Keep `.env` private; it is ignored by Git.

## Environment configuration

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | HTTP port | `5000` |
| `MONGODB_URI` | MongoDB server connection URI (no database name required) | `mongodb://127.0.0.1:27017` |
| `DATABASE_NAME` | Database name selected by Mongoose | `event_booking_db` |
| `NODE_ENV` | Runtime environment | `development` |

## Run the API

- Development with reload: `npm run dev`
- TypeScript build: `npm run build`
- Production start (after building): `npm start`
- Automated API tests: `npm test`

The API listens on `http://localhost:5000` by default.

## API endpoints

### Create an event

`POST /api/events`

Request:

```json
{
  "title": "Tech Conference 2026",
  "date": "2027-01-15T10:00:00.000Z",
  "totalSeats": 100
}
```

Returns `201`; `availableSeats` is initialized from `totalSeats`.

### List events

`GET /api/events`

Returns `200` with all events, including `totalSeats` and `availableSeats`.

### Book a seat

`POST /api/events/:id/book`

Request:

```json
{
  "name": "Nazmul Hosen",
  "email": "nazmul@example.com"
}
```

Returns `201` for a successful booking. Invalid input returns `400`, an unknown event returns `404`, and duplicate bookings or sold-out events return `409`.

## Response examples

Success:

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Invalid request input",
  "error": [
    { "path": "email", "message": "A valid email is required" }
  ]
}
```

## Concurrency and MongoDB deployment

Booking uses `findOneAndUpdate` with `availableSeats > 0` and `$inc: { availableSeats: -1 }`; MongoDB applies this reservation atomically. The `(event, email)` unique index is the final duplicate-booking safeguard. If inserting a booking fails, the service compensates by restoring the reserved seat with a capacity guard. This design does not rely on transactions and works with a standalone MongoDB server; it does not claim transaction support.
