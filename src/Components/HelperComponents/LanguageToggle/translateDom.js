/**
 * Walks the page's visible text nodes and swaps them for translations.
 *
 * Deliberately DOM-level rather than an i18n refactor: it covers every page
 * and all database content (products, tips, reviews) without extracting
 * hundreds of strings by hand.
 */

// Never translate inside these — their text is code, data or user input.
const SKIP_TAGS = new Set([
  "SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "TEXTAREA", "SVG", "PATH",
]);

// Original text keyed by node, so switching back to English is exact.
const originals = new WeakMap();

export const collectTextNodes = (root = document.body) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (SKIP_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT;
      // Respect the standard opt-out authors use for brand names etc.
      if (parent.closest('[translate="no"], .notranslate')) return NodeFilter.FILTER_REJECT;
      const text = node.nodeValue;
      if (!text || !text.trim()) return NodeFilter.FILTER_REJECT;
      // Needs a real word before it is worth translating. Three letters, not
      // two: "Rs 1,250" would otherwise qualify on "Rs" and send every price
      // on the page to the provider, burning quota and risking a mangled
      // currency symbol.
      if (!/[a-zA-Z]{3,}/.test(text)) return NodeFilter.FILTER_REJECT;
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

export const applyTranslations = (nodes, map) => {
  let changed = 0;
  nodes.forEach((node) => {
    const key = node.nodeValue.trim();
    const translated = map.get(key);
    if (!translated || translated === key) return;
    if (!originals.has(node)) originals.set(node, node.nodeValue);
    // Preserve the node's original leading/trailing whitespace.
    node.nodeValue = node.nodeValue.replace(key, translated);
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
  return restored;
};

/** Unique trimmed strings from a node list, in first-seen order. */
export const uniqueStrings = (nodes) => {
  const seen = new Set();
  const out = [];
  nodes.forEach((n) => {
    const t = n.nodeValue.trim();
    if (t && !seen.has(t)) {
      seen.add(t);
      out.push(t);
    }
  });
  return out;
};
