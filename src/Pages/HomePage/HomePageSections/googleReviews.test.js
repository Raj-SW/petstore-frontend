import { describe, it, expect } from "vitest";
import { reviewCount, reviewCountLabel, REVIEW_COUNT_OVERRIDE } from "./googleReviews";

describe("googleReviews count", () => {
  it("labels the count with a trailing +", () => {
    expect(reviewCountLabel()).toBe(`${reviewCount()}+`);
  });

  it("uses the override when set", () => {
    expect(REVIEW_COUNT_OVERRIDE).toBe(20);
    expect(reviewCount()).toBe(20);
    expect(reviewCountLabel()).toBe("20+");
  });
});
