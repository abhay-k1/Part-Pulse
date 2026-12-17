# PartPulse Architecture Overview

- **Monorepo:** npm workspaces (`backend`, `frontend`) on Node.js `>=22.22.0` (ESM).
- **Zero-CORS Same-Origin Proxy:** Frontend calls `/api/v1/*`; Vite (dev) and Nginx (Docker) proxy `/api` to Express on port `5001`.
- **Backend Layering:** `routes -> middleware/validators -> controllers -> services -> repositories -> models/store`.
- **Frontend 4-Layer Feature Architecture:** `shared/` + `features/<domain>/{api,state,hooks,ui}`.
- **Anonymity Boundary:** Enforced server-side in `ripple.service.js` (`formatSupplierPingView` and `formatFactoryOfferView`).
