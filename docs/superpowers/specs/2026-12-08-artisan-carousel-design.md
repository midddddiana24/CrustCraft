# CrustCraft artisan carousel

Approved direction: the user requested all implementation after selecting a scroll-driven pizza/burger carousel and the proposed artisan palette.

## Intent
Make the existing school ordering project a polished portfolio experience while retaining its React/Vite frontend, API contracts, persisted records, authentication, cart, tracking, and staff workflows.

## Design
Warm cream #F5EBDD, charcoal #211B17, tomato #B93624, gold #E7AE45, basil #405139. Bricolage Grotesque headings and DM Sans body. Editorial typography, generous whitespace, crisp rules, rounded food imagery rather than glowing interface panels.

The home scene sticks below navigation. Native vertical scrolling first separates a pizza slice, then slides the pizza left and burger in from the right. Burger image bands separate subtly to explain layers. Product selectors, previous/next, keyboard and horizontal touch gestures reach the same scroll positions. Reverse scrolling reverses the animation. The scene releases into featured menu items, ingredient story, and a closing order link. Provide a skip link and a static, direct-selection reduced-motion experience.

## Approaches
Chosen: photorealistic transparent images animated in matched layers using existing Framer Motion, avoiding a new 3D runtime. True 3D would allow camera movement and bending cheese but requires a detailed model and heavier rendering. Plain photographic slides would be lighter but would miss the requested slice interaction. Layered artwork provides the approved balance; illustrative cheese strands are an effect rather than a physical simulation.

## Boundaries
Do not invent live stock or prices when the API is unavailable. Curated imagery may still link to the menu but must say live menu is unavailable. No fabricated customer metrics on the new homepage. Preserve backend data. Do not deploy or publish as part of local implementation. Prepare Vercel SPA configuration and deployment instructions, including the backend requirement.

## Validation
Production build, real browser screenshots at desktop/mobile, native wheel scroll in both directions, direct selection, keyboard, swipe, reduced motion, route navigation, API-unavailable behavior, and unchanged cart/menu integration.
