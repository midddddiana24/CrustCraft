# Validation — 2026-12-08

## Production build and browser suite

`npm run test:e2e` completed successfully: **27 passed, 1 skipped**. The skipped desktop case is touch-specific and passes in the mobile project. The command includes a successful production Vite build.

Chromium desktop and mobile emulation verified:

- Loaded food artwork, live-menu display from controlled API responses, and a clean hero browser console.
- Native wheel slice separation, pizza-to-burger transition, and reverse scrolling.
- Direct product controls and arrow-key selection.
- Skip-to-menu behavior and route scroll reset.
- Reduced-motion selection without pinned scrolling, including preference changes after mount.
- Widths/heights 1440×900, 390×844, 360×667, 768×1024, 1366×768, 844×650, 768×700, 360×621, and 844×390.
- Native Chromium touch events for horizontal swipe and mobile-menu Escape/focus behavior.
- Clear API-unavailable content without invented prices or purchasable inventory.
- Existing menu add-to-cart and reload persistence.
- Customer route rendering without JavaScript exceptions.
- Sign-in payload, password visibility, account navigation, notifications panel access, sign-out, and signup validation/payload.

The independent reviewer identified short-tablet controls and dynamic motion-preference handling; both were fixed and covered by the suite. Source follow-up found no remaining actionable issue in those fixes.

## Local backend check

Started the existing backend without modifying its source or services. `/health` reported active and `/api/menu?active=true` returned five items. A real browser loaded the local menu's featured Margherita Pizza (₱299), Classic Burger (₱199), and Crispy Fries (₱79) without JavaScript exceptions. No orders, account records, or notifications were submitted to the real backend during verification. Form submission tests used intercepted fixtures.

The existing Gmail transporter returned `EAUTH` / `535 Username and Password not accepted` at startup. Credentials were left unchanged. Email delivery remains unavailable until the owner corrects that configuration.

## Assets and limits

The hero delivery assets total approximately 867 KiB of WebP, reduced from roughly 5 MB of original PNGs. Fonts are self-hosted with included OFL licenses. Screenshots in this folder document desktop, phone, and sign-in rendering.

Physical-phone acceptance, deployed backend persistence, live email delivery, and production account/order submission were not tested. No Vercel deployment or production acceptance was performed. Existing authentication's demo/browser fallback behavior and dependency audit findings still need review before collecting real customer information. npm reported 19 dependency advisories during installation; unrelated dependency upgrades were not included in this visual change.

## Pre-push verification

The final complete browser run with one worker passed all 27 applicable checks (one desktop touch-only case skipped). The notification-panel bounds check now waits for its entrance transition before measuring its position. Production build and staged-file checks passed before publication.
