import type { NewInventoryItem } from "@/db/schema";
import { isUnit } from "./units";

export type IngredientField = "name" | "quantity" | "unit";

export type FieldErrors = Partial<Record<IngredientField, string>>;

export type IngredientInput = {
  name: string;
  quantity: string;
  /** Intentionally a string: form data is not trusted until it has been validated. */
  unit: string;
  /** Factor from the selected scale (e.g. dl → ml). Always stored in the base unit. */
  scaleFactor?: number;
};

export type ParseIngredientResult =
  | { ok: true; value: NewInventoryItem }
  | { ok: false; errors: FieldErrors };

const NAME_MAX_LENGTH = 80;
const QUANTITY_MAX = 1_000_000;
const INTEGER_PATTERN = /^\d+$/;
const DECIMAL_PATTERN = /^\d+(?:[.,]\d+)?$/;

export type ParseQuantityResult =
  | { ok: true; value: number }
  | { ok: false; error: string };

/**
 * Validates a quantity. The add form requires integers in base units and pieces;
 * scaled measurements may allow decimals. Editing allows decimals.
 */
export function parseQuantityInput(
  input: string,
  options: { integerOnly?: boolean } = {},
): ParseQuantityResult {
  const text = input.trim();
  const integerOnly = options.integerOnly === true;
  const typeError = integerOnly
    ? "The quantity must be a whole number, e.g. 5."
    : "The quantity must be a number, e.g. 1.5.";

  if (text.length === 0) {
    return { ok: false, error: "Enter a quantity." };
  }
  if (!(integerOnly ? INTEGER_PATTERN : DECIMAL_PATTERN).test(text)) {
    return { ok: false, error: typeError };
  }

  const value = Number(text.replace(",", "."));
  if (!Number.isFinite(value)) {
    return { ok: false, error: typeError };
  }
  if (value <= 0) {
    return { ok: false, error: "The quantity must be greater than 0." };
  }
  if (value > QUANTITY_MAX) {
    return { ok: false, error: "The quantity is too large." };
  }
  return { ok: true, value };
}

/**
 * Validates and normalizes the ingredient form. A pure function without React or SQLite,
 * so the rules can be tested quickly and reused by multiple screens.
 */
export function parseIngredientInput(
  input: IngredientInput,
): ParseIngredientResult {
  const errors: FieldErrors = {};

  const name = input.name.trim().replace(/\s+/g, " ");
  if (name.length === 0) {
    errors.name = "Enter a name for the ingredient.";
  } else if (name.length > NAME_MAX_LENGTH) {
    errors.name = `The name can be at most ${NAME_MAX_LENGTH} characters.`;
  }

  const parsedQuantity = parseQuantityInput(input.quantity, {
    integerOnly: !((input.unit === "g" || input.unit === "ml") && (input.scaleFactor ?? 1) !== 1),
  });
  let quantity = Number.NaN;

  if (!parsedQuantity.ok) {
    errors.quantity = parsedQuantity.error;
  } else {
    const factor =
      input.scaleFactor !== undefined &&
      Number.isFinite(input.scaleFactor) &&
      input.scaleFactor > 0
        ? input.scaleFactor
        : 1;
    // Round away floating-point noise, e.g. 300 mg -> 0.3 g.
    quantity = Math.round(parsedQuantity.value * factor * 1e6) / 1e6;

    if (!Number.isFinite(quantity) || quantity > QUANTITY_MAX) {
      errors.quantity = "The quantity is too large.";
    } else if (quantity <= 0) {
      errors.quantity = "The quantity must be greater than 0.";
    }
  }

  const unit = isUnit(input.unit) ? input.unit : undefined;
  if (!unit) {
    errors.unit = "Select a unit.";
  }

  if (!unit || Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      name,
      quantity,
      unit,
    },
  };
}
