# SwiftParcel – Courier Booking & Tracking System

ITUE301 Advanced Web Development Frameworks – Open-Book Practical Exam (Set A)

Customers book and track parcels, agents update parcel status, and hub data is served quickly using a cache.

## Tech stack
- **Frontend:** React 18 (Vite), React Router
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Other:** JWT, bcryptjs, node-cache, Node.js EventEmitter

## Requirements
- Node.js 18 or higher and npm
- MongoDB Community Server (running locally) or a MongoDB Atlas cluster
- MongoDB Compass (optional) and Postman

---

## 1. MongoDB setup
1. Install MongoDB Community Server and start it (`mongod`, or start the MongoDB service).
2. Open Compass and connect to `mongodb://127.0.0.1:27017`.
3. The database `swiftparcel` is created automatically when the backend first saves data.
4. Using Atlas instead? Copy its connection string and use it as `MONGO_URI`.

## 2. Run the backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and fill in:
```
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=any_long_random_string
PORT=5000
```
Load the sample hubs (3 hubs, one not operational):
```bash
npm run seed
```
Start the server:
```bash
node server.js
```
The API runs at `http://localhost:5000/api/v1`.

## 3. Run the frontend
Open a second terminal:
```bash
cd frontend
npm install
```
Copy `.env.example` to `.env`:
```
VITE_API_URL=http://localhost:5000/api/v1
```
Start it:
```bash
npm run dev
```
Open `http://localhost:5173`.

## 4. Create an agent account
The register endpoint always creates a **customer**, so make the agent manually:
1. Register a normal account in the app.
2. In Compass open `swiftparcel` → `customers`, find that account, and change `role` from `customer` to `agent`.
3. Log out and log in again to receive a new agent token.

---

## 5. API routes (`/api/v1`)
| Method | Route | Who can use it |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/hubs` | Public (cached 60 s) |
| PATCH | `/hubs/:id` | Agent |
| POST | `/parcels` | Customer |
| GET | `/parcels/my` | Customer |
| PATCH | `/parcels/:id/cancel` | Parcel owner only |
| PATCH | `/parcels/:id/status` | Agent |
| GET | `/parcels/agent/parcels` | Agent (helper for the Agent Panel) |

Protected requests need the header `Authorization: Bearer <token>`.

## 6. Business rule
```
charge = round( (50 + 20 × weightKg) × multiplier )
multiplier = 1 for standard, 1.5 for express
```
Example: 2 kg express = (50 + 40) × 1.5 = **₹135**. The server always calculates the charge and ignores any value sent by the client.

## 7. Richardson Maturity Model
**Level 2.** The API uses resource URLs (`/hubs`, `/parcels/:id`) with the correct HTTP methods and status codes (200, 201, 400, 401, 403, 404, 409, 500).
It is not Level 3 because responses do not contain HATEOAS links.

---

## 8. Bundle size (Task 2)
Measured with `npm run build`.

| Build | Main JS bundle size |
|---|---|
| Before lazy loading | ___ kB |
| After lazy loading | ___ kB (AgentPanel is now a separate chunk) |

## 9. Cache timing (Task 5)
Measured in Postman on `GET /api/v1/hubs`.

| Request | Run 1 (ms) | Run 2 (ms) | Run 3 (ms) | Average (ms) |
|---|---|---|---|---|
| MISS | ___ | ___ | ___ | ___ |
| HIT | ___ | ___ | ___ | ___ |

**Interpretation:** A HIT is served from memory without a MongoDB query, so it is faster than a MISS (replace with your own numbers, e.g. "about 3× faster").

## 10. Scaling analysis
With 3 backend instances behind a load balancer, each process has its own node-cache, so cached hub data can differ between instances and clearing the cache on one instance does not clear the others. The in-process EventEmitter only reaches listeners in the same process, so events can be lost if that instance crashes. I would replace node-cache with a shared Redis cache and the EventEmitter with a message queue such as RabbitMQ or Redis Streams. This keeps the API instances stateless, because shared state lives outside the process and any instance can handle any request.

## 11. Security
- Never commit `.env` or `node_modules`; commit only `.env.example`.
- Password hashes and the JWT secret are never returned in responses.