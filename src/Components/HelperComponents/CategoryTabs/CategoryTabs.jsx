import { useId } from "react";
import { motion } from "framer-motion";
import "./CategoryTabs.css";

/**
 * Segmented pill switcher with a sliding active indicator.
 *
 * `tabs` is `[{ key, label }]`. The indicator's `layoutId` is derived from
 * useId so two switchers on the same page animate independently — a shared
 * layoutId would make the pill fly from one section to the other.
 */
const CategoryTabs = ({ tabs, active, onChange, className = "" }) => {
  const indicatorId = `ctabs-indicator-${useId()}`;

  if (!tabs?.length) return null;

  return (
    <div className={`ctabs-wrapper ${className}`.trim()}>
      {/* Plain buttons, not role="tab": a real tablist also needs tabpanel
          wiring and arrow-key roving focus, and half-implemented ARIA reads
          worse to a screen reader than none. */}
      <div className="ctabs">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            aria-pressed={active === key}
            className={`ctab${active === key ? " ctab--active" : ""}`}
            onClick={() => onChange(key)}
          >
            {active === key && (
              <motion.span
                className="ctab-bg"
                layoutId={indicatorId}
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <span className="ctab-label">
              {Icon && <Icon size={12} aria-hidden="true" />}
              {label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default CategoryTabs;
