import { expect, it } from "vitest";
import {
  nextStep,
  previousStep,
  stepState,
  toCookingView,
} from "./cooking";
import type { RecipeResult } from "./generate";

const result: RecipeResult = {
  snapshot: [
    { id: 1, name: "Boiled rice", quantity: 500, unit: "g" },
    { id: 2, name: "Egg", quantity: 4, unit: "qty" },
  ],
  recipe: {
    title: "Fried boiled rice with egg",
    ingredients: [
      { id: 1, quantity: 200, unit: "g" },
      { id: 2, quantity: 2, unit: "qty" },
    ],
    steps: ["Fry the rice.", "Mix in the egg.", "Serve."],
    estimatedCookingTime: 15,
    servings: 2,
  },
  preferences: {
    cuisines: [],
    maxCookingTime: 30,
    servings: 2,
  },
};

it("shows the recipe steps without numbering", () => {
  expect(toCookingView(result)).toEqual({
    title: "Fried boiled rice with egg",
    timeMinutes: 15,
    steps: ["Fry the rice.", "Mix in the egg.", "Serve."],
    ingredients: [
      { id: 1, text: "Boiled rice · 200 g" },
      { id: 2, text: "Egg · 2 pc" },
    ],
  });
});

it("has no view when the recipe has no steps", () => {
  expect(toCookingView(null)).toBeNull();
  expect(
    toCookingView({
      ...result,
      recipe: { ...result.recipe, steps: [] },
    }),
  ).toBeNull();
});

it("counts steps 1-based and marks the first and last", () => {
  expect(stepState(0, 3)).toEqual({
    current: 1,
    total: 3,
    isFirst: true,
    isLast: false,
  });
  expect(stepState(2, 3)).toEqual({
    current: 3,
    total: 3,
    isFirst: false,
    isLast: true,
  });
});

it("clamps the step index within the recipe's bounds", () => {
  expect(stepState(-5, 3).current).toBe(1);
  expect(stepState(99, 3).current).toBe(3);
  expect(nextStep(0, 3)).toBe(1);
  expect(nextStep(2, 3)).toBe(2);
  expect(previousStep(2)).toBe(1);
  expect(previousStep(0)).toBe(0);
});
