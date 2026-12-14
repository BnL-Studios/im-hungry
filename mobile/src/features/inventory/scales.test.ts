import { describe, expect, it } from "vitest";
import {
  convertToBaseQuantity,
  getDefaultScale,
  QUANTITY_SCALES,
} from "./scales";
import { UNITS } from "./units";

describe("QUANTITY_SCALES", () => {
  it("has a default scale with factor 1 for every unit", () => {
    for (const unit of UNITS) {
      expect(getDefaultScale(unit).factor).toBe(1);
      expect(QUANTITY_SCALES[unit].length).toBeGreaterThan(1);
    }
  });

  it("converts a scale to the base unit", () => {
    const liter = QUANTITY_SCALES.ml.find((scale) => scale.label === "L");
    expect(liter).toBeDefined();
    expect(convertToBaseQuantity(2, liter!)).toBe(2000);
  });

  it("rounds away floating-point noise for 300 mg", () => {
    const mg = QUANTITY_SCALES.g.find((scale) => scale.label === "mg");
    expect(mg).toBeDefined();
    expect(convertToBaseQuantity(300, mg!)).toBe(0.3);
  });
});
