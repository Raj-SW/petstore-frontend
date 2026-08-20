import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  FaStethoscope,
  FaTruck,
  FaGlobeAmericas,
  FaShoppingBag,
  FaPaw,
  FaArrowRight,
  FaShieldAlt,
  FaUsers,
  FaAward,
  FaLock,
} from "react-icons/fa";
// The two service photos were re-encoded as WebP — the originals were 2MB+
// PNGs, a poor lossless format choice for photographic content.
import imgVeterinary from "../../../assets/Services Sections Assets/veterinary-service.webp";
import imgHomeVisits from "../../../assets/Services Sections Assets/boarding-service.webp";
// Same photo as the Pet Travel page hero, so the card and its destination match.
import imgPetTravel from "../../../assets/PetTravel/pettravel.jpg";
import imgShop from "../../../assets/NavigationBarAssets/PetStore/img1.webp";
import AppointmentModal, {
  BOOKING_PRESET,
  MOBILE_VET_PRESET,
} from "../../../Components/AppointmentModal/AppointmentModal";
import "./ServicesSection.css";

const EASE = [0.25, 0.46, 0.45, 0.94];

// Each card either navigates (`href`) or opens a booking modal (`preset`) —
// the two booking cards reuse the same modal the hero CTAs open.
const SERVICES = [
  {
    key: "vet",
    label: "Veterinary Care",
    blurb: "Trusted medical care from experienced veterinarians.",
    cta: "Book Appointment",
    icon: FaStethoscope,
    image: imgVeterinary,
    preset: BOOKING_PRESET,
  },
  {
    key: "mobile-vet",
    label: "Mobile Veterinary Care",
    blurb: "Professional veterinary care delivered to your doorstep.",
    cta: "Book Home Visit",
    icon: FaTruck,
    image: imgHomeVisits,
    preset: MOBILE_VET_PRESET,
  },
  {
    key: "pet-travel",
    label: "International Pet Travel",
    blurb: "Helping pets travel safely across the world.",
    cta: "Learn More",
    icon: FaGlobeAmericas,
    image: imgPetTravel,
    href: "/import-export-service",
  },
  {
    key: "pet-store",
    label: "Pet Store",
    blurb: "Premium food, toys and essentials carefully selected for your pet.",
    cta: "Start Shopping",
    icon: FaShoppingBag,
    image: imgShop,
    href: "/petshop",
  },
];

const TRUST = [
  { key: "licensed", icon: FaShieldAlt, top: "Licensed", bottom: "Veterinarians" },
  { key: "trusted", icon: FaUsers, top: "Trusted by", bottom: "Pet Owners" },
  { key: "relocation", icon: FaGlobeAmericas, top: "International", bottom: "Relocation Support" },
  { key: "quality", icon: FaAward, top: "Quality", bottom: "Pet Products" },
  { key: "secure", icon: FaLock, top: "Secure Online", bottom: "Shopping" },
];

const ServiceCard = ({ label, blurb, cta, icon: Icon, image, onActivate, index }) => {
  const cardRef = useRef(null);
  const inView = useInView(cardRef, { once: true, amount: 0.15 });

  return (
    <motion.div
      ref={cardRef}
      className="service-card"
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{ duration: 0.55, delay: 0.05 * index, ease: EASE }}
      whileHover={{ y: -6, boxShadow: "0 22px 44px rgba(0,28,16,0.16)" }}
    >
      <div className="sc-media">
        <img src={image} alt={label} className="sc-image" loading="lazy" />
        <span className="sc-icon-badge" aria-hidden="true">
          <Icon size={17} />
        </span>
      </div>

      <div className="sc-body">
        <h3 className="sc-title">{label}</h3>
        <p className="sc-blurb">{blurb}</p>
        <button type="button" className="sc-cta" onClick={onActivate}>
          {cta}
          <FaArrowRight size={12} aria-hidden="true" />
        </button>
      </div>
    </motion.div>
  );
};

const ServicesSection = () => {
  const navigate = useNavigate();
  const headerRef = useRef(null);
  const headerInView = useInView(headerRef, { once: true, amount: 0.4 });
  const [modalPreset, setModalPreset] = useState(null);

  return (
    <section className="services-section">
      {/* Barely-there paw wash — decorative only. */}
      <div className="services-paw-bg" aria-hidden="true" />

      <motion.div
        ref={headerRef}
        className="services-header"
        initial={{ opacity: 0, y: -24 }}
        animate={headerInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5 }}
      >
        <div className="services-header-deco">
          <span className="deco-line" />
          <FaPaw className="deco-paw" />
          <span className="services-eyebrow">Welcome to the Home of Pet Care</span>
          <FaPaw className="deco-paw" />
          <span className="deco-line" />
        </div>

        <h2 className="services-title">
          Everything Your Pet Needs.
          <br />
          One Trusted Platform.
        </h2>

        <p className="services-subtitle">
          Healthcare, shopping, relocation and expert advice — all designed
          around your pet.
        </p>

        <p className="services-intro">
          Whether you&rsquo;re welcoming a new puppy, caring for a senior
          companion, shopping for essentials or relocating overseas, VitalPaws
          brings every important service together in one trusted place.
        </p>
      </motion.div>

      <div className="services-grid">
        {SERVICES.map(({ key, href, preset, ...card }, i) => (
          <ServiceCard
            key={key}
            index={i}
            {...card}
            onActivate={() => (preset ? setModalPreset(preset) : navigate(href))}
          />
        ))}
      </div>

      <ul className="services-trust">
        {TRUST.map(({ key, icon: Icon, top, bottom }) => (
          <li key={key} className="st-item">
            <Icon size={17} className="st-icon" aria-hidden="true" />
            <span className="st-text">
              <span className="st-top">{top}</span>
              <span className="st-bottom">{bottom}</span>
            </span>
          </li>
        ))}
      </ul>

      <AppointmentModal
        open={Boolean(modalPreset)}
        onClose={() => setModalPreset(null)}
        preset={modalPreset}
      />
    </section>
  );
};

export default ServicesSection;
