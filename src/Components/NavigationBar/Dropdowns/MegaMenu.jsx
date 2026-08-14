import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import "./MegaMenu.css";

const EASE = [0.4, 0, 0.2, 1];
// Beyond this, the list splits into a second column so the panel grows wider
// rather than taller — keeps the image's aspect ratio sane.
const MAX_PER_COLUMN = 5;
const EDGE_MARGIN = 16;

const MegaMenu = ({ open, onClose, items, ariaLabel, onAction }) => {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [activeKey, setActiveKey] = useState(items[0]?.key);
  const menuRef = useRef(null);

  // Re-arm to the first item each time the menu opens.
  useEffect(() => {
    if (open) setActiveKey(items[0]?.key);
  }, [open, items]);

  // The panel is centred under its trigger, so a trigger near the window edge
  // pushes it off-screen. Nudge it back with margin — not transform, which
  // framer-motion animates.
  useLayoutEffect(() => {
    const el = menuRef.current;
    if (!open || !el) return undefined;
    const clamp = () => {
      el.style.marginLeft = "0px";
      const { left, right } = el.getBoundingClientRect();
      const overflowRight = right - (window.innerWidth - EDGE_MARGIN);
      const overflowLeft = EDGE_MARGIN - left;
      if (overflowRight > 0) el.style.marginLeft = `${-overflowRight}px`;
      else if (overflowLeft > 0) el.style.marginLeft = `${overflowLeft}px`;
    };
    clamp();
    window.addEventListener("resize", clamp);
    return () => window.removeEventListener("resize", clamp);
  }, [open, items]);

  const active = items.find((i) => i.key === activeKey) ?? items[0];
  const hasImages = items.some((i) => i.image);
  // Split into balanced columns once the list gets long.
  const columnCount = Math.ceil(items.length / MAX_PER_COLUMN);
  const perColumn = Math.ceil(items.length / columnCount);
  const columns = Array.from({ length: columnCount }, (_, c) =>
    items.slice(c * perColumn, (c + 1) * perColumn)
  );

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
            ref={menuRef}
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
            <div className="mm-columns">
              {columns.map((column, ci) => (
            <ul className="mm-list" key={`col-${ci}`}>
              {column.map((item) => {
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
              ))}
            </div>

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
