# Hero Polish + Google Reviews — Design

**Date:** 2026-07-26
**Scope:** Frontend-only (Group A). No backend, no API, no admin CRUD.
**Files touched:** `HeroSection.jsx` / `HeroSection.css`, `HomePage.jsx`, `StatsSection.jsx`, plus two new files (a strip band component + a curated reviews constant).

This is Group A of a two-part request. Group B (Mobile Vet multi-step request system — full-stack) is deferred to its own spec.

---

## Goal

Add social proof and polish to the landing page hero without touching the backend: refreshed subheading, a compact trust row, an auto-rotating trust/stats strip below the hero, a non-intrusive QR code, and real Google reviews surfaced in the existing "What Our Clients Say" section.

---

## 1. Subheading swap

`HeroSection.jsx`, the `.hero-body` paragraph.

- **From:** "Compassionate veterinary care in Piton for the pets you love the most."
- **To:** "Veterinary care, pet travel, trusted products and lifelong support — all in one place for your pet."

Single line of copy; keep the existing `motion.p` / `itemVariants` animation.

---

## 2. Static trust row (inside hero)

A new element **immediately below the CTA buttons** (`.hero-buttons`), inside `.hero-content`.

- One horizontal row, wraps to multiple lines on mobile.
- Small icons, **gold**, elegant — not large.
- Items:
  - `★★★★★  11+ Google Reviews` (stars gold; count from the reviews constant — see §5)
  - `✓ Licensed Veterinarian`
  - `✓ Pet Travel Specialists`
  - `✓ Trusted by Pet Owners Across Mauritius`
- Checkmarks: `FaCheckCircle` (already used elsewhere) in gold; stars: `FaStar`.
- Added to the hero's staggered reveal (`itemVariants`) as the next child after the buttons.
- Uses the hero's existing gold token (same gold as `.hero-headline-gold`) — no new color value.

---

## 3. Auto-rotating strip (below the hero)

New component rendered in `HomePage.jsx` **between `<HeroSection />` and `<ServicesSection />`**. Full-width band.

- Rotates between **two faces** every ~4s:
  - **Face A — trust badges:** the four trust indicators from §2 as a row of badges.
  - **Face B — micro-stats:** `11+ Google Reviews` · `500+ Happy Pets Treated` · `24/7 Mobile Vet Available` · `International Pet Travel Support`.
- Cross-fade / slide transition via `framer-motion` `AnimatePresence` (mirror the `PromoBannerCarousel` pattern already in the repo).
- **Pauses on hover.**
- **Respects `useReducedMotion`** — under reduced motion, no auto-rotation; show Face B (stats) statically, or both stacked. No motion-triggered content.
- The micro-stats live **only here** (rotating), so the hero body stays clean — the hero itself carries only the compact trust row.
- Soft/marketing numbers (`500+`, `24/7`, `International`) are editable constants at the top of the component, matching the existing `TRUST_STATS` placeholder pattern in `StatsSection.jsx`. `11+` derives from the reviews constant (§5).

---

## 4. QR code (non-intrusive)

Small QR in the hero's **lower-right**, over the right-side image area.

- **Desktop-only** — hidden below the mobile breakpoint (a QR is useless on the phone the user is already holding; hiding it on mobile is what keeps it non-intrusive).
- Tiny caption: "Scan to review us".
- **Target URL read from config** — a single constant (e.g. `HERO_QR_URL`) defaulting to the Google review link `https://share.google/hthxT0N5smL9uGAba`. Changeable in one place later.
- Generated client-side. Prefer a tiny existing/lightweight QR generator; if none is installed, a static pre-generated QR image asset is an acceptable fallback (URL is fixed by default). Decide at plan time based on what's already in `package.json` — do **not** add a heavy dependency for one QR.

---

## 5. Google reviews → "What Our Clients Say"

`StatsSection.jsx` (the `ts-title` "What Our Clients Say" carousel at line ~220).

- Add a new curated constants file (e.g. `src/pages/HomePage/HomePageSections/googleReviews.js`) holding the **real** Google reviews copied once from `https://share.google/hthxT0N5smL9uGAba`: `{ author, rating, text, source: "Google" }`.
- `StatsSection` consumes this list as its testimonial source (replacing / augmenting the current hardcoded `TESTIMONIALS` fallback). Existing `feedbackApi` behavior: **decision at plan time** — simplest is to make the curated Google list the primary source for this section and keep the auto-advance carousel; keep `feedbackApi` only if it currently contributes real data worth merging.
- Show **full review text**, author, star rating, and a small "via Google" badge.
- Keep the existing auto-advance carousel (7s, `useReducedMotion`-aware). "Auto carousel strip" is satisfied by the existing auto-advancing carousel; a multi-card sliding strip is an optional visual upgrade, not required.
- The hero "11+" count (§2) and strip "11+" (§3) both derive from this list's length, with a config override so the displayed number can round to "11+" regardless of exact array length.

---

## Layout

```
┌─────────────────────────── HERO ───────────────────────────┐
│  Because                                                     │
│  They Can't Speak… We Listen.            [right-side image]  │
│  Veterinary care, pet travel, trusted…                       │
│  [Book] [Mobile Vet] [Pet Travel] [Shop]        ┌────────┐   │
│  ★★★★★ 11+ Google Reviews · ✓ Licensed…         │  QR    │   │
│                                                  └────────┘   │
└──────────────────────────────────────────────────────────────┘
╞════ STRIP (rotates: trust badges ⇄ 11+ / 500+ / 24/7 / Intl) ═╡
┌─────────────────────── SERVICES … ──────────────────────────┐
```

---

## Testing

- One runnable check on the pure logic: the review-count derivation (`list length → "N+"` with config override). Small `*.test.jsx`/`*.test.js` asserting the count string. (Matches existing test co-location, e.g. `StatsSection.test.jsx`.)
- Manual/visual: strip rotation + hover-pause + reduced-motion; trust row wrap on mobile; QR hidden on mobile; reviews render with full text.

## Out of scope (explicitly deferred)

- Admin-editable reviews (would require backend) — reviews are a frontend constant.
- Live Google Places API / third-party review widget — rejected in brainstorming (API key, cost, ToS, 5-review cap).
- Group B: Mobile Vet multi-step modal + request persistence + notifications + admin lifecycle.
