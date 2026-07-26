import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("../../../../Services/api/feedbackApi", () => ({
  default: { getStats: vi.fn() },
}));
import feedbackApi from "../../../../Services/api/feedbackApi";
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
  it("shows the live google review count from the API", async () => {
    feedbackApi.getStats.mockResolvedValue({ data: { googleApproved: 20, avgRating: 5 } });
    stubReducedMotion();
    render(<TrustStrip />);
    expect((await screen.findAllByText(/20\+/)).length).toBeGreaterThan(0);
    expect(screen.getByText(/Licensed Veterinarian/i)).toBeInTheDocument();
  });

  it("still renders labels when the stats call fails", async () => {
    feedbackApi.getStats.mockRejectedValue(new Error("boom"));
    stubReducedMotion();
    render(<TrustStrip />);
    expect(await screen.findByText(/Happy Pets Treated/i)).toBeInTheDocument();
    expect(screen.getByText(/Mobile Vet Available/i)).toBeInTheDocument();
  });
});
