import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import TrustStrip from "./TrustStrip";

afterEach(() => vi.unstubAllGlobals());

function stubReducedMotion() {
  vi.stubGlobal("matchMedia", (query) => ({
    matches: true, media: query,
    addEventListener: () => {}, removeEventListener: () => {},
    addListener: () => {}, removeListener: () => {},
  }));
}

describe("TrustStrip", () => {
  it("renders both trust and stats content under reduced motion", () => {
    stubReducedMotion();
    render(<TrustStrip />);
    expect(screen.getByText(/Licensed Veterinarian/i)).toBeInTheDocument();
    expect(screen.getByText(/Happy Pets Treated/i)).toBeInTheDocument();
    expect(screen.getByText(/Mobile Vet Available/i)).toBeInTheDocument();
    expect(screen.getByText(/Pet Travel Support/i)).toBeInTheDocument();
  });
});
