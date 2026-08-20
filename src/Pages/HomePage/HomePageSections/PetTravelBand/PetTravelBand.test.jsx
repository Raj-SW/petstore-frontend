import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

const mockNavigate = vi.fn();
vi.mock("react-router-dom", () => ({ useNavigate: () => mockNavigate }));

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

vi.mock("../../../../assets/PetTravel/pettravel.jpg", () => ({ default: "pettravel.jpg" }));

import PetTravelBand from "./PetTravelBand";

beforeEach(() => vi.clearAllMocks());

describe("PetTravelBand", () => {
  it("renders the new headline and subheading", () => {
    render(<PetTravelBand />);
    expect(screen.getByText(/We've Got Everything Covered/i)).toBeInTheDocument();
    expect(screen.getByText(/VitalPaws manages every step/i)).toBeInTheDocument();
  });

  it("renders all three benefits", () => {
    render(<PetTravelBand />);
    expect(screen.getByText(/No confusing paperwork/i)).toBeInTheDocument();
    expect(screen.getByText(/every country's entry requirement/i)).toBeInTheDocument();
    expect(screen.getByText(/One dedicated team from start to finish/i)).toBeInTheDocument();
  });

  it("renders all three trust indicators", () => {
    render(<PetTravelBand />);
    expect(screen.getByText(/Multiple Countries Served/i)).toBeInTheDocument();
    expect(screen.getByText(/Dedicated Support Throughout/i)).toBeInTheDocument();
    expect(screen.getByText(/Trusted by Pet Parents/i)).toBeInTheDocument();
  });

  it("renders the no-obligation promise above the button", () => {
    render(<PetTravelBand />);
    expect(screen.getByText(/No obligation consultation/i)).toBeInTheDocument();
  });

  it("navigates to the pet travel page from the new CTA", () => {
    render(<PetTravelBand />);
    fireEvent.click(screen.getByRole("button", { name: /Start Your Pet Relocation/i }));
    expect(mockNavigate).toHaveBeenCalledWith("/import-export-service");
  });

  it("includes the journey timeline", () => {
    render(<PetTravelBand />);
    expect(screen.getByText(/Your Journey/i)).toBeInTheDocument();
    expect(screen.getByText("Safe Arrival")).toBeInTheDocument();
  });

  it("keeps the photo described and the decorative stamp hidden from screen readers", () => {
    render(<PetTravelBand />);
    const img = document.querySelector(".ptb-image");
    expect(img.getAttribute("alt")).toBeTruthy();
    const stamp = document.querySelector(".ptb-stamp");
    expect(stamp).not.toBeNull();
    expect(stamp).toHaveAttribute("aria-hidden", "true");
  });
});
