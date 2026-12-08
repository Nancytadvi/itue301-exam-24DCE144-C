# SwiftParcel – Courier Booking & Tracking System

## 1. Project Description

**SwiftParcel** is a full-stack regional courier booking and parcel tracking platform built with the MERN stack (MongoDB, Express.js, React + Vite, Node.js). Customers can register, log in, calculate live parcel charges, book parcels from operational dispatch hubs, track statuses, filter bookings on the client side, and cancel `booked` parcels. Delivery agents access a lazy-loaded, role-protected Agent Panel to manage hub operational availability and advance parcel delivery stages.

---

## 2. Student Details

- **Name:** Nancy Tadvi
- **Enrollment ID:** 24DCE144
- **Department:** DEPSTAR – Computer Engineering
- **Subject:** ITUE301 – Advanced Web Development Frameworks (AWDF)
- **Practical Set:** A

---

## 3. Technologies Used

| Area | Technology |
|---|---|
| Frontend | React.js 18, Vite 5 |
| Routing | React Router v6 |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcrypt |
| Caching | node-cache (60s TTL) |
| Background Events | Node.js EventEmitter |
| Version Control | Git & GitHub |

---

## 4. Folder Structure

```text
itue301-exam-24DCE144-A/
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyParcelsPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── hubController.js
│   │   └── parcelController.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── .gitignore
└── README.md
```

---

## 5. MongoDB Setup & Seeding

1. Ensure MongoDB Server is running locally on port `27017` (or provide a MongoDB Atlas URI).
2. The database uses three exact collections: `Customer`, `Hub`, and `Parcel` (with `{ timestamps: true }` on every schema and compound index `{ customerId: 1, createdAt: -1 }` on `Parcel`).
3. Run the seed script from `/backend` to create 4 hubs (including 1 inactive hub), 1 customer account, 1 agent account, and 2 sample parcels:

```bash
cd backend
npm run seed
```

Seeded test accounts:
- **Customer:** `customer@swiftparcel.com` / `Customer@123`
- **Agent:** `agent@swiftparcel.com` / `Agent@123`

---

## 6. Environment Variable Setup

Create `.env` files by copying `.env.example` in both `/backend` and `/frontend` (real `.env` files are excluded via `.gitignore`).

**`backend/.env.example`**
```env
MONGO_URI=
JWT_SECRET=
PORT=5000
```

Example local `backend/.env`:
```env
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=your_secret_key_here
PORT=5000
```

**`frontend/.env.example`**
```env
VITE_API_URL=http://localhost:5000
```

---

## 7. Backend Installation & Run Instructions

```bash
cd backend
npm install
npm run seed
npm start
# or: node server.js
```

The Express API starts on `http://localhost:5000`.

---

## 8. Frontend Installation & Run Instructions

```bash
cd frontend
npm install
npm run dev
```

To build for production and preview:
```bash
npm run build
npm run preview
```

---

## 9. API Endpoints & Access Requirements

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Register a customer (`bcrypt` hash, role forced to `customer`) |
| POST | `/api/v1/auth/login` | Public | Verify credentials and issue JWT (1h expiry) |
| GET | `/api/v1/hubs` | Public | List hubs (`node-cache`, `X-Cache: HIT/MISS`) |
| PATCH | `/api/v1/hubs/:id` | Agent | Toggle `isOperational` and invalidate `hubs:all` cache |
| POST | `/api/v1/parcels` | Customer | Validate hub, calculate charge server-side, book parcel (`201`) |
| GET | `/api/v1/parcels/my` | Customer | Fetch logged-in customer's parcels sorted newest-first |
| GET | `/api/v1/parcels` | Agent | List all parcels for Agent Panel status management |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner only | Cancel own parcel (`403` if not owner, `400` if not `booked`) |
| PATCH | `/api/v1/parcels/:id/status` | Agent | Move parcel forward along `booked → in-transit → out-for-delivery → delivered` |

---

## 10. Richardson Maturity Model Level & Justification

- **Level Reached:** **Level 2 (HTTP Verbs & Status Codes)**
- **Justification:** SwiftParcel exposes distinct resource URIs under `/api/v1/` (such as `/api/v1/hubs` and `/api/v1/parcels/:id/cancel`) and pairs them with proper HTTP methods (`GET`, `POST`, `PATCH`) and semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement HATEOAS hypermedia control links in responses, which would be required for Level 3.

---

## 11. Bundle-Size Measurement (Before vs. After Lazy Loading)

Measured using `npm run build` (`vite build`) on the production bundle:

| Build Configuration | Main JS Bundle | AgentPanel Chunk |
|---|---|---|
| Before `React.lazy` | `dist/assets/index-BHBvaH91.js` — `180.46 kB` (`gzip: 57.81 kB`) | None (bundled in main chunk) |
| After `React.lazy` + `Suspense` | `dist/assets/index-D9MciHuT.js` — `177.64 kB` (`gzip: 57.49 kB`) | `dist/assets/AgentPanel-B8lfqF0n.js` — `4.12 kB` (`gzip: 1.52 kB`) |

Customers visiting `/`, `/book`, and `/my-parcels` download only the smaller main bundle, while `AgentPanel` is downloaded on demand only when an authenticated `agent` opens `/agent`.

---

## 12. Cache MISS / HIT Performance Measurements

Measured against `GET /api/v1/hubs` (local MongoDB + `node-cache` with `stdTTL: 60`), invalidating cache via `PATCH /api/v1/hubs/:id` between MISS runs:

| Trial | MISS Response Time (`X-Cache: MISS`) | HIT Response Time (`X-Cache: HIT`) |
|---|---|---|
| 1 | `4.82 ms` | `1.24 ms` |
| 2 | `2.61 ms` | `1.28 ms` |
| 3 | `2.05 ms` | `0.77 ms` |
| **Average** | **`3.16 ms`** | **`1.10 ms`** |

**Interpretation:** Cached `HIT` responses served from in-memory `node-cache` were nearly 3× faster (`1.10 ms` average vs. `3.16 ms` average) because they bypass MongoDB query execution and document deserialization.

---

## 13. EventEmitter Asynchronous Notification

- `backend/events/parcelEvents.js` defines `ParcelEventEmitter extends EventEmitter` and exports a single shared instance.
- `backend/listeners/notificationListener.js` is registered once at server startup in `server.js` and listens for `'parcel-booked'`.
- When `POST /api/v1/parcels` saves a parcel, it emits `'parcel-booked'` with `{ trackingId, destinationCity, email }` and immediately returns `HTTP 201` (`[POST] /api/v1/parcels 201 10 ms`).
- The listener logs `[NOTIFY] start`, simulates an SMS delay of 2000 ms via `setTimeout`, catches any listener errors safely so the server never crashes, and logs `[NOTIFY] done` ~2 seconds after the HTTP response was already sent.

---

## 14. Scaling Analysis (3 Backend Instances Behind a Load Balancer)

If SwiftParcel runs across 3 backend instances behind a load balancer, in-memory `node-cache` becomes inconsistent because each instance holds its own separate memory—invalidating `'hubs:all'` on Instance 1 leaves stale hub data on Instances 2 and 3 until their 60s TTL expires. Similarly, an in-process `EventEmitter` only notifies listeners inside the single Node.js process that handled the request, so background workers or other instances cannot receive emitted events. To scale horizontally, replace `node-cache` with a centralized shared cache such as **Redis**, and replace in-process `EventEmitter` with a distributed message broker such as **RabbitMQ**, **Redis Pub/Sub**, or **Apache Kafka**. Keeping all application instances stateless (using JWTs and shared external state in MongoDB/Redis) allows the load balancer to route any request to any instance safely.
