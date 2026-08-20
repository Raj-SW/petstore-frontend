import { useState, useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FaStar, FaCheckCircle } from "react-icons/fa";
import feedbackApi from "../../../../Services/api/feedbackApi";
import "./TrustStrip.css";

const ROTATE_MS = 4000;

// Phase 2 — QR Pet ID. The badge is written and the strip already handles a
// fifth item, so shipping it is this one flag, not a hero redesign.
const SHOW_QR_BADGE = false;

const FACES = ["trust", "stats"];

const TrustFace = ({ trust }) => (
  <div className="tstrip-face tstrip-trust">
    {trust.map((t) => (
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

const StatsFace = ({ stats }) => (
  <div className="tstrip-face tstrip-stats">
    {stats.map((s) => (
      <span className="tstrip-stat" key={s.key}>
        <strong className="tstrip-stat-value">{s.value}</strong>
        <span className="tstrip-stat-label">{s.label}</span>
      </span>
    ))}
  </div>
);

const TrustStrip = () => {
  const reduced = useReducedMotion();
  const [face, setFace] = useState(0);
  const [paused, setPaused] = useState(false);
  const [countLabel, setCountLabel] = useState("20+"); // fallback until stats load

  useEffect(() => {
    let active = true;
    feedbackApi.getStats()
      .then((res) => {
        const n = res?.data?.googleApproved;
        if (active && Number.isFinite(n) && n > 0) setCountLabel(`${n}+`);
      })
      .catch(() => { /* keep fallback */ });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (reduced || paused) return undefined;
    const id = setInterval(() => setFace((f) => (f + 1) % FACES.length), ROTATE_MS);
    return () => clearInterval(id);
  }, [reduced, paused]);

  const TRUST = [
    { key: "reviews", stars: true, label: `${countLabel} Google Reviews` },
    { key: "vet", label: "Licensed Veterinarian" },
    { key: "travel", label: "Pet Travel Specialists" },
    { key: "trusted", label: "Trusted by Pet Owners Across Mauritius" },
    ...(SHOW_QR_BADGE ? [{ key: "qr", label: "QR Pet ID Included" }] : []),
  ];

  const STATS = [
    { key: "reviews", value: countLabel, label: "Google Reviews" },
    { key: "pets", value: "100+", label: "Happy Pets Treated" },
    { key: "mobile", value: "On Request", label: "Mobile Vet Visits" },
    { key: "travel", value: "International", label: "Pet Travel Support" },
  ];

  if (reduced) {
    return (
      <section className="tstrip" aria-label="Trust indicators">
        <div className="tstrip-inner tstrip-inner--static">
          <TrustFace trust={TRUST} />
          <StatsFace stats={STATS} />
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
          {FACES[face] === "trust" ? <TrustFace trust={TRUST} /> : <StatsFace stats={STATS} />}
        </motion.div>
      </AnimatePresence>
    </section>
  );
};

export default TrustStrip;
