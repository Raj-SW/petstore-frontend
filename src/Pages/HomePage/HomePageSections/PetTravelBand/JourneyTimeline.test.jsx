import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("framer-motion", async () => {
  const React = await import("react");
  const FRAMER = new Set(["initial", "animate", "exit", "transition", "whileInView", "viewport", "variants", "whileHover", "whileTap"]);
  const motion = new Proxy({}, {
    get: (_t, tag) =>
      React.forwardRef(({ children, ...props }, ref) => {
        const rest = {};
        for (const k of Object.keys(props)) if (!FRAMER.has(k)) rest[k] = props[k];
        return React.createElement(tag, { ref, ...rest }, children);
      }),
  });
  return { motion, useInView: () => true, useReducedMotion: () => true };
});

import JourneyTimeline from "./JourneyTimeline";

const STEPS = ["Consultation", "Documents", "Veterinary Checks", "Flight Preparation", "Safe Arrival"];

describe("JourneyTimeline", () => {
  it("renders the heading", () => {
    render(<JourneyTimeline />);
    expect(screen.getByText(/Your Journey/i)).toBeInTheDocument();
  });

  it("renders all five steps in order", () => {
    render(<JourneyTimeline />);
    const rendered = [...document.querySelectorAll(".jt-step-label")].map((e) => e.textContent.trim());
    expect(rendered).toEqual(STEPS);
  });

  it("renders the steps as an ordered list", () => {
    render(<JourneyTimeline />);
    const list = document.querySelector("ol.jt-list");
    expect(list).not.toBeNull();
    expect(list.querySelectorAll("li")).toHaveLength(5);
  });

  it("numbers the steps 1 through 5", () => {
    render(<JourneyTimeline />);
    const nums = [...document.querySelectorAll(".jt-step-num")].map((e) => e.textContent.trim());
    expect(nums).toEqual(["1", "2", "3", "4", "5"]);
  });
});
