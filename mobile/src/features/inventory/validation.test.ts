import { describe, expect, it } from "vitest";
import {
  parseIngredientInput,
  parseQuantityInput,
  type IngredientInput,
  type ParseIngredientResult,
} from "./validation";

function parse(
  name: string,
  quantity: string,
  unit: IngredientInput["unit"] = "g",
  scaleFactor = 1,
): ParseIngredientResult {
  return parseIngredientInput({ name, quantity, unit, scaleFactor });
}

function expectValue(result: ParseIngredientResult) {
  if (!result.ok) {
    throw new Error(
      `Expected a valid result, got ${JSON.stringify(result.errors)}`,
    );
  }

  return result.value;
}

function expectError(
  result: ParseIngredientResult,
  field: "name" | "quantity" | "unit",
) {
  if (result.ok) {
    throw new Error("Expected a validation error");
  }

  return result.errors[field];
}

describe("parseIngredientInput", () => {
  it("accepts a valid ingredient", () => {
    expect(expectValue(parse("Flour", "500"))).toEqual({
      name: "Flour",
      quantity: 500,
      unit: "g",
    });
  });

  it("trims names and collapses whitespace", () => {
    expect(expectValue(parse("  Flour   special  ", "5", "ml"))).toEqual({
      name: "Flour special",
      quantity: 5,
      unit: "ml",
    });
  });

  it("rejects decimals in the add form", () => {
    expect(expectError(parse("Flour", "1,5"), "quantity")).toBe(
      "The quantity must be a whole number, e.g. 5.",
    );
  });

  it("converts the selected scale to the base unit", () => {
    expect(expectValue(parse("Flour", "5", "ml", 100)).quantity).toBe(500);
  });

  it("rounds away floating-point noise for 300 mg", () => {
    expect(expectValue(parse("Salt", "300", "g", 0.001)).quantity).toBe(0.3);
  });

  it("rejects an empty name", () => {
    expect(expectError(parse("", "1"), "name")).toBe(
      "Enter a name for the ingredient.",
    );
  });

  it("rejects a name with only whitespace", () => {
    expect(expectError(parse("   ", "1"), "name")).toBe(
      "Enter a name for the ingredient.",
    );
  });

  it("rejects a name that is too long", () => {
    expect(expectError(parse("a".repeat(81), "1"), "name")).toBe(
      "The name can be at most 80 characters.",
    );
  });

  it("accepts a name of exactly 80 characters", () => {
    expect(expectValue(parse("a".repeat(80), "1")).name).toHaveLength(80);
  });

  it("rejects an empty quantity", () => {
    expect(expectError(parse("Flour", ""), "quantity")).toBe("Enter a quantity.");
  });

  it("rejects zero and negative quantities", () => {
    expect(expectError(parse("Flour", "0"), "quantity")).toBe(
      "The quantity must be greater than 0.",
    );
    expect(expectError(parse("Flour", "-1"), "quantity")).toBe(
      "The quantity must be a whole number, e.g. 5.",
    );
  });

  it("rejects text and exponent notation", () => {
    expect(expectError(parse("Flour", "abc"), "quantity")).toBe(
      "The quantity must be a whole number, e.g. 5.",
    );
    expect(expectError(parse("Flour", "1e3"), "quantity")).toBe(
      "The quantity must be a whole number, e.g. 5.",
    );
  });

  it("rejects an unknown unit", () => {
    expect(expectError(parse("Flour", "1", "kg"), "unit")).toBe(
      "Select a unit.",
    );
  });

  it("rejects an unreasonably large quantity", () => {
    expect(expectError(parse("Flour", "1000001"), "quantity")).toBe(
      "The quantity is too large.",
    );
  });
});

describe("parseQuantityInput", () => {
  it("allows decimals when editing", () => {
    expect(parseQuantityInput("1,5")).toEqual({ ok: true, value: 1.5 });
  });

  it("requires integers when the add form asks for them", () => {
    expect(parseQuantityInput("1,5", { integerOnly: true })).toEqual({
      ok: false,
      error: "The quantity must be a whole number, e.g. 5.",
    });
  });

  it("rejects an empty quantity and zero", () => {
    expect(parseQuantityInput("")).toEqual({
      ok: false,
      error: "Enter a quantity.",
    });
    expect(parseQuantityInput("0")).toEqual({
      ok: false,
      error: "The quantity must be greater than 0.",
    });
  });
});
