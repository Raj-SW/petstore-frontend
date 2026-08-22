import { useState, useEffect, useCallback, useRef } from "react";
import { FaGlobe, FaCheck } from "react-icons/fa";
import translateApi from "../../../Services/api/translateApi";
import {
  collectTextNodes,
  uniqueStrings,
  applyTranslations,
  restoreOriginals,
} from "./translateDom";
import "./LanguageToggle.css";

const LS_KEY = "vp_lang";
const LANGS = [
  { code: "en", label: "EN", name: "English" },
  { code: "fr", label: "FR", name: "Français" },
];
// The endpoint caps a request; stay under it and keep each round-trip small.
const BATCH = 150;

// Session cache so navigating between pages doesn't re-request known strings.
const memo = new Map();

const LanguageToggle = () => {
  const [lang, setLang] = useState(() => localStorage.getItem(LS_KEY) || "en");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const translatePage = useCallback(async () => {
    const nodes = collectTextNodes();
    const strings = uniqueStrings(nodes);
    const unknown = strings.filter((s) => !memo.has(s));

    if (unknown.length > 0) {
      for (let i = 0; i < unknown.length; i += BATCH) {
        const slice = unknown.slice(i, i + BATCH);
        // One failed batch shouldn't abandon the rest of the page.
        try {
          const res = await translateApi.translate(slice, "fr");
          const out = res?.data?.translations || [];
          slice.forEach((src, j) => memo.set(src, out[j] || src));
        } catch {
          slice.forEach((src) => memo.set(src, src));
        }
      }
    }
    applyTranslations(nodes, memo);
  }, []);

  const choose = async (code) => {
    setOpen(false);
    if (code === lang) return;
    localStorage.setItem(LS_KEY, code);
    setLang(code);
    if (code === "en") {
      restoreOriginals();
      return;
    }
    setBusy(true);
    try {
      await translatePage();
    } finally {
      setBusy(false);
    }
  };

  // Re-apply after navigation or async content (products, reviews) arrives.
  useEffect(() => {
    if (lang !== "fr") return undefined;
    const id = setInterval(() => {
      const fresh = collectTextNodes().filter((n) => {
        const t = n.nodeValue.trim();
        return memo.has(t) && memo.get(t) !== t && n.nodeValue.includes(t);
      });
      if (fresh.length > 0) applyTranslations(fresh, memo);
    }, 1200);
    return () => clearInterval(id);
  }, [lang]);

  // Translate on load if the visitor previously chose French.
  const bootstrapped = useRef(false);
  useEffect(() => {
    if (bootstrapped.current || lang !== "fr") return;
    bootstrapped.current = true;
    setBusy(true);
    translatePage().finally(() => setBusy(false));
  }, [lang, translatePage]);

  useEffect(() => {
    const onClickAway = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickAway);
    return () => document.removeEventListener("mousedown", onClickAway);
  }, []);

  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  return (
    // translate="no": the switcher must never translate its own labels, or
    // "Français" comes back as "English" and the menu offers the language you
    // are already reading.
    <div className="lt-wrap" ref={wrapRef} translate="no">
      <button
        type="button"
        className="lt-btn"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Language: ${current.name}`}
        disabled={busy}
      >
        <FaGlobe size={13} aria-hidden="true" />
        <span className="lt-code">{busy ? "…" : current.label}</span>
      </button>

      {open && (
        <ul className="lt-menu" role="listbox">
          {LANGS.map((l) => (
            <li key={l.code}>
              <button
                type="button"
                role="option"
                aria-selected={l.code === lang}
                className={`lt-option${l.code === lang ? " lt-option--on" : ""}`}
                onClick={() => choose(l.code)}
              >
                {l.name}
                {l.code === lang && <FaCheck size={11} aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LanguageToggle;
