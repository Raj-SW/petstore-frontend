import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const real = await vi.importActual("react-router-dom");
  return { ...real, useNavigate: () => mockNavigate };
});

vi.mock("../../../assets/Services Sections Assets/veterinary-service.webp", () => ({ default: "vet.webp" }));
vi.mock("../../../assets/Services Sections Assets/boarding-service.webp", () => ({ default: "home.webp" }));
vi.mock("../../../assets/ExportImport/catflying.webp", () => ({ default: "travel.webp" }));
vi.mock("../../../assets/NavigationBarAssets/PetStore/img1.webp", () => ({ default: "shop.webp" }));

vi.mock("../../../Services/api/serviceRequestsApi", () => ({
  default: { submitAppointment: vi.fn(), submitMobileVet: vi.fn() },
}));

import ServicesSection from "./ServicesSection";

describe("ServicesSection", () => {
  beforeEach(() => vi.clearAllMocks());

  it("renders the ecosystem headline with the eyebrow above it", () => {
    render(<ServicesSection />);
    expect(screen.getByText("Welcome to the Home of Pet Care")).toBeTruthy();
    expect(screen.getByRole("heading", { name: /Everything Your Pet Needs\./ })).toBeTruthy();
    expect(screen.getByText(/Healthcare, shopping, relocation and expert advice/)).toBeTruthy();
    expect(screen.getByText(/welcoming a new puppy/)).toBeTruthy();
  });

  it("renders the four renamed cards with their blurbs", () => {
    render(<ServicesSection />);
    expect(screen.getByText("Veterinary Care")).toBeTruthy();
    expect(screen.getByText("Mobile Veterinary Care")).toBeTruthy();
    expect(screen.getByText("International Pet Travel")).toBeTruthy();
    expect(screen.getByText("Pet Store")).toBeTruthy();
    expect(screen.getByText(/Trusted medical care from experienced veterinarians/)).toBeTruthy();
    expect(screen.getByText(/Helping pets travel safely across the world/)).toBeTruthy();
    // The old labels and the never-live placeholder services are gone.
    expect(screen.queryByText("Home Visits")).toBeNull();
    expect(screen.queryByText("Pet Relocation")).toBeNull();
    expect(screen.queryByText("Shop")).toBeNull();
    expect(screen.queryByText("Coming Soon")).toBeNull();
  });

  it("replaces View Details with a per-card call to action", () => {
    render(<ServicesSection />);
    expect(screen.queryByText(/View Details/)).toBeNull();
    ["Book Appointment", "Book Home Visit", "Learn More", "Start Shopping"].forEach((label) =>
      expect(screen.getByRole("button", { name: new RegExp(label) })).toBeTruthy()
    );
  });

  it("navigates to /import-export-service from Learn More", () => {
    render(<ServicesSection />);
    fireEvent.click(screen.getByRole("button", { name: /Learn More/ }));
    expect(mockNavigate).toHaveBeenCalledWith("/import-export-service");
  });

  it("navigates to /petshop from Start Shopping", () => {
    render(<ServicesSection />);
    fireEvent.click(screen.getByRole("button", { name: /Start Shopping/ }));
    expect(mockNavigate).toHaveBeenCalledWith("/petshop");
  });

  it("opens the booking modal from Book Appointment instead of navigating", () => {
    render(<ServicesSection />);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Book Appointment/ }));
    expect(screen.getByRole("dialog", { name: /book an appointment/i })).toBeTruthy();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("opens the mobile vet modal from Book Home Visit", () => {
    render(<ServicesSection />);
    fireEvent.click(screen.getByRole("button", { name: /Book Home Visit/ }));
    expect(screen.getByRole("dialog", { name: /we come to you/i })).toBeTruthy();
  });

  it("renders the five trust badges below the cards", () => {
    render(<ServicesSection />);
    ["Licensed", "Trusted by", "International", "Quality", "Secure Online"].forEach((label) =>
      expect(screen.getByText(label)).toBeTruthy()
    );
    expect(screen.getByText("Relocation Support")).toBeTruthy();
  });
});
