import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

vi.mock("framer-motion", async () => {
  const React = await import("react");
  const FRAMER_PROPS = new Set([
    "initial", "animate", "exit", "transition", "whileInView", "whileHover",
    "whileTap", "viewport", "layoutId", "layout", "variants",
  ]);
  const cache = new Map();
  const motion = new Proxy({}, {
    get: (_t, tag) => {
      if (!cache.has(tag)) {
        cache.set(tag, React.forwardRef(({ children, ...props }, ref) => {
          const rest = {};
          for (const k of Object.keys(props)) if (!FRAMER_PROPS.has(k)) rest[k] = props[k];
          return React.createElement(tag, { ref, ...rest }, children);
        }));
      }
      return cache.get(tag);
    },
  });
  return { motion, AnimatePresence: ({ children }) => children, useReducedMotion: () => false };
});

vi.mock("../../Services/api/newsletterApi", () => ({
  default: { subscribe: vi.fn() },
}));
vi.mock("../../Services/api/serviceRequestsApi", () => ({
  default: { submitAppointment: vi.fn(), submitMobileVet: vi.fn() },
}));

const addToast = vi.fn();
vi.mock("../../context/ToastContext", () => ({ useToast: () => ({ addToast }) }));

vi.mock("../../assets/Decoratives/paw.png", () => ({ default: "paw.png" }));
vi.mock("../../assets/HeroSectionAssets/VitalPaws Logo.png", () => ({ default: "logo.png" }));

import newsletterApi from "../../Services/api/newsletterApi";
import Footer from "./Footer";

beforeEach(() => vi.clearAllMocks());

describe("Footer", () => {
  it("leads with the new positioning line and newsletter pitch", () => {
    render(<Footer />);
    expect(screen.getByText(/Complete care for every stage/)).toBeInTheDocument();
    expect(screen.getByText("Pet care worth knowing.")).toBeInTheDocument();
    expect(screen.getByText(/straight to your inbox/)).toBeInTheDocument();
  });

  it("shows where the clinic is and how to reach it", () => {
    render(<Footer />);
    expect(screen.getByText(/Piton, Mauritius/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /\+230 5758 0480/ }))
      .toHaveAttribute("href", "tel:+23057580480");
  });

  it("opens the booking modal from View clinic hours, where the hours live", () => {
    render(<Footer />);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /View clinic hours/i }));
    expect(screen.getByRole("dialog", { name: /book an appointment/i })).toBeTruthy();
    expect(screen.getAllByText(/4:30 PM – 6:00 PM/).length).toBeGreaterThan(0);
  });

  it("opens the mobile vet flow from the Care column", () => {
    render(<Footer />);
    fireEvent.click(screen.getByRole("button", { name: /Mobile Vet \/ Home Visits/i }));
    expect(screen.getByRole("dialog", { name: /we come to you/i })).toBeTruthy();
  });

  it("uses category values the catalogue actually stores", () => {
    render(<Footer />);
    // Plural — the old links used ?category=dog, which matches nothing.
    expect(screen.getByRole("link", { name: "Dogs" }))
      .toHaveAttribute("href", "/petshop?category=dogs");
    expect(screen.getByRole("link", { name: "Cats" }))
      .toHaveAttribute("href", "/petshop?category=cats");
  });

  it("links nowhere that does not exist", () => {
    render(<Footer />);
    // Pages that were never built must not be advertised.
    ["FAQs", "Delivery Information", "Returns & Refunds", "Terms of Service", "Privacy Policy"]
      .forEach((label) => expect(screen.queryByText(label)).toBeNull());
    // The old Terms/Privacy links pointed at "/" and silently bounced home.
    const deadLinks = screen.getAllByRole("link").filter((a) => a.getAttribute("href") === "/");
    expect(deadLinks).toHaveLength(0);
  });

  it("keeps WhatsApp out of the follow row and gives it its own call to action", () => {
    render(<Footer />);
    const follow = ["Instagram", "Facebook", "TikTok"];
    follow.forEach((label) =>
      expect(screen.getByRole("link", { name: label })).toBeInTheDocument()
    );
    expect(screen.getByText("Follow VitalPaws")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /WhatsApp us/i }).getAttribute("href"))
      .toMatch(/wa\.me/);
  });

  it("subscribes with the entered address", async () => {
    newsletterApi.subscribe.mockResolvedValue({ message: "Subscribed!" });
    render(<Footer />);
    fireEvent.change(screen.getByPlaceholderText("Your email address"), {
      target: { value: "raj@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Subscribe/i }));
    expect(newsletterApi.subscribe).toHaveBeenCalledWith("raj@example.com");
  });
});
