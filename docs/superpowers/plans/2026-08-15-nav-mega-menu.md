# Navigation Restructure + Mega Menus Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the two small navbar dropdowns with three config-driven mega menus (Care, Pet Travel, Our Clinic) that show a list on the left and an image that swaps on item hover/focus on the right, plus a user account menu, "Coming soon" placeholders, and the supporting page anchors.

**Architecture:** One generic `MegaMenu` component renders any menu from a config array; all four menus (including the image-less account menu) live in `megaMenuConfig.js`, which is the single source of truth for desktop **and** mobile so the two cannot drift. Items declare exactly one of `href`, `action` (opens an `AppointmentModal` preset), or `comingSoon`.

**Tech Stack:** React 18 + Vite, react-router-dom, framer-motion ^11, react-icons ^5 (FA5 set), vitest ^4 + @testing-library/react ^16.

## Global Constraints

- Repo: `C:\Users\Raj\OneDrive\Documents\Pet Project\frontend`, branch `feat/merge-google-reviews`. Do not switch branches.
- **Windows/git:** the source dir is physically `src/Pages/...` and `src/Components/...`; this checkout is **case-sensitive for tracked paths**. `git add` with real casing, then run `git status` to confirm staging before every commit.
- Single-file test command: `npx vitest run <path>`.
- Reuse the existing visual language: item rows keep the `sdd-item` structure (thumbnail/icon + label + desc) and the gold accent `var(--color-accent-gold)`. Do not introduce new colour literals — use existing CSS variables (`--color-accent-gold`, `--color-text-default`, `--color-text-muted`, `--color-primary-forest`, `--color-bg-card-beige`).
- Respect `useReducedMotion` in every animated addition (existing repo convention).
- Exactly one of `href` / `action` / `comingSoon` per config item.
- `comingSoon` items are never links: render as non-focusable text with a badge and `aria-disabled="true"`.
- **Do not invent pet import/export regulations** (quarantine periods, permit names, titre-test windows). Task 7 copy describes the service only.
- Currency selector must keep working untouched. The language control is a disabled "Coming soon" affordance that changes no text.

---

### Task 1: Menu config module

**Files:**
- Create: `src/Components/NavigationBar/Dropdowns/megaMenuConfig.js`
- Test: `src/Components/NavigationBar/Dropdowns/megaMenuConfig.test.js`

**Interfaces:**
- Produces: `CARE_MENU`, `TRAVEL_MENU`, `CLINIC_MENU`, `ACCOUNT_MENU` — arrays of
  `{ key, label, desc, icon, image?, href?, external?, action?, comingSoon? }`.
  `action` values are the strings `"booking" | "mobileVet" | "travelQuote"`.

- [ ] **Step 1: Write the failing test**

```js
// src/Components/NavigationBar/Dropdowns/megaMenuConfig.test.js
import { describe, it, expect } from "vitest";
import { CARE_MENU, TRAVEL_MENU, CLINIC_MENU, ACCOUNT_MENU } from "./megaMenuConfig";

const ALL = [
  ["CARE_MENU", CARE_MENU],
  ["TRAVEL_MENU", TRAVEL_MENU],
  ["CLINIC_MENU", CLINIC_MENU],
  ["ACCOUNT_MENU", ACCOUNT_MENU],
];

describe("megaMenuConfig", () => {
  it.each(ALL)("%s items each declare exactly one destination kind", (_name, menu) => {
    expect(menu.length).toBeGreaterThan(0);
    for (const item of menu) {
      const kinds = [item.href, item.action, item.comingSoon].filter(Boolean);
      expect(kinds).toHaveLength(1);
    }
  });

  it.each(ALL)("%s items have unique keys, a label and an icon", (_name, menu) => {
    const keys = menu.map((i) => i.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const item of menu) {
      expect(item.label).toBeTruthy();
      expect(item.icon).toBeTruthy();
    }
  });

  it("content menus carry an image for every item; the account menu carries none", () => {
    for (const menu of [CARE_MENU, TRAVEL_MENU, CLINIC_MENU]) {
      for (const item of menu) expect(item.image).toBeTruthy();
    }
    for (const item of ACCOUNT_MENU) expect(item.image).toBeUndefined();
  });

  it("marks the three unbuilt account features as coming soon", () => {
    const soon = ACCOUNT_MENU.filter((i) => i.comingSoon).map((i) => i.key);
    expect(soon).toEqual(["appointments", "vaccinations", "travel-applications"]);
  });

  it("uses the appointment-tab query values the app already uses", () => {
    const vet = CARE_MENU.find((i) => i.key === "vet");
    expect(vet.href).toBe("/appointments?tab=veterinarians");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/Components/NavigationBar/Dropdowns/megaMenuConfig.test.js`
Expected: FAIL — cannot resolve `./megaMenuConfig`.

- [ ] **Step 3: Write the config**

```js
// src/Components/NavigationBar/Dropdowns/megaMenuConfig.js
import {
  FaStethoscope, FaTruck, FaSearch, FaThLarge,
  FaPlaneArrival, FaPlaneDeparture, FaClipboardList, FaRoute, FaFileInvoiceDollar,
  FaInfoCircle, FaUsers, FaImages, FaStar, FaCalendarCheck,
  FaPaw, FaCalendarAlt, FaSyringe, FaBoxOpen, FaPlane, FaSyncAlt, FaCog,
} from "react-icons/fa";

import imgVet from "../../../assets/Services Sections Assets/veterinary-service.webp";
import imgBoarding from "../../../assets/Services Sections Assets/boarding-service.webp";
import imgServices1 from "../../../assets/NavigationBarAssets/Services/img1.webp";
import imgServices2 from "../../../assets/NavigationBarAssets/Services/img2.webp";
import imgCommunity1 from "../../../assets/NavigationBarAssets/Community/img1.webp";
import imgCommunity2 from "../../../assets/NavigationBarAssets/Community/img2.webp";
import imgCommunity3 from "../../../assets/NavigationBarAssets/Community/img3.webp";
import imgCatFlying from "../../../assets/ExportImport/catflying.webp";
import imgPetTravel from "../../../assets/PetTravel/pettravel.jpg";
import imgPetFamily from "../../../assets/ServicePageAssets/petFamily.webp";
import imgCatKiss from "../../../assets/ServicePageAssets/catKiss.webp";
import imgVetWithDog from "../../../assets/StatsSection/vet-with-dog.jpg";

// Public Google reviews page — same URL used by the reviews seed.
export const GOOGLE_REVIEWS_URL = "https://share.google/hthxT0N5smL9uGAba";

export const CARE_MENU = [
  { key: "vet", label: "Veterinary Care", desc: "Consultation, Vaccinations and Treatment",
    icon: FaStethoscope, image: imgVet, href: "/appointments?tab=veterinarians" },
  { key: "mobile-vet", label: "Mobile Vet", desc: "Home Visits and Emergency Care",
    icon: FaTruck, image: imgBoarding, action: "mobileVet" },
  { key: "experts", label: "Find Pet Experts", desc: "Discover trusted professionals",
    icon: FaSearch, image: imgServices2, href: "/appointments" },
  { key: "all-care", label: "Explore All Care", desc: "See every service available",
    icon: FaThLarge, image: imgServices1, href: "/services" },
];

export const TRAVEL_MENU = [
  { key: "import", label: "Import a Pet", desc: "Bringing your pet into Mauritius",
    icon: FaPlaneArrival, image: imgCatFlying, href: "/import-export-service#import" },
  { key: "export", label: "Export a Pet", desc: "Taking your pet abroad",
    icon: FaPlaneDeparture, image: imgPetTravel, href: "/import-export-service#export" },
  { key: "requirements", label: "Country Requirements", desc: "Rules for your destination",
    icon: FaClipboardList, image: imgCommunity2, href: "/import-export-service#requirements" },
  { key: "guide", label: "Pet Travel Guide", desc: "Step by step, start to arrival",
    icon: FaRoute, image: imgCommunity3, href: "/import-export-service#guide" },
  { key: "quote", label: "Get a Quote", desc: "Tell us about your trip",
    icon: FaFileInvoiceDollar, image: imgPetFamily, action: "travelQuote" },
];

export const CLINIC_MENU = [
  { key: "about", label: "About VitalPaws", desc: "Our mission and story",
    icon: FaInfoCircle, image: imgPetFamily, href: "/about" },
  { key: "team", label: "Meet Our Team", desc: "The people behind VitalPaws",
    icon: FaUsers, image: imgVetWithDog, href: "/about#team" },
  { key: "facilities", label: "Our Facilities", desc: "A look around our clinic",
    icon: FaImages, image: imgCommunity1, href: "/gallery" },
  { key: "reviews", label: "Google Reviews", desc: "What our clients say",
    icon: FaStar, image: imgCatKiss, href: GOOGLE_REVIEWS_URL, external: true },
  { key: "book", label: "Book Appointment", desc: "Reserve a consultation",
    icon: FaCalendarCheck, image: imgVet, action: "booking" },
];

// Utility menu for signed-in users — no imagery (renders as a plain list).
export const ACCOUNT_MENU = [
  { key: "pets", label: "My Pets", desc: "Your pets and their records",
    icon: FaPaw, href: "/profile#pets" },
  { key: "appointments", label: "Appointments", desc: "Your bookings",
    icon: FaCalendarAlt, comingSoon: true },
  { key: "vaccinations", label: "Vaccinations", desc: "Vaccine history and reminders",
    icon: FaSyringe, comingSoon: true },
  { key: "orders", label: "Orders", desc: "Track your purchases",
    icon: FaBoxOpen, href: "/my-orders" },
  { key: "travel-applications", label: "Pet Travel Applications", desc: "Your relocation requests",
    icon: FaPlane, comingSoon: true },
  { key: "subscriptions", label: "Subscriptions", desc: "Manage recurring orders",
    icon: FaSyncAlt, href: "/my-subscriptions" },
  { key: "settings", label: "Settings", desc: "Profile and account details",
    icon: FaCog, href: "/profile#settings" },
];
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/Components/NavigationBar/Dropdowns/megaMenuConfig.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/Components/NavigationBar/Dropdowns/megaMenuConfig.js src/Components/NavigationBar/Dropdowns/megaMenuConfig.test.js
git status
git commit -m "feat(nav): menu config for mega menus and account menu"
```

---

### Task 2: Generic MegaMenu component

**Files:**
- Create: `src/Components/NavigationBar/Dropdowns/MegaMenu.jsx`
- Create: `src/Components/NavigationBar/Dropdowns/MegaMenu.css`
- Test: `src/Components/NavigationBar/Dropdowns/MegaMenu.test.jsx`

**Interfaces:**
- Consumes: config item shape from Task 1.
- Produces: default export `MegaMenu`, props
  `{ open: boolean, onClose: () => void, items: Item[], ariaLabel: string, onAction?: (action: string) => void }`.
  Renders the image panel only when at least one item has an `image`.

- [ ] **Step 1: Write the failing test**

```jsx
// src/Components/NavigationBar/Dropdowns/MegaMenu.test.jsx
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { FaPaw } from "react-icons/fa";
import MegaMenu from "./MegaMenu";

const ITEMS = [
  { key: "a", label: "Alpha", desc: "First", icon: FaPaw, image: "alpha.jpg", href: "/alpha" },
  { key: "b", label: "Beta", desc: "Second", icon: FaPaw, image: "beta.jpg", href: "/beta" },
  { key: "c", label: "Gamma", desc: "Third", icon: FaPaw, image: "gamma.jpg", action: "booking" },
  { key: "d", label: "Delta", desc: "Fourth", icon: FaPaw, image: "delta.jpg", comingSoon: true },
];

const renderMenu = (props = {}) =>
  render(
    <MemoryRouter>
      <MegaMenu open onClose={() => {}} items={ITEMS} ariaLabel="Test menu" {...props} />
    </MemoryRouter>
  );

const panelImg = () => document.querySelector(".mm-panel-img");

describe("MegaMenu", () => {
  it("renders every item label", () => {
    renderMenu();
    for (const item of ITEMS) expect(screen.getByText(item.label)).toBeInTheDocument();
  });

  it("shows the first item's image on open", () => {
    renderMenu();
    expect(panelImg().getAttribute("src")).toBe("alpha.jpg");
  });

  it("swaps the image when an item is hovered", () => {
    renderMenu();
    fireEvent.mouseEnter(screen.getByText("Beta").closest(".mm-item"));
    expect(panelImg().getAttribute("src")).toBe("beta.jpg");
  });

  it("swaps the image on keyboard focus too", () => {
    renderMenu();
    fireEvent.focus(screen.getByText("Gamma").closest(".mm-item"));
    expect(panelImg().getAttribute("src")).toBe("gamma.jpg");
  });

  it("renders a coming-soon item as disabled, not a link", () => {
    renderMenu();
    const delta = screen.getByText("Delta").closest(".mm-item");
    expect(delta.tagName).not.toBe("A");
    expect(delta).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByText(/coming soon/i)).toBeInTheDocument();
  });

  it("invokes onAction instead of navigating for action items", () => {
    const onAction = vi.fn();
    const onClose = vi.fn();
    renderMenu({ onAction, onClose });
    fireEvent.click(screen.getByText("Gamma").closest(".mm-item"));
    expect(onAction).toHaveBeenCalledWith("booking");
    expect(onClose).toHaveBeenCalled();
  });

  it("closes on Escape", () => {
    const onClose = vi.fn();
    renderMenu({ onClose });
    fireEvent.keyDown(document.querySelector(".mm-menu"), { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });

  it("omits the image panel when no item has an image", () => {
    const noImages = ITEMS.map(({ image, ...rest }) => rest);
    render(
      <MemoryRouter>
        <MegaMenu open onClose={() => {}} items={noImages} ariaLabel="Account" />
      </MemoryRouter>
    );
    expect(panelImg()).toBeNull();
  });

  it("renders nothing when closed", () => {
    render(
      <MemoryRouter>
        <MegaMenu open={false} onClose={() => {}} items={ITEMS} ariaLabel="Test menu" />
      </MemoryRouter>
    );
    expect(screen.queryByText("Alpha")).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/Components/NavigationBar/Dropdowns/MegaMenu.test.jsx`
Expected: FAIL — cannot resolve `./MegaMenu`.

- [ ] **Step 3: Write MegaMenu.jsx**

```jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import "./MegaMenu.css";

const EASE = [0.4, 0, 0.2, 1];

const MegaMenu = ({ open, onClose, items, ariaLabel, onAction }) => {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [activeKey, setActiveKey] = useState(items[0]?.key);

  // Re-arm to the first item each time the menu opens.
  useEffect(() => {
    if (open) setActiveKey(items[0]?.key);
  }, [open, items]);

  const active = items.find((i) => i.key === activeKey) ?? items[0];
  const hasImages = items.some((i) => i.image);

  const handleActivate = (item) => (e) => {
    if (item.comingSoon) {
      e.preventDefault();
      return;
    }
    if (item.action) {
      e.preventDefault();
      onAction?.(item.action);
      onClose();
      return;
    }
    if (item.external) {
      onClose(); // let the browser open the new tab
      return;
    }
    e.preventDefault();
    navigate(item.href);
    onClose();
  };

  return (
    <div className="mm-wrap">
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label={ariaLabel}
            className={`mm-menu${hasImages ? "" : " mm-menu--plain"}`}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
            }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: EASE }}
          >
            <ul className="mm-list">
              {items.map((item) => {
                const { key, label, desc, icon: Icon, comingSoon, external, href } = item;
                const shared = {
                  className: `mm-item${activeKey === key ? " mm-item--active" : ""}${comingSoon ? " mm-item--soon" : ""}`,
                  onMouseEnter: () => setActiveKey(key),
                  onFocus: () => setActiveKey(key),
                  onClick: handleActivate(item),
                };
                const body = (
                  <>
                    <span className="mm-item-icon"><Icon size={15} /></span>
                    <span className="mm-item-text">
                      <span className="mm-item-label">
                        {label}
                        {comingSoon && <span className="mm-badge">Coming soon</span>}
                      </span>
                      {desc && <span className="mm-item-desc">{desc}</span>}
                    </span>
                  </>
                );
                return (
                  <li key={key} role="none">
                    {comingSoon ? (
                      <div role="menuitem" aria-disabled="true" tabIndex={-1} {...shared}>
                        {body}
                      </div>
                    ) : (
                      <a
                        role="menuitem"
                        href={href || "#"}
                        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        {...shared}
                      >
                        {body}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>

            {hasImages && (
              <div className="mm-panel" aria-hidden="true">
                <div className="mm-panel-frame">
                  <img className="mm-panel-img" src={active?.image} alt="" />
                </div>
                <span className="mm-panel-caption">{active?.label}</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MegaMenu;
```

Note: the image element keeps a stable class and simply swaps `src` — no `AnimatePresence` keyed on the image, so the test can read `.mm-panel-img` deterministically. The cross-fade is a CSS `transition` on `opacity` (Step 4), which is disabled under reduced motion by the media query.

- [ ] **Step 4: Write MegaMenu.css**

```css
/* ================================================
   Mega Menu — nav panel with hover-swapped image
   ================================================ */

.mm-wrap { position: relative; }

.mm-menu {
  position: absolute;
  top: calc(100% + 10px);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 0.75rem;
  min-width: 620px;
  padding: 0.75rem;
  background: #fff;
  border: 1px solid rgba(201, 186, 168, 0.25);
  border-radius: 14px;
  box-shadow: 0 14px 40px rgba(0, 28, 16, 0.2);
  z-index: 1100;
}

/* Account menu — list only, no image panel */
.mm-menu--plain { min-width: 290px; padding: 0.45rem; }

.mm-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1 1 55%;
  min-width: 0;
}

.mm-item {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.6rem 0.7rem;
  border-radius: 10px;
  text-decoration: none !important;
  color: inherit !important;
  cursor: pointer;
  transition: background 0.15s ease;
}

.mm-item:hover,
.mm-item--active { background: rgba(217, 154, 43, 0.1); }

.mm-item--soon { cursor: default; opacity: 0.65; }
.mm-item--soon:hover { background: transparent; }

.mm-item-icon {
  display: inline-flex;
  color: var(--color-accent-gold);
  flex-shrink: 0;
}

.mm-item-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }

.mm-item-label {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-body);
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--color-text-default);
  white-space: nowrap;
}

.mm-item-desc {
  font-family: var(--font-body);
  font-size: 0.76rem;
  color: var(--color-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mm-badge {
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-accent-gold);
  border: 1px solid var(--color-accent-gold);
  border-radius: 999px;
  padding: 1px 6px;
  white-space: nowrap;
}

/* ── Image panel ── */

.mm-panel {
  flex: 0 0 45%;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  align-items: center;
  justify-content: center;
}

.mm-panel-frame {
  width: 100%;
  height: 190px;
  border-radius: 10px;
  overflow: hidden;
  background: var(--color-bg-card-beige);
}

.mm-panel-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: opacity 0.25s ease;
}

.mm-panel-caption {
  font-family: var(--font-body);
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--color-text-muted);
}

@media (prefers-reduced-motion: reduce) {
  .mm-panel-img { transition: none; }
}

/* Mega panel is desktop-only; mobile uses the existing accordion. */
@media (max-width: 991px) {
  .mm-menu { display: none; }
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run src/Components/NavigationBar/Dropdowns/MegaMenu.test.jsx`
Expected: PASS (9 tests).

- [ ] **Step 6: Commit**

```bash
git add src/Components/NavigationBar/Dropdowns/MegaMenu.jsx src/Components/NavigationBar/Dropdowns/MegaMenu.css src/Components/NavigationBar/Dropdowns/MegaMenu.test.jsx
git status
git commit -m "feat(nav): generic MegaMenu with hover-swapped image panel"
```

---

### Task 3: Wire the three desktop mega menus + delete superseded dropdowns

**Files:**
- Modify: `src/Components/NavigationBar/NavigationBar.jsx`
- Modify: `src/Components/NavigationBar/NavigationBar.css`
- Delete: `src/Components/NavigationBar/Dropdowns/ServicesDropdown.jsx`, `ServicesDropdown.css`, `ClinicDropdown.jsx`, `CardDropdown.jsx`, `CardDropdown.css`
- Test: `src/Components/NavigationBar/NavigationBar.test.jsx` (keep green; update assertions that named old menu items)

**Interfaces:**
- Consumes: `CARE_MENU`, `TRAVEL_MENU`, `CLINIC_MENU` (Task 1); `MegaMenu` (Task 2); the already-exported `BOOKING_PRESET`, `MOBILE_VET_PRESET`, `TRAVEL_PRESET` from `../AppointmentModal/AppointmentModal`.
- Produces: a nav where "Care", "Pet Travel" and "Our Clinic" each open a `MegaMenu` on hover or click.

- [ ] **Step 1: Read the current file**

Read `NavigationBar.jsx`. Note: `NAV_LINKS` (line ~55), the `dropdown === "services"` / `"clinic"` branches in the desktop `<ul className="nav-links">` map (line ~173), the `servicesOpen` / `clinicOpen` state, the click-outside effect, and the Esc effect. You will extend, not rewrite, these.

- [ ] **Step 2: Replace imports**

Remove:
```jsx
import ServicesDropdown from "./Dropdowns/ServicesDropdown";
import ClinicDropdown from "./Dropdowns/ClinicDropdown";
```
Add:
```jsx
import MegaMenu from "./Dropdowns/MegaMenu";
import { CARE_MENU, TRAVEL_MENU, CLINIC_MENU } from "./Dropdowns/megaMenuConfig";
import AppointmentModal, {
  BOOKING_PRESET,
  MOBILE_VET_PRESET,
  TRAVEL_PRESET,
} from "../AppointmentModal/AppointmentModal";
```

- [ ] **Step 3: Add travel dropdown state, modal state, and hover handlers**

Add alongside the existing `servicesOpen` / `clinicOpen` state:
```jsx
  const [travelOpen, setTravelOpen] = useState(false);
  const [modalPreset, setModalPreset] = useState(null);
  const hoverTimer = useRef(null);
  const travelWrapRef = useRef(null);
```

Add these helpers inside the component (above the return). Opening one menu closes the others; the close delay bridges the gap between trigger and panel:
```jsx
  const MENU_SETTERS = {
    care: setServicesOpen,
    travel: setTravelOpen,
    clinic: setClinicOpen,
  };

  const openMenu = (name) => {
    Object.entries(MENU_SETTERS).forEach(([n, set]) => set(n === name));
  };

  const closeAllMenus = () => Object.values(MENU_SETTERS).forEach((set) => set(false));

  const handleMenuEnter = (name) => () => {
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => openMenu(name), 150);
  };

  const handleMenuLeave = () => {
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(closeAllMenus, 200);
  };

  // Clear the pending timer on unmount so a menu can't open after navigating away.
  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  const ACTION_PRESETS = {
    booking: BOOKING_PRESET,
    mobileVet: MOBILE_VET_PRESET,
    travelQuote: TRAVEL_PRESET,
  };

  const handleMenuAction = (action) => setModalPreset(ACTION_PRESETS[action] ?? null);
```

- [ ] **Step 4: Render the three mega menus**

In `NAV_LINKS`, add a dropdown marker to Pet Travel:
```jsx
  { label: "Pet Travel", href: "/import-export-service", dropdown: "travel" },
```

Replace the `dropdown === "services"` and `dropdown === "clinic"` branches with one shared branch that handles all three. Put this **before** the `else if (href)` branch:

```jsx
              if (dropdown) {
                const MENUS = {
                  services: { items: CARE_MENU, open: servicesOpen, name: "care",
                              active: isServicesActive(), aria: "Care menu", ref: servicesWrapRef },
                  travel:   { items: TRAVEL_MENU, open: travelOpen, name: "travel",
                              active: isActive("/import-export-service"), aria: "Pet Travel menu", ref: travelWrapRef },
                  clinic:   { items: CLINIC_MENU, open: clinicOpen, name: "clinic",
                              active: isClinicActive(), aria: "Our Clinic menu", ref: clinicWrapRef },
                };
                const m = MENUS[dropdown];
                linkElement = (
                  <div
                    className="nav-services-trigger-wrap"
                    ref={m.ref}
                    onMouseEnter={handleMenuEnter(m.name)}
                    onMouseLeave={handleMenuLeave}
                  >
                    <button
                      type="button"
                      className={`nav-link-item nav-services-trigger${m.active ? " active" : ""}`}
                      onClick={() => (m.open ? closeAllMenus() : openMenu(m.name))}
                      aria-expanded={m.open}
                      aria-haspopup="menu"
                    >
                      {label}
                      <FaChevronDown
                        size={10}
                        className={`nav-services-chev${m.open ? " open" : ""}`}
                      />
                    </button>
                    <MegaMenu
                      open={m.open}
                      onClose={closeAllMenus}
                      items={m.items}
                      ariaLabel={m.aria}
                      onAction={handleMenuAction}
                    />
                  </div>
                );
              } else if (href) {
```

- [ ] **Step 5: Render the shared appointment modal**

Near the other modals at the end of the component's JSX (alongside the existing login/signup modals), add:
```jsx
      <AppointmentModal
        open={Boolean(modalPreset)}
        onClose={() => setModalPreset(null)}
        preset={modalPreset ?? BOOKING_PRESET}
      />
```

- [ ] **Step 6: Update the click-outside and Esc effects**

In the click-outside effect, add the travel wrapper so clicking away closes it too — alongside the existing `servicesWrapRef` / `clinicWrapRef` checks add:
```jsx
      if (travelWrapRef.current && !travelWrapRef.current.contains(e.target)) {
        setTravelOpen(false);
      }
```
In the Esc effect, add `setTravelOpen(false);` next to the existing `setClinicOpen(false);`.

- [ ] **Step 7: Delete the superseded and dead files**

```bash
git rm src/Components/NavigationBar/Dropdowns/ServicesDropdown.jsx src/Components/NavigationBar/Dropdowns/ServicesDropdown.css src/Components/NavigationBar/Dropdowns/ClinicDropdown.jsx src/Components/NavigationBar/Dropdowns/CardDropdown.jsx src/Components/NavigationBar/Dropdowns/CardDropdown.css
```
Then confirm nothing still references them:
```bash
grep -rn "ServicesDropdown\|ClinicDropdown\|CardDropdown\|SERVICE_ITEMS\|CLINIC_ITEMS" src
```
Expected: no matches. If `NavigationBar.jsx` still imports `FaThLarge`/`FaStethoscope`/`FaInfoCircle`/`FaUsers`/`FaImages` only for the now-deleted mobile arrays, leave them for Task 5, which rewrites those arrays.

- [ ] **Step 8: Run tests**

Run: `npx vitest run src/Components/NavigationBar/`
Expected: PASS. If an existing assertion referenced an old label (e.g. "All Services" or "Inside VitalPaws"), update it to the new label from the config (e.g. "Explore All Care", "Our Facilities") — update the expectation, do not delete the test.

- [ ] **Step 9: Commit**

```bash
git add src/Components/NavigationBar
git status
git commit -m "feat(nav): mega menus for Care, Pet Travel and Our Clinic"
```

---

### Task 4: Account menu, AI Pet Assistant badge, language placeholder

**Files:**
- Modify: `src/Components/NavigationBar/NavigationBar.jsx`
- Modify: `src/Components/NavigationBar/NavigationBar.css`
- Test: `src/Components/NavigationBar/NavigationBar.test.jsx`

**Interfaces:**
- Consumes: `ACCOUNT_MENU` (Task 1), `MegaMenu` (Task 2).

- [ ] **Step 1: Write the failing tests**

Append to `NavigationBar.test.jsx`, matching the file's existing render helper and auth mocking (check how it provides `useAuth`; render as a signed-in user for the account test):

```jsx
  it("shows the AI Pet Assistant item as coming soon", () => {
    renderNav();
    expect(screen.getByText("AI Pet Assistant")).toBeInTheDocument();
    expect(screen.getAllByText(/coming soon/i).length).toBeGreaterThan(0);
  });

  it("renders a disabled language control next to the currency selector", () => {
    renderNav();
    const lang = screen.getByRole("button", { name: /language/i });
    expect(lang).toBeDisabled();
  });
```

Run: `npx vitest run src/Components/NavigationBar/NavigationBar.test.jsx`
Expected: FAIL — those elements don't exist yet.

- [ ] **Step 2: Add the AI Pet Assistant nav item**

In `NAV_LINKS`, add after "Pet Care Tips":
```jsx
  { label: "AI Pet Assistant", comingSoon: true },
```
The existing final `else` branch already renders `<span className="nav-link-item nav-link-disabled">{label}</span>` when there's no `href`. Extend that branch to show the badge:
```jsx
              } else {
                linkElement = (
                  <span className="nav-link-item nav-link-disabled">
                    {label}
                    <span className="nav-soon-badge">Coming soon</span>
                  </span>
                );
              }
```

- [ ] **Step 3: Add the language placeholder beside the currency selector**

Find where `<CurrencySelector />` is rendered and add immediately after it:
```jsx
              <button
                type="button"
                className="nav-lang-btn"
                disabled
                aria-label="Language — coming soon"
                title="Language switching coming soon"
              >
                <span aria-hidden="true">🇬🇧</span>
                <span className="nav-lang-code">EN</span>
                <span className="nav-soon-badge">Coming soon</span>
              </button>
```

- [ ] **Step 4: Render the account menu from config**

Replace the hardcoded Profile / My Orders / My Subscriptions anchors inside the signed-in user menu with a `MegaMenu` driven by `ACCOUNT_MENU` (it has no images, so it renders as a plain list). Keep the existing Admin entry and Logout button below it:

```jsx
                  <MegaMenu
                    open={userMenuOpen}
                    onClose={() => setUserMenuOpen(false)}
                    items={ACCOUNT_MENU}
                    ariaLabel="Account menu"
                  />
```
Import `ACCOUNT_MENU` from `./Dropdowns/megaMenuConfig`. If the existing markup positions the user menu with its own wrapper class, keep that wrapper — `MegaMenu` positions itself with `.mm-wrap` / `.mm-menu`.

- [ ] **Step 5: Add the badge and language styles**

Append to `NavigationBar.css`:
```css
.nav-soon-badge {
  margin-left: 0.4rem;
  font-size: 0.55rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-accent-gold);
  border: 1px solid var(--color-accent-gold);
  border-radius: 999px;
  padding: 1px 5px;
  white-space: nowrap;
  vertical-align: middle;
}

.nav-lang-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  background: none;
  border: none;
  padding: 0.2rem 0.4rem;
  cursor: not-allowed;
  opacity: 0.7;
}

.nav-lang-code {
  font-family: var(--font-body);
  font-size: 0.78rem;
  font-weight: 600;
}
```

- [ ] **Step 6: Run tests**

Run: `npx vitest run src/Components/NavigationBar/`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/Components/NavigationBar
git status
git commit -m "feat(nav): account menu, AI assistant badge, language placeholder"
```

---

### Task 5: Mobile accordions read the shared config

**Files:**
- Modify: `src/Components/NavigationBar/NavigationBar.jsx`
- Test: `src/Components/NavigationBar/NavigationBar.test.jsx`

**Interfaces:**
- Consumes: `CARE_MENU`, `TRAVEL_MENU`, `CLINIC_MENU` (Task 1).

**Why:** the mobile accordions currently render from local `MOBILE_SERVICE_ITEMS` / `MOBILE_CLINIC_ITEMS` arrays — a duplicate of the desktop lists. Left alone, mobile would silently show a shorter, different menu than desktop.

- [ ] **Step 1: Write the failing test**

```jsx
  it("mobile accordion lists the same Care items as the desktop config", () => {
    renderNav();
    fireEvent.click(screen.getByRole("button", { name: /open menu/i }));
    fireEvent.click(screen.getByRole("button", { name: /^Care$/i }));
    // "Explore All Care" only exists in the new shared config
    expect(screen.getAllByText("Explore All Care").length).toBeGreaterThan(0);
  });
```
Match the file's existing helpers for opening the mobile menu (check the aria-labels it already uses).

Run: `npx vitest run src/Components/NavigationBar/NavigationBar.test.jsx`
Expected: FAIL.

- [ ] **Step 2: Delete the duplicate arrays**

Remove `MOBILE_SERVICE_ITEMS` and `MOBILE_CLINIC_ITEMS` from `NavigationBar.jsx` entirely, plus any now-unused icon imports they were the only consumer of.

- [ ] **Step 3: Render mobile accordions from the config**

Replace `MOBILE_SERVICE_ITEMS.map(...)` with `CARE_MENU.map(...)` and `MOBILE_CLINIC_ITEMS.map(...)` with `CLINIC_MENU.map(...)`, rendering label + icon only (no image, no desc) so the mobile look is unchanged. Items with `comingSoon` render disabled; items with `action` open the modal and close the mobile menu:

```jsx
                    {CARE_MENU.map(({ key, label, href, icon: Icon, comingSoon, action, external }) => (
                      comingSoon ? (
                        <span key={key} className="mobile-sub-link mobile-sub-link--soon" aria-disabled="true">
                          <Icon size={13} /> {label}
                          <span className="nav-soon-badge">Coming soon</span>
                        </span>
                      ) : (
                        <a
                          key={key}
                          href={href || "#"}
                          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          onClick={
                            action
                              ? (e) => { e.preventDefault(); handleMenuAction(action); setMobileMenuOpen(false); }
                              : handleNav(href)
                          }
                          className="mobile-sub-link"
                        >
                          <Icon size={13} /> {label}
                        </a>
                      )
                    ))}
```
Use the exact existing class names from the current accordion markup (read them first — the snippet above assumes `mobile-sub-link`). Apply the same pattern to the Clinic accordion with `CLINIC_MENU`.

- [ ] **Step 4: Add a Pet Travel accordion**

Pet Travel now has a dropdown on desktop, so mobile needs one too. Copy the Care accordion block, drive it from `TRAVEL_MENU`, and add `const [mobileTravelOpen, setMobileTravelOpen] = useState(false);` plus a reset in the effect that closes the accordions when the mobile menu closes.

- [ ] **Step 5: Add the disabled mobile sub-link style**

Append to `NavigationBar.css`:
```css
.mobile-sub-link--soon { opacity: 0.6; cursor: default; }
```

- [ ] **Step 6: Run tests**

Run: `npx vitest run src/Components/NavigationBar/`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/Components/NavigationBar
git status
git commit -m "feat(nav): mobile accordions share the desktop menu config"
```

---

### Task 6: Anchor targets for the menu links

**Files:**
- Modify: `src/Pages/About/AboutPage.jsx`
- Modify: `src/Pages/UserProfile.jsx`
- Modify: `src/Pages/PetTravel/sections/PtProcess.jsx`
- Modify: `src/Pages/PetTravel/sections/PtDestinations.jsx`

**Interfaces:**
- Consumes: hrefs from Task 1 (`/about#team`, `/profile#pets`, `/profile#settings`, `/import-export-service#guide`, `/import-export-service#requirements`).

**Why:** without these ids the anchored links land at the top of the page instead of the relevant section. The app's `ScrollToTop` already reads `hash` from `useLocation`, so an existing `id` is all that's needed.

- [ ] **Step 1: `#team` on the About page**

In `AboutPage.jsx`, find the section rendering the heading `"Expert Veterinary Team"` and add `id="team"` to that section's root element.

- [ ] **Step 2: `#pets` and `#settings` on the profile page**

In `UserProfile.jsx`, add `id="pets"` to the wrapper around `<PetList ... />` (around line 318) and `id="settings"` to the wrapper around the profile/account form block.

- [ ] **Step 3: `#guide` on the process section**

In `PtProcess.jsx`, add `id="guide"` to the component's root `<section>` element.

- [ ] **Step 4: `#requirements` on the rules card**

In `PtDestinations.jsx`, add `id="requirements"` to the element wrapping the `ptRulesCard` block (the container holding `<h3 className="pt-rules-title">`, around line 45–47).

- [ ] **Step 5: Verify the ids exist and are unique**

```bash
grep -rn 'id="team"\|id="pets"\|id="settings"\|id="guide"\|id="requirements"' src/Pages
```
Expected: exactly one match each.

- [ ] **Step 6: Run the affected page tests**

Run: `npx vitest run src/Pages/PetTravel/ src/Pages/About/`
Expected: PASS (adding an `id` changes no behaviour).

- [ ] **Step 7: Commit**

```bash
git add src/Pages/About/AboutPage.jsx src/Pages/UserProfile.jsx src/Pages/PetTravel/sections/PtProcess.jsx src/Pages/PetTravel/sections/PtDestinations.jsx
git status
git commit -m "feat(pages): anchor ids for team, profile, travel guide and requirements"
```

---

### Task 7: Import / Export sections on the Pet Travel page

**Files:**
- Modify: `src/Pages/PetTravel/petTravelContent.js`
- Create: `src/Pages/PetTravel/sections/PtDirections.jsx`
- Modify: `src/Pages/PetTravel/PetTravelPage.jsx`
- Modify: `src/Pages/PetTravel/PetTravel.css`
- Test: `src/Pages/PetTravel/sections/PtDirections.test.jsx`

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: sections with `id="import"` and `id="export"`, the targets of `TRAVEL_MENU`'s first two items (Task 1).

**Content rule (binding):** the copy below describes the **service only**. Do not add quarantine periods, permit names, rabies titre-test windows, microchip standards, or authority names — those are regulatory facts that vary by country and change over time, and a wrong value on a veterinary site can get an animal refused entry. If the clinic supplies exact requirements later, they are added verbatim in a follow-up.

- [ ] **Step 1: Write the failing test**

```jsx
// src/Pages/PetTravel/sections/PtDirections.test.jsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("framer-motion", async () => {
  const React = await import("react");
  const motion = new Proxy({}, {
    get: (_t, tag) =>
      React.forwardRef(({ children, initial, animate, whileInView, viewport, transition, ...rest }, ref) =>
        React.createElement(tag, { ref, ...rest }, children)),
  });
  return { motion, useReducedMotion: () => true };
});

import PtDirections from "./PtDirections";

describe("PtDirections", () => {
  it("renders import and export sections with anchor ids", () => {
    const { container } = render(<PtDirections />);
    expect(container.querySelector("#import")).not.toBeNull();
    expect(container.querySelector("#export")).not.toBeNull();
  });

  it("shows both headings", () => {
    render(<PtDirections />);
    expect(screen.getByText(/Import a Pet/i)).toBeInTheDocument();
    expect(screen.getByText(/Export a Pet/i)).toBeInTheDocument();
  });
});
```

Run: `npx vitest run src/Pages/PetTravel/sections/PtDirections.test.jsx`
Expected: FAIL — cannot resolve `./PtDirections`.

- [ ] **Step 2: Add the content**

Append to `src/Pages/PetTravel/petTravelContent.js`:
```js
// Service-level descriptions only — no regulatory specifics (quarantine,
// permits, titre-test windows). Those vary by country and must come from the
// clinic, never from a guess.
export const ptDirections = [
  {
    id: "import",
    label: "Into Mauritius",
    title: "Import a Pet",
    body: "Bringing your pet to Mauritius. We guide you through the paperwork, health requirements and veterinary checks needed to bring your pet into the country, and we're here when they arrive.",
    points: [
      "Travel consultation before you book",
      "Guidance on the documents your pet needs",
      "Veterinary examination and health checks",
      "Support on arrival",
    ],
  },
  {
    id: "export",
    label: "Out of Mauritius",
    title: "Export a Pet",
    body: "Taking your pet abroad. From destination rules and health certificates to crate checks and departure day, we handle the process end to end so your pet travels safely.",
    points: [
      "We check your destination's import rules",
      "Health certificate issued and endorsed",
      "Export documentation prepared and verified",
      "Crate checks and travel preparation",
    ],
  },
];
```

- [ ] **Step 3: Create the section component**

```jsx
// src/Pages/PetTravel/sections/PtDirections.jsx
import { motion } from "framer-motion";
import { FaCheckCircle } from "react-icons/fa";
import { ptDirections } from "../petTravelContent";

const PtDirections = () => (
  <section className="pt-section pt-directions" aria-label="Import and export services">
    <div className="pt-directions-grid">
      {ptDirections.map((d, i) => (
        <motion.article
          key={d.id}
          id={d.id}
          className="pt-card pt-direction"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: i * 0.1 }}
        >
          <span className="pt-direction-label">{d.label}</span>
          <h2 className="pt-card-title">{d.title}</h2>
          <p className="pt-card-text">{d.body}</p>
          <ul className="pt-direction-points">
            {d.points.map((p) => (
              <li key={p}>
                <FaCheckCircle className="pt-direction-icon" aria-hidden="true" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </motion.article>
      ))}
    </div>
  </section>
);

export default PtDirections;
```

- [ ] **Step 4: Render it on the page**

In `PetTravelPage.jsx`, import and place it between `<PtHero />` and `<PtProcess />`:
```jsx
import PtDirections from "./sections/PtDirections";
```
```jsx
      <PtHero />
      <PtDirections />
      <PtProcess />
```

- [ ] **Step 5: Add styles**

Append to `src/Pages/PetTravel/PetTravel.css`:
```css
.pt-directions-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
}

.pt-direction { display: flex; flex-direction: column; gap: 0.6rem; }

.pt-direction-label {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-accent-gold);
}

.pt-direction-points {
  list-style: none;
  margin: 0.2rem 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.pt-direction-points li {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  font-size: 0.88rem;
}

.pt-direction-icon { color: var(--color-accent-gold); flex-shrink: 0; margin-top: 3px; }

@media (max-width: 767px) {
  .pt-directions-grid { grid-template-columns: 1fr; }
}
```

- [ ] **Step 6: Run tests**

Run: `npx vitest run src/Pages/PetTravel/`
Expected: PASS (new tests plus the existing `PetTravelPage.test.jsx`).

- [ ] **Step 7: Commit**

```bash
git add src/Pages/PetTravel
git status
git commit -m "feat(travel): import and export sections with anchor targets"
```

---

### Task 8: Full verification in the browser

**Files:** none (verification only).

- [ ] **Step 1: Run the whole frontend suite**

Run: `npx vitest run`
Expected: PASS. Fix any regression before continuing.

- [ ] **Step 2: Lint the changed files**

Run: `npx eslint src/Components/NavigationBar src/Pages/PetTravel`
Expected: no errors introduced (pre-existing warnings elsewhere are acceptable).

- [ ] **Step 3: Verify in the preview**

Start the dev server (`preview_start`) and check on the homepage:
- Hovering "Care", "Pet Travel", "Our Clinic" opens each panel after a short delay; moving the pointer from the trigger down into the panel does **not** close it; leaving closes it.
- Hovering each item swaps the right-hand image; tabbing through the items swaps it too.
- "Mobile Vet", "Get a Quote" and "Book Appointment" open the correct modal; "Google Reviews" opens Google in a new tab.
- `#team`, `#guide`, `#requirements`, `#import`, `#export`, `#pets`, `#settings` each scroll to the right section.
- "AI Pet Assistant" and the language button show "Coming soon" and do nothing; the currency selector still works.
- At mobile width the accordions list the same items as desktop and no mega panel appears.

Capture a screenshot of an open mega menu for the user.

- [ ] **Step 4: Commit any fixes**

```bash
git add -A
git status
git commit -m "fix(nav): preview verification fixes"
```
(Skip if nothing needed fixing.)

---

## Self-Review

**Spec coverage:**
- §1 architecture (MegaMenu, config, deletions) → Tasks 1, 2, 3 ✓
- §2 layout (list + image panel, plain account variant) → Task 2 ✓
- §3 content (CARE/TRAVEL/CLINIC/ACCOUNT, AI badge, language control) → Tasks 1, 3, 4 ✓
- §3a new Import/Export sections + no-regulations rule → Task 7 ✓
- §4 interaction (hover open/close delays, image swap on hover+focus, action/external/comingSoon, a11y, reduced motion, mobile) → Tasks 2, 3, 5 ✓
- §5 edge cases (timer cleanup, close on route change, anchors) → Tasks 3, 6, 8 ✓
- §6 testing → Tasks 1, 2, 4, 5, 7, 8 ✓
- Single-source-of-truth for mobile → Task 5 ✓

**Placeholder scan:** none. Tasks 3–5 say "read the existing markup for exact class names" where they extend existing JSX — that is following a local pattern with the new code supplied, not deferred work.

**Type consistency:** the item shape `{ key, label, desc, icon, image?, href?, external?, action?, comingSoon? }` is identical in Task 1 (definition), Task 2 (consumption), Task 3 (`onAction`), and Task 5 (mobile). `action` strings `"booking" | "mobileVet" | "travelQuote"` match `ACTION_PRESETS` in Task 3. `MegaMenu` props `{ open, onClose, items, ariaLabel, onAction }` are used identically in Tasks 3 and 4. CSS class `.mm-panel-img` asserted in Task 2's test matches the component and stylesheet.
