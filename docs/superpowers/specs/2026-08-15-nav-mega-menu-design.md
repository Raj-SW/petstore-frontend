# Navigation Restructure + Mega Menus — Design

**Date:** 2026-08-15
**Repo:** frontend
**Branch:** `feat/merge-google-reviews` (continuing on the active branch)
**Scope:** Frontend only. No backend, no API, no schema changes.

## Goal

Rebuild the navbar around mega menus — a list of links on the left, an image panel on the right that swaps to match the item under the pointer or keyboard focus. Expand the menus with the links requested, using destinations that already exist. Items whose underlying feature does not exist yet appear as visible, non-clickable **"Coming soon"** entries rather than dead links.

## Explicitly deferred (NOT in this spec)

- **Actual English/Français translation (i18n).** No translation library is installed, and there are ~131 public-facing components with 400+ visible strings. Real translation gets its own spec. Here, the language control ships as a **disabled "Coming soon"** affordance only.
- **The currency → language swap.** The currency selector keeps working exactly as today (live rates, IP detection, MUR base + conversion). It is replaced only when the i18n spec lands.
- **Vaccinations**, **Pet Travel Applications**, and a user-facing **My Appointments** page — features that do not exist. Each needs its own spec.

---

## 1. Architecture

The three content menus (Care, Pet Travel, Our Clinic) are structurally identical — a list plus an image panel — so they share **one config-driven component** instead of near-duplicate files.

**Create:**
- `src/Components/NavigationBar/Dropdowns/MegaMenu.jsx` — generic. Props: `{ open, onClose, items, ariaLabel }`. Renders the item list + image panel, owns hover/focus image state, animation, keyboard handling.
- `src/Components/NavigationBar/Dropdowns/MegaMenu.css`
- `src/Components/NavigationBar/Dropdowns/megaMenuConfig.js` — exports `CARE_MENU`, `TRAVEL_MENU`, `CLINIC_MENU`, `ACCOUNT_MENU`. All image imports live here.

Item shape:
```js
{ key, label, desc, icon, image,        // image omitted for ACCOUNT_MENU
  href?,                                 // internal route (may include #anchor or ?query)
  external?: true,                       // opens in a new tab
  action?: "booking" | "mobileVet" | "travelQuote",  // opens an AppointmentModal preset
  comingSoon?: true }                    // renders non-clickable with a badge
```
Exactly one of `href` / `action` / `comingSoon` is set per item.

**Modify:**
- `NavigationBar.jsx` — render `<MegaMenu>` for Care / Pet Travel / Our Clinic; render the account dropdown from `ACCOUNT_MENU`; add the AI Pet Assistant badge item and the language placeholder; add hover open/close handlers (§4). **Delete the local `MOBILE_SERVICE_ITEMS` / `MOBILE_CLINIC_ITEMS` arrays** and drive the mobile accordions from the same config (see below).
- `AboutPage.jsx` — add `id="team"` to the existing "Expert Veterinary Team" section.
- `PetTravel` page — add `id="requirements"` (existing `ptRulesCard`, "Every Country Has Different Rules") and `id="guide"` (existing `ptProcess`, "A Smooth Journey, Step by Step"), and add **two new sections** with `id="import"` / `id="export"` (see §3a).
- `UserProfile.jsx` — add `id="pets"` and `id="settings"` so those two menu items are distinct destinations.
- `AppointmentModal` presets are already exported (`BOOKING_PRESET`, `MOBILE_VET_PRESET`, `TRAVEL_PRESET`); the navbar opens them via the `action` field.

**Delete:**
- `ServicesDropdown.jsx` + `ServicesDropdown.css`, `ClinicDropdown.jsx` — superseded.
- `CardDropdown.jsx` + `CardDropdown.css` — **dead code**: imported nowhere, contains an abandoned Radix NavigationMenu with carousels and "Placeholder Item" links.

Verified: nothing outside those files imports `SERVICE_ITEMS` / `CLINIC_ITEMS`.

**Single source of truth.** The mobile accordions currently render from their own hardcoded arrays inside `NavigationBar.jsx`. Expanding only desktop would leave mobile showing a different, shorter menu. Mobile must read the same config, rendering `label` + `icon` only (no image, no desc) to keep its current compact look. `comingSoon` items render disabled on mobile too.

## 2. Layout

```
┌───────────────────────────────────────────────────┐
│  ▸ Veterinary Care  ◀────┐                        │
│  ▸ Mobile Vet            │   ┌──────────────┐     │
│  ▸ Find Pet Experts      └──▶│  image of    │     │
│  ▸ Explore All Care          │ hovered item │     │
│                              └──────────────┘     │
│      (list ~55%)              Veterinary Care     │
└───────────────────────────────────────────────────┘
```

- Panel anchored under its trigger, matching existing dropdown positioning/elevation.
- Each item shows icon + label + description, reusing the current `sdd-item` visual language so the menus still look like this site.
- Image panel shows the active item's image with its label as a caption; defaults to the **first item's** image on open.
- `ACCOUNT_MENU` renders as a plain list (no image panel) — it is a utility menu, and account items have no meaningful imagery.

## 3. Content

All routes verified against `src/main.jsx`. Tab values match those already used by `ServicePage.jsx`.

**CARE_MENU**

| Label | Description | Destination | Image |
|---|---|---|---|
| Veterinary Care | Consultation, Vaccinations and Treatment | `/appointments?tab=veterinarians` | `Services Sections Assets/veterinary-service.webp` |
| Mobile Vet | Home Visits and Emergency Care | `action: mobileVet` | `Services Sections Assets/boarding-service.webp` |
| Find Pet Experts | Discover trusted professionals | `/appointments` | `NavigationBarAssets/Services/img2.webp` |
| Explore All Care | See every service available | `/services` | `NavigationBarAssets/Services/img1.webp` |

**TRAVEL_MENU** (new dropdown; the "Pet Travel" trigger still navigates to the page on click)

| Label | Description | Destination | Image |
|---|---|---|---|
| Import a Pet | Bringing your pet into Mauritius | `/import-export-service#import` (new section, §3a) | `ExportImport/catflying.webp` |
| Export a Pet | Taking your pet abroad | `/import-export-service#export` (new section, §3a) | `PetTravel/pettravel.jpg` |
| Country Requirements | Rules for your destination | `/import-export-service#requirements` | `NavigationBarAssets/Community/img2.webp` |
| Pet Travel Guide | Step by step, start to arrival | `/import-export-service#guide` | `NavigationBarAssets/Community/img3.webp` |
| Get a Quote | Tell us about your trip | `action: travelQuote` | `ServicePageAssets/petFamily.webp` |

## 3a. New Pet Travel sections (Import / Export)

The Pet Travel page today is written entirely around **export** (relocation *from* Mauritius) and has no import content, so `#import` and `#export` need real sections before the menu can link to them. Add two sections to `petTravelContent.js` + `PetTravelPage.jsx`, placed after the hero and before `ptProcess`, rendered as a two-card band sharing one layout.

**Copy — service/structural only.** Draft text:

- **Import a Pet** (`id="import"`) — "Bringing your pet to Mauritius. We guide you through the paperwork, health requirements and veterinary checks needed to bring your pet into the country, and we're here when they arrive."
- **Export a Pet** (`id="export"`) — "Taking your pet abroad. From destination rules and health certificates to crate checks and departure day, we handle the process end to end so your pet travels safely."

Each card gets a short bullet list drawn from the **existing** `ptProcess` steps (consultation, destination requirements, veterinary examination, health certificate, documentation, travel preparation) and a CTA opening the travel-quote modal (`action: travelQuote`).

**Regulatory content is out of scope and must not be invented.** Specific import rules — quarantine duration, permit names, rabies titre-test windows, microchip standards, competent-authority names — are regulatory facts that vary by origin country and change over time. Publishing a guessed value on a veterinary site could cause a real animal to be refused entry. The sections therefore describe *the service* and route the visitor to a consultation. If VitalPaws wants concrete requirements listed, the clinic supplies the text and it is added verbatim in a follow-up.

**CLINIC_MENU**

| Label | Description | Destination | Image |
|---|---|---|---|
| About VitalPaws | Our mission and story | `/about` | `ServicePageAssets/petFamily.webp` |
| Meet Our Team | The people behind VitalPaws | `/about#team` | `StatsSection/vet-with-dog.jpg` |
| Our Facilities | A look around our clinic | `/gallery` | `NavigationBarAssets/Community/img1.webp` |
| Google Reviews | What our clients say | `https://share.google/hthxT0N5smL9uGAba` (`external`) | `ServicePageAssets/catKiss.webp` |
| Book Appointment | Reserve a consultation | `action: booking` | `Services Sections Assets/veterinary-service.webp` |

**ACCOUNT_MENU** (logged-in users; no images)

| Label | Destination |
|---|---|
| My Pets | `/profile#pets` |
| Appointments | `comingSoon` — no user-facing bookings page exists |
| Vaccinations | `comingSoon` |
| Orders | `/my-orders` |
| Pet Travel Applications | `comingSoon` |
| Subscriptions | `/my-subscriptions` |
| Settings | `/profile#settings` |

Admin users keep their existing "Admin" entry; "Logout" stays at the bottom, outside the config.

**AI Pet Assistant** — a top-level nav item, non-clickable, with a gold `COMING SOON` badge. Reuses the existing `.nav-link-disabled` class.

**Language control** — sits beside the currency selector: a flag button showing 🇬🇧 English / 🇫🇷 Français, rendered **disabled with a "Coming soon"** label. It does not change any text. The currency selector is untouched and keeps working.

## 4. Interaction

**Open (desktop):**
- Pointer enters trigger → open after ~150ms (avoids opening when merely crossing the nav).
- Closes ~200ms after the pointer leaves **both** trigger and panel — the delay bridges the gap so it doesn't flicker shut mid-travel.
- Click still toggles (preserves today's behaviour; covers touch/hybrid devices).
- Opening one menu closes any other.

**Image swap:** driven by `onMouseEnter` **and** `onFocus` per item, so keyboard users get the same feedback. Cross-fade between images.

**Item activation:**
- `href` → client-side navigate, then close. Anchored links (`#team`) must scroll to the section — the app's existing `ScrollToTop` handles `hash`.
- `external` → `target="_blank" rel="noopener noreferrer"`.
- `action` → open the matching `AppointmentModal` preset and close the menu.
- `comingSoon` → not focusable as a link; rendered as disabled text with a badge and `aria-disabled="true"`.

**Accessibility:** keep `aria-haspopup="menu"` / `aria-expanded` on triggers, `role="menu"` / `role="menuitem"` in panels. Arrows move between items; `Esc` closes and returns focus to the trigger. Panel image is decorative (`alt=""`) since the label is adjacent text.

**Reduced motion:** panel animation and image cross-fade disabled under `useReducedMotion` (existing repo convention).

**Mobile:** accordion behaviour and styling unchanged, but items now come from the shared config, so mobile lists the same links as desktop. Image panel is desktop-only.

## 5. Edge cases

- Menus close on route change; hover timers cleared on unmount so no stale open after navigating.
- `?tab=` links must switch tabs even when already on `/appointments` (React Router re-renders on changed search params — verify in preview).
- Clicking a `#anchor` link while already on that page must still scroll to the section.
- `ACCOUNT_MENU` renders only when authenticated; the logged-out nav is unchanged.

## 6. Testing

`MegaMenu.test.jsx` (vitest + @testing-library):
- renders every item from a given config (labels, hrefs)
- hovering item N swaps the panel image to item N's image
- keyboard focus on item N swaps the image too
- defaults to the first item's image on open
- `Esc` calls `onClose`
- a `comingSoon` item renders disabled and is not a link
- an `action` item invokes the handler instead of navigating

Existing `NavigationBar.test.jsx` must stay green (update it where menu contents changed). Manual preview check: hover timing has no flicker crossing trigger→panel; anchors scroll correctly; mobile accordion matches desktop links.

## 7. Out of scope

- Real i18n / translation, and the currency → language replacement (see "Explicitly deferred").
- Building Vaccinations, Pet Travel Applications, or a My Appointments page.
- New photography — all images are mapped from existing assets (single-line changes in `megaMenuConfig.js` if any should be swapped).
- Specific pet-import/export **regulations** (quarantine, permits, titre tests) — see §3a; supplied by the clinic, never invented.
- Restyling the rest of the navbar (logo, cart, auth modals).
