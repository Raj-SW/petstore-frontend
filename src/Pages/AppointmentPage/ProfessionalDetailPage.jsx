import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiMail, FiPhone, FiArrowLeft, FiAward, FiClock, FiCheckCircle,
  FiMapPin, FiStar, FiHome, FiNavigation, FiMessageCircle,
} from "react-icons/fi";
import { WHATSAPP_NUMBER } from "@/Components/AppointmentModal/AppointmentModal";
import BackButton from "@/Components/HelperComponents/BackButton/BackButton";
import { RichTextRenderer } from "@/Components/RichText";
import professionalsApi from "../../Services/api/professionalsApi";
import "./ProfessionalDetailPage.css";

const ROLE_LABELS = {
  veterinarian: "Veterinarian", groomer: "Groomer", trainer: "Trainer", petTaxi: "Pet Taxi",
};

const avatarUrl = (name) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "Pro")}&background=74B49B&color=fff&size=256`;

const DAY_ORDER = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Turn the availability object ({ monday: { startTime, endTime, isAvailable } … })
// into readable rows. Falls back to [] for unknown shapes.
const availabilityRows = (availability) => {
  if (!availability || typeof availability !== "object") return [];
  return DAY_ORDER
    .filter((d) => availability[d]?.isAvailable)
    .map((d) => ({
      day: cap(d),
      hours: `${availability[d].startTime || "—"} – ${availability[d].endTime || "—"}`,
    }));
};

// Google Maps needs no API key for a plain search query.
const directionsUrl = (address) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

const ProfessionalDetailPage = () => {
  const { id } = useParams();
  const [pro, setPro] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    professionalsApi
      .getProfessionalById(id)
      .then((data) => { if (active) setPro(data); })
      .catch((err) => { if (active) setError(err?.response?.data?.message || err?.message || "Could not load profile"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) {
    return <div className="pd-page"><div className="pd-loading">Loading…</div></div>;
  }

  if (error || !pro) {
    return (
      <div className="pd-page">
        <div className="pd-notfound">
          <h1>Professional not found</h1>
          <p>{error || "We couldn’t load this profile."}</p>
          <Link to="/appointments" className="pd-back-link"><FiArrowLeft /> Back to professionals</Link>
        </div>
      </div>
    );
  }

  const roleLabel = ROLE_LABELS[pro.role] || "Professional";
  const specialty = pro.specialization
    || (Array.isArray(pro.specialties) ? pro.specialties.join(", ") : "");
  const qualifications = pro.qualifications || [];
  const services = pro.services || [];
  const availRows = availabilityRows(pro.availability);
  const availText = typeof pro.availability === "string" ? pro.availability : null;
  const rating = Number(pro.rating) || 0;
  const reviewCount = Number(pro.reviewCount) || 0;
  const species = pro.speciesTreated || [];
  // The API returns `phoneNumber`; this page read `pro.phone`, so the contact
  // line never rendered for anyone.
  const phone = pro.phoneNumber || pro.phone || "";

  return (
    <div className="pd-page">
      <div className="pd-crumb">
        <BackButton fallbackTo="/appointments" />
      </div>

      <motion.div
        className="pd-grid"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Left — identity + contact */}
        <aside className="pd-aside">
          <img src={pro.profileImage?.url || avatarUrl(pro.name)} alt={pro.name} className="pd-avatar" />
          <span className="pd-role">{roleLabel}</span>
          <h1 className="pd-name">{pro.name}</h1>
          {rating > 0 && (
            <p className="pd-rating">
              <span className="pd-stars" aria-hidden="true">
                {Array.from({ length: 5 }, (_, i) => <FiStar key={i} />)}
              </span>
              {rating.toFixed(1)}
              {reviewCount > 0 && ` (${reviewCount} Reviews)`}
            </p>
          )}
          {specialty && <p className="pd-specialty">{specialty}</p>}
          {pro.clinicName && (
            <p className="pd-clinic"><FiHome /> {pro.clinicName}</p>
          )}
          {pro.address && (
            <p className="pd-address"><FiMapPin /> {pro.address}</p>
          )}
          {pro.experience != null && (
            <p className="pd-experience"><FiClock /> {pro.experience} years experience</p>
          )}

          {species.length > 0 && (
            <ul className="pd-species">
              {species.map((sp) => <li key={sp}>{sp}</li>)}
            </ul>
          )}

          <div className="pd-contact">
            {pro.email && <a className="pd-contact-line" href={`mailto:${pro.email}`}><FiMail /> {pro.email}</a>}
            {phone && <a className="pd-contact-line" href={`tel:${phone}`}><FiPhone /> {phone}</a>}

            <div className="pd-cta-row">
              {phone && (
                <a className="pd-cta" href={`tel:${phone}`}><FiPhone /> Call Clinic</a>
              )}
              <a
                className="pd-cta pd-cta--outline"
                href={`https://wa.me/${(phone || WHATSAPP_NUMBER).replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FiMessageCircle /> WhatsApp
              </a>
              {pro.address && (
                <a
                  className="pd-cta pd-cta--outline"
                  href={directionsUrl(pro.address)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FiNavigation /> Get Directions
                </a>
              )}
            </div>
            <Link to="/contact" className="pd-contact-link">Get in touch</Link>
          </div>
        </aside>

        {/* Right — details */}
        <div className="pd-main">
          {pro.bio && (
            <section className="pd-section">
              <h2 className="pd-section-title">About</h2>
              <RichTextRenderer content={pro.bio} className="pd-bio" />
            </section>
          )}

          {qualifications.length > 0 && (
            <section className="pd-section">
              <h2 className="pd-section-title"><FiAward /> Qualifications</h2>
              <ul className="pd-quals">
                {qualifications.map((q, i) => <li key={`${q}-${i}`}>{q}</li>)}
              </ul>
            </section>
          )}

          {services.length > 0 && (
            <section className="pd-section">
              <h2 className="pd-section-title">Services</h2>
              <div className="pd-services">
                {services.map((s, i) => (
                  <div key={s.name ? `${s.name}-${i}` : i} className="pd-service">
                    <p className="pd-service-name"><FiCheckCircle /> {s.name}</p>
                    {s.description && <p className="pd-service-desc">{s.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {(availRows.length > 0 || availText) && (
            <section className="pd-section">
              <h2 className="pd-section-title"><FiClock /> Availability</h2>
              {availText && <p className="pd-availability">{availText}</p>}
              {availRows.length > 0 && (
                <ul className="pd-availability-list">
                  {availRows.map((r) => (
                    <li key={r.day}>
                      <span className="pd-avail-day">{r.day}</span>
                      <span className="pd-avail-hours">{r.hours}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ProfessionalDetailPage;
