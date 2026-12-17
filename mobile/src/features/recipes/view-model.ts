import { formatQuantity } from "@/features/inventory/units";
import type { RecipeResult } from "./generate";
import { describePreferences } from "./preferences";

export interface RecipeIngredientRow {
  id: number;
  text: string;
}

export interface RecipeView {
  title: string;
  timeMinutes: number;
  summary: string;
  ingredients: RecipeIngredientRow[];
  steps: string[];
}

/**
 * Names come from the snapshot, and rows without a valid name/quantity
 * are never presented as safe to cook.
 */
export function toIngredientRows(
  result: RecipeResult | null | undefined,
): RecipeIngredientRow[] {
  if (!result) return [];

  const { recipe, snapshot } = result;
  const names = new Map(snapshot.map(item => [item.id, item.name.trim()]));

  return recipe.ingredients.flatMap(({ id, quantity, unit }) => {
    const name = names.get(id);
    if (!name || !Number.isFinite(quantity) || quantity <= 0) return [];
    return [{ id, text: `${name} · ${formatQuantity(quantity, unit)}` }];
  });
}

export function toRecipeView(result: RecipeResult | null | undefined): RecipeView | null {
  if (!result) return null;

  const { recipe } = result;

  return {
    title: recipe.title,
    timeMinutes: recipe.estimatedCookingTime,
    summary: describePreferences(result.preferences, recipe.servings),
    ingredients: toIngredientRows(result),
    steps: recipe.steps.map((step, index) => `${index + 1}. ${step}`),
  };
}
