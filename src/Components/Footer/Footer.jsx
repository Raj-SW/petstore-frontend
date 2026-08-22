import { useState } from "react";
import { FaFacebook, FaInstagram, FaMapMarkerAlt, FaPhoneAlt, FaRegClock } from "react-icons/fa";
import { FaTiktok } from "react-icons/fa6";
import { IoLogoWhatsapp } from "react-icons/io";
import pawImg from "../../assets/Decoratives/paw.png";
import logoImg from "../../assets/Brand/vitalpaws-logo.jpg";
import newsletterApi from "../../Services/api/newsletterApi";
import { useToast } from "../../context/ToastContext";
import AppointmentModal, {
  BOOKING_PRESET,
  MOBILE_VET_PRESET,
  WHATSAPP_NUMBER,
} from "../AppointmentModal/AppointmentModal";
import { CONSULTATION_DAYS, CONSULTATION_TIME } from "../AppointmentModal/presets";
import "./Footer.css";

// Follow-us accounts only. WhatsApp is a contact channel, not a feed, so it
// gets its own call to action below rather than sitting in this row.
const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com/vitalpawsmru", Icon: FaInstagram },
  { label: "Facebook", href: "https://www.facebook.com/share/1BUiS7SRxh/?mibextid=wwXIfr", Icon: FaFacebook },
  { label: "TikTok", href: "https://www.tiktok.com/@vitalpawsmru", Icon: FaTiktok },
];

// Every entry points at a route that exists. Links whose pages have not been
// built yet (FAQs, Delivery Information, Returns & Refunds, and the legal
// pages) are deliberately absent rather than pointing somewhere misleading.
const LINKS = [
  {
    heading: "Shop",
    items: [
      { label: "Dogs", href: "/petshop?category=dogs" },
      { label: "Cats", href: "/petshop?category=cats" },
      { label: "Other Pets", href: "/petshop?category=fish" },
      { label: "New Arrivals", href: "/petshop" },
      { label: "Shop All", href: "/petshop" },
    ],
  },
  {
    heading: "Care",
    items: [
      { label: "Veterinary Care", href: "/appointments?tab=veterinarians" },
      { label: "Mobile Vet / Home Visits", modal: "mobileVet" },
      { label: "Find a Veterinarian", href: "/appointments" },
      { label: "Pet Travel", href: "/import-export-service" },
    ],
  },
  {
    heading: "VitalPaws",
    items: [
      { label: "About Us", href: "/about" },
      { label: "Veterinary Network", href: "/appointments" },
      { label: "Pet Care Tips", href: "/pet-care-tips" },
      { label: "Contact Us", href: "/contact" },
    ],
  },
  {
    heading: "Support",
    items: [
      { label: "My Orders", href: "/my-orders" },
      { label: "My Subscriptions", href: "/my-subscriptions" },
      { label: "Contact Support", href: "/contact" },
    ],
  },
];

const Footer = () => {
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const [modalPreset, setModalPreset] = useState(null);
  const { addToast } = useToast();

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      setSubscribing(true);
      const res = await newsletterApi.subscribe(email.trim());
      addToast(res.message || "You're subscribed!", "success");
      setEmail("");
    } catch (err) {
      addToast(err.response?.data?.message || "Could not subscribe. Please try again.", "error");
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className="ft-root">
      <div className="ft-container">

        {/* ── Top: brand + links ── */}
        <div className="ft-top">
          {/* Brand col */}
          <div className="ft-brand-col">
            <div className="ft-brand">
              <img src={logoImg} alt="" className="ft-brand-logo" />
              <span className="ft-brand-name">VitalPaws</span>
            </div>
            <p className="ft-tagline">
              Complete care for every stage of your pet&rsquo;s journey.
            </p>
            <p className="ft-tagline ft-tagline--sub">
              Veterinary care, trusted products, pet travel and more — all in
              one place.
            </p>

            {/* Clinic essentials — where, how to reach us, when we're open */}
            <ul className="ft-clinic">
              <li>
                <FaMapMarkerAlt size={12} aria-hidden="true" /> Piton, Mauritius
              </li>
              <li>
                <FaPhoneAlt size={12} aria-hidden="true" />
                <a href={`tel:+${WHATSAPP_NUMBER}`} className="ft-clinic-link">
                  +230 5758 0480
                </a>
              </li>
              <li className="ft-clinic-hours">
                <FaRegClock size={12} aria-hidden="true" />
                {/* Stated here rather than behind a button: the booking modal
                    no longer lists hours, so "View clinic hours" opened a
                    dialog that did not contain any. Days and time come from
                    presets.js so they cannot drift from the booking form. */}
                <span>
                  {CONSULTATION_DAYS.map((d) => d.slice(0, 3)).join(", ")}
                  <br />
                  {CONSULTATION_TIME}
                </span>
              </li>
            </ul>

            {/* Newsletter */}
            <form className="ft-subscribe" onSubmit={handleSubscribe}>
              <p className="ft-subscribe-label">Pet care worth knowing.</p>
              <p className="ft-subscribe-text">
                Helpful pet-care advice, VitalPaws updates and occasional offers
                — straight to your inbox.
              </p>
              <div className="ft-subscribe-row">
                <input
                  type="email"
                  className="ft-subscribe-input"
                  placeholder="Your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button className="ft-subscribe-btn" type="submit" disabled={subscribing}>
                  {subscribing ? "…" : "Subscribe"}
                </button>
              </div>
            </form>
          </div>

          {/* Link columns */}
          <div className="ft-links">
            {LINKS.map(({ heading, items }) => (
              <div key={heading} className="ft-link-col">
                <h5 className="ft-link-heading">{heading}</h5>
                <ul className="ft-link-list">
                  {items.map(({ label, href, modal }) => (
                    <li key={label}>
                      {modal ? (
                        <button
                          type="button"
                          className="ft-link ft-link-btn"
                          onClick={() => setModalPreset(MOBILE_VET_PRESET)}
                        >
                          {label}
                        </button>
                      ) : (
                        <a href={href} className="ft-link">{label}</a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* ── Social + contact ── */}
        <div className="ft-connect">
          <div className="ft-follow">
            <span className="ft-follow-label">Follow VitalPaws</span>
            <div className="ft-socials">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="ft-social-btn"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            className="ft-wa-btn"
            target="_blank"
            rel="noopener noreferrer"
          >
            <IoLogoWhatsapp size={18} aria-hidden="true" /> WhatsApp us →
          </a>
        </div>

        {/* ── Bottom bar ── */}
        <div className="ft-bottom">
          <span className="ft-copy">© {new Date().getFullYear()} VitalPaws. All rights reserved.</span>
        </div>
      </div>

      {/* Decorative paw */}
      <img src={pawImg} alt="" className="ft-deco-paw" aria-hidden="true" />

      <AppointmentModal
        open={Boolean(modalPreset)}
        onClose={() => setModalPreset(null)}
        preset={modalPreset}
      />
    </footer>
  );
};

export default Footer;
