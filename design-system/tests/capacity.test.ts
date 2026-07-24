import { describe, expect, it } from "vitest";
import { OverflowError } from "../src/runtime/OverflowError";
import { assertCount, assertTextWidth, measureTextWidth } from "../src/runtime/capacity";

describe("capacity helpers", () => {
  it("counts Hangul as two and latin/digits as one", () => {
    expect(measureTextWidth("한글AB12")).toBe(8);
  });

  it("accepts the exact width boundary", () => {
    expect(() => assertTextWidth("Test", "headline", "한글AB", 6)).not.toThrow();
  });

  it("throws a structured OverflowError above the width boundary", () => {
    expect(() => assertTextWidth("Test", "headline", "한글ABC", 6)).toThrow(OverflowError);
  });

  it("checks both minimum and maximum item capacity", () => {
    expect(() => assertCount("Test", "items", 2, 2, 4)).not.toThrow();
    expect(() => assertCount("Test", "items", 5, 2, 4)).toThrow(OverflowError);
    expect(() => assertCount("Test", "items", 1, 2, 4)).toThrow(OverflowError);
  });
});
