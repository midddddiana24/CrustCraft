# Run and deploy CrustCraft

## Local preview

From `frontend`, run `npm ci`, then `npm run dev`. Open the URL Vite prints. The default API is `http://localhost:5000`. To use the existing backend, install its dependencies and run `npm start` from `backend`; preserve its `data/users.db` and existing environment settings. Do not commit environment files or database files.

## Vercel frontend

1. Import this repository in Vercel and set **Root Directory** to `frontend`.
2. Use the Vite preset, build command `npm run build`, and output directory `dist`.
3. Set `VITE_API_URL` to your deployed HTTPS backend origin, without a trailing slash. This value is public and must not contain secrets.
4. Build a preview deployment. `frontend/vercel.json` makes direct navigation to `/menu`, `/cart`, and other React routes load the app.
5. Open `/`, `/menu`, `/order`, `/track`, `/login`, and an unknown route. Verify actual menu data and your real backend connection before promoting the preview.

## Backend requirement

This is a frontend redesign, not a backend hosting migration. The current backend uses Express, Socket.IO, and a local SQLite database. A frontend-only deployment does not host those services. To retain the current architecture, host the backend on a Node service with a persistent disk for `backend/data`, set its `CORS_ORIGIN` to the frontend origin, and configure its existing environment variables privately. Alternatively, migrate storage and adapt the server deliberately before deploying it to a functions platform. Verify persistence and real-time updates on the chosen host.

The homepage remains viewable without the API and explains when live prices are unavailable. Existing account, order, favorites, and staff features still require a working backend. Existing authentication includes browser/demo fallback behavior; review that school-project behavior before accepting real customer information. No live deployment or account changes were performed by this implementation.

## Repository hygiene

Environment files, `backend/data`, dependency folders, build output, and browser reports are excluded from new commits. Existing local copies are retained. Removing a file from the current Git tree does not erase it from earlier commits. The previously tracked `backend/.env` remains in historical commits; rotate any real credentials it contained. No history rewrite or force push was used.

## Checks

From `frontend`:

```text
npm run build
npx playwright install chromium
npm run test:e2e
```

The browser suite uses controlled API responses to exercise scroll/reverse scroll, direct selection, keyboard, touch, reduced motion, responsive layout, menu/cart integration, route reset, API failure, and browser errors. These checks are separate from acceptance against a deployed backend or a physical phone.

Generated hero artwork is illustrative photography. The photographic slice and burger layer effects use CSS clips and SVG cheese strands, not a 3D simulation. The original menu data and backend records are retained.
