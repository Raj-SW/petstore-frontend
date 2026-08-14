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
