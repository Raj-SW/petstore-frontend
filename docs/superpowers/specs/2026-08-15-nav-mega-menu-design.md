# Navigation Mega Menu — Design

**Date:** 2026-08-15
**Repo:** frontend
**Branch:** `feat/merge-google-reviews` (continuing on the active branch)
**Scope:** Frontend only. No backend, no API.

## Goal

Convert both navbar dropdowns ("Care", "Our Clinic") into mega menus: a list of links on the left, an image panel on the right that swaps to match the item under the pointer (or keyboard focus). Expand the menus with links to pages that already exist so the wider panel is justified.

---

## 1. Architecture

Both menus are structurally identical — a list plus an image panel — so they share **one config-driven component** instead of two near-duplicate files.

**Create:**
- `src/Components/NavigationBar/Dropdowns/MegaMenu.jsx` — generic component. Props: `{ open, onClose, items, ariaLabel }`. Renders the item list + image panel, owns hover/focus image state, animation, and keyboard handling.
- `src/Components/NavigationBar/Dropdowns/MegaMenu.css`
- `src/Components/NavigationBar/Dropdowns/megaMenuConfig.js` — exports `CARE_MENU` and `CLINIC_MENU`, each an array of `{ key, label, desc, href, image, icon }`. All image imports live here.

**Modify:**
- `src/Components/NavigationBar/NavigationBar.jsx` — render `<MegaMenu items={CARE_MENU} …/>` and `<MegaMenu items={CLINIC_MENU} …/>` in place of the two old dropdowns; add hover open/close handlers (see §4). **Also** delete the local `MOBILE_SERVICE_ITEMS` / `MOBILE_CLINIC_ITEMS` arrays and drive the mobile accordions from `CARE_MENU` / `CLINIC_MENU` instead (see below).
- `src/Pages/About/AboutPage.jsx` — add `id="team"` to the existing "Expert Veterinary Team" section so `/about#team` is a real destination.

**Single source of truth for menu items.** The mobile accordions currently render from their own hardcoded `MOBILE_SERVICE_ITEMS` / `MOBILE_CLINIC_ITEMS` arrays declared inside `NavigationBar.jsx` — a duplicate of the desktop lists. Expanding only the desktop menus would leave mobile showing a different, shorter set of links. Both mobile accordions must therefore read from the same `CARE_MENU` / `CLINIC_MENU` config, rendering `label` + `icon` only (no `image`, no `desc`) to keep the current compact mobile look.

**Delete:**
- `ServicesDropdown.jsx` + `ServicesDropdown.css` (superseded)
- `ClinicDropdown.jsx` (superseded)
- `CardDropdown.jsx` + `CardDropdown.css` — **dead code**: imported nowhere, contains an abandoned Radix NavigationMenu with carousels and "Placeholder Item" links.

Before deleting, confirm no other module imports `SERVICE_ITEMS` or `CLINIC_ITEMS` (both are currently re-exported); migrate any consumer to the new config.

## 2. Layout

```
┌───────────────────────────────────────────────────┐
│  ▸ All Services          │                        │
│  ▸ Find a Professional   │    ┌──────────────┐    │
│  ▸ Veterinary Care  ◀────┼───▶│   image of   │    │
│  ▸ Grooming              │    │ hovered item │    │
│  ▸ Training              │    └──────────────┘    │
│  ▸ Pet Taxi              │    Veterinary Care     │
│      (list ~55%)         │      (panel ~45%)      │
└───────────────────────────────────────────────────┘
```

- Panel anchored under its trigger, matching the existing dropdown's positioning/elevation conventions.
- Each list item shows its icon, label, and short description (reuse the current `sdd-item` visual language — icon + label + desc — so the menus still look like this site).
- Image panel shows the active item's image plus its label as a caption. On open, it defaults to the **first item's** image.

## 3. Content

All routes below already exist (verified against `src/main.jsx`). Tab values (`veterinarians`, `groomers`, `trainers`, `petTaxi`) match those already used by `ServicePage.jsx`.

**CARE_MENU**

| Item | Route | Image |
|---|---|---|
| All Services | `/services` | `NavigationBarAssets/Services/img1.webp` |
| Find a Professional | `/appointments` | `NavigationBarAssets/Services/img2.webp` |
| Veterinary Care | `/appointments?tab=veterinarians` | `Services Sections Assets/veterinary-service.webp` |
| Grooming | `/appointments?tab=groomers` | `Services Sections Assets/grooming-service.webp` |
| Training | `/appointments?tab=trainers` | `Services Sections Assets/training-sevice.webp` |
| Pet Taxi | `/appointments?tab=petTaxi` | `Services Sections Assets/boarding-service.webp` |

**CLINIC_MENU**

| Item | Route | Image |
|---|---|---|
| About | `/about` | `ServicePageAssets/petFamily.webp` |
| Meet the Team | `/about#team` | `StatsSection/vet-with-dog.jpg` |
| Inside VitalPaws | `/gallery` | `NavigationBarAssets/Community/img1.webp` |
| Contact | `/contact` | `ServicePageAssets/catKiss.webp` |

Descriptions: keep the existing copy where an item already exists (e.g. All Services → "Explore everything we offer for your pet"; Find a Professional → "Vets, groomers, trainers & more"; About → "Our mission and story"; Meet the Team → "The people behind VitalPaws"; Inside VitalPaws → "A look around our clinic"). New items get one short line each (e.g. Veterinary Care → "Consultations, vaccines & treatment").

Image assignments are a sensible first pass using existing assets; they are single-line changes in `megaMenuConfig.js` if any should be swapped later.

## 4. Interaction

**Open (desktop):**
- Pointer enters the trigger → open after a ~150ms delay (avoids opening when the pointer merely crosses the nav).
- Closes ~200ms after the pointer leaves **both** the trigger and the panel — the delay bridges the gap between them so the menu doesn't flicker shut mid-travel.
- Clicking the trigger still toggles (preserves today's behaviour and covers touch/hybrid devices).
- Opening one mega menu closes the other.

**Image swap:** driven by `onMouseEnter` **and** `onFocus` of each item, so keyboard users get the same feedback. Cross-fade between images.

**Accessibility:**
- Keep `aria-haspopup="menu"` / `aria-expanded` on the triggers; `role="menu"` / `role="menuitem"` in the panel (matching the current dropdowns).
- Arrow keys move between items; `Esc` closes and returns focus to the trigger.
- Panel image is decorative (`alt=""`) — the label is adjacent text, so alt text would be redundant to a screen reader.

**Reduced motion:** panel animation and image cross-fade are disabled under `useReducedMotion` (existing repo convention in `StatsSection`, `TrustStrip`, `VetNetworkSection`).

**Mobile:** accordion behaviour and styling unchanged — but its items now come from the shared config (§1), so mobile lists the same links as desktop. The image panel is desktop-only. A two-pane panel doesn't fit a phone, and the accordion already works.

## 5. Error handling / edge cases

- Menu closes on route change (existing behaviour — links navigate then call `onClose`).
- Hover timers cleared on unmount to avoid a stale open after navigation.
- `?tab=` links: clicking one while already on `/appointments` must still switch tabs (React Router will re-render with new search params; verify in the preview).

## 6. Testing

`MegaMenu.test.jsx` (vitest + @testing-library):
- renders every item from a given config (labels + hrefs)
- hovering item N swaps the panel image to item N's image
- focusing item N (keyboard) swaps the image too
- `Esc` calls `onClose`
- defaults to the first item's image on open

Existing navbar tests must remain green. Manual/preview check: hover-open timing feels right, no flicker crossing trigger→panel, mobile accordion unaffected.

## 7. Out of scope

- Restyling the navbar itself (logo, currency selector, cart, auth menus).
- Any new photography — images are mapped from existing assets.
- Mobile mega layout (accordion retained).
- Adding new destination pages; menus link only to routes that already exist.
