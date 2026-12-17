import type { RecipeResult } from "./generate";
import { toIngredientRows, type RecipeIngredientRow } from "./view-model";

export interface CookingView {
  title: string;
  timeMinutes: number;
  steps: string[];
  ingredients: RecipeIngredientRow[];
}

export interface StepState {
  /** 1-based step number for display. */
  current: number;
  total: number;
  isFirst: boolean;
  isLast: boolean;
}

/** Cooking mode shows the recipe's raw steps without the recipe view's numbering. */
export function toCookingView(
  result: RecipeResult | null | undefined,
): CookingView | null {
  if (!result) return null;

  const { title, estimatedCookingTime, steps } = result.recipe;
  if (!steps.length) return null;

  return {
    title,
    timeMinutes: estimatedCookingTime,
    steps,
    ingredients: toIngredientRows(result),
  };
}

export function stepState(index: number, total: number): StepState {
  if (!Number.isInteger(total) || total < 1) {
    throw new Error("Cooking mode requires at least one step.");
  }

  const current = Math.min(Math.max(Math.trunc(index), 0), total - 1);

  return {
    current: current + 1,
    total,
    isFirst: current === 0,
    isLast: current === total - 1,
  };
}

export function nextStep(index: number, total: number): number {
  return Math.min(index + 1, Math.max(total - 1, 0));
}

export function previousStep(index: number): number {
  return Math.max(index - 1, 0);
}
