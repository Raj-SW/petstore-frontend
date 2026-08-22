import { useState, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { FaCalendarCheck, FaWhatsapp, FaPhone } from "react-icons/fa";
import AppointmentModal, {
  WHATSAPP_NUMBER,
  BOOKING_PRESET,
} from "../../../../Components/AppointmentModal/AppointmentModal";
import "./FinalCtaStrip.css";

// Deliberately general: this CTA catches visitors who want vaccination advice,
// a home visit, pet travel — or who don't yet know which service they need.
const WA_MESSAGE = "Hi VitalPaws, I would like some help regarding my pet.";

const FinalCtaStrip = () => {
  const [bookingOpen, setBookingOpen] = useState(false);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });

  return (
    <section className="fcs-section" ref={ref}>
      <motion.div
        className="fcs-inner"
        initial={{ opacity: 0, y: 24 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5 }}
      >
        <h2 className="fcs-title">Need Help With Your Pet?</h2>
        <p className="fcs-sub">
          Whether you need veterinary care or simply have a question, we&apos;re
          here to help.
        </p>

        <div className="fcs-actions">
          <motion.button
            type="button"
            className="fcs-btn fcs-btn-primary"
            onClick={() => setBookingOpen(true)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
          >
            <FaCalendarCheck size={17} />
            Book Appointment
          </motion.button>
          <motion.a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WA_MESSAGE)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="fcs-btn fcs-btn-outline fcs-btn-whatsapp"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
          >
            <FaWhatsapp size={18} />
            WhatsApp Us
          </motion.a>
          <motion.a
            href={`tel:+${WHATSAPP_NUMBER}`}
            className="fcs-btn fcs-btn-outline fcs-btn-call"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
          >
            <FaPhone size={16} />
            Call Us
          </motion.a>
        </div>
      </motion.div>

      <AppointmentModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        preset={BOOKING_PRESET}
      />
    </section>
  );
};

export default FinalCtaStrip;
