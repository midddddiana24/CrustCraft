# Artisan carousel implementation plan

> For agentic workers: execute using executing-plans in this session. The user explicitly authorized all implementation.

**Goal:** Deliver the artisan redesign and realistic scroll-controlled pizza/burger carousel.
**Architecture:** Existing React routes and services remain. A focused FoodCarousel component drives layered food transforms from native scroll progress; separate homepage CSS owns the editorial layout. Shared customer chrome and typography receive the same brand system.
**Tech Stack:** React 18, Vite, Tailwind 3, Framer Motion 10.
**Spec:** ../specs/2026-12-08-artisan-carousel-design.md

## Global constraints
- Preserve API contracts, cart, authentication and stored records.
- Use native vertical scrolling; do not trap touch gestures.
- Use the approved palette and fonts.
- Make reduced motion and keyboard navigation functional.
- Prepare deployment without publishing.

## Review focus
- Returning from another route must reset scroll predictably.
- API errors must not present invented inventory as purchasable.
- Short phone screens must keep product controls reachable.
- Hidden slides must not receive focus or duplicate headings.
- Resizing and preference changes must leave readable content.

## Tasks
- [x] Add transparent food artwork in public/food and record its provenance.
- [x] Add FoodCarousel.jsx and food-carousel.css with scroll, direct controls, swipe, and reduced-motion paths.
- [x] Rebuild HomePage.jsx with live featured items, honest fallback, ingredient and closing sections.
- [x] Refresh Navbar/Footer, shared typography, customer surfaces, route scroll restoration, and metadata.
- [x] Add Vercel SPA routing, environment example, and deployment notes.
- [x] Run production build and browser checks; fix observed problems and record validation.

## Execution rulings
- User approval to proceed covers implementation; no extra plan approval requested.
- Use matched clipped photographic bands for burger layers and a matching triangular pizza wedge. These are image effects, not a 3D simulation.
- Keep existing dark transactional page surfaces but warm their colors and fonts to preserve form/map/modal contrast.
