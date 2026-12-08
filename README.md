# SwiftParcel Courier Booking & Tracking System

Set A implementation for ITUE301 Advanced Web Development Frameworks.

## Stack
React 18 + Vite, React Router, Express, MongoDB, Mongoose, JWT, bcryptjs, node-cache, Node.js EventEmitter.

## Requirements
Node.js 18+, npm, MongoDB Community Server running locally, MongoDB Compass (optional), Postman.

## Setup

### 1. Backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`.

Seed hubs:
```bash
npm run seed
```
Start backend:
```bash
node server.js
```
API: `http://localhost:5000/api/v1`

### 2. Frontend
Open a second terminal:
```bash
cd frontend
npm install
```
Copy `.env.example` to `.env`.
Start:
```bash
npm run dev
```
Open `http://localhost:5173`.

## Agent account
Register a normal account first. In MongoDB Compass, open `swiftparcel` > `customers`, locate that account, and change `role` from `customer` to `agent`. Log out and log in again to receive an agent JWT.

## API routes
- POST `/api/v1/auth/register`
- POST `/api/v1/auth/login`
- GET `/api/v1/hubs`
- PATCH `/api/v1/hubs/:id` (agent)
- POST `/api/v1/parcels` (customer)
- GET `/api/v1/parcels/my` (customer)
- PATCH `/api/v1/parcels/:id/cancel` (owner)
- PATCH `/api/v1/parcels/:id/status` (agent)
- GET `/api/v1/parcels/agent/parcels` (agent UI helper)

Protected requests use `Authorization: Bearer <token>`.

## Business rule
Charge = round((50 + 20 × weightKg) × multiplier), where multiplier is 1 for standard and 1.5 for express. The backend computes the charge.

## Richardson Maturity Model
The API targets Level 2: it uses resource-based URLs, HTTP methods, and HTTP response status codes. It does not implement Level 3 HATEOAS links.

## Performance evidence to complete with actual measurements
| Build | Main JS bundle size |
|---|---:|
| Before lazy loading | Record actual result from baseline build |
| After lazy loading | Record actual result from final build |

| Cache request | Run 1 | Run 2 | Run 3 | Average |
|---|---:|---:|---:|---:|
| MISS | | | | |
| HIT | | | | |

Do not fabricate measurements. Capture the actual Vite build output, Chrome Network tab under Slow 3G, and Postman timings.

## Scaling analysis
With three backend instances, each process has a separate node-cache, so cache values can diverge and invalidation on one instance does not invalidate the others. An in-process EventEmitter only notifies listeners in the process that emitted the event. Use shared Redis caching and a cross-process message broker or queue such as RabbitMQ/Redis Streams. This keeps API instances stateless and moves shared coordination outside each process.

## Security
Never commit `.env` or `node_modules`. Use `.env.example` with placeholders. Never expose password hashes or JWT secrets.
