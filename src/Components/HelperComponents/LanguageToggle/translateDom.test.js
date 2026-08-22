import { describe, it, expect, beforeEach } from "vitest";
import {
  collectTextNodes,
  uniqueStrings,
  applyTranslations,
  restoreOriginals,
  collectAttrTargets,
  collectTargets,
} from "./translateDom";

const html = (s) => { document.body.innerHTML = s; };

describe("translateDom", () => {
  beforeEach(() => { document.body.innerHTML = ""; });

  it("collects visible text but skips scripts, styles and inputs", () => {
    html(`<p>Hello there</p><script>var a = "ignore me";</script><style>.x{color:red}</style><textarea>typed text</textarea>`);
    expect(uniqueStrings(collectTextNodes())).toEqual(["Hello there"]);
  });

  it("skips numbers and punctuation — nothing to translate, and it wastes quota", () => {
    html(`<span>1 / 4</span><span>Rs 1,250</span><span>Book now</span>`);
    expect(uniqueStrings(collectTextNodes())).toEqual(["Book now"]);
  });

  it("honours the standard translate=no opt-out", () => {
    html(`<p translate="no">VitalPaws</p><p>Our clinic</p>`);
    expect(uniqueStrings(collectTextNodes())).toEqual(["Our clinic"]);
  });

  it("deduplicates repeated strings so each is translated once", () => {
    html(`<a>Book Appointment</a><button>Book Appointment</button><i>Shop</i>`);
    expect(uniqueStrings(collectTextNodes())).toEqual(["Book Appointment", "Shop"]);
  });

  it("swaps text and restores the exact original, whitespace included", () => {
    html(`<p>  Book Appointment  </p>`);
    const nodes = collectTextNodes();
    const original = nodes[0].nodeValue;
    applyTranslations(nodes, new Map([["Book Appointment", "Réserver un rendez-vous"]]));
    expect(document.body.textContent).toContain("Réserver un rendez-vous");
    restoreOriginals();
    expect(collectTextNodes()[0].nodeValue).toBe(original);
  });

  it("leaves text alone when the translation is missing or identical", () => {
    html(`<p>Untranslated</p>`);
    const nodes = collectTextNodes();
    expect(applyTranslations(nodes, new Map())).toBe(0);
    expect(applyTranslations(nodes, new Map([["Untranslated", "Untranslated"]]))).toBe(0);
    expect(document.body.textContent).toBe("Untranslated");
  });
});

describe("attribute translation", () => {
  beforeEach(() => { document.body.innerHTML = ""; });

  it("collects human-facing attributes, not machine values", () => {
    document.body.innerHTML = `
      <input placeholder="Your email address" name="email" type="email" />
      <img alt="Veterinary Care" src="/x.png" />
      <button aria-label="Open cart"></button>
      <a href="/shop" title="Browse the shop">shop</a>
    `;
    const values = collectAttrTargets().map((t) => t.nodeValue).sort();
    expect(values).toEqual([
      "Browse the shop", "Open cart", "Veterinary Care", "Your email address",
    ]);
    // name/type/src/href are machine values and must never be sent
    expect(values).not.toContain("email");
    expect(values).not.toContain("/shop");
  });

  it("translates and restores an attribute exactly", () => {
    document.body.innerHTML = `<button aria-label="Open cart">x</button>`;
    const map = new Map([["Open cart", "Ouvrir le panier"]]);
    expect(applyTranslations(collectAttrTargets(), map)).toBe(1);
    expect(document.querySelector("button").getAttribute("aria-label"))
      .toBe("Ouvrir le panier");

    restoreOriginals();
    expect(document.querySelector("button").getAttribute("aria-label"))
      .toBe("Open cart");
  });

  it("honours translate=no on attributes too", () => {
    document.body.innerHTML = `<div translate="no"><img alt="VitalPaws" src="/l.png" /></div>`;
    expect(collectAttrTargets()).toHaveLength(0);
  });

  it("skips attributes with no real word", () => {
    document.body.innerHTML = `<img alt="" src="/a.png" /><img alt="  " src="/b.png" /><img alt="Rs 250" src="/c.png" />`;
    expect(collectAttrTargets()).toHaveLength(0);
  });

  it("collectTargets returns text nodes and attributes together", () => {
    document.body.innerHTML = `<button aria-label="Open cart">Shop now</button>`;
    expect(uniqueStrings(collectTargets()).sort()).toEqual(["Open cart", "Shop now"]);
  });

  it("restores attributes to the original after a second translation pass", () => {
    // Guards the wrapper-identity trap: targets are rebuilt on every pass, so
    // originals cannot be keyed on the wrapper object itself.
    document.body.innerHTML = `<input placeholder="Your name" />`;
    applyTranslations(collectAttrTargets(), new Map([["Your name", "Votre nom"]]));
    applyTranslations(collectAttrTargets(), new Map([["Votre nom", "Votre nom!"]]));
    restoreOriginals();
    expect(document.querySelector("input").placeholder).toBe("Your name");
  });
});

describe("attribute skip rules vs content skip rules", () => {
  beforeEach(() => { document.body.innerHTML = ""; });

  it("translates a textarea's placeholder even though its content is skipped", () => {
    // SKIP_TAGS exists to protect what the user typed, not the prompt we wrote.
    document.body.innerHTML = `<textarea placeholder="Your message">typed by user</textarea>`;
    expect(collectAttrTargets().map((t) => t.nodeValue)).toEqual(["Your message"]);
    expect(collectTextNodes()).toHaveLength(0);
  });

  it("still ignores attributes on script and style tags", () => {
    document.body.innerHTML = `<script title="Some title"></script>`;
    expect(collectAttrTargets()).toHaveLength(0);
  });
});
