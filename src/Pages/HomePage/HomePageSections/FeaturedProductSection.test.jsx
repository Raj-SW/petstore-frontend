import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, within, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

// framer-motion's AnimatePresence mode="wait" never completes its exit
// animation in jsdom, which blocks the next tab's content from mounting.
// Stub it to plain elements so tab switching is deterministic.
vi.mock("framer-motion", async () => {
  const React = await import("react");
  const FRAMER_PROPS = new Set([
    "initial", "animate", "exit", "transition", "whileInView", "whileHover",
    "whileTap", "viewport", "layoutId", "layout", "variants",
  ]);
  // Cached per tag: returning a fresh component type on every property access
  // makes React remount the subtree on each re-render, which detaches element
  // references the test is still holding.
  const cache = new Map();
  const motion = new Proxy(
    {},
    {
      get: (_t, tag) => {
        if (!cache.has(tag)) {
          cache.set(tag, React.forwardRef(({ children, ...props }, ref) => {
            const rest = {};
            for (const k of Object.keys(props)) {
              if (!FRAMER_PROPS.has(k)) rest[k] = props[k];
            }
            return React.createElement(tag, { ref, ...rest }, children);
          }));
        }
        return cache.get(tag);
      },
    }
  );
  return {
    motion,
    AnimatePresence: ({ children }) => React.createElement(React.Fragment, null, children),
    useInView: () => true,
  };
});

// Carousel mocked to lightweight passthroughs — embla needs real layout/ResizeObserver
vi.mock("@/Components/ui/carousel", () => ({
  Carousel: ({ children }) => <div data-testid="carousel">{children}</div>,
  CarouselContent: ({ children }) => <div>{children}</div>,
  CarouselItem: ({ children }) => <div>{children}</div>,
  CarouselPrevious: () => <button type="button">prev</button>,
  CarouselNext: () => <button type="button">next</button>,
}));

// Autoplay plugin construction is not exercised here
vi.mock("./featuredAutoplay", () => ({ buildCarouselPlugins: () => [] }));

// ProductCardV2 depends on CartContext; stub it to its title so this test
// stays focused on the section's data + layout logic.
vi.mock("../../../Components/HelperComponents/ProductCard/ProductCardV2", () => ({
  default: ({ title }) => <div>{title}</div>,
}));

vi.mock("@/Services/api/productsApi", () => ({
  default: { getFeaturedByCategory: vi.fn(), getProducts: vi.fn() },
}));

import productsApi from "@/Services/api/productsApi";
import FeaturedProductSection from "./FeaturedProductSection";

const make = (name) => [{ _id: name, name, price: 100, images: [{ url: "" }] }];

beforeEach(() => {
  vi.clearAllMocks();
  productsApi.getFeaturedByCategory.mockImplementation((key) =>
    Promise.resolve(make(`${key}-product`))
  );
  // Popular is not a category — it queries the bestSeller flag.
  productsApi.getProducts.mockResolvedValue({ data: make("popular-product") });
});

describe("FeaturedProductSection carousel", () => {
  it("requests six items per tab, with Popular driven by the bestSeller flag", async () => {
    render(<FeaturedProductSection />, { wrapper: MemoryRouter });
    await waitFor(() => {
      expect(productsApi.getProducts).toHaveBeenCalledWith({
        bestSeller: true, isActive: true, limit: 6,
      });
      ["dogs", "cats", "fish"].forEach((key) =>
        expect(productsApi.getFeaturedByCategory).toHaveBeenCalledWith(key, 6)
      );
    });
    // Popular must not be looked up as if it were a category.
    expect(productsApi.getFeaturedByCategory).not.toHaveBeenCalledWith("popular", 6);
  });

  it("renders the active tab's products inside the carousel", async () => {
    render(<FeaturedProductSection />, { wrapper: MemoryRouter });
    const carousel = await screen.findByTestId("carousel");
    expect(await within(carousel).findByText("popular-product")).toBeInTheDocument();
  });

  it("switches the carousel contents when another tab is clicked", async () => {
    render(<FeaturedProductSection />, { wrapper: MemoryRouter });
    await screen.findByTestId("carousel");
    fireEvent.click(screen.getByRole("button", { name: "Dogs" }));
    const carousel = await screen.findByTestId("carousel");
    expect(await within(carousel).findByText("dogs-product")).toBeInTheDocument();
  });

  it("falls through to the first filled tab when Popular is empty", async () => {
    // bestSeller is set on nothing yet — opening on a blank tab reads as broken.
    productsApi.getProducts.mockResolvedValue({ data: [] });
    render(<FeaturedProductSection />, { wrapper: MemoryRouter });
    const carousel = await screen.findByTestId("carousel");
    expect(await within(carousel).findByText("dogs-product")).toBeInTheDocument();
  });

  it("keeps Popular selected when it has products", async () => {
    render(<FeaturedProductSection />, { wrapper: MemoryRouter });
    const carousel = await screen.findByTestId("carousel");
    expect(await within(carousel).findByText("popular-product")).toBeInTheDocument();
    expect(within(carousel).queryByText("dogs-product")).toBeNull();
  });

  it("renders the new heading and the closing hand-off", async () => {
    render(<FeaturedProductSection />, { wrapper: MemoryRouter });
    await screen.findByTestId("carousel");
    expect(screen.getByText("Recommended by Our Professionals")).toBeInTheDocument();
    expect(screen.getByText(/Can.t find what you need/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Explore Shop/i })).toHaveAttribute("href", "/petshop");
    expect(screen.getByRole("link", { name: /Ask Us on WhatsApp/i }).getAttribute("href"))
      .toMatch(/wa\.me/);
  });
});
