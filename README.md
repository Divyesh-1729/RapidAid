# RapidAid

RapidAid is a full-stack, real-time distributed emergency ambulance response and hospital coordination platform. It connects patients, ambulance drivers, hospitals, and community first responders (CFRs) through live location tracking, in-trip chat, and automated routing so that help reaches an emergency as fast as possible.

## Features

- **Role-based access** for four user types: `patient`, `driver`, `hospital_admin`, and `cfr_responder`, each with a dedicated dashboard.
- **Real-time ambulance requests** — patients request a nearby ambulance, and available drivers are matched using geospatial queries against live driver locations.
- **Live trip tracking** over WebSockets — driver location, ETA, and trip status (`pending` → `driver_assigned` → `driver_arrived` → `in_transit` → `arrived_hospital` → `completed`) update in real time for both patient and driver.
- **In-trip chat** between patient and driver, backed by persisted messages.
- **Hospital coordination** — hospitals see incoming ambulances and can view nearby facilities.
- **Community First Responder (CFR) network** — nearby CFR responders are alerted to emergencies and can respond ahead of ambulance arrival.
- **Turn-by-turn routing and ETA** via the OSRM routing engine.
- **Driver handover reports** submitted at trip completion.
- **JWT authentication**, request validation, rate limiting on auth endpoints, and structured logging.

## Tech Stack

**Backend**
- Node.js / Express
- MongoDB with Mongoose
- Redis (via `ioredis`) for geospatial driver lookups and caching
- Socket.IO for real-time communication
- JWT auth, `bcryptjs`, `express-validator`, `helmet`, `express-rate-limit`, `winston` for logging

**Frontend**
- React 19 + Vite
- React Router
- Zustand for state management
- Socket.IO client
- Tailwind CSS
- React Hot Toast

**Infrastructure**
- Docker & Docker Compose (MongoDB, Redis, backend, frontend behind Nginx)

## Project Structure

```
rapidaid/
├── backend/
│   ├── server.js              # Express app entry point, Socket.IO setup
│   └── src/
│       ├── config/            # DB and Redis connections
│       ├── constants/         # Roles, trip statuses, socket event names
│       ├── controllers/       # Route handlers (auth, trip, hospital, chat, cfr, user)
│       ├── middleware/        # Auth, role guards, error handling, validation
│       ├── models/            # Mongoose schemas (User, Trip, Hospital, Message, Report)
│       ├── redis/             # Geo lookups and caching
│       ├── routes/            # Express routers per resource
│       ├── services/          # Routing/ETA service (OSRM)
│       ├── sockets/           # Real-time handlers for patient, driver, hospital, CFR
│       └── validators/        # express-validator schemas
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── auth/          # Login, Register, Unauthorized
│       │   ├── patient/       # Book ambulance, active trip, chat, profile
│       │   ├── driver/        # Dashboard, active trip, handover report
│       │   ├── hospital/      # Dashboard, incoming ambulance cards
│       │   └── cfr/           # Dashboard, emergency response cards
│       ├── components/, layouts/, hooks/, services/, socket/, store/, lib/
│       └── routes/            # Route guards per role
├── docker/nginx/               # Nginx config for serving the frontend
└── docker-compose.yml
```

## Prerequisites

- Node.js **LTS** (includes `npm`)
- Docker & Docker Compose (for MongoDB, Redis, and containerized deployment)
- Git

## Environment Variables

Create a `.env` file inside `backend/` with at least the following:

```env
PORT=5000
MONGO_URI=mongodb://mongo:27017/rapidaid
REDIS_URL=redis://redis:6379
JWT_SECRET=your_jwt_secret_here
```

Adjust `MONGO_URI` and `REDIS_URL` to `mongodb://localhost:27017/rapidaid` and `redis://localhost:6379` respectively when running the backend outside Docker.

## Getting Started

### Option 1: Docker (recommended)

From the `rapidaid/` folder:

```bash
docker compose up --build
```

This starts MongoDB, Redis, the backend API, and the frontend (served via Nginx).

- Frontend: `http://localhost/`
- Backend API: `http://localhost:5000/api/v1`

### Option 2: Manual setup

**Backend**
```bash
cd rapidaid/backend
npm install
npm start
```

**Frontend**
```bash
cd rapidaid/frontend
npm install
npm run dev
```

Make sure MongoDB and Redis are running locally (or via Docker) and that the backend `.env` points to them.

## API Overview

All routes are prefixed with `/api/v1`.

| Resource   | Endpoint                          | Description                              |
|------------|------------------------------------|-------------------------------------------|
| Health     | `GET /health`                     | Service health check                     |
| Auth       | `POST /auth/register`             | Register a new user                      |
| Auth       | `POST /auth/login`                | Login and receive a JWT                  |
| Auth       | `GET /auth/me`                    | Get current authenticated user           |
| Users      | `PUT /users/profile`              | Update user profile                      |
| Trips      | `GET /trips/active`               | Patient's active trip                    |
| Trips      | `GET /trips/history`              | Patient's trip history                   |
| Trips      | `GET /trips/driver/active`        | Driver's active trip                     |
| Trips      | `GET /trips/driver/history`       | Driver's trip history                    |
| Trips      | `GET /trips/:tripId`               | Trip details                             |
| Trips      | `POST /trips/:tripId/report`      | Submit driver handover report            |
| Hospitals  | `GET /hospitals`                  | List hospitals                           |
| Hospitals  | `GET /hospitals/nearby`           | Nearby hospitals by coordinates          |
| CFR        | `GET /cfr/nearby`                 | Nearby emergencies for a CFR responder   |
| Chat       | `GET /chat/:tripId/messages`      | Trip chat history                        |

Authenticated routes require an `Authorization: Bearer <token>` header. Role-restricted routes additionally require the user to hold the matching role (`patient`, `driver`, `hospital_admin`, `cfr_responder`).

## Real-Time Events (Socket.IO)

Key events exchanged between clients and the server include: `request_ambulance`, `accept_trip`, `reject_trip`, `location_update`, `driver_location`, `arrived_patient`, `moving_to_hospital`, `arrived_hospital`, `complete_trip`, `trip_status_update`, `send_message` / `new_message`, `nearby_emergency`, `cfr_responding`, and `cfr_arrived`. See `backend/src/constants/socketEvents.js` for the full list.

## License

No license has been specified for this project yet.
