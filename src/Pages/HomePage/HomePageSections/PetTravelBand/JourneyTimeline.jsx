import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import "./JourneyTimeline.css";

// The visitor's whole relocation, at a glance. Purely presentational: it exists
// to show there IS a managed process, which is what earns trust here.
const JOURNEY_STEPS = [
  "Consultation",
  "Documents",
  "Veterinary Checks",
  "Flight Preparation",
  "Safe Arrival",
];

const JourneyTimeline = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const reduced = useReducedMotion();

  return (
    <div className="jt-band" ref={ref}>
      <p className="jt-heading">Your Journey</p>
      <ol className="jt-list">
        {JOURNEY_STEPS.map((label, i) => (
          <motion.li
            key={label}
            className="jt-step"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4, delay: reduced ? 0 : i * 0.08 }}
          >
            <span className="jt-step-num" aria-hidden="true">{i + 1}</span>
            <span className="jt-step-label">{label}</span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
};

export default JourneyTimeline;
