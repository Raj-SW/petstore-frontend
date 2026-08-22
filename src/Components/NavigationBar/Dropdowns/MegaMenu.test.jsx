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

const itemByLabel = (label) =>
  [...document.querySelectorAll(".mm-item")].find(
    (el) => el.querySelector(".mm-item-label")?.textContent.startsWith(label)
  );

describe("MegaMenu", () => {
  it("renders every item label", () => {
    renderMenu();
    for (const item of ITEMS) expect(itemByLabel(item.label)).toBeTruthy();
  });

  it("shows the first item's image on open", () => {
    renderMenu();
    expect(panelImg().getAttribute("src")).toBe("alpha.jpg");
  });

  it("swaps the image when an item is hovered", () => {
    renderMenu();
    fireEvent.mouseEnter(itemByLabel("Beta"));
    expect(panelImg().getAttribute("src")).toBe("beta.jpg");
  });

  it("swaps the image on keyboard focus too", () => {
    renderMenu();
    fireEvent.focus(itemByLabel("Gamma"));
    expect(panelImg().getAttribute("src")).toBe("gamma.jpg");
  });

  it("renders a coming-soon item as disabled, not a link", () => {
    renderMenu();
    const delta = itemByLabel("Delta");
    expect(delta.tagName).not.toBe("A");
    expect(delta).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByText(/coming soon/i)).toBeInTheDocument();
  });

  it("invokes onAction instead of navigating for action items", () => {
    const onAction = vi.fn();
    const onClose = vi.fn();
    renderMenu({ onAction, onClose });
    fireEvent.click(itemByLabel("Gamma"));
    expect(onAction).toHaveBeenCalledWith("booking");
    expect(onClose).toHaveBeenCalled();
  });

  it("captions the panel with the active item's label", () => {
    renderMenu();
    expect(document.querySelector(".mm-panel-caption").textContent).toBe("Alpha");
    fireEvent.mouseEnter(itemByLabel("Beta"));
    expect(document.querySelector(".mm-panel-caption").textContent).toBe("Beta");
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

  it("keeps a short list in a single column", () => {
    renderMenu();
    expect(document.querySelectorAll(".mm-list")).toHaveLength(1);
  });

  it("splits a long list into columns so the panel grows wider, not taller", () => {
    const many = Array.from({ length: 9 }, (_, i) => ({
      key: `k${i}`, label: `Item ${i}`, desc: "d", icon: FaPaw, image: `${i}.jpg`, href: `/i${i}`,
    }));
    render(
      <MemoryRouter>
        <MegaMenu open onClose={() => {}} items={many} ariaLabel="Long menu" />
      </MemoryRouter>
    );
    expect(document.querySelectorAll(".mm-list").length).toBeGreaterThan(1);
    expect(document.querySelectorAll(".mm-item")).toHaveLength(9);
  });

  it("keeps an image-less menu in one column however long it gets", () => {
    // The account menu has 7 items and no images: splitting it would squeeze
    // long labels ("Pet Travel Applications") plus their badges off the edge.
    const many = Array.from({ length: 7 }, (_, i) => ({
      key: `a${i}`, label: `Account item ${i}`, desc: "d", icon: FaPaw, href: `/a${i}`,
    }));
    render(
      <MemoryRouter>
        <MegaMenu open onClose={() => {}} items={many} ariaLabel="Account" />
      </MemoryRouter>
    );
    expect(document.querySelectorAll(".mm-list")).toHaveLength(1);
    expect(document.querySelectorAll(".mm-item")).toHaveLength(7);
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
