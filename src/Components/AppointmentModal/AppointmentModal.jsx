import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  FaTimes,
  FaWhatsapp,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaCheckCircle,
  FaStar,
  FaLock,
  FaExclamationTriangle,
  FaCloudUploadAlt,
  FaCrosshairs,
  FaArrowLeft,
  FaArrowRight,
  FaPaw,
} from "react-icons/fa";
import serviceRequestsApi from "../../Services/api/serviceRequestsApi";
import "./AppointmentModal.css";

export { BOOKING_PRESET, MOBILE_VET_PRESET, TRAVEL_PRESET } from "./presets";

export const WHATSAPP_NUMBER = "23057580480";
const CLINIC_MAP_URL = "https://maps.app.goo.gl/YQRTJz6vFe3K9Z6UA";
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

const HOUSE_EASE = [0.25, 0.46, 0.45, 0.94];

const waUrl = (msg) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

// Mauritius numbers only: +230 followed by exactly 8 digits. Accepts the
// country code written as +230, 00230 or 230, and ignores spaces, dashes and
// brackets so people can type it however they normally would.
const MU_PHONE = /^(?:\+?230|00230)?(\d{8})$/;

export const normaliseMuPhone = (raw) => {
  const cleaned = String(raw || "").replace(/[\s().-]/g, "");
  const m = cleaned.match(MU_PHONE);
  return m ? `+230${m[1]}` : null;
};

const FOCUSABLE_SELECTOR =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

// ── Progress bar ────────────────────────────────────────────────────────────
// Dots joined by a track, with a paw that walks to the active step.
const StepProgress = ({ current, total, label }) => (
  <div className="am-progress">
    <p className="am-progress-label">
      <FaPaw size={12} aria-hidden="true" /> Step {current + 1} of {total}
      {label ? ` — ${label}` : ""}
    </p>
    <div
      className="am-progress-track"
      role="progressbar"
      aria-valuenow={current + 1}
      aria-valuemin={1}
      aria-valuemax={total}
    >
      <div className="am-progress-line" aria-hidden="true">
        <motion.div
          className="am-progress-fill"
          animate={{ width: `${(current / Math.max(1, total - 1)) * 100}%` }}
          transition={{ duration: 0.35, ease: HOUSE_EASE }}
        />
      </div>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`am-progress-dot${i < current ? " am-progress-dot--done" : ""}${i === current ? " am-progress-dot--current" : ""}`}
          aria-hidden="true"
        />
      ))}
      <motion.span
        className="am-progress-paw"
        aria-hidden="true"
        animate={{ left: `${(current / Math.max(1, total - 1)) * 100}%` }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
      >
        <FaPaw size={14} />
      </motion.span>
    </div>
  </div>
);

// ── Content blocks ──────────────────────────────────────────────────────────
const Block = ({ block }) => {
  switch (block.type) {
    case "checks":
      return (
        <div className="am-block am-block-checks">
          {block.heading && <p className="am-block-heading">{block.heading}</p>}
          <ul className={`am-checklist${block.inline ? " am-checklist--inline" : ""}`}>
            {block.items.map((item) => (
              <li key={item}>
                <FaCheckCircle size={13} className="am-check-icon" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          {block.rating && (
            <p className="am-block-rating">
              <span className="am-stars" aria-hidden="true">
                {Array.from({ length: 5 }, (_, i) => <FaStar key={i} size={12} />)}
              </span>
              {block.rating}
            </p>
          )}
        </div>
      );

    case "cards":
      return (
        <div className="am-block am-block-cards">
          {block.heading && <p className="am-block-heading">{block.heading}</p>}
          <ul className="am-cards">
            {block.items.map(({ icon: Icon, title, text }) => (
              <li key={title} className="am-card">
                <Icon size={20} className="am-card-icon" aria-hidden="true" />
                <span className="am-card-title">{title}</span>
                <span className="am-card-text">{text}</span>
              </li>
            ))}
          </ul>
        </div>
      );

    case "coverage":
      return (
        <div className="am-block am-block-coverage">
          <p className="am-block-heading">
            <FaMapMarkerAlt size={13} aria-hidden="true" /> {block.heading}
          </p>
          <p className="am-block-text">{block.text}</p>
        </div>
      );

    case "emergency":
      return (
        <div className="am-block am-block-emergency">
          <p className="am-block-heading">
            <FaExclamationTriangle size={13} aria-hidden="true" /> {block.heading}
          </p>
          <p className="am-block-text">{block.text}</p>
          <a className="am-block-tel" href={`tel:+${WHATSAPP_NUMBER}`}>
            <FaPhoneAlt size={12} aria-hidden="true" /> +230 5758 0480
          </a>
        </div>
      );

    case "note":
      return (
        <div className="am-block am-block-note">
          {block.heading && <p className="am-block-heading">{block.heading}</p>}
          <p className="am-block-text">{block.text}</p>
        </div>
      );

    case "secure":
      return (
        <p className="am-secure">
          <FaLock size={12} aria-hidden="true" /> {block.text}
        </p>
      );

    case "image":
      return block.src ? (
        <img className="am-block-image" src={block.src} alt={block.alt || ""} loading="lazy" />
      ) : null;

    default:
      return null;
  }
};

// ── Field ───────────────────────────────────────────────────────────────────
const Field = ({ field, value, onChange, onFile, onLocate, locating }) => {
  const id = `am-field-${field.key}`;
  const label = (
    <label htmlFor={id}>
      {field.label}
      {field.required && <span className="am-required" aria-hidden="true"> *</span>}
    </label>
  );

  if (field.type === "emergency") {
    return (
      <fieldset className="am-field am-field-emergency">
        <legend>
          <FaExclamationTriangle size={13} aria-hidden="true" /> {field.label}
        </legend>
        <div className="am-emergency-choices">
          {[
            { v: false, text: "No" },
            { v: true, text: "Yes" },
          ].map(({ v, text }) => (
            <button
              key={text}
              type="button"
              className={`am-choice${value === v ? " am-choice--on" : ""}${v ? " am-choice--yes" : ""}`}
              aria-pressed={value === v}
              onClick={() => onChange(field.key, v)}
            >
              {text}
            </button>
          ))}
        </div>
        {field.hint && <p className="am-field-hint">{field.hint}</p>}
      </fieldset>
    );
  }

  if (field.type === "location") {
    return (
      <div className="am-field">
        {label}
        <div className="am-location-row">
          <button
            type="button"
            className="am-locate-btn"
            onClick={onLocate}
            disabled={locating}
          >
            <FaCrosshairs size={13} aria-hidden="true" />
            {locating ? "Locating…" : "Use my location"}
          </button>
          <input
            id={id}
            type="text"
            placeholder={field.placeholder}
            value={value || ""}
            onChange={(e) => onChange(field.key, e.target.value)}
          />
        </div>
      </div>
    );
  }

  if (field.type === "file") {
    return (
      <div className="am-field">
        {label}
        <label className="am-upload" htmlFor={id}>
          <FaCloudUploadAlt size={22} aria-hidden="true" />
          <span>{value?.name || "Add a photo of your pet"}</span>
          <small>JPG, PNG up to 5MB</small>
          <input
            id={id}
            type="file"
            accept="image/*"
            onChange={(e) => onFile(e.target.files?.[0] || null)}
          />
        </label>
      </div>
    );
  }

  return (
    <div className={`am-field${field.half ? " am-field--half" : ""}`}>
      {label}
      {field.type === "select" ? (
        <select id={id} value={value || ""} onChange={(e) => onChange(field.key, e.target.value)}>
          <option value="">{field.placeholder || "Select…"}</option>
          {field.options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      ) : field.type === "textarea" ? (
        <textarea
          id={id}
          rows={3}
          placeholder={field.placeholder}
          value={value || ""}
          onChange={(e) => onChange(field.key, e.target.value)}
        />
      ) : (
        <input
          id={id}
          type={field.type === "tel" ? "tel" : field.type === "date" ? "date" : field.type === "time" ? "time" : "text"}
          placeholder={field.placeholder}
          value={value || ""}
          onChange={(e) => onChange(field.key, e.target.value)}
        />
      )}
    </div>
  );
};

// ── Modal ───────────────────────────────────────────────────────────────────
const AppointmentModal = ({ open, onClose, preset }) => {
  const [values, setValues] = useState({});
  const [photo, setPhoto] = useState(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [locating, setLocating] = useState(false);

  const shouldReduceMotion = useReducedMotion();
  const panelRef = useRef(null);
  const previouslyFocusedRef = useRef(null);

  const steps = useMemo(() => preset?.steps ?? [], [preset]);
  const step = steps[stepIndex];
  // Only labelled steps are counted — the mobile vet intro screen sits outside
  // the "Step N of 2" numbering.
  const numbered = useMemo(() => steps.filter((s) => s.label), [steps]);
  const numberedIndex = numbered.indexOf(step);
  const isLast = stepIndex === steps.length - 1;

  // Clear on close (and when the preset is swapped while open) so a stale
  // half-filled form from a previous flow can't submit the wrong payload.
  // Deliberately not on open: the initial state is already empty, and setting
  // state while the panel is visible costs an extra render for no gain.
  const lastPresetRef = useRef(preset);
  useEffect(() => {
    if (open && lastPresetRef.current === preset) return;
    lastPresetRef.current = preset;
    setValues({});
    setPhoto(null);
    setStepIndex(0);
    setError("");
    setSubmitted(false);
    setSubmitting(false);
  }, [open, preset]);

  useEffect(() => {
    if (!open) return undefined;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = original;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  // Focus trap: move focus into the panel on open, restore it on close.
  useEffect(() => {
    if (!open) return undefined;
    previouslyFocusedRef.current = document.activeElement;
    const focusables = panelRef.current?.querySelectorAll(FOCUSABLE_SELECTOR);
    focusables?.[0]?.focus();
    return () => {
      previouslyFocusedRef.current?.focus?.();
    };
  }, [open]);

  const handlePanelKeyDown = (e) => {
    if (e.key !== "Tab") return;
    const focusables = Array.from(
      panelRef.current?.querySelectorAll(FOCUSABLE_SELECTOR) || []
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  if (!preset) return null;

  const setField = (key, value) => {
    setValues((v) => ({ ...v, [key]: value }));
    setError("");
  };

  const setPhotoFile = (file) => {
    if (file && file.size > MAX_PHOTO_BYTES) {
      setError("That photo is larger than 5MB. Please choose a smaller one.");
      return;
    }
    setError("");
    setPhoto(file);
  };

  const locate = () => {
    if (!navigator.geolocation) {
      setError("Location isn't available in this browser — please type your address.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setValues((v) => ({
          ...v,
          lat: coords.latitude,
          lng: coords.longitude,
          address: v.address || `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`,
        }));
        setLocating(false);
        setError("");
      },
      () => {
        setLocating(false);
        setError("We couldn't get your location — please type your address instead.");
      }
    );
  };

  const missingField = (step?.fields || []).find(
    (f) => f.required && !String(values[f.key] ?? "").trim()
  );

  // Returns an error string for the current step, or "" when it is good to go.
  const stepError = () => {
    if (missingField) {
      return `${missingField.label.replace(/\s*\*$/, "")} is required.`;
    }
    const hasPhone = (step?.fields || []).some((f) => f.key === "phone");
    if (hasPhone && values.phone && !normaliseMuPhone(values.phone)) {
      return "Enter a Mauritius number: +230 followed by 8 digits.";
    }
    return "";
  };

  const buildPayload = () => {
    const keys = steps.flatMap((s) => (s.fields || []).map((f) => f.key));
    const payload = {};
    keys.forEach((k) => {
      if (k === "photo") return;
      const v = values[k];
      if (v !== undefined && v !== "") payload[k] = v;
    });
    if (values.lat !== undefined && values.lng !== undefined) {
      payload.lat = values.lat;
      payload.lng = values.lng;
    }
    payload.isEmergency = Boolean(values.isEmergency);
    return payload;
  };

  const submit = async () => {
    const problem = stepError();
    if (problem) {
      setError(problem);
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const payload = buildPayload();
      // Store one canonical format regardless of how it was typed.
      if (payload.phone) payload.phone = normaliseMuPhone(payload.phone) ?? payload.phone;
      if (preset.kind === "mobile-vet") {
        let body = payload;
        if (photo) {
          body = new FormData();
          Object.entries(payload).forEach(([k, v]) => body.append(k, v));
          body.append("photo", photo);
        }
        await serviceRequestsApi.submitMobileVet(body);
      } else {
        await serviceRequestsApi.submitAppointment(payload);
      }
      setSubmitted(true);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "We couldn't send that. Please try again, or reach us on WhatsApp below."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const next = () => {
    const problem = stepError();
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setStepIndex((i) => i + 1);
  };

  const message = preset.buildMessage(values);

  const panelMotion = shouldReduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, scale: 0.96 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.96 },
      };

  const whatsappLink = (label, className) => (
    <a
      href={waUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      <FaWhatsapp size={20} aria-hidden="true" />
      {label}
    </a>
  );

  const successActions = {
    whatsapp: () => whatsappLink("Chat on WhatsApp", "am-btn am-btn-primary"),
    call: () => (
      <a key="call" href={`tel:+${WHATSAPP_NUMBER}`} className="am-btn am-btn-outline">
        <FaPhoneAlt size={16} aria-hidden="true" /> Call Clinic
      </a>
    ),
    directions: () => (
      <a
        key="directions"
        href={CLINIC_MAP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="am-btn am-btn-outline"
      >
        <FaMapMarkerAlt size={18} aria-hidden="true" /> Get Directions
      </a>
    ),
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="am-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={preset.title}
            className="am-modal"
            ref={panelRef}
            onKeyDown={handlePanelKeyDown}
            {...panelMotion}
            transition={{ duration: 0.25, ease: HOUSE_EASE }}
          >
            <button
              type="button"
              className="am-close-btn"
              aria-label="Close"
              onClick={onClose}
            >
              <FaTimes size={18} />
            </button>

            {submitted ? (
              <div className="am-success">
                <span className="am-success-mark" aria-hidden="true">
                  <FaCheckCircle size={52} />
                </span>
                <h3 className="am-title">{preset.success.title}</h3>
                <p className="am-description">{preset.success.subtitle}</p>
                <p className="am-block-heading">{preset.success.heading}</p>
                <ul className="am-checklist">
                  {preset.success.lines.map((line) => (
                    <li key={line}>
                      <FaCheckCircle size={13} className="am-check-icon" aria-hidden="true" />
                      {line}
                    </li>
                  ))}
                </ul>
                <div className="am-actions">
                  {preset.success.actions.map((a) => (
                    <span key={a} className="am-action-wrap">{successActions[a]()}</span>
                  ))}
                  <button type="button" className="am-btn am-btn-close" onClick={onClose}>
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h3 className="am-title">{preset.title}</h3>
                {stepIndex === 0 && preset.intro && (
                  <p className="am-description">{preset.intro}</p>
                )}

                {numbered.length > 1 && numberedIndex >= 0 && (
                  <StepProgress
                    current={numberedIndex}
                    total={numbered.length}
                    label={step.label}
                  />
                )}
                {step?.hint && <p className="am-step-hint">{step.hint}</p>}

                {/* Enter-only: nesting an AnimatePresence inside the modal's
                    own one leaves the outgoing step stuck mid-exit, so the next
                    step never mounts. The key change remounts and replays the
                    slide-in, which is all the choreography this needs. */}
                <motion.div
                  key={stepIndex}
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.22, ease: HOUSE_EASE }}
                >
                  {(step?.blocks || []).map((block, i) => (
                    <Block key={block.type + i} block={block} />
                  ))}

                  {step?.fields?.length > 0 && (
                    <form className="am-form" onSubmit={(e) => e.preventDefault()}>
                      {step.fields.map((field) => (
                        <Field
                          key={field.key}
                          field={field}
                          value={field.key === "photo" ? photo : values[field.key]}
                          onChange={setField}
                          onFile={setPhotoFile}
                          onLocate={locate}
                          locating={locating}
                        />
                      ))}
                    </form>
                  )}
                </motion.div>

                {error && <p className="am-error" role="alert">{error}</p>}

                <div className="am-actions">
                  {stepIndex > 0 && (
                    <button
                      type="button"
                      className="am-btn am-btn-outline am-btn-back"
                      onClick={() => { setError(""); setStepIndex((i) => i - 1); }}
                    >
                      <FaArrowLeft size={14} aria-hidden="true" /> Back
                    </button>
                  )}

                  {!isLast && (
                    <button type="button" className="am-btn am-btn-primary" onClick={next}>
                      {stepIndex === 0 && preset.startLabel ? preset.startLabel : "Continue"}
                      <FaArrowRight size={14} aria-hidden="true" />
                    </button>
                  )}

                  {/* Pet travel has nothing to persist — its primary action is
                      still a direct WhatsApp handoff. */}
                  {isLast && !preset.kind &&
                    whatsappLink(preset.submitLabel, "am-btn am-btn-primary")}

                  {isLast && preset.kind && (
                    <button
                      type="button"
                      className="am-btn am-btn-primary"
                      onClick={submit}
                      disabled={submitting}
                    >
                      {submitting ? "Sending…" : preset.submitLabel}
                    </button>
                  )}

                  {preset.secondary?.type === "clinic" && (
                    <a
                      href={CLINIC_MAP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="am-btn am-btn-outline"
                    >
                      <FaMapMarkerAlt size={18} aria-hidden="true" />
                      Find Our Clinic
                    </a>
                  )}
                  {preset.secondary?.type === "call" && (
                    <a href={`tel:+${WHATSAPP_NUMBER}`} className="am-btn am-btn-outline">
                      <FaPhoneAlt size={16} aria-hidden="true" />
                      Call Now
                    </a>
                  )}
                  <button type="button" className="am-btn am-btn-close" onClick={onClose}>
                    Close
                  </button>
                </div>

                {preset.footnote && <p className="am-footnote">{preset.footnote}</p>}
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AppointmentModal;
