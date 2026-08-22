# Homepage Trust Section (Our Promise + Client Reviews merged) — Design

**Date:** 2026-08-20
**Repo:** frontend (backend already provides the data)
**Branch:** `feat/merge-google-reviews`
**Source:** client doc *"Trust Builder.docx"* + its mockup image
**Scope:** One homepage section. No new backend endpoints — consumes existing APIs.

## Goal

Merge "Our Promise" and "What Our Clients Say" into a single trust section: new heading and copy, a live stats bar, a featured Google review carousel, a Google reviews summary panel, a booking CTA, and a trust-claims line — with every figure drawn from real data.

## Binding constraint: no invented figures

The mockup specifies **1,200+ Pets Treated, 250+ Home Visits, 120+ Pet Relocations, 4.9/5 from 286 reviews, Trusted by 1000+ Pet Parents**. None of these are true. Production holds 20 Google reviews (all 5-star), 12 professionals, and zero appointment or pet records. The doc itself concedes the numbers are aspirational — "Even if some start at smaller numbers, they'll grow over time."

A fabricated Google review count is uniquely damaging here: it sits beside a "Read All Google Reviews" link, so any visitor can verify it in one click and find 20. Publishing false review counts also runs into consumer-protection rules on misleading advertising, and Google's policies on misrepresenting review data.

**Therefore: every number in this section is queried live, and any figure without data behind it is expressed as a capability claim carrying no number.** Confirmed with the client.

## 1. Data sources

| Figure | Source | Value today |
|---|---|---|
| Google rating | `GET /feedback/stats` → `avgRating` | 5.0 |
| Google review count | `GET /feedback/stats` → `googleApproved` | 20 |
| Certified professionals | `GET /professionals` result length | 12 |
| Since 2026 | static constant | 2026 |
| Featured reviews | `GET /feedback?limit=12` (google-source badged) | 20 real reviews |

Pets treated, home visits and relocations have **no data source** and are therefore **not rendered as statistics**. They appear only as unnumbered claims in the trust line (section 5).

`/feedback/stats` already exists (built earlier this session). No backend work required.

## 2. Structure

`StatsSection.jsx` already contains both halves as three bands (`ts-mission`, `ts-strip`, `ts-wall`), so this is a restructure of one component, not a merge of two files.

```
+----------------------------------------------------------+
|              -- paw --                                    |
|  TRUSTED BY PET OWNERS ACROSS MAURITIUS  |   [photo]      |
|  Real experiences. Real results.  (gold script)           |
|  Every pet deserves compassionate, honest and modern...    |
+----------------------------------------------------------+
|   * 5.0        20          12        Since 2026           |
|   Google     Google     Certified    Serving              |
|   Rating     Reviews  Professionals  Mauritius            |
+----------------------------+-----------------------------+
|  FEATURED REVIEW           |   G  Google Reviews          |
|  polaroid + stars + quote  |   5.0 *****                  |
|  - Author, Verified        |   Based on 20 reviews        |
|  <-  o o o o  ->           |   Every review 5 stars       |
|                            |   [Read All Google Reviews]  |
+----------------------------------------------------------+
|  Looking for trusted veterinary care?                     |
|  [Book an Appointment]   [Chat on WhatsApp]               |
+----------------------------------------------------------+
|  Licensed veterinarians (paw) Home visits across Maur...   |
+----------------------------------------------------------+
```

**Files**
- Modify: `StatsSection.jsx` / `StatsSection.css` — header, stats bar, review/panel row, CTA.
- Create: `TrustStats.jsx` + `.css` — the live four-figure bar.
- Create: `GoogleReviewsPanel.jsx` + `.css` — rating summary and outbound link.
- Already created: `TrustClaims.jsx` / `.css` — the claims line (section 5).

Splitting the bar and panel out keeps `StatsSection` readable; it is already long.

## 3. Header

- Heading: `Trusted by Pet Owners Across Mauritius` (replaces the "Our Promise" eyebrow and mission heading).
- Gold script tagline: `Real experiences. Real results.` — reuses the existing `ts-script` treatment.
- Body: "Every pet deserves compassionate, honest and modern veterinary care. At VitalPaws, we combine experienced veterinarians, trusted products and personalised support to help pets live longer, healthier lives."
- Photo: keeps `vet-with-dog.jpg` for now. The doc asks for a real clinic photo or Dr Karina with a patient; swapping it is a one-line change when the client supplies one.

## 4. Stats bar and reviews

**TrustStats** — four tiles, each icon + value + label, values animated with the existing `CountUp`. Fetches `/feedback/stats` and the professionals list on mount. A tile whose data fails to load renders its label without a number rather than a zero or a placeholder.

**Featured review** — keeps the existing polaroid/quote/carousel behaviour (7s auto-advance, hover pause, user-control lock, `useReducedMotion`). Adds a "Verified Google Review" marker for items where `source === "google"`.

**GoogleReviewsPanel** — Google mark, large rating, five stars, `Based on N reviews`, and the line **"Every review 5 stars"** when every approved review is 5-star (computed from the data, not asserted). Links out to the public Google page in a new tab.

**No rating-distribution bars.** With 20 reviews all at 5-star, the breakdown renders one full bar and four empty ones, which reads as broken. The computed "Every review 5 stars" line carries the same information and is a stronger claim. If the distribution ever diversifies, the bars can return.

## 5. Trust claims (replacing the "too ChatGPT" strip)

The mockup's badge strip — five evenly weighted icon+label pairs on a dark bar, separated by hairlines — is the visual signature of generated landing pages. The client flagged it; the fix is to stop treating the claims as a component grid.

Chosen treatment (**variant A**, selected from three rendered live in the browser): a single centred typographic line, claims separated by small gold paw glyphs, with no cards, no boxes and no per-claim icons:

`Licensed veterinarians (paw) Home visits across Mauritius (paw) Pet relocation, end to end (paw) Secure online booking`

This reuses the paw motif already present in section headers and matches the site's editorial voice. It wraps to multiple lines on narrow screens.

Each claim is a capability that is true today and carries no figure — which is also how "home visits" and "pet relocation" survive without inventing volume numbers.

## 6. CTA

- Prompt: `Looking for trusted veterinary care?` with sub-line `We're here for you and your furry family.`
- **Book an Appointment** — opens the existing `BOOKING_PRESET` appointment modal.
- **Chat on WhatsApp** — `wa.me` link to the clinic number, new tab.

## 7. Accessibility and motion

- Stats bar is a `<dl>`; each tile is `<dt>` value and `<dd>` label.
- Decorative icons and paw glyphs are `aria-hidden`; text labels carry the meaning.
- Carousel controls keep accessible names; the live region announces the featured review.
- All animation respects `useReducedMotion`.
- **Contrast is verified against the rendered background, not assumed.** This section spans cream and white areas; every new text colour must clear WCAG AA (4.5:1 body, 3:1 large) measured in the browser. Two dark-on-dark regressions shipped earlier this session from skipping this check.

## 8. Testing

`TrustStats.test.jsx` — renders four tiles from mocked API data; a failed stats call renders labels without numbers; no tile ever shows `undefined` or `NaN`.

`GoogleReviewsPanel.test.jsx` — renders rating and review count from props; shows "Every review 5 stars" only when all reviews are 5-star; the outbound link carries `target="_blank"` and `rel="noopener noreferrer"`.

`TrustClaims.test.jsx` — renders all four claims; contains no numeric figure.

`StatsSection.test.jsx` — extend: the new heading renders; the CTA opens the booking modal; existing carousel tests keep passing.

## 9. Out of scope

- Invented statistics of any kind (see the binding constraint).
- Rating-distribution bars (section 4).
- New photography — the current photo stands until the client supplies one.
- Backend changes — `/feedback/stats` and the professionals endpoint already exist.
