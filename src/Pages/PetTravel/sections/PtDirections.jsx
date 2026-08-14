import { motion } from "framer-motion";
import { FaCheckCircle } from "react-icons/fa";
import { ptDirections } from "../petTravelContent";

const PtDirections = () => (
  <section className="pt-section pt-directions" aria-label="Import and export services">
    <div className="pt-directions-grid">
      {ptDirections.map((d, i) => (
        <motion.article
          key={d.id}
          id={d.id}
          className="pt-card pt-direction"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: i * 0.1 }}
        >
          <span className="pt-direction-label">{d.label}</span>
          <h2 className="pt-card-title">{d.title}</h2>
          <p className="pt-card-text">{d.body}</p>
          <ul className="pt-direction-points">
            {d.points.map((p) => (
              <li key={p}>
                <FaCheckCircle className="pt-direction-icon" aria-hidden="true" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </motion.article>
      ))}
    </div>
  </section>
);

export default PtDirections;
