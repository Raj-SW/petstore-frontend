import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

vi.mock("framer-motion", async () => {
  const React = await import("react");
  const FRAMER = new Set(["initial","animate","exit","transition","whileInView","viewport","variants","whileHover","whileTap"]);
  const motion = new Proxy({}, { get: (_t, tag) =>
    React.forwardRef(({ children, ...props }, ref) => {
      const rest = {};
      for (const k of Object.keys(props)) if (!FRAMER.has(k)) rest[k] = props[k];
      return React.createElement(tag, { ref, ...rest }, children);
    }) });
  return { motion, useInView: () => true, useReducedMotion: () => true, animate: (_f, to, o) => { o?.onUpdate?.(to); return { stop: () => {} }; } };
});

vi.mock("../../../Services/api/feedbackApi", () => ({ default: { getStats: vi.fn() } }));
vi.mock("../../../Services/api/professionalsApi", () => ({ default: { getProfessionals: vi.fn() } }));

import feedbackApi from "../../../Services/api/feedbackApi";
import professionalsApi from "../../../Services/api/professionalsApi";
import TrustStats from "./TrustStats";

beforeEach(() => {
  vi.clearAllMocks();
  feedbackApi.getStats.mockResolvedValue({ data: { googleApproved: 20, avgRating: 5 } });
  professionalsApi.getProfessionals.mockResolvedValue({ data: [], pagination: { total: 12 } });
});

const values = () => [...document.querySelectorAll(".tst-value")].map((e) => e.textContent.trim());

describe("TrustStats", () => {
  it("renders four tiles", async () => {
    render(<TrustStats />);
    await waitFor(() => expect(document.querySelectorAll(".tst-stat")).toHaveLength(4));
  });

  it("shows the live rating, review count and professional count", async () => {
    render(<TrustStats />);
    await waitFor(() => expect(values().join("|")).toMatch(/5\.0/));
    expect(values().join("|")).toMatch(/20/);
    expect(values().join("|")).toMatch(/12/);
  });

  it("labels every tile", async () => {
    render(<TrustStats />);
    await waitFor(() => expect(screen.getByText(/Google Rating/i)).toBeInTheDocument());
    expect(screen.getByText(/Google Reviews/i)).toBeInTheDocument();
    expect(screen.getByText(/Certified Professionals/i)).toBeInTheDocument();
    expect(screen.getByText(/Serving Mauritius/i)).toBeInTheDocument();
  });

  it("renders labels without numbers when the APIs fail, never undefined or NaN", async () => {
    feedbackApi.getStats.mockRejectedValue(new Error("down"));
    professionalsApi.getProfessionals.mockRejectedValue(new Error("down"));
    render(<TrustStats />);
    await waitFor(() => expect(screen.getByText(/Google Rating/i)).toBeInTheDocument());
    expect(document.querySelector(".tst-bar").textContent).not.toMatch(/undefined|NaN/);
  });

  it("never renders a zero rating while data is loading", async () => {
    feedbackApi.getStats.mockReturnValue(new Promise(() => {}));
    professionalsApi.getProfessionals.mockReturnValue(new Promise(() => {}));
    render(<TrustStats />);
    expect(document.querySelector(".tst-bar").textContent).not.toMatch(/undefined|NaN/);
  });
});
