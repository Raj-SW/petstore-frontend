import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import TrustClaims from "./TrustClaims";

describe("TrustClaims", () => {
  it("renders all four capability claims", () => {
    render(<TrustClaims />);
    expect(screen.getByText(/Licensed veterinarians/i)).toBeInTheDocument();
    expect(screen.getByText(/Home visits across Mauritius/i)).toBeInTheDocument();
    expect(screen.getByText(/Pet relocation, end to end/i)).toBeInTheDocument();
    expect(screen.getByText(/Secure online booking/i)).toBeInTheDocument();
  });

  it("carries no numeric figure — these are capabilities, not statistics", () => {
    render(<TrustClaims />);
    expect(document.querySelector(".tc-line").textContent).not.toMatch(/\d/);
  });

  it("renders one flowing line rather than a grid of cards", () => {
    render(<TrustClaims />);
    expect(document.querySelectorAll(".tc-line")).toHaveLength(1);
    expect(document.querySelectorAll(".tc-line-item")).toHaveLength(4);
  });
});
