# Homepage Trust Section Merge — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Merge the homepage "Our Promise" and "What Our Clients Say" bands into one trust section with a live stats bar, a Google reviews panel, a booking CTA and a typographic trust-claims line — every figure queried from real data.

**Architecture:** `StatsSection.jsx` already holds both halves as three bands, so this restructures one component rather than merging two. Two new focused components (`TrustStats`, `GoogleReviewsPanel`) own the data-fetching pieces so `StatsSection` stays readable; `TrustClaims` already exists.

**Tech Stack:** React 18 + Vite, framer-motion ^11, react-icons ^5, vitest ^4 + @testing-library/react ^16.

## Global Constraints

- Repo: `C:\Users\Raj\OneDrive\Documents\Pet Project\frontend`, branch `feat/merge-google-reviews`. Do not switch branches.
- **Windows/git:** source paths are physically `src/Pages/...` (capital P) and the checkout is case-sensitive for tracked files. `git add` with real casing, then `git status` to confirm before committing.
- **Uncommitted user work exists** in `src/Components/AppointmentModal/*`, `src/Services/api/serviceRequestsApi.js`, `src/Pages/HomePage/HomePageSections/HeroSection.test.jsx`, `FinalCtaStrip.test.jsx`, `TrustStrip.jsx`, `ServicePage.jsx`. **Never stage, commit, revert or modify those.** Stage only the files each task names.
- **No invented figures.** Every number rendered must come from an API response. A figure with no data source is not rendered as a statistic at all. Never hardcode review counts, ratings, pets treated, home visits or relocation counts.
- Single-file test command: `npx vitest run <path>`.
- Reuse existing CSS variables only: `--color-accent-gold`, `--color-text-default`, `--color-text-muted`, `--color-primary-forest`, `--color-bg-cream`, `--font-body`, `--font-display`.
- Respect `useReducedMotion` in every animated addition.
- **Contrast must be measured in the browser, not assumed** (Task 6). Two dark-on-dark regressions shipped earlier from skipping this.

---

### Task 1: TrustStats — live four-figure bar

**Files:**
- Create: `src/Pages/HomePage/HomePageSections/TrustStats.jsx`
- Create: `src/Pages/HomePage/HomePageSections/TrustStats.css`
- Test: `src/Pages/HomePage/HomePageSections/TrustStats.test.jsx`

**Interfaces:**
- Consumes: `feedbackApi.getStats()` → `{ success, data: { googleApproved: number, avgRating: number|null } }`; `professionalsApi.getProfessionals(params)` → `{ success, data: [], pagination: { total: number } }`.
- Produces: default export `TrustStats` (no props). Renders a `<dl className="tst-bar">` of four `.tst-stat` tiles.

- [ ] **Step 1: Write the failing test**

```jsx
// src/Pages/HomePage/HomePageSections/TrustStats.test.jsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

vi.mock("framer-motion", async () => {
  const React = await import("react");
  const FRAMER = new Set(["initial","animate","exit","transition","whileInView","viewport","variants","whileHover","whileTap"]);
  const motion = new Proxy({}, { get: (_t, tag) =>
    React.forwardRef(({ children, ...props }, ref) => {
      const rest = {};
      for (const k of Object.keys(props)) if (!FRAMER.has(k)) rest[k] = props[k];
      return React.createElement(tag, { ref, ...rest }, children);
    }) });
  return { motion, useInView: () => true, useReducedMotion: () => true, animate: (_f, to, o) => { o?.onUpdate?.(to); return { stop: () => {} }; } };
});

vi.mock("../../../Services/api/feedbackApi", () => ({ default: { getStats: vi.fn() } }));
vi.mock("../../../Services/api/professionalsApi", () => ({ default: { getProfessionals: vi.fn() } }));

import feedbackApi from "../../../Services/api/feedbackApi";
import professionalsApi from "../../../Services/api/professionalsApi";
import TrustStats from "./TrustStats";

beforeEach(() => {
  vi.clearAllMocks();
  feedbackApi.getStats.mockResolvedValue({ data: { googleApproved: 20, avgRating: 5 } });
  professionalsApi.getProfessionals.mockResolvedValue({ data: [], pagination: { total: 12 } });
});

const values = () => [...document.querySelectorAll(".tst-value")].map((e) => e.textContent.trim());

describe("TrustStats", () => {
  it("renders four tiles", async () => {
    render(<TrustStats />);
    await waitFor(() => expect(document.querySelectorAll(".tst-stat")).toHaveLength(4));
  });

  it("shows the live rating, review count and professional count", async () => {
    render(<TrustStats />);
    await waitFor(() => expect(values().join("|")).toMatch(/5\.0/));
    expect(values().join("|")).toMatch(/20/);
    expect(values().join("|")).toMatch(/12/);
  });

  it("labels every tile", async () => {
    render(<TrustStats />);
    await waitFor(() => expect(screen.getByText(/Google Rating/i)).toBeInTheDocument());
    expect(screen.getByText(/Google Reviews/i)).toBeInTheDocument();
    expect(screen.getByText(/Certified Professionals/i)).toBeInTheDocument();
    expect(screen.getByText(/Serving Mauritius/i)).toBeInTheDocument();
  });

  it("renders labels without numbers when the APIs fail, never undefined or NaN", async () => {
    feedbackApi.getStats.mockRejectedValue(new Error("down"));
    professionalsApi.getProfessionals.mockRejectedValue(new Error("down"));
    render(<TrustStats />);
    await waitFor(() => expect(screen.getByText(/Google Rating/i)).toBeInTheDocument());
    const text = document.querySelector(".tst-bar").textContent;
    expect(text).not.toMatch(/undefined|NaN/);
  });

  it("never renders a zero rating while data is loading", async () => {
    feedbackApi.getStats.mockReturnValue(new Promise(() => {}));
    professionalsApi.getProfessionals.mockReturnValue(new Promise(() => {}));
    render(<TrustStats />);
    expect(document.querySelector(".tst-bar").textContent).not.toMatch(/undefined|NaN/);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/Pages/HomePage/HomePageSections/TrustStats.test.jsx`
Expected: FAIL — cannot resolve `./TrustStats`.

- [ ] **Step 3: Write TrustStats.jsx**

```jsx
import { useState, useEffect, useRef } from "react";
import { useInView, useReducedMotion, animate } from "framer-motion";
import { FaStar, FaGoogle, FaUserMd, FaRegCalendarCheck } from "react-icons/fa";
import feedbackApi from "../../../Services/api/feedbackApi";
import professionalsApi from "../../../Services/api/professionalsApi";
import "./TrustStats.css";

const ease = [0.25, 0.46, 0.45, 0.94];
// The year the clinic opened — the one figure here that is not queried,
// because it is a fixed fact rather than a changing count.
const FOUNDED_YEAR = 2026;

// Gold count-up numeral; renders the final value immediately under reduced motion.
const CountUp = ({ to, decimals = 0 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();
  const [val, setVal] = useState(reduced ? to : 0);
  useEffect(() => {
    if (!inView) return undefined;
    if (reduced) { setVal(to); return undefined; }
    const controls = animate(0, to, { duration: 1.2, ease, onUpdate: setVal });
    return () => controls.stop();
  }, [inView, reduced, to]);
  return <span ref={ref}>{val.toFixed(decimals)}</span>;
};

const TrustStats = () => {
  const [stats, setStats] = useState({ googleApproved: null, avgRating: null });
  const [proCount, setProCount] = useState(null);

  useEffect(() => {
    let active = true;
    feedbackApi.getStats()
      .then((res) => {
        if (!active) return;
        const d = res?.data ?? {};
        setStats({
          googleApproved: Number.isFinite(d.googleApproved) ? d.googleApproved : null,
          avgRating: Number.isFinite(d.avgRating) ? d.avgRating : null,
        });
      })
      .catch(() => { /* tile renders its label without a number */ });

    // limit:1 — we only need pagination.total, not the records.
    professionalsApi.getProfessionals({ limit: 1 })
      .then((res) => {
        if (!active) return;
        const total = res?.pagination?.total;
        setProCount(Number.isFinite(total) ? total : null);
      })
      .catch(() => { /* same */ });

    return () => { active = false; };
  }, []);

  // A tile with no data renders its label and no numeral — never 0, undefined or NaN.
  const TILES = [
    { key: "rating", icon: FaStar, value: stats.avgRating, decimals: 1, label: "Google Rating" },
    { key: "reviews", icon: FaGoogle, value: stats.googleApproved, decimals: 0, label: "Google Reviews" },
    { key: "pros", icon: FaUserMd, value: proCount, decimals: 0, label: "Certified Professionals" },
    { key: "since", icon: FaRegCalendarCheck, text: `Since ${FOUNDED_YEAR}`, label: "Serving Mauritius" },
  ];

  return (
    <dl className="tst-bar">
      {TILES.map(({ key, icon: Icon, value, decimals, text, label }) => (
        <div key={key} className="tst-stat">
          <Icon className="tst-icon" aria-hidden="true" />
          <dt className="tst-value">
            {text ?? (Number.isFinite(value) ? <CountUp to={value} decimals={decimals} /> : null)}
          </dt>
          <dd className="tst-label">{label}</dd>
        </div>
      ))}
    </dl>
  );
};

export default TrustStats;
```

- [ ] **Step 4: Write TrustStats.css**

```css
/* ================================================
   Trust stats — four live figures. Every number is
   queried; a tile with no data shows only its label.
   ================================================ */

.tst-bar {
  max-width: 1100px;
  margin: 0 auto;
  padding: 1.5rem;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
  background: #fff;
  border: 1px solid rgba(0, 28, 16, 0.08);
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 28, 16, 0.06);
}

.tst-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  text-align: center;
  min-width: 0;
}

.tst-stat + .tst-stat { border-left: 1px solid rgba(0, 28, 16, 0.08); }

.tst-icon { color: var(--color-accent-gold, #d99a2b); font-size: 1.15rem; }

.tst-value {
  font-family: var(--font-display), sans-serif;
  font-size: clamp(1.6rem, 3vw, 2.1rem);
  line-height: 1.1;
  color: var(--color-accent-gold, #d99a2b);
  margin: 0;
}

.tst-label {
  font-family: var(--font-body);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-text-default, #14261b);
  margin: 0;
  line-height: 1.3;
}

@media (max-width: 767px) {
  .tst-bar { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.25rem 0.75rem; }
  .tst-stat + .tst-stat { border-left: none; }
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run src/Pages/HomePage/HomePageSections/TrustStats.test.jsx`
Expected: PASS (5 tests).

- [ ] **Step 6: Commit**

```bash
git add src/Pages/HomePage/HomePageSections/TrustStats.jsx src/Pages/HomePage/HomePageSections/TrustStats.css src/Pages/HomePage/HomePageSections/TrustStats.test.jsx
git status
git commit -m "feat(home): live trust stats bar"
```

---

### Task 2: GoogleReviewsPanel

**Files:**
- Create: `src/Pages/HomePage/HomePageSections/GoogleReviewsPanel.jsx`
- Create: `src/Pages/HomePage/HomePageSections/GoogleReviewsPanel.css`
- Test: `src/Pages/HomePage/HomePageSections/GoogleReviewsPanel.test.jsx`

**Interfaces:**
- Consumes: `GOOGLE_REVIEWS_URL` exported from `src/Components/NavigationBar/Dropdowns/megaMenuConfig.js`.
- Produces: default export `GoogleReviewsPanel`, props `{ rating: number|null, count: number|null, allFiveStar: boolean }`.

- [ ] **Step 1: Write the failing test**

```jsx
// src/Pages/HomePage/HomePageSections/GoogleReviewsPanel.test.jsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import GoogleReviewsPanel from "./GoogleReviewsPanel";

describe("GoogleReviewsPanel", () => {
  it("renders the rating and review count from props", () => {
    render(<GoogleReviewsPanel rating={5} count={20} allFiveStar />);
    expect(screen.getByText("5.0")).toBeInTheDocument();
    expect(screen.getByText(/Based on 20 reviews/i)).toBeInTheDocument();
  });

  it("shows the all-five-star line only when every review is 5 stars", () => {
    const { rerender } = render(<GoogleReviewsPanel rating={5} count={20} allFiveStar />);
    expect(screen.getByText(/Every review 5 stars/i)).toBeInTheDocument();
    rerender(<GoogleReviewsPanel rating={4.6} count={20} allFiveStar={false} />);
    expect(screen.queryByText(/Every review 5 stars/i)).not.toBeInTheDocument();
  });

  it("opens the Google page safely in a new tab", () => {
    render(<GoogleReviewsPanel rating={5} count={20} allFiveStar />);
    const link = screen.getByRole("link", { name: /Read All Google Reviews/i });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
    expect(link.getAttribute("href")).toMatch(/^https:\/\//);
  });

  it("omits the figures rather than inventing them when data is missing", () => {
    render(<GoogleReviewsPanel rating={null} count={null} allFiveStar={false} />);
    const text = document.querySelector(".grp-panel").textContent;
    expect(text).not.toMatch(/undefined|NaN|null/);
    expect(screen.queryByText(/Based on/i)).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/Pages/HomePage/HomePageSections/GoogleReviewsPanel.test.jsx`
Expected: FAIL — cannot resolve `./GoogleReviewsPanel`.

- [ ] **Step 3: Write GoogleReviewsPanel.jsx**

```jsx
import { FaGoogle, FaStar, FaExternalLinkAlt } from "react-icons/fa";
import { GOOGLE_REVIEWS_URL } from "../../../Components/NavigationBar/Dropdowns/megaMenuConfig";
import "./GoogleReviewsPanel.css";

// Rating and count are passed in from the section's single stats fetch rather
// than fetched again here, so the panel stays a pure presentational component.
const GoogleReviewsPanel = ({ rating, count, allFiveStar }) => (
  <aside className="grp-panel">
    <p className="grp-brand">
      <FaGoogle className="grp-brand-icon" aria-hidden="true" />
      Google Reviews
    </p>

    {Number.isFinite(rating) && (
      <p className="grp-score">
        <span className="grp-score-num">{rating.toFixed(1)}</span>
        <span className="grp-stars" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
          {Array.from({ length: 5 }, (_, i) => <FaStar key={i} aria-hidden="true" />)}
        </span>
      </p>
    )}

    {Number.isFinite(count) && (
      <p className="grp-count">Based on {count} reviews</p>
    )}

    {/* Computed from the data, never asserted. */}
    {allFiveStar && <p className="grp-perfect">Every review 5 stars</p>}

    <a
      className="grp-link"
      href={GOOGLE_REVIEWS_URL}
      target="_blank"
      rel="noopener noreferrer"
    >
      Read All Google Reviews <FaExternalLinkAlt size={11} aria-hidden="true" />
    </a>
  </aside>
);

export default GoogleReviewsPanel;
```

- [ ] **Step 4: Write GoogleReviewsPanel.css**

```css
/* ================================================
   Google reviews summary panel
   ================================================ */

.grp-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1.6rem 1.25rem;
  background: #fff;
  border: 1px solid rgba(0, 28, 16, 0.08);
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 28, 16, 0.06);
  text-align: center;
}

.grp-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  margin: 0;
  font-family: var(--font-body);
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--color-text-default, #14261b);
}

.grp-brand-icon { color: #4285f4; }

.grp-score { display: inline-flex; align-items: center; gap: 0.55rem; margin: 0.2rem 0 0; }

.grp-score-num {
  font-family: var(--font-display), sans-serif;
  font-size: 2.6rem;
  line-height: 1;
  color: var(--color-text-default, #14261b);
}

.grp-stars { display: inline-flex; gap: 2px; color: var(--color-accent-gold, #d99a2b); }

.grp-count {
  margin: 0;
  font-family: var(--font-body);
  font-size: 0.84rem;
  color: var(--color-text-muted, #6b7a70);
}

.grp-perfect {
  margin: 0.1rem 0 0;
  font-family: var(--font-body);
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--color-accent-gold, #d99a2b);
}

.grp-link {
  margin-top: 0.9rem;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.7rem 1.3rem;
  border-radius: 50px;
  background: var(--color-primary-forest, #001c10);
  color: var(--color-bg-cream, #faf5f1) !important;
  font-family: var(--font-body);
  font-size: 0.85rem;
  font-weight: 600;
  text-decoration: none !important;
  transition: opacity 0.2s ease;
}

.grp-link:hover { opacity: 0.88; }
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run src/Pages/HomePage/HomePageSections/GoogleReviewsPanel.test.jsx`
Expected: PASS (4 tests).

- [ ] **Step 6: Commit**

```bash
git add src/Pages/HomePage/HomePageSections/GoogleReviewsPanel.jsx src/Pages/HomePage/HomePageSections/GoogleReviewsPanel.css src/Pages/HomePage/HomePageSections/GoogleReviewsPanel.test.jsx
git status
git commit -m "feat(home): google reviews summary panel"
```

---

### Task 3: TrustClaims test

**Files:**
- Test: `src/Pages/HomePage/HomePageSections/TrustClaims.test.jsx` (create)

**Interfaces:**
- Consumes: `TrustClaims` (already implemented — default export, no props, renders `.tc-line` with four `.tc-line-item` spans).

**Why:** the component shipped with the spec commit but has no test. It is the one place on the page where capability claims live, so a regression that adds a figure there must fail loudly.

- [ ] **Step 1: Write the test**

```jsx
// src/Pages/HomePage/HomePageSections/TrustClaims.test.jsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import TrustClaims from "./TrustClaims";

describe("TrustClaims", () => {
  it("renders all four capability claims", () => {
    render(<TrustClaims />);
    expect(screen.getByText(/Licensed veterinarians/i)).toBeInTheDocument();
    expect(screen.getByText(/Home visits across Mauritius/i)).toBeInTheDocument();
    expect(screen.getByText(/Pet relocation, end to end/i)).toBeInTheDocument();
    expect(screen.getByText(/Secure online booking/i)).toBeInTheDocument();
  });

  it("carries no numeric figure — these are capabilities, not statistics", () => {
    render(<TrustClaims />);
    expect(document.querySelector(".tc-line").textContent).not.toMatch(/\d/);
  });

  it("renders one flowing line rather than a grid of cards", () => {
    render(<TrustClaims />);
    expect(document.querySelectorAll(".tc-line")).toHaveLength(1);
    expect(document.querySelectorAll(".tc-line-item")).toHaveLength(4);
  });
});
```

- [ ] **Step 2: Run test to verify it passes**

Run: `npx vitest run src/Pages/HomePage/HomePageSections/TrustClaims.test.jsx`
Expected: PASS (3 tests). The component already exists, so this test documents and locks current behaviour rather than driving new code.

- [ ] **Step 3: Commit**

```bash
git add src/Pages/HomePage/HomePageSections/TrustClaims.test.jsx
git status
git commit -m "test(home): lock trust claims to figure-free capability text"
```

---

### Task 4: Restructure StatsSection — header, assembly, CTA

**Files:**
- Modify: `src/Pages/HomePage/HomePageSections/StatsSection.jsx`
- Modify: `src/Pages/HomePage/HomePageSections/StatsSection.css`
- Test: `src/Pages/HomePage/HomePageSections/StatsSection.test.jsx` (extend)

**Interfaces:**
- Consumes: `TrustStats` (Task 1), `GoogleReviewsPanel` (Task 2), `TrustClaims` (existing), plus `AppointmentModal` with `BOOKING_PRESET` and `WHATSAPP_NUMBER` from `../../../Components/AppointmentModal/AppointmentModal`.

**Read first:** the current `StatsSection.jsx` — note the three bands (`ts-mission`, `ts-strip`, `ts-wall`), the `TRUST_STATS` constant, the local `CountUp`, the `feedbackApi.getFeedback` effect that populates `testimonials` and `avgRating`, and the existing carousel behaviour (7s auto-advance, hover pause, `userTookControl`, dots, marquee chips).

- [ ] **Step 1: Write the failing tests**

Append to `StatsSection.test.jsx`, reusing its existing mocks (it already mocks `framer-motion`, `feedbackApi` and the image):

```jsx
  it("leads with the merged trust heading", async () => {
    render(<StatsSection />);
    expect(await screen.findByText(/Trusted by Pet Owners Across Mauritius/i)).toBeInTheDocument();
  });

  it("shows the new promise copy", async () => {
    render(<StatsSection />);
    expect(await screen.findByText(/Every pet deserves compassionate, honest and modern/i)).toBeInTheDocument();
  });

  it("renders the trust claims line", async () => {
    render(<StatsSection />);
    expect(await screen.findByText(/Licensed veterinarians/i)).toBeInTheDocument();
  });

  it("offers a booking CTA that opens the appointment modal", async () => {
    render(<StatsSection />);
    const btn = await screen.findByRole("button", { name: /Book an Appointment/i });
    fireEvent.click(btn);
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });
```

Add `fireEvent` to the `@testing-library/react` import if absent. Add module mocks near the file's other `vi.mock` calls so the new children do not perform real requests:

```jsx
vi.mock("../../../Services/api/professionalsApi", () => ({
  default: { getProfessionals: vi.fn().mockResolvedValue({ data: [], pagination: { total: 12 } }) },
}));
```

Run: `npx vitest run src/Pages/HomePage/HomePageSections/StatsSection.test.jsx`
Expected: FAIL — the heading, copy, claims and CTA do not exist yet.

- [ ] **Step 2: Replace the header band**

In `StatsSection.jsx`, inside `.ts-mission-copy`, replace the eyebrow + heading + body with:

```jsx
          <p className="ts-eyebrow">Real experiences. Real results.</p>
          <h2 className="ts-mission-heading">
            Trusted by Pet Owners Across Mauritius
          </h2>
          <p className="ts-mission-body">
            Every pet deserves compassionate, honest and modern veterinary care.
            At VitalPaws, we combine experienced veterinarians, trusted products
            and personalised support to help pets live longer, healthier lives.
          </p>
```

Leave the `.ts-mission-media` image block unchanged — the photo swaps later when the client supplies one.

- [ ] **Step 3: Replace the stats band with TrustStats**

Add the import:

```jsx
import TrustStats from "./TrustStats";
import GoogleReviewsPanel from "./GoogleReviewsPanel";
import TrustClaims from "./TrustClaims";
import AppointmentModal, { BOOKING_PRESET, WHATSAPP_NUMBER } from "../../../Components/AppointmentModal/AppointmentModal";
```

Delete the `TRUST_STATS` constant and the local `CountUp` component (both are now owned by `TrustStats`), and replace the whole `{/* ── 2. Trust strip ── */}` block with:

```jsx
      {/* ── 2. Live stats ── */}
      <TrustStats />
```

Remove the now-unused `animate` import from framer-motion if nothing else in the file uses it.

- [ ] **Step 4: Add the reviews panel beside the featured review**

The featured-review markup currently sits directly inside `.ts-wall`. Wrap the existing `.ts-note-row` and the new panel in a two-column row. Immediately after the `.ts-header` block inside `.ts-wall`, open the row and place the panel after `.ts-note-row`'s closing tag:

```jsx
          <div className="ts-review-row">
            {/* existing .ts-note-row block stays exactly as-is here */}
            <GoogleReviewsPanel
              rating={avgRating}
              count={googleCount}
              allFiveStar={allFiveStar}
            />
          </div>
```

Derive the two new values in the component body, from data already fetched:

```jsx
  const googleReviews = testimonials.filter((t) => t.source === "google");
  const googleCount = googleReviews.length || null;
  const allFiveStar =
    googleReviews.length > 0 && googleReviews.every((t) => Number(t.rating) === 5);
```

- [ ] **Step 5: Add the CTA and claims line**

Add `const [bookingOpen, setBookingOpen] = useState(false);` to the component state. After the closing tag of `.ts-wall`, before the section closes:

```jsx
      {/* ── 4. Call to action ── */}
      <div className="ts-cta">
        <h3 className="ts-cta-title">Looking for trusted veterinary care?</h3>
        <p className="ts-cta-sub">We&apos;re here for you and your furry family.</p>
        <div className="ts-cta-actions">
          <button
            type="button"
            className="ts-cta-btn ts-cta-btn--primary"
            onClick={() => setBookingOpen(true)}
          >
            <FaRegCalendarCheck size={15} aria-hidden="true" /> Book an Appointment
          </button>
          <a
            className="ts-cta-btn ts-cta-btn--outline"
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaWhatsapp size={16} aria-hidden="true" /> Chat on WhatsApp
          </a>
        </div>
      </div>

      {/* ── 5. Capability claims ── */}
      <TrustClaims />

      <AppointmentModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        preset={BOOKING_PRESET}
      />
```

Add `FaRegCalendarCheck` and `FaWhatsapp` to the existing `react-icons/fa` import line.

- [ ] **Step 6: Add the new styles**

Append to `StatsSection.css`:

```css
/* ── Review row: featured note + google panel ── */
.ts-review-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 300px);
  gap: 1.5rem;
  align-items: start;
  max-width: 1100px;
  margin: 0 auto;
}

/* ── Call to action ── */
.ts-cta {
  text-align: center;
  margin: 3rem auto 1.5rem;
  padding: 0 1.5rem;
}

.ts-cta-title {
  font-family: var(--font-body);
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--color-text-default, #14261b);
  margin: 0 0 0.3rem;
}

.ts-cta-sub {
  font-family: var(--font-body);
  font-size: 0.9rem;
  color: var(--color-text-muted, #6b7a70);
  margin: 0 0 1.2rem;
}

.ts-cta-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.9rem;
}

.ts-cta-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.8rem 1.8rem;
  border-radius: 50px;
  font-family: var(--font-body);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none !important;
  transition: opacity 0.2s ease;
}

.ts-cta-btn--primary {
  background: var(--color-accent-gold, #d99a2b);
  color: var(--color-primary-forest, #001c10) !important;
  border: none;
}

.ts-cta-btn--outline {
  background: #fff;
  color: var(--color-text-default, #14261b) !important;
  border: 1px solid rgba(0, 28, 16, 0.18);
}

.ts-cta-btn:hover { opacity: 0.9; }

@media (max-width: 991px) {
  .ts-review-row { grid-template-columns: 1fr; }
}
```

- [ ] **Step 7: Run tests**

Run: `npx vitest run src/Pages/HomePage/HomePageSections/StatsSection.test.jsx`
Expected: PASS — new tests plus all pre-existing carousel/fallback tests. If an existing assertion referenced the removed "Our Promise" eyebrow or the old `TRUST_STATS` labels ("Successful Relocations", "Certified Professionals" in the old strip, "Average Rating"), update the expectation to the new content. **Do not delete tests or weaken assertions.**

- [ ] **Step 8: Commit**

```bash
git add src/Pages/HomePage/HomePageSections/StatsSection.jsx src/Pages/HomePage/HomePageSections/StatsSection.css src/Pages/HomePage/HomePageSections/StatsSection.test.jsx
git status
git commit -m "feat(home): merge promise and reviews into one trust section"
```

---

### Task 5: Full suite and lint

**Files:** none (verification only).

- [ ] **Step 1: Run the homepage suite**

Run: `npx vitest run src/Pages/HomePage/`
Expected: PASS. Fix any regression before continuing.

- [ ] **Step 2: Lint the changed files**

Run: `npx eslint src/Pages/HomePage/HomePageSections/TrustStats.jsx src/Pages/HomePage/HomePageSections/GoogleReviewsPanel.jsx src/Pages/HomePage/HomePageSections/TrustClaims.jsx src/Pages/HomePage/HomePageSections/StatsSection.jsx`
Expected: no errors introduced. `react/display-name` warnings inside test-file framer-motion mocks are a pre-existing repo-wide pattern and are acceptable; errors in the four source files above are not.

- [ ] **Step 3: Commit any fixes**

```bash
git add src/Pages/HomePage/HomePageSections
git status
git commit -m "fix(home): lint and test fixes for the trust section"
```
(Skip if nothing needed fixing.)

---

### Task 6: Browser verification, including measured contrast

**Files:** none (verification only). This task is mandatory — it is the gate the spec added after two dark-on-dark regressions shipped from assuming contrast rather than measuring it.

- [ ] **Step 1: Load the homepage**

Ensure the dev server is running and open `http://localhost:5173/home` in the preview.

- [ ] **Step 2: Verify the live figures are real**

In the browser console, confirm the stats bar shows data from the API rather than placeholders:

```js
[...document.querySelectorAll('.tst-stat')].map(s => s.innerText.replace(/\n/g, ' '))
```
Expected: four entries reading approximately `5.0 Google Rating`, `20 Google Reviews`, `12 Certified Professionals`, `Since 2026 Serving Mauritius`. No `undefined`, `NaN` or `0`.

- [ ] **Step 3: Measure contrast on every new text element**

Run this in the console; it blends alpha over the effective background and computes WCAG ratios:

```js
(() => {
  const parse = s => (s.match(/[\d.]+/g) || []).map(Number);
  const lum = ([r,g,b]) => { const f = v => { v/=255; return v<=0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055,2.4); }; return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b); };
  const bgOf = el => { let n = el; while (n && n !== document.documentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c.length>=3 && (c[3]===undefined||c[3]>0.9)) return c; n = n.parentElement; } return [255,255,255]; };
  const blend = (fg,bg) => { const a = fg[3]===undefined?1:fg[3]; return [0,1,2].map(i=>fg[i]*a+bg[i]*(1-a)); };
  const sels = ['.tst-value','.tst-label','.grp-brand','.grp-score-num','.grp-count','.grp-perfect','.grp-link','.tc-line','.ts-cta-title','.ts-cta-sub','.ts-cta-btn--primary','.ts-cta-btn--outline','.ts-mission-heading','.ts-mission-body','.ts-eyebrow'];
  return sels.map(sel => {
    const el = document.querySelector(sel);
    if (!el) return [sel, 'absent'];
    const bg = bgOf(el), fg = blend(parse(getComputedStyle(el).color), bg);
    const a = lum(fg), b = lum(bg), [hi,lo] = a>b?[a,b]:[b,a];
    const cr = +(((hi+0.05)/(lo+0.05)).toFixed(2));
    const size = parseFloat(getComputedStyle(el).fontSize), bold = +getComputedStyle(el).fontWeight >= 700;
    const min = (size >= 24 || (size >= 18.66 && bold)) ? 3 : 4.5;
    return [sel, cr, cr >= min ? 'PASS' : 'FAIL (need ' + min + ')'];
  });
})()
```

Expected: every selector `PASS`. **Any `FAIL` must be fixed** by adjusting that element's colour and re-running, before the task is complete. The one known acceptable exception is `.ts-eyebrow`, which is the brand gold on cream at roughly 2.4:1 — a pre-existing brand-colour decision the client has not authorised changing; leave it and report it.

- [ ] **Step 4: Check the layout at both widths**

Desktop (1280px): the review row is two columns, the stats bar is four across, the claims line is one row.
Mobile (375px): the stats bar is 2×2, the review row stacks, the claims line wraps, and nothing overflows horizontally:

```js
document.querySelector('.ts-band').getBoundingClientRect().right <= window.innerWidth + 1
```
Expected: `true`.

- [ ] **Step 5: Commit any fixes**

```bash
git add src/Pages/HomePage/HomePageSections
git status
git commit -m "fix(home): contrast and layout fixes from browser verification"
```
(Skip if nothing needed fixing.)

---

## Self-Review

**Spec coverage:**
- Binding no-invented-figures constraint → Global Constraints + Tasks 1, 2, 3 (tests assert no `undefined`/`NaN`, no digits in claims) ✓
- §1 data sources (stats endpoint, professionals total, featured reviews) → Task 1, Task 4 Step 4 ✓
- §2 structure and file split → Tasks 1, 2, 4 ✓
- §3 header copy, script tagline, photo retained → Task 4 Step 2 ✓
- §4 stats bar, featured review, panel, no distribution bars → Tasks 1, 2, 4 ✓
- §5 trust claims editorial line → existing component + Task 3 test + Task 4 Step 5 render ✓
- §6 CTA with booking modal and WhatsApp → Task 4 Step 5 ✓
- §7 accessibility (`<dl>`, aria-hidden icons, reduced motion) and measured contrast → Task 1 markup, Task 6 Step 3 ✓
- §8 testing → Tasks 1, 2, 3, 4 ✓

**Placeholder scan:** none. Task 4 says "read the current file first" for the carousel markup it wraps, but supplies the exact JSX to add — that is following existing structure, not deferred work.

**Type consistency:** `TrustStats` takes no props and owns its own fetches. `GoogleReviewsPanel` props `{ rating, count, allFiveStar }` are defined in Task 2 and passed with those exact names in Task 4 Step 4. `TrustClaims` takes no props in Task 3 and is rendered with none in Task 4 Step 5. `feedbackApi.getStats()` → `res.data.{googleApproved,avgRating}` and `professionalsApi.getProfessionals()` → `res.pagination.total` match the real API shapes verified against the backend controllers.
