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
