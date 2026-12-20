# 🏔️ Discovery Uttarakhand

> **Smart Mountain Tourism, Local Partner Marketplace & Himalayan Emergency Ecosystem**

[![React](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite-61DAFB?style=flat-square&logo=react)](Frontend)
[![Tailwind CSS](https://img.shields.io/badge/CSS-Tailwind%20v4-38B2AC?style=flat-square&logo=tailwind-css)](Frontend)
[![Node.js](https://img.shields.io/badge/Backend-Node%20%2B%20Express%205-339933?style=flat-square&logo=nodedotjs)](backend)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB%20Atlas-47A248?style=flat-square&logo=mongodb)](backend)
[![Redis](https://img.shields.io/badge/Cache-Upstash%20Redis-DC382D?style=flat-square&logo=redis)](backend)
[![Cloudflare Pages](https://img.shields.io/badge/Deployed-Cloudflare%20Pages-F38020?style=flat-square&logo=cloudflare)](https://discovery-uttarakhand.pages.dev)
[![Live Demo](https://img.shields.io/badge/Live-Demo-00FF88?style=flat-square&logo=cloudflare)](https://discovery-uttarakhand.pages.dev)

---

## 📌 1. What We Have Built

**Discovery Uttarakhand** is an all-in-one travel and safety platform built specifically for the Himalayan state of Uttarakhand (*Devbhoomi*). 

Mainstream travel apps fail in the mountains because of sudden landslides, changing weather, high-altitude sickness (AMS), unverified vehicle rentals, and high commissions that hurt local hosts. 

**Our platform solves this with:**
1. **Interactive GIS Map & Destinations:** Explore 105+ verified Uttarakhand locations with real-time altitude, weather, and district filtering (Garhwal & Kumaon).
2. **Direct Local Marketplace:** Book authentic village homestays and mountain-ready rental bikes/cars directly from verified local Pahadi hosts (fair 90/10 revenue share).
3. **1-Tap Mountain SOS & Rescue Ops:** Real-time distress beacon broadcasting GPS coordinates, altitude, and device battery with offline queueing support.
4. **Bilingual AI Travel Copilot:** Voice-enabled assistant (Hindi + English) answering itinerary questions, road status, and weather alerts.
5. **Web3 Partner & Vehicle Attestation:** On-chain cryptographic certificates verifying vehicle fitness and host identities via public QR codes.

---

## 🏗️ 2. Simple Architecture & Data Flow

### How Data Moves in the System

```
[ User Browser / Mobile ]
        │
        │ HTTP (Axios) / WebSocket (Voice & Live Alerts)
        ▼
[ Node.js + Express.js API Gateway ] (:5000)
        │
   ┌────┴───────────────────────────┬───────────────────────────┐
   │                                │                           │
   ▼                                ▼                           ▼
[ Upstash Redis Cache ]     [ MongoDB Atlas ]            [ External Services ]
(Fast cached reads for      (Primary database:           • Weather (OpenWeather)
 destinations & listings)    users, bookings, SOS,       • Payments (Razorpay)
                             partners, reviews)          • AI Copilot (OpenAI / Groq)
                                                         • Media (Cloudinary)
                                                         • Blockchain (Polygon EVM)
```

### Data Pipeline Explained
1. **Request Entry:** The user visits the React + Vite frontend and triggers an action (search place, book homestay, trigger SOS).
2. **Caching Layer:** Read requests (like fetching destination lists) hit **Upstash Redis** first. If cached, data returns in `< 20ms`.
3. **Primary Database:** Write actions (sign up, new booking, emergency alert) validate through Express middleware and save directly into **MongoDB Atlas**.
4. **Emergency Pipeline:** When SOS is pressed, coordinates + altitude are written immediately to MongoDB and pushed live to the `/rescue-ops` dashboard.
5. **Asset & Payment Pipeline:** Images upload directly to **Cloudinary**; payments trigger **Razorpay** checkout and confirm via webhooks.

---

## 🧩 3. Key Modules

| Module | What It Does | Key Tech / Model |
| :--- | :--- | :--- |
| **🗺️ Explore & GIS** | Interactive map with 105+ spots, road safety alerts, weather & altitude | Leaflet, React-Leaflet, Redis |
| **🏡 Stays & Homestays** | Authentic Pahadi cottages, village homestays, amenities, pricing & reviews | `Stay.js`, `Listing.js` |
| **🏍️ Bike & Car Rentals** | Verified mountain vehicles (Himalayan bikes, 4x4 SUVs) with price/day | `Rental.js`, `VehiclePermitRecord.js` |
| **🆘 Emergency SOS Console** | 1-tap beacon reporting GPS, barometric altitude, and offline queueing | `SosAlert.js`, Rescue Ops UI |
| **🤖 AI Copilot & Voice** | Bilingual itinerary planning, road closure warnings & travel advice | OpenAI / Groq, WebSockets |
| **🤝 Local Partner Portal** | Onboarding for locals to list rooms/bikes, manage bookings & track payouts | `Partner.js`, `PartnerListing.js` |
| **🔗 Web3 Trust & Badging** | EVM-backed smart contracts verifying vehicle permits and host licenses | Ethers.js, Solidity Smart Contract |

---

## 💾 4. Databases & Third-Party Services

- **MongoDB Atlas:** Primary cloud NoSQL database storing users, destinations, stays, bookings, and emergency alerts.
- **Upstash Redis:** In-memory serverless cache with TTL for ultra-fast query responses on public catalogs.
- **Cloudinary:** Secure media storage for photos of stays, vehicles, and partner verification documents.
- **Razorpay:** Secure Indian payment gateway handling deposits and bookings.
- **OpenAI / Groq:** LLM layer powering bilingual travel recommendations and voice interactions.
- **Polygon / Ethereum Testnet:** Smart contract storing immutable hash digests of partner permits.

---

## 📡 5. Core API Endpoints

All backend APIs are prefixed with `/api`.

### 🔐 Authentication & User
- `POST /api/auth/register` — Create new user account
- `POST /api/auth/login` — Authenticate and receive JWT cookie/token
- `GET  /api/auth/me` — Get current logged-in profile

### 📍 Destinations & GIS
- `GET  /api/destinations` — Get all 105+ Uttarakhand destinations (cached)
- `GET  /api/destinations/:id` — Get single destination details, weather & advisories
- `GET  /api/safety/road-bulletins` — Get live mountain road and landslide advisories

### 🏡 Marketplace (Stays & Rentals)
- `GET  /api/stays` — Filter and view homestays & hotels
- `GET  /api/rentals` — View available rental bikes/cars by district
- `POST /api/bookings` — Create a new stay/vehicle reservation
- `GET  /api/bookings/my` — Get traveler's booking history

### 🆘 Emergency & SOS
- `POST /api/sos/trigger` — Broadcast instant distress beacon (GPS, altitude, battery)
- `GET  /api/sos/active` — Active emergency alerts for rescue teams
- `PATCH /api/sos/:id/status` — Update rescue status (Acknowledged, Dispatched, Resolved)

### 🤝 Partner Portal
- `POST /api/partner/register` — Register as a local stay or vehicle operator
- `GET  /api/partner/dashboard` — View earnings, bookings, and active listings
- `POST /api/partner/listings` — Create a new property or rental listing

### 🤖 AI Copilot
- `POST /api/ai/chat` — Text-based itinerary & query copilot
- `WS   /api/voice` — Real-time 24kHz bi-directional voice streaming

---

## 📂 6. Directory Structure

```
discover/
├── Frontend/                 # React 19 + Vite + Tailwind CSS UI
│   ├── src/
│   │   ├── components/       # Reusable UI cards, maps, modals, navbar
│   │   ├── pages/            # Explore, Homestays, Rentals, SOS, Partner, Copilot
│   │   ├── services/         # Axios API clients & WebSocket handlers
│   │   └── store/            # Zustand global state (user, cart, filters)
│   ├── package.json
│   └── vite.config.js
│
├── backend/                  # Node.js + Express 5 REST API
│   ├── config/               # Database (MongoDB) & Redis connections
│   ├── controllers/          # Business logic for auth, stays, SOS, bookings
│   ├── middleware/           # JWT auth, role validation, rate limiting
│   ├── models/               # Mongoose schemas (User, Stay, Rental, SosAlert)
│   ├── routes/               # API route definitions
│   ├── server.js             # Main server entrypoint
│   └── package.json
│
├── contracts/                # Web3 Solidity contracts for permit attestation
└── README.md
```

---

## 🚀 7. How to Run Locally

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB Atlas](https://www.mongodb.com/atlas) connection URI or local MongoDB
- (Optional) Upstash Redis credentials (server falls back gracefully if absent)

### Step 1: Clone & Open the Repository
```bash
git clone https://github.com/Deepanshu-8126/uttarakhand_hackathon_project.git
cd uttarakhand_hackathon_project
```

### Step 2: Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` folder:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
FRONTEND_URL=http://localhost:5173

# Optional integrations
UPSTASH_REDIS_REST_URL=your_upstash_redis_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token
OPENAI_API_KEY=your_openai_or_groq_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
```

Seed initial sample data (destinations, stays, vehicles):
```bash
npm run seed
```

Start the backend server:
```bash
npm run dev
# Server runs on: http://localhost:5000
```

### Step 3: Frontend Setup
Open a new terminal window:
```bash
cd Frontend
npm install
```

Start the frontend development server:
```bash
npm run dev
# App will open at: http://localhost:5173
```

---

## 🧪 8. Build & Verification

To verify that the frontend builds without any errors:
```bash
cd Frontend
npm run build
```
---

## ⚡ 9. Cloudflare Pages Deployment (Fast Edge & High Performance)

This application is fully optimized for **Cloudflare Pages** (300+ global edge locations, zero cold starts, fast asset delivery, and DDoS protection).

### Option A: Via Cloudflare Dashboard (Recommended)
1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/) > **Workers & Pages** > **Create application** > **Pages** > **Connect to Git**.
2. Select your repository: `uttarakhand_hackathon_project`.
3. Configure the build settings:
   - **Framework preset:** `Vite`
   - **Root directory:** `Frontend` *(or leave blank if building from root)*
   - **Build command:** `npm run build`
   - **Build output directory:** `dist` *(or `Frontend/dist` if root directory is empty)*
4. Set Environment Variables:
   - `VITE_API_URL` = `https://uttarakhand-hackathon-project.onrender.com/api`
   - `NODE_VERSION` = `20`
5. Click **Save and Deploy**. Cloudflare automatically uses:
   - `_redirects` for Single Page Application (SPA) client-side routing.
   - `_headers` for immutable asset caching on Cloudflare's global edge network.

### Option B: Direct CLI Deploy (Wrangler)
```bash
# Build the production bundle
npm run build

# Deploy directly to Cloudflare Pages
npx wrangler pages deploy Frontend/dist --project-name=discovery-uttarakhand
```
