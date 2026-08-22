# Homepage Pet Relocation Band — Rewrite Design

**Date:** 2026-08-20
**Repo:** frontend
**Branch:** `feat/merge-google-reviews`
**Source:** client doc *"Pet Relocation Section - Homepage (5).docx"* (9 numbered changes)
**Scope:** Frontend only. One homepage section. No backend, no API, no new assets.

## Goal

Rewrite the homepage Pet Relocation band (`PetTravelBand`) from a feature list into a benefit-led, trust-building section: new headline and subheading, benefits instead of features, trust indicators, a premium image treatment, a lower-commitment CTA, and a 5-step journey timeline that shows there is a managed process.

## Interpretation of the brief

Two points in the doc needed a decision before implementing:

1. **Doc item #9** ("Your relocation journey continues inside your VitalPaws account, where you can track documents, appointments, and updates in one place") is a **metaphor for UI/UX continuity, not a product claim.** Taken literally it would advertise document/appointment tracking that does not exist — "Pet Travel Applications" is currently a *Coming soon* placeholder in the account menu. Confirmed with the client: #9 is satisfied by the **journey timeline** (#8), which conveys "there is a system managing this" visually. **No copy asserting account tracking is added.**

2. **Emoji in the doc (🌍 📞 ⭐ ✅ ✔ ① ② ③) are shorthand**, not literal design. They render inconsistently across platforms and clash with the site's existing icon language. All are implemented as `react-icons` / styled elements in `var(--color-accent-gold)`. Timeline numerals are styled circles, not `①` glyphs, which depend on font support.

---

## 1. Structure

Split into two components so neither file carries too much:

- **Modify:** `src/Pages/HomePage/HomePageSections/PetTravelBand/PetTravelBand.jsx` — copy column + image column (with stamp overlay).
- **Create:** `src/Pages/HomePage/HomePageSections/PetTravelBand/JourneyTimeline.jsx` — the full-width 5-step band. Self-contained, independently testable, no props.
- **Modify:** `PetTravelBand.css` — new styles for benefits, trust row, promise, stamp, glow.
- **Create:** `JourneyTimeline.css`.

Content lives as module-level constants (`BENEFITS`, `TRUST_STATS`, `JOURNEY_STEPS`), matching the existing `POINTS` pattern in this file.

## 2. Layout

```
┌───────────────────────────┬─────────────────┐
│ Moving Abroad With Your   │                 │
│ Pet? We've Got Everything │   [ image  +    │
│ Covered.                  │     passport    │
│ <subheading>              │     stamp ]     │
│ ✓ No confusing paperwork  │                 │
│ ✓ Every entry requirement │                 │
│ ✓ One dedicated team      │                 │
│ 🌍 Countries · 📞 Support · ⭐ Trusted      │
│ ✔ No obligation consultation                │
│ [ Start Your Pet Relocation ]               │
└───────────────────────────┴─────────────────┘
├──────────────── Your Journey ───────────────┤
│ ①──────②──────③──────④──────⑤              │
│ Consultation Documents Vet Flight Arrival   │
```

The existing two-column flex (`.ptb-inner`) is unchanged; the timeline is a **sibling band below it**, full width. On mobile the columns stack (existing `column-reverse` behaviour retained) and the timeline runs vertically with the connector down the left.

## 3. Copy (verbatim from the doc)

**Headline:** `Moving Abroad With Your Pet? We've Got Everything Covered.`

**Subheading:** `Whether you're leaving Mauritius or bringing your pet home, VitalPaws manages every step—from paperwork to arrival.` (em dash, no spaces, as written)

**BENEFITS** (replacing the three feature `POINTS`):
1. `No confusing paperwork.`
2. `We ensure your pet meets every country's entry requirement.`
3. `One dedicated team from start to finish.`

**TRUST_STATS** (icon + label; deliberately unquantified — no figures to substantiate):
| Icon | Label |
|---|---|
| `FaGlobeAfrica` | Multiple Countries Served |
| `FaHeadset` | Dedicated Support Throughout |
| `FaStar` | Trusted by Pet Parents |

**Promise line** (directly above the button): `No obligation consultation`, prefixed with a gold `FaCheck`.

**CTA:** `Start Your Pet Relocation` — unchanged behaviour, still `navigate("/import-export-service")`.

**JOURNEY_STEPS:** `Consultation` · `Documents` · `Veterinary Checks` · `Flight Preparation` · `Safe Arrival`, under the heading `Your Journey`.

## 4. Journey timeline

- Five steps, each a gold numbered circle (1–5) above its label.
- A connector line runs between circles on desktop; vertically down the left on mobile.
- Steps reveal in sequence on scroll (`useInView`, ~80ms stagger). Under `useReducedMotion` they render immediately with no stagger — existing repo convention.
- Purely presentational: no links, no interaction. It communicates process, nothing more.

## 5. Image treatment

- **Stamp:** an absolutely-positioned badge on the image's lower-left, rotated ~-12°, semi-transparent, dashed double border, muted ink colour, reading `✓ APPROVED` over `MAURITIUS → UK` with a small paw mark. ~120px wide so it reads as a detail rather than a sticker. Built in CSS + the existing `FaPaw` icon — **no new image assets, no photo compositing**.
- **Glow:** soft gold outer glow plus a warmer shadow on the image frame, for the "premium" feel the doc asks for.
- The stamp is decorative: `aria-hidden="true"`. The photo keeps its existing descriptive `alt`.
- Stamp hidden below 575px where the image shrinks and it would crowd the photo.

## 6. Accessibility & motion

- Timeline is a `<ol>` so the sequence is conveyed structurally, not just visually.
- Trust-stat and benefit icons are `aria-hidden`; their text labels carry the meaning.
- All new animation respects `useReducedMotion`.
- Colour: reuse `--color-accent-gold`, `--color-text-default`, `--color-text-muted`. No new colour literals except the stamp's muted ink tone.

## 7. Testing

`JourneyTimeline.test.jsx`
- renders the heading and all five step labels in document order
- renders as an ordered list

`PetTravelBand.test.jsx`
- new headline, subheading and CTA label render
- all three benefits render
- all three trust stats render
- the promise line renders
- CTA click navigates to `/import-export-service`
- the stamp is `aria-hidden` and the photo retains a non-empty `alt`

## 8. Out of scope

- Photo compositing / new photography — the stamp is a CSS overlay on the existing image.
- Any account-tracking feature or copy implying one (see Interpretation #1).
- The Pet Travel *page* (`/import-export-service`) — this spec covers only the homepage band.
- Quantified trust figures (e.g. "37 countries") — none are substantiated, so none are invented.
