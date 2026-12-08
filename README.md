# SwiftParcel – Courier Booking & Tracking System

SwiftParcel is a full-stack courier booking and parcel tracking web application built with **React**, **Node.js/Express**, and **MongoDB**.

Customers can create accounts, book parcels from operational hubs, calculate shipping charges automatically, and track or cancel their shipments. Delivery agents can update parcel delivery stages and toggle whether a hub is operational.

---

## Features

### For Customers
- **Register & Log In:** Secure authentication using JWT and hashed passwords (`bcryptjs`).
- **Book a Parcel:** Choose an operational origin hub, destination city, parcel weight (`0.1–30 kg`), and service type (`standard` or `express`).
- **Track & Cancel Parcels:** View all booked parcels with their tracking ID, status, and server-calculated charge, or cancel a parcel while it is still in `booked` status.

### For Agents
- **Agent Panel (Lazy-Loaded):** Dedicated dashboard loaded on demand for users with the `agent` role.
- **Update Parcel Status:** Advance active parcels step-by-step (`booked` → `in-transit` → `out-for-delivery` → `delivered`).
- **Manage Hubs:** Toggle hubs between operational and non-operational (automatically clears the hub cache).

### Under the Hood
- **Server-Side Pricing:** Shipping cost is always calculated on the backend to prevent tampering.
- **In-Memory Caching:** `GET /api/v1/hubs` caches hub data for 60 seconds using `node-cache` and returns an `X-Cache: HIT` or `X-Cache: MISS` header.
- **Async Notifications:** Booking a parcel emits a `parcel-booked` event via Node's `EventEmitter` to simulate sending an SMS notification without delaying the API response.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, React Router DOM, Axios, Lucide React |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB, Mongoose |
| **Auth & Security** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, CORS |
| **Performance & Events** | `node-cache` (60s TTL), Node.js `EventEmitter` |

---

## Project Structure

```text
SwiftParcel_complete/
├── backend/
│   ├── config/db.js                  # MongoDB connection setup
│   ├── events/parcelEvents.js        # Shared EventEmitter instance
│   ├── listeners/notificationListener.js # Simulated SMS notification on booking
│   ├── middleware/                   # Auth, role checks, logger, parcel validation
│   ├── models/                       # Mongoose schemas (Customer, Hub, Parcel)
│   ├── routes/                       # API routes (auth, hubs, parcels)
│   ├── seed.js                       # Seeds 3 sample courier hubs
│   ├── server.js                     # Express app entry point
│   └── .env.example                  # Sample backend environment variables
└── frontend/
    ├── src/
    │   ├── components/               # NavBar, ParcelCard, ProtectedRoute
    │   ├── context/AuthContext.jsx   # Stores logged-in user and JWT token
    │   ├── pages/                    # LoginPage, BookParcelPage, MyParcelsPage, AgentPanel
    │   └── App.jsx                   # Routes and lazy loading for AgentPanel
    └── .env.example                  # Sample frontend environment variables
```

---

## Prerequisites

- **Node.js** 18 or higher (includes `npm`)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string
- **MongoDB Compass** (optional, helpful for promoting a user to `agent`)

---

## Getting Started

### 1. Start MongoDB
Make sure your local MongoDB server is running on `mongodb://127.0.0.1:27017` (or keep your MongoDB Atlas URI ready). The `swiftparcel` database is created automatically.

### 2. Set Up & Run the Backend
Open a terminal and run:

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` (you can copy `backend/.env.example`):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=replace_with_a_long_random_secret
```

Seed the database with 3 sample hubs (Ahmedabad, Surat, and Vadodara — Vadodara starts as non-operational):

```bash
npm run seed
```

Start the backend server:

```bash
npm start
```

> Use `npm run dev` instead if you want `nodemon` to auto-restart on file changes.

The API will be available at `http://localhost:5000/api/v1`.

### 3. Set Up & Run the Frontend
Open a **second terminal** and run:

```bash
cd frontend
npm install
```

Create a `.env` file in `frontend/` (you can copy `frontend/.env.example`):

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the Vite dev server:

```bash
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## Testing Customer & Agent Roles

### Customer Account
1. Go to `http://localhost:5173` and click **Create account** to register.
2. Log in with your credentials.
3. Visit **Book Parcel** (`/book`) to create a shipment and **My Parcels** (`/my-parcels`) to track or cancel it.

### Agent Account
Public registration always creates a `customer` account. To test the **Agent Panel** (`/agent`):
1. Register a normal account through the UI.
2. Open MongoDB Compass, connect to `mongodb://127.0.0.1:27017`, and open `swiftparcel` → `customers`.
3. Edit that user's `role` field from `"customer"` to `"agent"`.
4. Log out of the app and log back in so you receive a fresh JWT with the `agent` role.

---

## Business Rules

### Shipping Charge Formula
```text
charge = round((50 + 20 × weightKg) × multiplier)
```
- **Standard delivery:** `multiplier = 1`
- **Express delivery:** `multiplier = 1.5`
- **Allowed weight:** `0.1 kg` to `30 kg`

**Example:** A `2 kg` express parcel costs `round((50 + 20 × 2) × 1.5) = ₹135`.

### Parcel Status Flow
Agents must move parcels forward **one step at a time**:
```text
booked → in-transit → out-for-delivery → delivered
```
Customers can only **cancel** a parcel while its status is still `booked`.

---

## API Reference

Base URL: `http://localhost:5000/api/v1`

Protected routes require the header:
```text
Authorization: Bearer <your_jwt_token>
```

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register a new customer account |
| `POST` | `/auth/login` | Public | Log in and receive a JWT (valid for 1 hour) |
| `GET` | `/hubs` | Public | Get all hubs (cached for 60s; sets `X-Cache` header) |
| `PATCH` | `/hubs/:id` | Agent | Toggle a hub's operational status and clear cache |
| `POST` | `/parcels` | Customer | Book a parcel from an operational hub |
| `GET` | `/parcels/my` | Customer | List the logged-in customer's parcels |
| `PATCH` | `/parcels/:id/cancel` | Owner | Cancel a `booked` parcel |
| `GET` | `/parcels/agent/parcels` | Agent | List all active (non-delivered, non-cancelled) parcels |
| `PATCH` | `/parcels/:id/status` | Agent | Move a parcel forward by one delivery step |

---

## Architecture & Design Notes

- **REST Maturity (Richardson Level 2):** Uses resource-oriented endpoints (`/hubs`, `/parcels/:id`) with standard HTTP methods and status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS links.
- **Frontend Code Splitting:** `AgentPanel` is lazy-loaded via `React.lazy` in `frontend/src/App.jsx`, keeping the initial bundle smaller for customers. You can verify the separate chunk by running `npm run build` in `frontend/`.
- **Scaling Note:** Because `node-cache` and `EventEmitter` run inside a single Node.js process, scaling to multiple backend instances behind a load balancer would require moving shared cache to **Redis** and async events to a message broker such as **RabbitMQ** or **Redis Streams**.
- **Security:** Never commit `.env` files or `node_modules/`. Password hashes (`select: false`) and `JWT_SECRET` are never exposed in API responses.
