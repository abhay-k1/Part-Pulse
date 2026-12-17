# PartPulse — Missing Spare Part Finder

> *"Existing marketplaces tell you who lists a part. PartPulse tells you the fastest verified way to restart your line, even when the exact part is not nearby and the records are on paper."*

PartPulse is a trusted, anonymous industrial spare-part finder built for **Problem 2: The Missing Spare Part** (MIDC Pune / MIHAN pilot).

## Key Features
1. **Ripple Emergency Request (5 km -> 15 km -> 30 km):** Dispatches anonymous pings to nearby suppliers in widening rings, visualized on an interactive SVG ring map.
2. **Anonymous Matching:** Suppliers see only part, quantity, and rough distance. Factory and supplier identities & phone numbers unlock only after acceptance.
3. **Trust Score (`T = 0.40 F + 0.30 R + 0.30 A`):** Combines confirmation freshness (decays over 30 days), reply speed, and past delivery accuracy. Stale stock decays in ranking until re-confirmed.
4. **AI Matching & Substitution:** Normalizes messy queries and photos against a 55+ part spec table, labeling `Exact match`, `Safe equivalent`, and `Risky substitute` (requiring engineer approval), ranked by **Estimated Line Restart Time**.
5. **Supplier Onboarding & Paper Registers:** One-tap stock confirmation, manual entry, CSV paste upload, and a handwritten stock register digitizer.
6. **WhatsApp Simulation & Fallbacks:** Interactive WhatsApp bot bridge synced with the live request state, plus repair/fabricate/cannibalize fallback cards.

## Quick Start
```bash
npm install
npm run dev
```
- **Frontend:** http://127.0.0.1:5173
- **Backend API:** http://127.0.0.1:5001 (proxied via `/api/v1`)
- **Health Check:** http://127.0.0.1:5001/health

## Scripts
- `npm run lint` — ESLint 9 across backend & frontend
- `npm test` — Backend (`node --test`) + Frontend (`vitest`)
- `npm run build` — Production Vite build (`frontend/dist`)

## Environment Variables (Names Only)
See `backend/.env.example` and `frontend/.env.example`:
- Backend: `NODE_ENV`, `PORT`, `MONGODB_URI` (optional; defaults to seeded in-memory store), `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`, `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_VISION_MODEL`, `RING_WAIT_SECONDS`
- Frontend: `VITE_APP_NAME`, `VITE_API_BASE_URL`
