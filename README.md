# CrustCraft

A student-built pizza and burger ordering experience with an artisan visual identity and a scroll-controlled food showcase.

![CrustCraft desktop hero](docs/preview-desktop.png)

## Experience

- Realistic pizza artwork with a separating slice and cheese-strand effect.
- Scroll-driven horizontal transition to a burger with layered ingredient motion.
- Product buttons, arrow-key navigation, and horizontal swipe support.
- Static product selection for reduced motion and short screens.
- Cream, tomato red, basil green, and charcoal with bundled Bricolage Grotesque and DM Sans fonts.
- Refreshed navigation, homepage, menu introduction, About, sign-in and signup screens.
- Existing menu API, customization, cart persistence, account, order tracking, notifications, admin and rider routes retained.

## Run locally

In one terminal:

```powershell
cd backend
npm ci
npm start
```

In another:

```powershell
cd frontend
npm ci
npm run dev
```

Open the URL Vite prints. The frontend defaults to `http://localhost:5000` for the API. See `frontend/.env.example` to use another backend. Keep private environment files and the existing database out of commits.

## Build and check

```powershell
cd frontend
npm run build
npx playwright install chromium
npm run test:e2e
```

See [deployment instructions](docs/DEPLOYMENT.md) for Vercel root-directory settings, SPA routing, and backend requirements. See [validation](docs/VALIDATION.md) for completed checks and remaining live acceptance work.

Hero artwork is AI-generated illustrative food photography. Original generated PNGs and optimized delivery WebP files are under `frontend/public/food`; font licenses are under `frontend/public/fonts`.
