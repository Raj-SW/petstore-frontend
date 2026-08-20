import { useState, useEffect, useRef } from "react";
import { useInView, useReducedMotion, animate } from "framer-motion";
import { FaStar, FaGoogle, FaUserMd, FaRegCalendarCheck } from "react-icons/fa";
import feedbackApi from "../../../Services/api/feedbackApi";
import professionalsApi from "../../../Services/api/professionalsApi";
import "./TrustStats.css";

const ease = [0.25, 0.46, 0.45, 0.94];
// The year the clinic opened — the one figure here that is not queried,
// because it is a fixed fact rather than a changing count.
const FOUNDED_YEAR = 2026;

// Gold count-up numeral; renders the final value immediately under reduced motion.
const CountUp = ({ to, decimals = 0 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const reduced = useReducedMotion();
  // null until the count-up starts: rendering 0 first would state a figure
  // that is simply false for anyone who never scrolls it into view.
  const [val, setVal] = useState(null);
  useEffect(() => {
    if (!inView) return undefined;
    if (reduced) { setVal(to); return undefined; }
    const controls = animate(0, to, { duration: 1.2, ease, onUpdate: setVal });
    return () => controls.stop();
  }, [inView, reduced, to]);
  return <span ref={ref}>{(val ?? to).toFixed(decimals)}</span>;
};

const TrustStats = () => {
  const [stats, setStats] = useState({ googleApproved: null, avgRating: null });
  const [proCount, setProCount] = useState(null);

  useEffect(() => {
    let active = true;
    feedbackApi.getStats()
      .then((res) => {
        if (!active) return;
        const d = res?.data ?? {};
        setStats({
          googleApproved: Number.isFinite(d.googleApproved) ? d.googleApproved : null,
          avgRating: Number.isFinite(d.avgRating) ? d.avgRating : null,
        });
      })
      .catch(() => { /* tile renders its label without a number */ });

    // limit:1 — we only need pagination.total, not the records.
    professionalsApi.getProfessionals({ limit: 1 })
      .then((res) => {
        if (!active) return;
        const total = res?.pagination?.total;
        setProCount(Number.isFinite(total) ? total : null);
      })
      .catch(() => { /* same */ });

    return () => { active = false; };
  }, []);

  // A tile with no data renders its label and no numeral — never 0, undefined or NaN.
  const TILES = [
    { key: "rating", icon: FaStar, value: stats.avgRating, decimals: 1, label: "Google Rating" },
    { key: "reviews", icon: FaGoogle, value: stats.googleApproved, decimals: 0, label: "Google Reviews" },
    { key: "pros", icon: FaUserMd, value: proCount, decimals: 0, label: "Certified Professionals" },
    { key: "since", icon: FaRegCalendarCheck, text: `Since ${FOUNDED_YEAR}`, label: "Serving Mauritius" },
  ];

  return (
    <dl className="tst-bar">
      {TILES.map(({ key, icon: Icon, value, decimals, text, label }) => (
        <div key={key} className="tst-stat">
          <Icon className="tst-icon" aria-hidden="true" />
          <dt className="tst-value">
            {text ?? (Number.isFinite(value) ? <CountUp to={value} decimals={decimals} /> : null)}
          </dt>
          <dd className="tst-label">{label}</dd>
        </div>
      ))}
    </dl>
  );
};

export default TrustStats;
