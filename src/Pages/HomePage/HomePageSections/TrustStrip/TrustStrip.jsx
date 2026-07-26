import { useState, useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FaStar, FaCheckCircle } from "react-icons/fa";
import { reviewCountLabel } from "../googleReviews";
import "./TrustStrip.css";

const ROTATE_MS = 4000;

const TRUST = [
  { key: "reviews", stars: true, label: `${reviewCountLabel()} Google Reviews` },
  { key: "vet", label: "Licensed Veterinarian" },
  { key: "travel", label: "Pet Travel Specialists" },
  { key: "trusted", label: "Trusted by Pet Owners Across Mauritius" },
];

const STATS = [
  { key: "reviews", value: reviewCountLabel(), label: "Google Reviews" },
  { key: "pets", value: "500+", label: "Happy Pets Treated" },
  { key: "mobile", value: "24/7", label: "Mobile Vet Available" },
  { key: "travel", value: "International", label: "Pet Travel Support" },
];

const TrustFace = () => (
  <div className="tstrip-face tstrip-trust">
    {TRUST.map((t) => (
      <span className="tstrip-badge" key={t.key}>
        {t.stars ? (
          <span className="tstrip-stars" aria-hidden="true">
            {Array.from({ length: 5 }, (_, i) => <FaStar key={i} size={12} />)}
          </span>
        ) : (
          <FaCheckCircle size={13} aria-hidden="true" />
        )}
        <span>{t.label}</span>
      </span>
    ))}
  </div>
);

const StatsFace = () => (
  <div className="tstrip-face tstrip-stats">
    {STATS.map((s) => (
      <span className="tstrip-stat" key={s.key}>
        <strong className="tstrip-stat-value">{s.value}</strong>
        <span className="tstrip-stat-label">{s.label}</span>
      </span>
    ))}
  </div>
);

const FACES = ["trust", "stats"];

const TrustStrip = () => {
  const reduced = useReducedMotion();
  const [face, setFace] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduced || paused) return undefined;
    const id = setInterval(() => setFace((f) => (f + 1) % FACES.length), ROTATE_MS);
    return () => clearInterval(id);
  }, [reduced, paused]);

  if (reduced) {
    return (
      <section className="tstrip" aria-label="Trust indicators">
        <div className="tstrip-inner tstrip-inner--static">
          <TrustFace />
          <StatsFace />
        </div>
      </section>
    );
  }

  return (
    <section
      className="tstrip"
      aria-label="Trust indicators"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={FACES[face]}
          className="tstrip-inner"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {FACES[face] === "trust" ? <TrustFace /> : <StatsFace />}
        </motion.div>
      </AnimatePresence>
    </section>
  );
};

export default TrustStrip;
