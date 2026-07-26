// Real Google reviews for VitalPaws.
// SOURCE: https://share.google/hthxT0N5smL9uGAba
// Paste each review below. DO NOT invent reviews — copy the real author,
// star rating, and full text. Until this array is filled, StatsSection keeps
// showing its existing generic testimonials (which are NOT labelled "Google").
//
// Shape: { id: "g1", author: "Full Name", rating: 5, text: "…", source: "Google" }
export const GOOGLE_REVIEWS = [];

// Displayed review count. Set to a fixed number to show e.g. "11+" regardless
// of how many are pasted above; set to null to derive from GOOGLE_REVIEWS.length.
export const REVIEW_COUNT_OVERRIDE = 11;

export const reviewCount = () =>
  REVIEW_COUNT_OVERRIDE ?? GOOGLE_REVIEWS.length;

export const reviewCountLabel = () => `${reviewCount()}+`;

// Where the hero QR code points. Default: the public Google review page, so a
// scan lands the visitor straight on "leave a review". Change here only.
export const HERO_QR_URL = "https://share.google/hthxT0N5smL9uGAba";
