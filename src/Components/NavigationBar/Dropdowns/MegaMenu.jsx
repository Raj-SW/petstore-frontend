import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import "./MegaMenu.css";

const EASE = [0.4, 0, 0.2, 1];
// Beyond this, the list splits into a second column so the panel grows wider
// rather than taller — keeps the image's aspect ratio sane.
const MAX_PER_COLUMN = 5;
const EDGE_MARGIN = 16;

const MegaMenu = ({ open, onClose, items, ariaLabel, onAction, inline = false }) => {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [activeKey, setActiveKey] = useState(items[0]?.key);
  const menuRef = useRef(null);

  // Re-arm to the first item each time the menu opens.
  useEffect(() => {
    if (open) setActiveKey(items[0]?.key);
  }, [open, items]);

  // Centre the panel under its trigger and keep it inside the viewport, both
  // via marginLeft. `transform` cannot be used for either: framer-motion writes
  // its own inline transform for the open animation, which silently replaces a
  // CSS `translateX(-50%)` — the panel was never actually centred, and the old
  // clamp then measured a mid-animation `scale(0.98)` box and under-corrected,
  // so triggers near the right edge (the account menu) were clipped.
  useLayoutEffect(() => {
    const el = menuRef.current;
    const wrap = el?.parentElement;
    if (inline || !open || !el || !wrap) return undefined;
    const place = () => {
      // offsetWidth is the layout width — unaffected by framer's transform.
      const width = el.offsetWidth;
      const wrapRect = wrap.getBoundingClientRect();
      // Where `left: 50%` puts the panel's left edge before any margin.
      const anchor = wrapRect.left + wrapRect.width / 2;
      const rightLimit = window.innerWidth - EDGE_MARGIN - width;
      const centred = anchor - width / 2;
      const placed = Math.min(Math.max(centred, EDGE_MARGIN), Math.max(EDGE_MARGIN, rightLimit));
      el.style.marginLeft = `${placed - anchor}px`;
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open, items, inline]);

  const active = items.find((i) => i.key === activeKey) ?? items[0];
  const hasImages = items.some((i) => i.image);
  // Columns exist to stop a long list stretching the image panel's aspect
  // ratio — so an image-less menu (the account list) stays one column, where
  // it has the full width for long labels plus their badges.
  const columnCount = hasImages ? Math.ceil(items.length / MAX_PER_COLUMN) : 1;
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

  const columnsBlock = (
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
  );

  // Inline: the account dropdown embeds this list inside its own panel, which
  // already supplies the white box, the open animation and role="menu" —
  // nesting a second absolutely-positioned floating panel there painted a
  // detached white box above the list.
  if (inline) {
    return <div className="mm-menu--inline">{columnsBlock}</div>;
  }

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
            {columnsBlock}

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
