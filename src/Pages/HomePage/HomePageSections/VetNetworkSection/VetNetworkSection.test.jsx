import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const real = await vi.importActual("react-router-dom");
  return { ...real, useNavigate: () => mockNavigate };
});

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
    useReducedMotion: () => true, // disables auto-advance in tests — deterministic
  };
});

vi.mock("../../../../Services/api/professionalsApi", () => ({
  default: { getProfessionals: vi.fn() },
}));

vi.mock("../../../../Components/HelperComponents/SkeletonCard/SkeletonCard", () => ({
  default: () => <div data-testid="skeleton" />,
}));

import professionalsApi from "../../../../Services/api/professionalsApi";
import VetNetworkSection from "./VetNetworkSection";

const PROS = [
  {
    _id: "p1",
    name: "Anisha Ramgoolam",
    role: "veterinarian",
    address: "12 Royal Road, Curepipe",
    phoneNumber: "52001001",
    professionalInfo: {
      specialization: "Small-animal surgery",
      rating: 4.9,
      reviewCount: 184,
      experience: 12,
      clinicName: "ABC Veterinary Clinic",
      speciesTreated: ["Dogs", "Cats", "Birds"],
      // Every weekday open, so "Available Today" is deterministic whenever
      // the suite runs.
      availability: Object.fromEntries(
        ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]
          .map((d) => [d, { startTime: "08:00", endTime: "17:00", isAvailable: true }])
      ),
    },
    profileImage: { url: "https://img/anisha.jpg" },
  },
  {
    _id: "p2",
    name: "Kevin Chan",
    role: "veterinarian",
    // flattened shape + no image + no rating: exercises normalizer and fallbacks
    specialization: "Exotic medicine",
  },
];

beforeEach(() => {
  vi.clearAllMocks();
  professionalsApi.getProfessionals.mockResolvedValue({ data: PROS });
});

describe("VetNetworkSection (spotlight)", () => {
  it("fetches veterinarians only and shows the first in the spotlight", async () => {
    render(<MemoryRouter><VetNetworkSection /></MemoryRouter>);
    expect(await screen.findByText("Anisha Ramgoolam")).toBeInTheDocument();
    // Vets only — an unfiltered top-by-rating list is mostly groomers/trainers,
    // which contradicts the section title.
    expect(professionalsApi.getProfessionals).toHaveBeenCalledWith({
      role: "veterinarian",
      limit: 12,
      sortBy: "professionalInfo.rating",
      sortOrder: "desc",
    });
    expect(screen.getByText(/Small-animal surgery/)).toBeInTheDocument();
  });

  it("renders the new heading and its supporting line", async () => {
    render(<MemoryRouter><VetNetworkSection /></MemoryRouter>);
    await screen.findByText("Anisha Ramgoolam");
    expect(screen.getByText("Find a Veterinarian You Can Trust")).toBeInTheDocument();
    expect(screen.getByText("Discover trusted veterinarians across Mauritius.")).toBeInTheDocument();
  });

  it("shows rating with review count, clinic, locality and today's hours", async () => {
    render(<MemoryRouter><VetNetworkSection /></MemoryRouter>);
    await screen.findByText("Anisha Ramgoolam");
    expect(screen.getByText(/4\.9 \(184 Reviews\)/)).toBeInTheDocument();
    expect(screen.getByText("ABC Veterinary Clinic")).toBeInTheDocument();
    // Locality only — the street part of the address is noise on a card.
    expect(screen.getByText("Curepipe")).toBeInTheDocument();
    expect(screen.getByText(/Available Today/)).toBeInTheDocument();
    expect(screen.getByText("08:00 – 17:00")).toBeInTheDocument();
  });

  it("lists the species the vet treats", async () => {
    render(<MemoryRouter><VetNetworkSection /></MemoryRouter>);
    await screen.findByText("Anisha Ramgoolam");
    ["Dogs", "Cats", "Birds"].forEach((sp) =>
      expect(screen.getByText(sp)).toBeInTheDocument()
    );
  });

  it("offers both CTAs — Book Appointment dials the vet, View Profile navigates", async () => {
    render(<MemoryRouter><VetNetworkSection /></MemoryRouter>);
    await screen.findByText("Anisha Ramgoolam");

    expect(screen.getByRole("link", { name: /Book Appointment/i }))
      .toHaveAttribute("href", "tel:52001001");

    fireEvent.click(screen.getByRole("button", { name: /View Profile/i }));
    expect(mockNavigate).toHaveBeenCalledWith("/appointments/professional/p1");
  });

  it("falls back to WhatsApp when the vet has no phone number", async () => {
    professionalsApi.getProfessionals.mockResolvedValue({ data: [PROS[1]] });
    render(<MemoryRouter><VetNetworkSection /></MemoryRouter>);
    await screen.findByText("Kevin Chan");
    expect(screen.getByRole("link", { name: /Book Appointment/i }).getAttribute("href"))
      .toMatch(/wa\.me/);
  });

  it("steps through vets with Previous / Next", async () => {
    render(<MemoryRouter><VetNetworkSection /></MemoryRouter>);
    await screen.findByText("Anisha Ramgoolam");
    expect(screen.getByText("1 / 2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Next Vet/i }));
    expect(await screen.findByText("Kevin Chan")).toBeInTheDocument();
    expect(screen.getByText("2 / 2")).toBeInTheDocument();

    // Wraps around rather than dead-ending.
    fireEvent.click(screen.getByRole("button", { name: /Next Vet/i }));
    expect(await screen.findByText("Anisha Ramgoolam")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Previous Vet/i }));
    expect(await screen.findByText("Kevin Chan")).toBeInTheDocument();
  });

  it("hides Previous / Next when there is only one vet", async () => {
    professionalsApi.getProfessionals.mockResolvedValue({ data: [PROS[0]] });
    render(<MemoryRouter><VetNetworkSection /></MemoryRouter>);
    await screen.findByText("Anisha Ramgoolam");
    expect(screen.queryByRole("button", { name: /Next Vet/i })).toBeNull();
  });

  it("degrades gracefully for a vet with no photo, rating, clinic or hours", async () => {
    professionalsApi.getProfessionals.mockResolvedValue({ data: [PROS[1]] });
    render(<MemoryRouter><VetNetworkSection /></MemoryRouter>);
    await screen.findByText("Kevin Chan");
    expect(screen.getByText("KC")).toBeInTheDocument();       // monogram
    expect(screen.queryByTestId("vn-eyebrow")).toBeNull();     // no 0-star row
    expect(screen.queryByText(/Available Today/)).toBeNull();
    expect(screen.getByText(/Exotic medicine/)).toBeInTheDocument();
  });

  it("renders nothing when the API returns no professionals", async () => {
    professionalsApi.getProfessionals.mockResolvedValue({ data: [] });
    const { container } = render(<MemoryRouter><VetNetworkSection /></MemoryRouter>);
    await waitFor(() => expect(container.firstChild).toBeNull());
  });
});
