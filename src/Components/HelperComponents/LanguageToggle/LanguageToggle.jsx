import { useState, useEffect, useCallback, useRef } from "react";
import { FaGlobe, FaCheck } from "react-icons/fa";
import translateApi from "../../../Services/api/translateApi";
import {
  collectTargets,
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
// Every French string we have already produced. The periodic sweep re-walks
// the whole page, so without this it picks up text it translated a moment ago,
// treats it as new English, and translates it AGAIN — "Care" became "Soins"
// and then "Soins" became "privé.". Outputs are never sent to the provider.
const outputs = new Set();

// Set while a pass is fetching. Two overlapping passes would each see the
// same strings as unknown and request them twice.
let inFlight = false;

const remember = (src, translated) => {
  memo.set(src, translated);
  if (translated && translated !== src) outputs.add(translated.trim());
};

const LanguageToggle = () => {
  const [lang, setLang] = useState(() => localStorage.getItem(LS_KEY) || "en");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const translatePage = useCallback(async () => {
    if (inFlight) return;
    inFlight = true;
    try {
      await runPass();
    } finally {
      inFlight = false;
    }
  }, []);

  const runPass = async () => {
    const nodes = collectTargets();
    const strings = uniqueStrings(nodes);
    const unknown = strings.filter((s) => !memo.has(s) && !outputs.has(s));

    if (unknown.length > 0) {
      for (let i = 0; i < unknown.length; i += BATCH) {
        const slice = unknown.slice(i, i + BATCH);
        // One failed batch shouldn't abandon the rest of the page.
        try {
          const res = await translateApi.translate(slice, "fr");
          const out = res?.data?.translations || [];
          slice.forEach((src, j) => remember(src, out[j] || src));
        } catch {
          slice.forEach((src) => remember(src, src));
        }
      }
    }
    applyTranslations(nodes, memo);
  };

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

  // Catch anything that renders after the first pass: route changes, and
  // async content like products, tips and reviews.
  //
  // This sweep used to re-apply only strings already in `memo`, which meant
  // text that appeared after the initial walk was never *fetched* — and since
  // the initial walk runs at mount, before most of the page has painted, a
  // reload could leave the majority of the site in English permanently.
  // It now translates unknown strings as well.
  const sweeping = useRef(false);
  useEffect(() => {
    if (lang !== "fr") return undefined;
    const id = setInterval(async () => {
      if (sweeping.current) return; // a slow fetch must not stack up
      const nodes = collectTargets();
      const hasUnknown = uniqueStrings(nodes)
        .some((t) => !memo.has(t) && !outputs.has(t));
      if (hasUnknown) {
        sweeping.current = true;
        try {
          await translatePage();
        } finally {
          sweeping.current = false;
        }
        return;
      }
      // Nothing new to fetch — just re-apply where React re-rendered English
      // back over a node we had already translated.
      applyTranslations(nodes, memo);
    }, 1200);
    return () => clearInterval(id);
  }, [lang, translatePage]);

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
