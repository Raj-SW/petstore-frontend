/**
 * Walks the page's visible text and swaps it for translations.
 *
 * Deliberately DOM-level rather than an i18n refactor: it covers every page
 * and all database content (products, tips, reviews) without extracting
 * hundreds of strings by hand.
 *
 * Covers text nodes AND the handful of attributes that reach a human:
 * placeholder and title are read on screen, alt and aria-label are read out
 * by screen readers. Skipping those left a French visitor on assistive
 * technology hearing an entirely English page.
 */

// Never translate inside these — their text is code, data or user input.
const SKIP_TAGS = new Set([
  "SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "TEXTAREA", "SVG", "PATH",
]);

// Attributes whose value is human-facing copy rather than a machine value.
const TRANSLATABLE_ATTRS = ["placeholder", "title", "alt", "aria-label"];

// Original text keyed by node, so switching back to English is exact.
const originals = new WeakMap();
// Attributes need their own store: a target below is a fresh wrapper object on
// every collection pass, so it cannot be a stable WeakMap key. Keyed by
// element, then by attribute name.
const attrOriginals = new WeakMap();

const isTranslatable = (text) =>
  Boolean(text) && Boolean(text.trim()) && /[a-zA-Z]{3,}/.test(text);

const isOptedOut = (el) => Boolean(el.closest('[translate="no"], .notranslate'));

const isSkipped = (el) => !el || SKIP_TAGS.has(el.tagName) || isOptedOut(el);

// SKIP_TAGS protects element CONTENT — a textarea's text is what the user
// typed, a <pre> is code. An attribute on those same elements is still UI
// copy: a textarea's placeholder is a prompt we wrote, not user input. Only
// tags whose attributes are never human-facing are excluded here.
const ATTR_SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT"]);

const isAttrSkipped = (el) =>
  !el || ATTR_SKIP_TAGS.has(el.tagName) || isOptedOut(el);

export const collectTextNodes = (root = document.body) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (isSkipped(parent)) return NodeFilter.FILTER_REJECT;
      // Needs a real word before it is worth translating. Three letters, not
      // two: "Rs 1,250" would otherwise qualify on "Rs" and send every price
      // on the page to the provider, burning quota and risking a mangled
      // currency symbol.
      if (!isTranslatable(node.nodeValue)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const nodes = [];
  let n = walker.nextNode();
  while (n) {
    nodes.push(n);
    n = walker.nextNode();
  }
  return nodes;
};

/**
 * Attribute values wrapped to look like text nodes, so the rest of the
 * pipeline (uniqueStrings, applyTranslations) treats both the same.
 */
export const collectAttrTargets = (root = document.body) => {
  const selector = TRANSLATABLE_ATTRS.map((a) => `[${a}]`).join(",");
  if (!root || !root.querySelectorAll) return [];
  const out = [];
  root.querySelectorAll(selector).forEach((el) => {
    if (isAttrSkipped(el)) return;
    TRANSLATABLE_ATTRS.forEach((attr) => {
      if (!el.hasAttribute(attr)) return;
      if (!isTranslatable(el.getAttribute(attr))) return;
      out.push({
        el,
        attr,
        get nodeValue() { return el.getAttribute(attr); },
        set nodeValue(v) { el.setAttribute(attr, v); },
      });
    });
  });
  return out;
};

/** Everything on the page worth translating: text nodes plus attributes. */
export const collectTargets = (root = document.body) => [
  ...collectTextNodes(root),
  ...collectAttrTargets(root),
];

const rememberOriginal = (target) => {
  if (target.el) {
    if (!attrOriginals.has(target.el)) attrOriginals.set(target.el, new Map());
    const perEl = attrOriginals.get(target.el);
    if (!perEl.has(target.attr)) perEl.set(target.attr, target.nodeValue);
    return;
  }
  if (!originals.has(target)) originals.set(target, target.nodeValue);
};

export const applyTranslations = (targets, map) => {
  let changed = 0;
  targets.forEach((target) => {
    const current = target.nodeValue;
    if (!current) return;
    const key = current.trim();
    const translated = map.get(key);
    if (!translated || translated === key) return;
    rememberOriginal(target);
    // Preserve the target's original leading/trailing whitespace.
    target.nodeValue = current.replace(key, translated);
    changed += 1;
  });
  return changed;
};

export const restoreOriginals = (root = document.body) => {
  let restored = 0;
  collectTextNodes(root).forEach((node) => {
    if (originals.has(node)) {
      node.nodeValue = originals.get(node);
      restored += 1;
    }
  });
  collectAttrTargets(root).forEach((target) => {
    const perEl = attrOriginals.get(target.el);
    if (perEl && perEl.has(target.attr)) {
      target.nodeValue = perEl.get(target.attr);
      restored += 1;
    }
  });
  return restored;
};

/** Unique trimmed strings from a target list, in first-seen order. */
export const uniqueStrings = (targets) => {
  const seen = new Set();
  const out = [];
  targets.forEach((t) => {
    const value = t.nodeValue;
    const trimmed = value && value.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      out.push(trimmed);
    }
  });
  return out;
};
