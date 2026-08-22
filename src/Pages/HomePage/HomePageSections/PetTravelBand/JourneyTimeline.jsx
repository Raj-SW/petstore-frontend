import { motion } from "framer-motion";
// Same icon set and step anatomy as the Pet Travel page's process timeline
// (PtProcess) — one visual language for "the journey", two placements.
import PtIcon from "../../../PetTravel/components/PtIcon";
import "./JourneyTimeline.css";

const JOURNEY_STEPS = [
  { icon: "consultation", title: "Consultation", desc: "We learn your plans" },
  { icon: "folder", title: "Documents", desc: "Paperwork handled" },
  { icon: "stethoscope", title: "Veterinary Checks", desc: "Health checks & certificate" },
  { icon: "plane", title: "Flight Preparation", desc: "Crate & travel ready" },
  { icon: "smile", title: "Safe Arrival", desc: "Support on landing" },
];

const JourneyTimeline = () => (
  <div className="jt-band">
    <p className="jt-heading">Your Journey</p>

    <motion.ol
      className="jt-list"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
    >
      {JOURNEY_STEPS.map((step, i) => (
        <motion.li
          key={step.title}
          className="jt-step"
          variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
          whileHover={{ y: -6 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          <div className="jt-step-icon">
            <PtIcon name={step.icon} size={24} />
          </div>
          <span className="jt-step-num" aria-hidden="true">{i + 1}</span>
          <h3 className="jt-step-label">{step.title}</h3>
          <p className="jt-step-desc">{step.desc}</p>
        </motion.li>
      ))}
    </motion.ol>
  </div>
);

export default JourneyTimeline;
