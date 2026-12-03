import { QUANTITY_SCALES } from "./scales";
import { UNITS, type Unit } from "./units";
import { parseQuantityInput } from "./validation";

export const UNIT_OPTIONS = UNITS.flatMap((unit) =>
  QUANTITY_SCALES[unit].map((scale) => ({ ...scale, unit })),
);

export type UnitOption = (typeof UNIT_OPTIONS)[number];
export const DEFAULT_UNIT_OPTION: UnitOption = { label: "g", unit: "g", factor: 1 };

export function allowsScaledDecimal(option: { unit: Unit | string; factor: number }): boolean {
  return (option.unit === "g" || option.unit === "ml") && option.factor !== 1;
}

// Preserve the repository's alphabetical ordering and Swedish characters.
export function filterInventory<T extends { name: string }>(items: readonly T[], query: string): T[] {
  const term = query.trim().replace(/\s+/g, " ").toLocaleLowerCase("sv-SE");
  return items.filter((item) => item.name.toLocaleLowerCase("sv-SE").includes(term));
}

export function stepCount(input: string, delta: -1 | 1): string | null {
  const parsed = parseQuantityInput(input);
  if (!parsed.ok) return null;
  const next = Math.round((parsed.value + delta) * 1e6) / 1e6;
  return next > 0 && next <= 1_000_000 ? String(next).replace(".", ",") : null;
}
