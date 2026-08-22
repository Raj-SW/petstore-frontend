import { useState, useEffect, useRef, useMemo } from "react";
import { motion, useInView } from "framer-motion";
import { FaStar, FaDog, FaCat, FaFish, FaWhatsapp, FaArrowRight } from "react-icons/fa";
import { WHATSAPP_NUMBER } from "../../../Components/AppointmentModal/AppointmentModal";
import ProductCard from "../../../Components/HelperComponents/ProductCard/ProductCardV2";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "@/Components/ui/carousel";
import { buildCarouselPlugins } from "./featuredAutoplay";
import SkeletonCard from "../../../Components/HelperComponents/SkeletonCard/SkeletonCard";
import CategoryTabs from "../../../Components/HelperComponents/CategoryTabs/CategoryTabs";
import productsApi from "@/Services/api/productsApi";
import "./FeaturedProductSection.css";

// Category keys must exactly match the values stored in the DB. "Popular" is
// not a category — it filters on the bestSeller flag instead.
const TABS = [
  { key: "popular", label: "Popular", icon: FaStar, bestSeller: true },
  { key: "dogs",    label: "Dogs",    icon: FaDog },
  { key: "cats",    label: "Cats",    icon: FaCat },
  { key: "fish",    label: "Fish",    icon: FaFish },
];

// Six per tab, per the spec — a homepage teaser, with Explore Shop for the rest.
const FEATURED_LIMIT = 6;

const FeaturedProductSection = () => {
  const [activeTab, setActiveTab] = useState("popular");
  const [products, setProducts] = useState({ popular: [], cats: [], dogs: [], fish: [] });
  const [loading, setLoading] = useState(true);

  const headerRef = useRef(null);
  const inView = useInView(headerRef, { once: true, amount: 0.3 });

  const plugins = useMemo(() => buildCarouselPlugins(), []);

  // Embla api + dot state (re-bound each time the carousel re-mounts per tab)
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
    let resolved = 0;
    const setTabProducts = (key) => (data) => setProducts((prev) => ({ ...prev, [key]: data }));
    TABS.forEach(({ key, bestSeller }) => {
      (bestSeller
        ? productsApi
          .getProducts({ bestSeller: true, isActive: true, limit: FEATURED_LIMIT })
          .then((res) => res?.data ?? [])
        : productsApi.getFeaturedByCategory(key, FEATURED_LIMIT))
        .then(setTabProducts(key))
        .catch((err) => console.error(`Error fetching featured ${key}:`, err))
        .finally(() => {
          resolved++;
          if (resolved === TABS.length) setLoading(false);
        });
    });
  }, []);

  // Popular is driven by the bestSeller flag, which may be set on nothing yet.
  // Opening the section on an empty tab reads as broken, so fall through to the
  // first tab that has products — once, and only before the user picks one.
  const [autoPicked, setAutoPicked] = useState(false);
  useEffect(() => {
    if (loading || autoPicked) return;
    setAutoPicked(true);
    if (products[activeTab]?.length === 0) {
      const firstFilled = TABS.find((t) => products[t.key]?.length > 0);
      if (firstFilled) setActiveTab(firstFilled.key);
    }
  }, [loading, autoPicked, products, activeTab]);

  const currentProducts = products[activeTab];

  let carouselContent;
  if (loading) {
    carouselContent = (
      <div className="fp-skeleton-row">
        <SkeletonCard variant="card" count={3} />
      </div>
    );
  } else if (currentProducts.length === 0) {
    carouselContent = <p className="fp-empty">No products available right now.</p>;
  } else {
    carouselContent = (
      <Carousel
        className="fp-carousel"
        opts={{ align: "start" }}
        plugins={plugins}
        setApi={setEmblaApi}
      >
        <CarouselContent>
          {currentProducts.map((product) => (
            <CarouselItem
              key={product._id || product.id}
              className="basis-[83%] sm:basis-1/2 lg:basis-1/3"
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
                ratingAvg={product.ratingAvg}
                reviewCount={product.reviewCount}
                categories={product.categories}
                variantLabels={(product.variantsView || []).map((v) => v.label).filter(Boolean)}
              />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="fp-arrow fp-arrow-prev" />
        <CarouselNext className="fp-arrow fp-arrow-next" />
      </Carousel>
    );
  }

  return (
    <section className="fp-section">
      {/* Header */}
      <motion.div
        ref={headerRef}
        className="fp-header"
        initial={{ opacity: 0, y: -20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5 }}
      >
        <h2 className="fp-title">Recommended by Our Professionals</h2>
      </motion.div>

      {/* Category tabs — sliding pill (shared with Vet Recommended) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <CategoryTabs tabs={TABS} active={activeTab} onChange={setActiveTab} />
      </motion.div>

      {/* Product carousel */}
      <div className="fp-grid-wrapper">
        {/* Enter-only. `AnimatePresence mode="wait"` here could leave the
            outgoing tab stuck mid-exit, so the incoming tab never mounted and
            the carousel kept showing the previous category's products. The key
            change remounts and replays the fade, which is all this needs. */}
        <motion.div
          key={activeTab}
          className="fp-carousel-shell"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {carouselContent}
        </motion.div>

        {!loading && currentProducts.length > 0 && snaps.length > 1 && (
          <div className="fp-dots">
            {snaps.map((snap, i) => (
              <button
                key={`snap-${snap ?? i}`}
                type="button"
                className={`fp-dot${i === selected ? " fp-dot-active" : ""}`}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => emblaApi?.scrollTo(i)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="fp-outro">
        <p className="fp-outro-title">Can&rsquo;t find what you need?</p>
        <p className="fp-outro-text">
          Our team can recommend the right product for your pet.
        </p>
        <div className="fp-outro-actions">
          <a href="/petshop" className="fp-outro-btn">
            Explore Shop <FaArrowRight size={12} aria-hidden="true" />
          </a>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="fp-outro-btn fp-outro-btn--wa"
          >
            <FaWhatsapp size={16} aria-hidden="true" /> Ask Us on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProductSection;
