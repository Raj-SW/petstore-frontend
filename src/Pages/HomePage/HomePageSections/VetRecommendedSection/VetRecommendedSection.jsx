import { useState, useEffect, useRef, useMemo } from "react";
import { motion, useInView } from "framer-motion";
import {
  FaPumpSoap, FaBone, FaPaw, FaCat, FaShieldAlt, FaHeart,
} from "react-icons/fa";
import ProductCard from "../../../../Components/HelperComponents/ProductCard/ProductCardV2";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "@/Components/ui/carousel";
import SkeletonCard from "../../../../Components/HelperComponents/SkeletonCard/SkeletonCard";
import CategoryTabs from "../../../../Components/HelperComponents/CategoryTabs/CategoryTabs";
import productsApi from "@/Services/api/productsApi";
import "./VetRecommendedSection.css";

// Rotated across the row so the badge means something — a single repeated label
// reads as decoration rather than a recommendation.
const RECOMMEND_BADGES = ["Most Recommended", "Trusted Choice"];

const ALL = "all";

// "Shop by Need" from the spec. A need matches a product by category first —
// so tagging products with these names in the admin form takes over cleanly —
// and falls back to keywords in the name while those categories don't exist
// yet (today the catalogue only carries dogs/cats/fish/general).
// Chips matching nothing are hidden, so a chip never opens an empty carousel.
const NEEDS = [
  {
    key: "skin", label: "Skin & Coat", icon: FaPumpSoap,
    match: /shampoo|skin|coat|derma|itch|allerg/i,
  },
  {
    key: "joint", label: "Joint Care", icon: FaBone,
    match: /joint|hip|mobility|glucosamine|arthrit/i,
  },
  {
    key: "puppies", label: "Puppies", icon: FaPaw,
    match: /pupp(y|ies)|kitten|junior|growth/i,
  },
  { key: "cats", label: "Cats", icon: FaCat, match: /\bcats?\b|feline/i },
  {
    key: "flea", label: "Flea & Tick", icon: FaShieldAlt,
    match: /flea|tick|deworm|parasit/i,
  },
  {
    key: "essentials", label: "Vet Essentials", icon: FaHeart,
    match: /syrup|supplement|vitamin|tonic|liver|nutrition|health|protein/i,
  },
];

const matchesNeed = (product, need) => {
  const categories = (product.categories || []).map((c) => String(c).toLowerCase());
  if (categories.includes(need.label.toLowerCase())) return true;
  return need.match.test(`${product.name || ""} ${categories.join(" ")}`);
};

const VetRecommendedSection = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(ALL);

  const headerRef = useRef(null);
  const inView = useInView(headerRef, { once: true, amount: 0.3 });

  // Embla api + dot state — same pattern as FeaturedProductSection's carousel
  const [emblaApi, setEmblaApi] = useState(null);
  const [snaps, setSnaps] = useState([]);
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap());
    const onReInit = () => {
      setSnaps(emblaApi.scrollSnapList());
      onSelect();
    };
    onReInit();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onReInit);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onReInit);
    };
  }, [emblaApi]);

  useEffect(() => {
    productsApi
      // limit must exceed the 4 visible on desktop, or Embla has nothing to
      // scroll and both arrows render permanently disabled.
      .getProducts({ vetRecommended: true, isActive: true, limit: 8 })
      .then((res) => setProducts(res?.data ?? []))
      .catch((err) => console.error("Error fetching vet recommended products:", err))
      .finally(() => setLoading(false));
  }, []);

  // Only needs that actually match something are offered.
  const needs = useMemo(
    () => NEEDS.filter((need) => products.some((p) => matchesNeed(p, need))),
    [products]
  );

  const visible = useMemo(() => {
    const need = needs.find((n) => n.key === activeCategory);
    return need ? products.filter((p) => matchesNeed(p, need)) : products;
  }, [products, needs, activeCategory]);

  if (!loading && products.length === 0) return null;

  return (
    <section className="vr-section">
      <motion.div
        ref={headerRef}
        className="vr-header"
        initial={{ opacity: 0, y: -20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5 }}
      >
        <h2 className="vr-title">Our Veterinarians&rsquo; Top Picks</h2>
        <p className="vr-subtitle">
          Products we genuinely recommend in our daily practice for healthier,
          happier pets.
        </p>
      </motion.div>

      {!loading && needs.length > 1 && (
        <div className="vr-needs">
          <p className="vr-needs-label">Shop by Need</p>
          <CategoryTabs
            className="vr-filter"
            tabs={[{ key: ALL, label: "All" }, ...needs]}
            active={activeCategory}
            onChange={setActiveCategory}
          />
        </div>
      )}

      <div className="vr-carousel-shell">
        {loading ? (
          <div className="vr-skeleton-row">
            <SkeletonCard variant="card" count={4} />
          </div>
        ) : (
          <Carousel className="vr-carousel" opts={{ align: "start" }} setApi={setEmblaApi}>
            <CarouselContent>
              {visible.map((product, i) => (
                <CarouselItem
                  key={product._id || product.id}
                  className="basis-[83%] sm:basis-1/2 lg:basis-1/4"
                >
                  <ProductCard
                    id={product._id || product.id}
                    imageUrl={product.images?.[0]?.url || product.images?.[0] || product.imageUrl}
                    title={product.name || product.title}
                    price={product.price}
                    description={product.description}
                    salePrice={product.salePrice}
                    isOnSaleNow={product.isOnSaleNow}
                    discountPercentLabel={product.discountPercentLabel}
                    effectivePrice={product.effectivePrice}
                    variantsView={product.variantsView}
                    vetRecommended={product.vetRecommended}
                    bestSeller={product.bestSeller}
                    recommendBadge={RECOMMEND_BADGES[i % RECOMMEND_BADGES.length]}
                    ratingAvg={product.ratingAvg}
                    reviewCount={product.reviewCount}
                    categories={product.categories}
                    quantity={product.quantity}
                    lowStockThreshold={product.lowStockThreshold}
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
            {snaps.length > 1 && (
              <>
                <CarouselPrevious className="vr-arrow vr-arrow-prev" />
                <CarouselNext className="vr-arrow vr-arrow-next" />
              </>
            )}
          </Carousel>
        )}

        {!loading && visible.length > 1 && snaps.length > 1 && (
          <div className="vr-dots">
            {snaps.map((snap, i) => (
              <button
                key={`snap-${snap ?? i}`}
                type="button"
                className={`vr-dot${i === selected ? " vr-dot-active" : ""}`}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => emblaApi?.scrollTo(i)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="vr-cta-row">
        <motion.a
          href="/petshop"
          className="vr-cta-btn"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
        >
          Explore the Pet Store
        </motion.a>
      </div>
    </section>
  );
};

export default VetRecommendedSection;
