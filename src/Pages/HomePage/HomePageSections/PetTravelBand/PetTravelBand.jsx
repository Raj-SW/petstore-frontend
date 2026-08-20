import { useNavigate } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import {
  FaCheckCircle, FaCheck, FaGlobeAfrica, FaHeadset, FaStar, FaPaw,
} from "react-icons/fa";
// Premium travel photo (also the Pet Travel page hero). The previous cat
// illustration duplicated the adjacent "Pet Relocation" service card image.
import petTravelImg from "../../../../assets/PetTravel/pettravel.jpg";
import JourneyTimeline from "./JourneyTimeline";
import "./PetTravelBand.css";

// Benefits, not features — what the owner is spared, not what we do.
const BENEFITS = [
  "No confusing paperwork.",
  "We ensure your pet meets every country's entry requirement.",
  "One dedicated team from start to finish.",
];

// Deliberately unquantified: we have no substantiated figures to publish.
const TRUST_STATS = [
  { icon: FaGlobeAfrica, label: "Multiple Countries Served" },
  { icon: FaHeadset, label: "Dedicated Support Throughout" },
  { icon: FaStar, label: "Trusted by Pet Parents" },
];

const PetTravelBand = () => {
  const navigate = useNavigate();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <section className="ptb-section" ref={ref}>
      <div className="ptb-inner">
        <motion.div
          className="ptb-content"
          initial={{ opacity: 0, x: -24 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.5 }}
        >
          <h2 className="ptb-title">
            Moving Abroad With Your Pet? We&apos;ve Got Everything Covered.
          </h2>
          <p className="ptb-sub">
            Whether you&apos;re leaving Mauritius or bringing your pet home,
            VitalPaws manages every step—from paperwork to arrival.
          </p>

          <ul className="ptb-points">
            {BENEFITS.map((benefit) => (
              <li key={benefit}>
                <FaCheckCircle className="ptb-point-icon" aria-hidden="true" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>

          <ul className="ptb-trust">
            {TRUST_STATS.map(({ icon: Icon, label }) => (
              <li key={label} className="ptb-trust-item">
                <Icon className="ptb-trust-icon" aria-hidden="true" />
                <span>{label}</span>
              </li>
            ))}
          </ul>

          <p className="ptb-promise">
            <FaCheck className="ptb-promise-icon" aria-hidden="true" />
            No obligation consultation
          </p>

          <motion.button
            type="button"
            className="ptb-cta"
            onClick={() => navigate("/import-export-service")}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
          >
            Start Your Pet Relocation
          </motion.button>
        </motion.div>

        <motion.div
          className="ptb-image-col"
          initial={{ opacity: 0, x: 24 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.1 }}
          whileHover={{ y: -6 }}
        >
          <div className="ptb-image-frame">
            <img
              src={petTravelImg}
              alt="A golden retriever in an open airline travel crate at the airport with its pet passport"
              className="ptb-image"
              loading="lazy"
            />
            {/* Decorative: reinforces "international travel, handled". */}
            <div className="ptb-stamp" aria-hidden="true">
              <span className="ptb-stamp-approved">
                <FaCheck size={9} /> Approved
              </span>
              <span className="ptb-stamp-route">Mauritius → UK</span>
              <FaPaw className="ptb-stamp-paw" />
            </div>
          </div>
        </motion.div>
      </div>

      <JourneyTimeline />
    </section>
  );
};

export default PetTravelBand;
