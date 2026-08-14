import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import "./MegaMenu.css";

const EASE = [0.4, 0, 0.2, 1];

const MegaMenu = ({ open, onClose, items, ariaLabel, onAction }) => {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [activeKey, setActiveKey] = useState(items[0]?.key);

  // Re-arm to the first item each time the menu opens.
  useEffect(() => {
    if (open) setActiveKey(items[0]?.key);
  }, [open, items]);

  const active = items.find((i) => i.key === activeKey) ?? items[0];
  const hasImages = items.some((i) => i.image);

  const handleActivate = (item) => (e) => {
    if (item.comingSoon) {
      e.preventDefault();
      return;
    }
    if (item.action) {
      e.preventDefault();
      onAction?.(item.action);
      onClose();
      return;
    }
    if (item.external) {
      onClose(); // let the browser open the new tab
      return;
    }
    e.preventDefault();
    navigate(item.href);
    onClose();
  };

  return (
    <div className="mm-wrap">
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label={ariaLabel}
            className={`mm-menu${hasImages ? "" : " mm-menu--plain"}`}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
            }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: EASE }}
          >
            <ul className="mm-list">
              {items.map((item) => {
                const { key, label, desc, icon: Icon, comingSoon, external, href } = item;
                const shared = {
                  className: `mm-item${activeKey === key ? " mm-item--active" : ""}${comingSoon ? " mm-item--soon" : ""}`,
                  onMouseEnter: () => setActiveKey(key),
                  onFocus: () => setActiveKey(key),
                  onClick: handleActivate(item),
                };
                const body = (
                  <>
                    <span className="mm-item-icon"><Icon size={15} /></span>
                    <span className="mm-item-text">
                      <span className="mm-item-label">
                        {label}
                        {comingSoon && <span className="mm-badge">Coming soon</span>}
                      </span>
                      {desc && <span className="mm-item-desc">{desc}</span>}
                    </span>
                  </>
                );
                return (
                  <li key={key} role="none">
                    {comingSoon ? (
                      <div role="menuitem" aria-disabled="true" tabIndex={-1} {...shared}>
                        {body}
                      </div>
                    ) : (
                      <a
                        role="menuitem"
                        href={href || "#"}
                        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        {...shared}
                      >
                        {body}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>

            {hasImages && (
              <div className="mm-panel" aria-hidden="true">
                <div className="mm-panel-frame">
                  <img className="mm-panel-img" src={active?.image} alt="" />
                </div>
                <span className="mm-panel-caption">{active?.label}</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MegaMenu;
