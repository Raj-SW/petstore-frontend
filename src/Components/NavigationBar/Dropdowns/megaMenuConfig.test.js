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
