# Hero Polish + Google Reviews Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add social proof + polish to the landing hero (new subheading, static trust row, non-intrusive desktop QR), an auto-rotating trust/stats strip below the hero, and surface curated real Google reviews in the existing "What Our Clients Say" section — frontend only.

**Architecture:** All changes live under `src/pages/HomePage/`. One new data module (`googleReviews.js`) is the single source for the review count label and curated review list, consumed by the hero, the new strip, and `StatsSection`. One new component (`TrustStrip`) is inserted into `HomePage` between hero and services. `HeroSection` and `StatsSection` are edited in place.

**Tech Stack:** React 18 + Vite, framer-motion ^11, react-icons ^5, vitest ^4 + @testing-library/react ^16. New dep: `qrcode.react` (QR SVG rendering).

## Global Constraints

- Reuse the hero's existing **gold** color token/value (same gold as `.hero-headline-gold` in `HeroSection.css`) — do not introduce a new gold hex.
- Reuse the hero's existing **mobile breakpoint** (see the `@media` queries already in `HeroSection.css`) for the desktop-only QR.
- Respect `useReducedMotion` (framer-motion) in every animated addition — no auto-rotation, no motion-gated content, under reduced motion.
- **Never fabricate reviews.** `googleReviews.js` ships empty; real review text is pasted by the user from `https://share.google/hthxT0N5smL9uGAba`. Until filled, `StatsSection` falls back to its existing generic testimonials.
- Copy is exact: subheading = "Veterinary care, pet travel, trusted products and lifelong support — all in one place for your pet." (em dash with spaces). Micro-stats = `11+ Google Reviews`, `500+ Happy Pets Treated`, `24/7 Mobile Vet Available`, `International Pet Travel Support`. Trust items = `11+ Google Reviews`, `Licensed Veterinarian`, `Pet Travel Specialists`, `Trusted by Pet Owners Across Mauritius`.
- Single-file test command: `npx vitest run <path>`.

---

### Task 1: Curated reviews data + count helper

**Files:**
- Create: `src/pages/HomePage/HomePageSections/googleReviews.js`
- Test: `src/pages/HomePage/HomePageSections/googleReviews.test.js`

**Interfaces:**
- Produces:
  - `GOOGLE_REVIEWS: Array<{ id: string, author: string, rating: number, text: string, source: "Google" }>` (ships empty)
  - `REVIEW_COUNT_OVERRIDE: number | null`
  - `reviewCount(): number` — `REVIEW_COUNT_OVERRIDE ?? GOOGLE_REVIEWS.length`
  - `reviewCountLabel(): string` — `` `${reviewCount()}+` ``
  - `HERO_QR_URL: string`

- [ ] **Step 1: Write the failing test**

```js
// src/pages/HomePage/HomePageSections/googleReviews.test.js
import { describe, it, expect } from "vitest";
import { reviewCount, reviewCountLabel, REVIEW_COUNT_OVERRIDE } from "./googleReviews";

describe("googleReviews count", () => {
  it("labels the count with a trailing +", () => {
    expect(reviewCountLabel()).toBe(`${reviewCount()}+`);
  });

  it("uses the override when set", () => {
    // Default ships with an override of 11 so the hero reads '11+' before
    // real reviews are pasted in.
    expect(REVIEW_COUNT_OVERRIDE).toBe(11);
    expect(reviewCount()).toBe(11);
    expect(reviewCountLabel()).toBe("11+");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/pages/HomePage/HomePageSections/googleReviews.test.js`
Expected: FAIL — cannot resolve `./googleReviews`.

- [ ] **Step 3: Write minimal implementation**

```js
// src/pages/HomePage/HomePageSections/googleReviews.js

// Real Google reviews for VitalPaws.
// SOURCE: https://share.google/hthxT0N5smL9uGAba
// Paste each review below. DO NOT invent reviews — copy the real author,
// star rating, and full text. Until this array is filled, StatsSection keeps
// showing its existing generic testimonials (which are NOT labelled "Google").
//
// Shape: { id: "g1", author: "Full Name", rating: 5, text: "…", source: "Google" }
export const GOOGLE_REVIEWS = [];

// Displayed review count. Set to a fixed number to show e.g. "11+" regardless
// of how many are pasted above; set to null to derive from GOOGLE_REVIEWS.length.
export const REVIEW_COUNT_OVERRIDE = 11;

export const reviewCount = () =>
  REVIEW_COUNT_OVERRIDE ?? GOOGLE_REVIEWS.length;

export const reviewCountLabel = () => `${reviewCount()}+`;

// Where the hero QR code points. Default: the public Google review page, so a
// scan lands the visitor straight on "leave a review". Change here only.
export const HERO_QR_URL = "https://share.google/hthxT0N5smL9uGAba";
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/pages/HomePage/HomePageSections/googleReviews.test.js`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add src/pages/HomePage/HomePageSections/googleReviews.js src/pages/HomePage/HomePageSections/googleReviews.test.js
git commit -m "feat(home): curated Google reviews data module + count helper"
```

---

### Task 2: Hero subheading swap + static trust row

**Files:**
- Modify: `src/pages/HomePage/HomePageSections/HeroSection.jsx` (the `.hero-body` paragraph; add trust row after `.hero-buttons`)
- Modify: `src/pages/HomePage/HomePageSections/HeroSection.css` (trust row styles)
- Test: `src/pages/HomePage/HomePageSections/HeroSection.test.jsx` (extend existing)

**Interfaces:**
- Consumes: `reviewCountLabel` from `./googleReviews` (Task 1).

- [ ] **Step 1: Add the failing assertions to the existing HeroSection test**

Open `HeroSection.test.jsx`. Inside its existing render setup (keep the current imports, `MemoryRouter`/wrapper, and render call it already uses), add:

```jsx
it("shows the new subheading copy", () => {
  // render HeroSection using the file's existing render helper/wrapper
  expect(
    screen.getByText(/all in one place for your pet/i)
  ).toBeInTheDocument();
});

it("shows the static trust row items", () => {
  expect(screen.getByText(/Licensed Veterinarian/i)).toBeInTheDocument();
  expect(screen.getByText(/Pet Travel Specialists/i)).toBeInTheDocument();
  expect(screen.getByText(/Trusted by Pet Owners Across Mauritius/i)).toBeInTheDocument();
  expect(screen.getByText(/Google Reviews/i)).toBeInTheDocument();
});
```

If the existing file has no `screen` import, add `import { screen } from "@testing-library/react";` and reuse its render helper.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/pages/HomePage/HomePageSections/HeroSection.test.jsx`
Expected: FAIL — old subheading text / trust items not found.

- [ ] **Step 3: Edit HeroSection.jsx**

At the top imports, add:

```jsx
import { FaStar } from "react-icons/fa";
import { reviewCountLabel } from "./googleReviews";
```

(`FaCheckCircle` is not yet imported here — add it to the existing `react-icons/fa` import line: `FaHome, FaStethoscope, FaTruck, FaShoppingBag, FaCheckCircle`. Add `FaStar` to that same line instead of a separate import.)

Replace the `.hero-body` paragraph content:

```jsx
<motion.p className="hero-body" variants={itemVariants}>
  Veterinary care, pet travel, trusted products and lifelong support — all in
  one place for your pet.
</motion.p>
```

Immediately AFTER the `.hero-buttons` `motion.div` (still inside `.hero-content`), add:

```jsx
<motion.ul className="hero-trust" variants={itemVariants} aria-label="Why pet owners trust us">
  <li className="hero-trust-item hero-trust-rating">
    <span className="hero-trust-stars" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => <FaStar key={i} size={12} />)}
    </span>
    <span>{reviewCountLabel()} Google Reviews</span>
  </li>
  <li className="hero-trust-item">
    <FaCheckCircle size={13} aria-hidden="true" /> <span>Licensed Veterinarian</span>
  </li>
  <li className="hero-trust-item">
    <FaCheckCircle size={13} aria-hidden="true" /> <span>Pet Travel Specialists</span>
  </li>
  <li className="hero-trust-item">
    <FaCheckCircle size={13} aria-hidden="true" /> <span>Trusted by Pet Owners Across Mauritius</span>
  </li>
</motion.ul>
```

- [ ] **Step 4: Add trust-row styles to HeroSection.css**

Reuse the existing gold value (copy the exact hex/var used by `.hero-headline-gold`; shown here as `<GOLD>`):

```css
.hero-trust {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 1.1rem;
  margin: 1rem 0 0;
  padding: 0;
}
.hero-trust-item {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.82rem;
  font-weight: 500;
  color: #3a3a3a;
  white-space: nowrap;
}
.hero-trust-item svg { color: <GOLD>; }
.hero-trust-stars { display: inline-flex; color: <GOLD>; }
.hero-trust-stars svg { margin-right: 1px; }
/* Separators between items on wider screens */
.hero-trust-item + .hero-trust-item { position: relative; }
@media (max-width: <hero mobile breakpoint>) {
  .hero-trust { gap: 0.3rem 0.8rem; }
  .hero-trust-item { font-size: 0.78rem; }
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run src/pages/HomePage/HomePageSections/HeroSection.test.jsx`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/pages/HomePage/HomePageSections/HeroSection.jsx src/pages/HomePage/HomePageSections/HeroSection.css src/pages/HomePage/HomePageSections/HeroSection.test.jsx
git commit -m "feat(hero): new subheading + static gold trust row"
```

---

### Task 3: Hero QR code (desktop-only, configurable)

**Files:**
- Modify: `package.json` (add `qrcode.react`)
- Modify: `src/pages/HomePage/HomePageSections/HeroSection.jsx` (QR block)
- Modify: `src/pages/HomePage/HomePageSections/HeroSection.css` (QR styles, hidden on mobile)

**Interfaces:**
- Consumes: `HERO_QR_URL` from `./googleReviews` (Task 1).

- [ ] **Step 1: Install the QR dependency**

Run: `npm install qrcode.react`
Expected: `qrcode.react` added to `dependencies`; lockfile updated.

- [ ] **Step 2: Add the QR block to HeroSection.jsx**

Add imports:

```jsx
import { QRCodeSVG } from "qrcode.react";
import { HERO_QR_URL } from "./googleReviews";
```

Inside the `.hero-overlay`, replace the empty spacer `<div className="hero-right-col" />` with a spacer that carries the QR:

```jsx
<div className="hero-right-col">
  <a
    className="hero-qr"
    href={HERO_QR_URL}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Scan or open to review us on Google"
  >
    <QRCodeSVG value={HERO_QR_URL} size={72} bgColor="transparent" />
    <span className="hero-qr-caption">Scan to review us</span>
  </a>
</div>
```

- [ ] **Step 3: Add QR styles (desktop-only) to HeroSection.css**

```css
.hero-qr {
  position: absolute;
  right: 1.5rem;
  bottom: 1.25rem;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem;
  background: rgba(255, 255, 255, 0.82);
  border-radius: 10px;
  text-decoration: none;
  backdrop-filter: blur(2px);
}
.hero-qr-caption {
  font-size: 0.62rem;
  color: #555;
  letter-spacing: 0.02em;
}
/* Non-intrusive: a QR is useless on the phone you're already holding. */
@media (max-width: <hero mobile breakpoint>) {
  .hero-qr { display: none; }
}
```

Note: `.hero-right-col` (or `.hero-overlay`) must be `position: relative` for the absolute QR to anchor — verify/add if missing.

- [ ] **Step 4: Verify build + no test regressions**

Run: `npx vitest run src/pages/HomePage/HomePageSections/HeroSection.test.jsx`
Expected: PASS (QR is additive; existing assertions still hold).

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json src/pages/HomePage/HomePageSections/HeroSection.jsx src/pages/HomePage/HomePageSections/HeroSection.css
git commit -m "feat(hero): non-intrusive desktop QR to Google reviews"
```

---

### Task 4: Auto-rotating trust/stats strip below the hero

**Files:**
- Create: `src/pages/HomePage/HomePageSections/TrustStrip/TrustStrip.jsx`
- Create: `src/pages/HomePage/HomePageSections/TrustStrip/TrustStrip.css`
- Create: `src/pages/HomePage/HomePageSections/TrustStrip/TrustStrip.test.jsx`
- Modify: `src/pages/HomePage/HomePage.jsx` (insert `<TrustStrip />` between `<HeroSection />` and `<ServicesSection />`)

**Interfaces:**
- Consumes: `reviewCountLabel` from `../googleReviews` (Task 1).
- Produces: default export `TrustStrip`.

- [ ] **Step 1: Write the failing test**

Under reduced motion the strip renders BOTH faces statically — deterministic, no timers:

```jsx
// TrustStrip.test.jsx
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import TrustStrip from "./TrustStrip";

afterEach(() => vi.unstubAllGlobals());

function stubReducedMotion() {
  vi.stubGlobal("matchMedia", (query) => ({
    matches: true, media: query,
    addEventListener: () => {}, removeEventListener: () => {},
    addListener: () => {}, removeListener: () => {},
  }));
}

describe("TrustStrip", () => {
  it("renders both trust and stats content under reduced motion", () => {
    stubReducedMotion();
    render(<TrustStrip />);
    expect(screen.getByText(/Licensed Veterinarian/i)).toBeInTheDocument();
    expect(screen.getByText(/Happy Pets Treated/i)).toBeInTheDocument();
    expect(screen.getByText(/Mobile Vet Available/i)).toBeInTheDocument();
    expect(screen.getByText(/Pet Travel Support/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/pages/HomePage/HomePageSections/TrustStrip/TrustStrip.test.jsx`
Expected: FAIL — cannot resolve `./TrustStrip`.

- [ ] **Step 3: Write TrustStrip.jsx**

```jsx
import { useState, useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FaStar, FaCheckCircle } from "react-icons/fa";
import { reviewCountLabel } from "../googleReviews";
import "./TrustStrip.css";

const ROTATE_MS = 4000;

const TRUST = [
  { key: "reviews", stars: true, label: `${reviewCountLabel()} Google Reviews` },
  { key: "vet", label: "Licensed Veterinarian" },
  { key: "travel", label: "Pet Travel Specialists" },
  { key: "trusted", label: "Trusted by Pet Owners Across Mauritius" },
];

const STATS = [
  { key: "reviews", value: reviewCountLabel(), label: "Google Reviews" },
  { key: "pets", value: "500+", label: "Happy Pets Treated" },
  { key: "mobile", value: "24/7", label: "Mobile Vet Available" },
  { key: "travel", value: "International", label: "Pet Travel Support" },
];

const TrustFace = () => (
  <div className="tstrip-face tstrip-trust">
    {TRUST.map((t) => (
      <span className="tstrip-badge" key={t.key}>
        {t.stars ? (
          <span className="tstrip-stars" aria-hidden="true">
            {Array.from({ length: 5 }, (_, i) => <FaStar key={i} size={12} />)}
          </span>
        ) : (
          <FaCheckCircle size={13} aria-hidden="true" />
        )}
        <span>{t.label}</span>
      </span>
    ))}
  </div>
);

const StatsFace = () => (
  <div className="tstrip-face tstrip-stats">
    {STATS.map((s) => (
      <span className="tstrip-stat" key={s.key}>
        <strong className="tstrip-stat-value">{s.value}</strong>
        <span className="tstrip-stat-label">{s.label}</span>
      </span>
    ))}
  </div>
);

const FACES = ["trust", "stats"];

const TrustStrip = () => {
  const reduced = useReducedMotion();
  const [face, setFace] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduced || paused) return undefined;
    const id = setInterval(() => setFace((f) => (f + 1) % FACES.length), ROTATE_MS);
    return () => clearInterval(id);
  }, [reduced, paused]);

  if (reduced) {
    return (
      <section className="tstrip" aria-label="Trust indicators">
        <div className="tstrip-inner tstrip-inner--static">
          <TrustFace />
          <StatsFace />
        </div>
      </section>
    );
  }

  return (
    <section
      className="tstrip"
      aria-label="Trust indicators"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={FACES[face]}
          className="tstrip-inner"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {FACES[face] === "trust" ? <TrustFace /> : <StatsFace />}
        </motion.div>
      </AnimatePresence>
    </section>
  );
};

export default TrustStrip;
```

- [ ] **Step 4: Write TrustStrip.css**

Reuse the hero gold for `<GOLD>`; keep the band compact.

```css
.tstrip {
  width: 100%;
  background: #faf7f0;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  overflow: hidden;
}
.tstrip-inner {
  max-width: 1200px;
  margin: 0 auto;
  min-height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.6rem 1rem;
}
.tstrip-inner--static { flex-direction: column; gap: 0.4rem; }
.tstrip-face {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5rem 1.6rem;
}
.tstrip-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.85rem;
  font-weight: 500;
  color: #3a3a3a;
}
.tstrip-badge svg, .tstrip-stars { color: <GOLD>; }
.tstrip-stars { display: inline-flex; }
.tstrip-stat { display: inline-flex; align-items: baseline; gap: 0.35rem; }
.tstrip-stat-value { color: <GOLD>; font-size: 1.05rem; font-weight: 700; }
.tstrip-stat-label { font-size: 0.85rem; color: #555; }
@media (max-width: 640px) {
  .tstrip-face { gap: 0.35rem 1rem; }
  .tstrip-badge, .tstrip-stat-label { font-size: 0.78rem; }
}
```

- [ ] **Step 5: Insert into HomePage.jsx**

Add import and render between hero and services:

```jsx
import TrustStrip from "./HomePageSections/TrustStrip/TrustStrip";
```

```jsx
<HeroSection />
<TrustStrip />
<ServicesSection />
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npx vitest run src/pages/HomePage/HomePageSections/TrustStrip/TrustStrip.test.jsx`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/pages/HomePage/HomePageSections/TrustStrip/ src/pages/HomePage/HomePage.jsx
git commit -m "feat(home): auto-rotating trust/stats strip below hero"
```

---

### Task 5: Surface curated Google reviews in "What Our Clients Say"

**Files:**
- Modify: `src/pages/HomePage/HomePageSections/StatsSection.jsx`
- Modify: `src/pages/HomePage/HomePageSections/StatsSection.css` (small "via Google" badge)
- Test: `src/pages/HomePage/HomePageSections/StatsSection.test.jsx` (extend existing)

**Interfaces:**
- Consumes: `GOOGLE_REVIEWS` from `./googleReviews` (Task 1).

**Behavior:** When `GOOGLE_REVIEWS` is non-empty, it is the default testimonial source (replacing the generic `TESTIMONIALS` seed). The existing `feedbackApi` effect is unchanged — it still overrides only when the API returns real items (`items.length > 0`). When `GOOGLE_REVIEWS` is empty, behavior is identical to today (generic testimonials).

- [ ] **Step 1: Add the failing assertion to the existing StatsSection test**

The existing test renders `StatsSection` (it references `ts-monogram` etc.). Add a test that seeds one Google review via a module mock and asserts it renders with a "via Google" marker:

```jsx
import { vi } from "vitest";
vi.mock("./googleReviews", () => ({
  GOOGLE_REVIEWS: [
    { id: "g1", author: "Test Reviewer", rating: 5, text: "Wonderful mobile vet visit.", source: "Google" },
  ],
  reviewCount: () => 11,
  reviewCountLabel: () => "11+",
  HERO_QR_URL: "https://example.com",
}));

// ...within the describe block, using the file's existing render helper:
it("shows a curated Google review with source marker", async () => {
  // render StatsSection with the file's existing wrapper
  expect(await screen.findByText(/Wonderful mobile vet visit/i)).toBeInTheDocument();
  expect(screen.getByText(/via Google/i)).toBeInTheDocument();
});
```

Place the `vi.mock` call at the top level of the test file (hoisted). Keep any existing `feedbackApi` mock in the file so the API effect stays inert.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/pages/HomePage/HomePageSections/StatsSection.test.jsx`
Expected: FAIL — text / "via Google" not found.

- [ ] **Step 3: Edit StatsSection.jsx**

Add import near the other imports:

```jsx
import { GOOGLE_REVIEWS } from "./googleReviews";
```

Change the testimonials initial state so curated Google reviews win when present:

```jsx
const [testimonials, setTestimonials] = useState(
  GOOGLE_REVIEWS.length ? GOOGLE_REVIEWS : TESTIMONIALS
);
```

In the featured note body (the `.ts-note-body`, right after `<Stars .../>`), add a source badge when the featured item is a Google review:

```jsx
{featured?.source === "Google" && (
  <span className="ts-source" aria-label="Review from Google">via Google</span>
)}
```

(Leave `TESTIMONIALS` in the file as the empty-list fallback.)

- [ ] **Step 4: Add the badge style to StatsSection.css**

```css
.ts-source {
  display: inline-block;
  margin: 0.2rem 0 0.4rem;
  font-size: 0.68rem;
  letter-spacing: 0.03em;
  color: #4285f4; /* Google blue */
  font-weight: 600;
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run src/pages/HomePage/HomePageSections/StatsSection.test.jsx`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/pages/HomePage/HomePageSections/StatsSection.jsx src/pages/HomePage/HomePageSections/StatsSection.css src/pages/HomePage/HomePageSections/StatsSection.test.jsx
git commit -m "feat(home): show curated Google reviews in What Our Clients Say"
```

---

### Task 6: Paste real Google reviews (manual data step) + full-page verification

**Files:**
- Modify: `src/pages/HomePage/HomePageSections/googleReviews.js` (fill `GOOGLE_REVIEWS`)

- [ ] **Step 1: Paste the real reviews**

Open `https://share.google/hthxT0N5smL9uGAba`. For each visible review, add an entry to `GOOGLE_REVIEWS` with the real author, star rating, and full text:

```js
export const GOOGLE_REVIEWS = [
  { id: "g1", author: "…", rating: 5, text: "…", source: "Google" },
  // …one per real review
];
```

Set `REVIEW_COUNT_OVERRIDE` to the true total (or `null` to derive from the array). Do not invent or embellish text.

- [ ] **Step 2: Run the full homepage test group**

Run: `npx vitest run src/pages/HomePage/`
Expected: PASS.

- [ ] **Step 3: Visual verification in the browser preview**

Start the dev server (preview_start with the project's dev config) and verify on the homepage:
- Hero subheading reads the new copy; trust row is one gold line, wraps on mobile.
- QR shows lower-right on desktop, hidden at mobile width.
- Strip below hero rotates trust ⇄ stats (~4s), pauses on hover; under OS "reduce motion" it shows a static combined band.
- "What Our Clients Say" cycles the real reviews with full text + "via Google".
Capture a screenshot for the user.

- [ ] **Step 4: Commit**

```bash
git add src/pages/HomePage/HomePageSections/googleReviews.js
git commit -m "data(home): seed real Google reviews"
```

---

## Self-Review

**Spec coverage:**
- §1 subheading → Task 2 ✓
- §2 static trust row → Task 2 ✓
- §3 auto-rotating strip → Task 4 ✓
- §4 QR (desktop-only, configurable) → Task 3 (+ `HERO_QR_URL` Task 1) ✓
- §5 Google reviews in "What Our Clients Say" + count derivation → Tasks 1, 5, 6 ✓

**Placeholder scan:** `<GOLD>` and `<hero mobile breakpoint>` are intentional lookups from existing CSS, called out in Global Constraints (not TBDs). `GOOGLE_REVIEWS` empty-by-design with a dedicated manual task (Task 6) — real review text is external data the user owns; fabricating it is forbidden by Global Constraints.

**Type consistency:** `reviewCountLabel()`/`reviewCount()`/`REVIEW_COUNT_OVERRIDE`/`GOOGLE_REVIEWS`/`HERO_QR_URL` names are identical across Tasks 1–6. Review object shape `{ id, author, rating, text, source }` matches `StatsSection`'s existing mapping (`author`, `text`, `rating`) plus the new `source` field used only for the badge.
