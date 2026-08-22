import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";

vi.mock("framer-motion", async () => {
  const React = await import("react");
  const FRAMER_PROPS = new Set([
    "initial", "animate", "exit", "transition", "whileInView", "whileHover",
    "whileTap", "viewport", "layoutId", "layout", "variants",
  ]);
  const motion = new Proxy(
    {},
    {
      get: (_t, tag) =>
        React.forwardRef(({ children, ...props }, ref) => {
          const rest = {};
          for (const k of Object.keys(props)) {
            if (!FRAMER_PROPS.has(k)) rest[k] = props[k];
          }
          return React.createElement(tag, { ref, ...rest }, children);
        }),
    }
  );
  return {
    motion,
    useInView: () => true,
  };
});

// Carousel mocked to lightweight passthroughs — embla needs real layout/ResizeObserver.
// setApi is fed a fake embla api reporting 2 snaps so the section shows its arrows
// (they are hidden when everything fits in one view).
vi.mock("@/Components/ui/carousel", async () => {
  const React = await import("react");
  const fakeApi = {
    scrollSnapList: () => [0, 1],
    selectedScrollSnap: () => 0,
    scrollTo: () => {},
    on: () => {},
    off: () => {},
  };
  return {
    Carousel: ({ children, setApi }) => {
      React.useEffect(() => { setApi?.(fakeApi); }, [setApi]);
      return <div data-testid="carousel">{children}</div>;
    },
    CarouselContent: ({ children }) => <div>{children}</div>,
    CarouselItem: ({ children }) => <div>{children}</div>,
    CarouselPrevious: () => <button type="button">prev</button>,
    CarouselNext: () => <button type="button">next</button>,
  };
});

vi.mock("../../../../Components/HelperComponents/ProductCard/ProductCardV2", () => ({
  default: ({ title, recommendBadge }) => (
    <div data-badge={recommendBadge}>{title}</div>
  ),
}));

vi.mock("@/Services/api/productsApi", () => ({
  default: { getProducts: vi.fn() },
}));

import productsApi from "@/Services/api/productsApi";
import VetRecommendedSection from "./VetRecommendedSection";

// Names carry the keywords the "Shop by Need" chips match on.
const NAMES = [
  "Herbal Pet Shampoo",      // Skin & Coat
  "Ocean Fish Cat Food",     // Cats
  "Tick & Flea Control",     // Flea & Tick
  "Joint Mobility Chews",    // Joint Care
];

const makeProducts = (n) =>
  Array.from({ length: n }, (_, i) => ({
    _id: `p${i}`,
    name: NAMES[i % NAMES.length],
    price: 10,
    images: [{ url: "" }],
    categories: [i % 2 === 0 ? "dogs" : "cats"],
  }));

beforeEach(() => vi.clearAllMocks());

describe("VetRecommendedSection", () => {
  it("requests vetRecommended=true active products beyond one desktop view", async () => {
    productsApi.getProducts.mockResolvedValue({ data: makeProducts(4) });
    render(<VetRecommendedSection />);
    await waitFor(() => {
      expect(productsApi.getProducts).toHaveBeenCalledWith({
        vetRecommended: true,
        isActive: true,
        limit: 8,
      });
    });
  });

  it("renders the returned products inside the shared Carousel", async () => {
    productsApi.getProducts.mockResolvedValue({ data: makeProducts(4) });
    render(<VetRecommendedSection />);
    expect(await screen.findByTestId("carousel")).toBeTruthy();
    expect(screen.getByText(NAMES[0])).toBeTruthy();
    expect(screen.getByText(NAMES[3])).toBeTruthy();
  });

  it("renders the carousel prev/next controls", async () => {
    productsApi.getProducts.mockResolvedValue({ data: makeProducts(4) });
    render(<VetRecommendedSection />);
    // findByRole (not getByRole): the arrows appear only after the mocked
    // embla setApi effect flushes its snaps state — a tick after the data.
    expect(await screen.findByRole("button", { name: /prev/i })).toBeTruthy();
    expect(await screen.findByRole("button", { name: /next/i })).toBeTruthy();
  });

  it("renders the section title and Explore the Pet Store CTA", async () => {
    productsApi.getProducts.mockResolvedValue({ data: makeProducts(2) });
    render(<VetRecommendedSection />);
    await screen.findByText(NAMES[0]);
    expect(screen.getByText(/Our Veterinarians[’'] Top Picks/)).toBeTruthy();
    expect(screen.getByText(/we genuinely recommend in our daily practice/)).toBeTruthy();
    expect(screen.getByRole("link", { name: /explore the pet store/i })).toBeTruthy();
  });

  it("rotates the recommendation badge instead of repeating one label", async () => {
    productsApi.getProducts.mockResolvedValue({ data: makeProducts(4) });
    render(<VetRecommendedSection />);
    await screen.findByText(NAMES[0]);
    const badges = [0, 1, 2, 3].map(
      (i) => screen.getByText(NAMES[i]).getAttribute("data-badge")
    );
    expect(badges).toEqual([
      "Most Recommended", "Trusted Choice", "Most Recommended", "Trusted Choice",
    ]);
  });

  it("offers Shop by Need chips only for needs something matches", async () => {
    productsApi.getProducts.mockResolvedValue({ data: makeProducts(4) });
    render(<VetRecommendedSection />);
    await screen.findByText(NAMES[0]);
    expect(screen.getByText("Shop by Need")).toBeTruthy();
    expect(screen.getByRole("button", { name: "All" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Skin & Coat/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Flea & Tick/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Joint Care/ })).toBeTruthy();
    // No product mentions puppies, so that chip would open an empty carousel.
    expect(screen.queryByRole("button", { name: /Puppies/ })).toBeNull();
  });

  it("filters the carousel to the chosen need and back", async () => {
    productsApi.getProducts.mockResolvedValue({ data: makeProducts(4) });
    render(<VetRecommendedSection />);
    await screen.findByText(NAMES[0]);

    fireEvent.click(screen.getByRole("button", { name: /Flea & Tick/ }));
    expect(screen.getByText(NAMES[2])).toBeTruthy();   // Tick & Flea Control
    expect(screen.queryByText(NAMES[0])).toBeNull();   // shampoo

    fireEvent.click(screen.getByRole("button", { name: "All" }));
    expect(screen.getByText(NAMES[0])).toBeTruthy();
  });

  it("matches a need by category when products are tagged with its name", async () => {
    productsApi.getProducts.mockResolvedValue({
      data: [
        // Name says nothing about joints — only the category tag does.
        {
          _id: "x", name: "Unmatched Item", price: 1, images: [{ url: "" }],
          categories: ["Joint Care"],
        },
        // A second need, so the bar clears its one-chip hide rule.
        {
          _id: "y", name: "Herbal Pet Shampoo", price: 1, images: [{ url: "" }],
          categories: ["general"],
        },
      ],
    });
    render(<VetRecommendedSection />);
    await screen.findByText("Unmatched Item");
    expect(screen.getByRole("button", { name: /Joint Care/ })).toBeTruthy();
  });

  it("hides the filter bar when only one need matches", async () => {
    productsApi.getProducts.mockResolvedValue({
      data: makeProducts(3).map((p) => ({ ...p, name: "Plain Item", categories: ["general"] })),
    });
    render(<VetRecommendedSection />);
    await screen.findAllByText("Plain Item");
    expect(screen.queryByText("Shop by Need")).toBeNull();
  });

  it("renders nothing when there are no vet recommended products", async () => {
    productsApi.getProducts.mockResolvedValue({ data: [] });
    const { container } = render(<VetRecommendedSection />);
    await waitFor(() => expect(productsApi.getProducts).toHaveBeenCalled());
    expect(container).toBeEmptyDOMElement();
  });

  it("logs and does not crash when the request fails", async () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    productsApi.getProducts.mockRejectedValue(new Error("network fail"));
    const { container } = render(<VetRecommendedSection />);
    await waitFor(() => expect(errSpy).toHaveBeenCalled());
    expect(container).toBeEmptyDOMElement();
    errSpy.mockRestore();
  });
});
