import { describe, expect, it } from "vitest";
import { formatQuantity, isUnit, UNIT_LABELS, UNITS } from "./units";

describe("units", () => {
  it("has the three units", () => {
    expect(UNITS).toEqual(["g", "ml", "qty"]);
    expect(UNIT_LABELS.qty).toBe("pc");
  });

  it("recognizes only valid units", () => {
    expect(isUnit("g")).toBe(true);
    expect(isUnit("qty")).toBe(true);
    expect(isUnit("kg")).toBe(false);
  });

  it("formats whole numbers and decimals", () => {
    expect(formatQuantity(500, "g")).toBe("500 g");
    expect(formatQuantity(1.5, "ml")).toBe("1,5 ml");
    expect(formatQuantity(2, "qty")).toBe("2 pc");
  });
});
