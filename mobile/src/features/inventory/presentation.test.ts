import { describe, expect, it } from "vitest";
import { filterInventory, UNIT_OPTIONS, DEFAULT_UNIT_OPTION, allowsScaledDecimal, stepCount } from "./presentation";
import { parseIngredientInput } from "./validation";

describe("pantry search", () => {
  const items = [{ name: "Ägg" }, { name: "Röd paprika" }, { name: "Tomater" }];
  it("preserves order for blank search", () => expect(filterInventory(items, "  ")).toEqual(items));
  it("matches Swedish case and trims whitespace", () => expect(filterInventory(items, "  ÄGG ")).toEqual([items[0]]));
  it("matches phrases and returns no matches separately", () => {
    expect(filterInventory(items, "RÖD   paprika")).toEqual([items[1]]);
    expect(filterInventory(items, "mjöl")).toEqual([]);
  });
});

describe("combined unit picker", () => {
  it("exposes all existing scales without changing the base units", () => {
    expect(UNIT_OPTIONS.map((option) => option.label)).toEqual(["mg", "g", "kg", "ml", "dl", "L", "st", "dussin"]);
    expect(UNIT_OPTIONS).toContainEqual(DEFAULT_UNIT_OPTION);
    for (const option of UNIT_OPTIONS) {
      expect(parseIngredientInput({ name: "Test", quantity: "2", unit: option.unit, scaleFactor: option.factor })).toEqual({
        ok: true, value: { name: "Test", quantity: 2 * option.factor, unit: option.unit },
      });
    }
  });
  it("permits fractional scaled metric quantities, not fractional pieces or base units", () => {
    expect(allowsScaledDecimal({ unit: "g", factor: 1000 })).toBe(true);
    expect(allowsScaledDecimal({ unit: "qty", factor: 12 })).toBe(false);
    expect(allowsScaledDecimal(DEFAULT_UNIT_OPTION)).toBe(false);
    expect(parseIngredientInput({ name: "Mjöl", quantity: "1,5", unit: "g", scaleFactor: 1000 })).toEqual({ ok: true, value: { name: "Mjöl", quantity: 1500, unit: "g" } });
    expect(parseIngredientInput({ name: "Mjölk", quantity: "1.5", unit: "ml", scaleFactor: 100 })).toEqual({ ok: true, value: { name: "Mjölk", quantity: 150, unit: "ml" } });
    expect(parseIngredientInput({ name: "Ägg", quantity: "1,5", unit: "qty", scaleFactor: 12 }).ok).toBe(false);
  });
  it("rejects amounts that convert to zero or exceed the stored limit", () => {
    expect(parseIngredientInput({ name: "Salt", quantity: "0,00001", unit: "g", scaleFactor: 0.001 }).ok).toBe(false);
    expect(parseIngredientInput({ name: "Mjöl", quantity: "1000,1", unit: "g", scaleFactor: 1000 }).ok).toBe(false);
  });
});

describe("count editing", () => {
  it("steps up or down without crossing validation limits", () => {
    expect(stepCount("6", 1)).toBe("7");
    expect(stepCount("6", -1)).toBe("5");
    expect(stepCount("1", -1)).toBeNull();
    expect(stepCount("1000000", 1)).toBeNull();
    expect(stepCount("abc", 1)).toBeNull();
    expect(stepCount("1,5", -1)).toBe("0,5");
  });
});
