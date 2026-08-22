import { describe, it, expect, beforeEach } from "vitest";
import { collectTextNodes, uniqueStrings, applyTranslations, restoreOriginals } from "./translateDom";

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
