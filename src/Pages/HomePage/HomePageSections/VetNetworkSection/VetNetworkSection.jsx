import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useInView, useReducedMotion } from "framer-motion";
import {
  FaPaw, FaStar, FaArrowRight, FaArrowLeft, FaMapMarkerAlt, FaClinicMedical,
  FaRegClock, FaDog, FaCat, FaDove, FaCalendarAlt, FaUser,
} from "react-icons/fa";
import SkeletonCard from "../../../../Components/HelperComponents/SkeletonCard/SkeletonCard";
import professionalsApi from "../../../../Services/api/professionalsApi";
import { WHATSAPP_NUMBER } from "../../../../Components/AppointmentModal/AppointmentModal";
import "./VetNetworkSection.css";

const ease = [0.25, 0.46, 0.45, 0.94];

// API responses are sometimes flattened (pro.specialization) and sometimes
// nested (pro.professionalInfo.specialization) — normalize both shapes.
const info = (pro) => ({
  specialization: pro.specialization ?? pro.professionalInfo?.specialization ?? "",
  rating: pro.rating ?? pro.professionalInfo?.rating ?? 0,
  reviewCount: pro.reviewCount ?? pro.professionalInfo?.reviewCount ?? 0,
  experience: pro.experience ?? pro.professionalInfo?.experience ?? null,
  clinicName: pro.clinicName ?? pro.professionalInfo?.clinicName ?? "",
  species: pro.speciesTreated ?? pro.professionalInfo?.speciesTreated ?? [],
  availability: pro.availability ?? pro.professionalInfo?.availability ?? null,
});

// Honorifics excluded — "Dr. Sara Naidoo" → "SN", matching the Book CTA.
const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter((w) => w && !/^dr\.?$/i.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

// Addresses are stored as one string ending in the locality —
// "12 Royal Road, Curepipe" → "Curepipe".
const locality = (address = "") => {
  const parts = String(address).split(",").map((p) => p.trim()).filter(Boolean);
  return parts[parts.length - 1] || "";
};

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

// "Available Today · 09:00 – 17:00", or null when the vet isn't in today.
const todayHours = (availability) => {
  if (!availability || typeof availability !== "object") return null;
  const slot = availability[DAYS[new Date().getDay()]];
  if (!slot?.isAvailable) return null;
  return slot.startTime && slot.endTime ? `${slot.startTime} – ${slot.endTime}` : "";
};

// Only species with an icon get one; anything else still shows as a text chip.
const SPECIES_ICONS = [
  { match: /^dogs?$/i, icon: FaDog },
  { match: /^cats?$/i, icon: FaCat },
  { match: /^(birds?|avian)$/i, icon: FaDove },
  { match: /^rabbits?$/i, icon: FaPaw },
];
const speciesIcon = (name) => SPECIES_ICONS.find((s) => s.match.test(name.trim()))?.icon;

const AUTO_ADVANCE_MS = 6000;

const VetNetworkSection = () => {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(0);
  // Auto-advance stops permanently once the user takes over, and pauses while
  // hovering — user intent always wins over the carousel timer.
  const [userTookControl, setUserTookControl] = useState(false);
  const [hovering, setHovering] = useState(false);

  const headerRef = useRef(null);
  const inView = useInView(headerRef, { once: true, amount: 0.3 });

  useEffect(() => {
    professionalsApi
      // Veterinarians only: the section is titled "Find a Veterinarian", and an
      // unfiltered top-by-rating list is mostly groomers and trainers.
      .getProfessionals({
        role: "veterinarian",
        limit: 12,
        sortBy: "professionalInfo.rating",
        sortOrder: "desc",
      })
      .then((res) => setProfessionals(res?.data ?? []))
      .catch((err) => console.error("Error fetching professionals:", err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (reducedMotion || userTookControl || hovering || professionals.length < 2) return;
    const id = setInterval(
      () => setActive((i) => (i + 1) % professionals.length),
      AUTO_ADVANCE_MS,
    );
    return () => clearInterval(id);
  }, [reducedMotion, userTookControl, hovering, professionals.length]);

  if (!loading && professionals.length === 0) return null;

  const pro = professionals[active];
  const meta = pro ? info(pro) : null;
  const hours = meta ? todayHours(meta.availability) : null;
  const place = pro ? locality(pro.address) : "";

  const step = (delta) => {
    setActive((i) => (i + delta + professionals.length) % professionals.length);
    setUserTookControl(true);
  };

  // Book Appointment goes straight to the vet — a call on mobile, WhatsApp
  // otherwise — rather than into a form. Falls back to the clinic's number.
  const bookHref = pro?.phoneNumber
    ? `tel:${pro.phoneNumber}`
    : `https://wa.me/${WHATSAPP_NUMBER}`;

  return (
    <section className="vn-section">
      <motion.div
        ref={headerRef}
        className="vn-header"
        initial={{ opacity: 0, y: -20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5 }}
      >
        <div className="vn-deco" aria-hidden="true">
          <span className="vn-deco-line" />
          <FaPaw className="vn-deco-paw" />
          <span className="vn-deco-line" />
        </div>
        <h2 className="vn-title">Find a Veterinarian You Can Trust</h2>
        <p className="vn-subtitle">Discover trusted veterinarians across Mauritius.</p>
      </motion.div>

      {loading ? (
        <div className="vn-skeleton"><SkeletonCard variant="card" count={1} /></div>
      ) : (
        <motion.div
          className="vn-stage"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease }}
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
        >
          <div className="vn-spotlight">
            <AnimatePresence mode="wait">
              <motion.div
                key={`portrait-${active}`}
                className="vn-portrait"
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                transition={{ duration: 0.35, ease }}
              >
                {pro.profileImage?.url ? (
                  <img src={pro.profileImage.url} alt={pro.name} loading={active === 0 ? undefined : "lazy"} />
                ) : (
                  <span className="vn-monogram" aria-hidden="true">{initials(pro.name)}</span>
                )}
              </motion.div>
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.div
                key={`bio-${active}`}
                className="vn-bio"
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                transition={{ duration: 0.35, delay: 0.05, ease }}
              >
                {meta.rating > 0 && (
                  <p className="vn-eyebrow" data-testid="vn-eyebrow">
                    <span className="vn-stars" aria-hidden="true">
                      {Array.from({ length: 5 }, (_, i) => <FaStar key={i} size={12} />)}
                    </span>
                    <span className="vn-rating">
                      {meta.rating.toFixed(1)}
                      {meta.reviewCount > 0 && ` (${meta.reviewCount} Reviews)`}
                    </span>
                  </p>
                )}

                <h3 className="vn-name">{pro.name}</h3>
                {meta.specialization && <p className="vn-spec">{meta.specialization}</p>}

                <ul className="vn-facts">
                  {meta.clinicName && (
                    <li><FaClinicMedical size={12} aria-hidden="true" /> {meta.clinicName}</li>
                  )}
                  {place && (
                    <li><FaMapMarkerAlt size={12} aria-hidden="true" /> {place}</li>
                  )}
                  {hours !== null && (
                    <li className="vn-open">
                      <FaRegClock size={12} aria-hidden="true" /> Available Today
                      {hours && <span className="vn-hours">{hours}</span>}
                    </li>
                  )}
                </ul>

                {meta.species.length > 0 && (
                  <ul className="vn-species">
                    {meta.species.map((s) => {
                      const Icon = speciesIcon(s);
                      return (
                        <li key={s}>
                          {Icon && <Icon size={11} aria-hidden="true" />} {s}
                        </li>
                      );
                    })}
                  </ul>
                )}

                <div className="vn-actions">
                  <motion.a
                    href={bookHref}
                    className="vn-book-btn"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <FaCalendarAlt size={13} aria-hidden="true" /> Book Appointment
                  </motion.a>
                  <motion.button
                    type="button"
                    className="vn-profile-btn"
                    onClick={() => navigate(`/appointments/professional/${pro._id || pro.id}`)}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <FaUser size={12} aria-hidden="true" /> View Profile
                  </motion.button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="vn-footer">
            <Link to="/appointments" className="vn-all-link">
              View all professionals <FaArrowRight size={11} aria-hidden="true" />
            </Link>
            {professionals.length > 1 && (
              <div className="vn-nav">
                <button type="button" className="vn-step" onClick={() => step(-1)}>
                  <FaArrowLeft size={12} aria-hidden="true" /> Previous Vet
                </button>
                <span className="vn-count">
                  {active + 1} / {professionals.length}
                </span>
                <button type="button" className="vn-step" onClick={() => step(1)}>
                  Next Vet <FaArrowRight size={12} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </section>
  );
};

export default VetNetworkSection;
