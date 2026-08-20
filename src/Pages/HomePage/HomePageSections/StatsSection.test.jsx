import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

vi.mock("framer-motion", async () => {
  const React = await import("react");
  const FRAMER_PROPS = new Set([
    "initial", "animate", "exit", "transition", "whileInView", "whileHover",
    "whileTap", "viewport", "layoutId", "layout", "variants",
  ]);
  const motion = new Proxy({}, {
    get: (_t, tag) =>
      React.forwardRef(({ children, ...props }, ref) => {
        const rest = {};
        for (const k of Object.keys(props)) if (!FRAMER_PROPS.has(k)) rest[k] = props[k];
        return React.createElement(tag, { ref, ...rest }, children);
      }),
  });
  return {
    motion,
    AnimatePresence: ({ children }) => children,
    useInView: () => true,
    useReducedMotion: () => true, // counters render final values; marquee static
    // count-up helper: jump straight to the target so tests are deterministic
    animate: (_from, to, opts) => { opts?.onUpdate?.(to); return { stop: () => {} }; },
  };
});

vi.mock("../../../Services/api/feedbackApi", () => ({
  default: { getFeedback: vi.fn(), getStats: vi.fn() },
}));

vi.mock("../../../Services/api/professionalsApi", () => ({
  default: { getProfessionals: vi.fn() },
}));

vi.mock("../../../assets/StatsSection/vet-with-dog.jpg", () => ({ default: "vet.jpg" }));

import feedbackApi from "../../../Services/api/feedbackApi";
import professionalsApi from "../../../Services/api/professionalsApi";
import StatsSection from "./StatsSection";

const FEEDBACK = [
  { _id: "f1", name: "Amina Joomun", role: "Dog mum", rating: 5,
    message: "The veterinary team diagnosed my dog quickly and the follow-up care was outstanding.",
    photos: [{ url: "https://img/amina.jpg" }] },
  { _id: "f2", name: "Kevin Chan", rating: 4,
    message: "Grooming is exceptional and my cat actually enjoys going there now." },
  { _id: "f3", name: "Priya Nair", rating: 0,
    message: "Lovely welcoming team, my rabbit felt at home." },
];

beforeEach(() => {
  vi.clearAllMocks();
  feedbackApi.getFeedback.mockResolvedValue({ data: FEEDBACK });
  feedbackApi.getStats.mockResolvedValue({ data: { googleApproved: 20, avgRating: 5 } });
  professionalsApi.getProfessionals.mockResolvedValue({ data: [], pagination: { total: 12 } });
});

describe("StatsSection (trust story band)", () => {
  it("fetches feedback and features the first testimonial with author and stars", async () => {
    render(<StatsSection />);
    expect(await screen.findByText(/follow-up care was outstanding/)).toBeInTheDocument();
    expect(feedbackApi.getFeedback).toHaveBeenCalledWith({ limit: 12 });
    expect(screen.getByText(/Amina Joomun/)).toBeInTheDocument();
    // both the featured note and Amina's chip carry the label — assert at least one
    expect(screen.getAllByLabelText("Rated 5 out of 5").length).toBeGreaterThanOrEqual(1);
  });

  it("falls back to the hardcoded testimonials when the API rejects", async () => {
    feedbackApi.getFeedback.mockRejectedValue(new Error("boom"));
    const { container } = render(<StatsSection />);
    await waitFor(() =>
      expect(container.querySelector(".ts-author").textContent).toMatch(/John Corner, Melbourne/i)
    );
  });

  it("clicking a marquee chip features that testimonial and marks it pressed", async () => {
    render(<StatsSection />);
    await screen.findByText(/follow-up care was outstanding/);
    const chip = screen.getByRole("button", { name: /Kevin/ });
    fireEvent.click(chip);
    expect(await screen.findByText(/enjoys going there now/)).toBeInTheDocument();
    expect(chip).toHaveAttribute("aria-pressed", "true");
  });

  it("shows a monogram disc when the featured testimonial has no photo", async () => {
    render(<StatsSection />);
    await screen.findByText(/follow-up care was outstanding/);
    fireEvent.click(screen.getByRole("button", { name: /Kevin/ }));
    await screen.findByText(/enjoys going there now/);
    expect(screen.getByTestId("ts-monogram").textContent).toBe("K");
  });

  it("reduced motion renders the marquee as a static grid without duplicate chips", async () => {
    render(<StatsSection />);
    await screen.findByText(/follow-up care was outstanding/);
    // one chip per testimonial — no aria-hidden duplicate track
    const chips = screen.getAllByRole("button", { name: /Amina|Kevin|Priya/ });
    expect(chips).toHaveLength(3);
    expect(document.querySelector(".ts-track[aria-hidden]")).toBeNull();
  });

  it("recovers a photo URL from the legacy char-indexed corrupt shape", async () => {
    // Mongoose casting a bare URL string into the {url, publicId} subdoc
    // spreads it into char-indexed keys — the reader must reassemble it.
    const corrupt = {};
    "https://img/x.jpg".split("").forEach((c, i) => { corrupt[i] = c; });
    feedbackApi.getFeedback.mockResolvedValue({
      data: [{ _id: "c1", name: "Corrupt Carl", rating: 5, message: "great!", photos: [corrupt] }],
    });
    render(<StatsSection />);
    await screen.findByText(/great!/);
    const img = document.querySelector(".ts-polaroid img");
    expect(img).not.toBeNull();
    expect(img.getAttribute("src")).toBe("https://img/x.jpg");
  });

  it("renders the merged heading and the live stat labels", async () => {
    render(<StatsSection />);
    await screen.findByText(/follow-up care was outstanding/);
    const labels = document.querySelector(".tst-bar").textContent;
    expect(document.querySelector(".ts-mission-heading").textContent)
      .toMatch(/Trusted by Pet Owners Across Mauritius/i);
    expect(labels).toMatch(/Google Rating/i);
    expect(labels).toMatch(/Certified Professionals/i);
    expect(labels).toMatch(/Serving Mauritius/i);
  });

  it("dot N selects testimonial N", async () => {
    render(<StatsSection />);
    await screen.findByText(/follow-up care was outstanding/);
    fireEvent.click(screen.getByRole("button", { name: "Go to testimonial 3" }));
    expect(await screen.findByText(/rabbit felt at home/)).toBeInTheDocument();
  });

  it("renders prev/next arrows that navigate testimonials and stop auto-advance", async () => {
    render(<StatsSection />);
    await screen.findByText(/follow-up care was outstanding/);
    fireEvent.click(screen.getByRole("button", { name: "Next testimonial" }));
    expect(await screen.findByText(/enjoys going there now/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Previous testimonial" }));
    expect(await screen.findByText(/follow-up care was outstanding/)).toBeInTheDocument();
  });

  it("renders the chip wall statically (no duplicate track) when fewer than 8 testimonials", async () => {
    render(<StatsSection />);
    await screen.findByText(/follow-up care was outstanding/);
    expect(document.querySelector('.ts-track[aria-hidden="true"]')).toBeNull();
  });

  it("badges a google-source review", async () => {
    feedbackApi.getFeedback.mockResolvedValue({ data: [
      { _id: "g1", name: "Nal Raj", rating: 5, message: "Great place, very helpful.", source: "google" },
    ] });
    render(<StatsSection />);
    expect(await screen.findByText(/Great place, very helpful/i)).toBeInTheDocument();
    expect(screen.getByText(/via Google/i)).toBeInTheDocument();
  });

  it("leads with the merged trust heading", async () => {
    const { container } = render(<StatsSection />);
    await waitFor(() =>
      expect(container.querySelector(".ts-mission-heading").textContent).toMatch(
        /Trusted by Pet Owners Across Mauritius/i
      )
    );
  });

  it("shows the new promise copy", async () => {
    const { container } = render(<StatsSection />);
    await waitFor(() =>
      expect(container.querySelector(".ts-mission-body").textContent).toMatch(
        /Every pet deserves compassionate, honest and modern/i
      )
    );
  });

  it("renders the trust claims line", async () => {
    const { container } = render(<StatsSection />);
    await waitFor(() => expect(container.querySelector(".tc-line")).toBeTruthy());
    const claims = container.querySelector(".tc-line").textContent;
    expect(claims).toMatch(/Licensed veterinarians/i);
    expect(claims).toMatch(/Secure online booking/i);
  });

  it("offers a booking CTA that opens the appointment modal", async () => {
    const { container } = render(<StatsSection />);
    await waitFor(() => expect(container.querySelector(".ts-cta-btn--primary")).toBeTruthy());
    fireEvent.click(container.querySelector(".ts-cta-btn--primary"));
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeTruthy());
  });
});
