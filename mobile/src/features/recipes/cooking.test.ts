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
    { id: 1, name: "Kokt ris", quantity: 500, unit: "g" },
    { id: 2, name: "Ägg", quantity: 4, unit: "qty" },
  ],
  recipe: {
    title: "Stekt kokt ris med ägg",
    ingredients: [
      { id: 1, quantity: 200, unit: "g" },
      { id: 2, quantity: 2, unit: "qty" },
    ],
    steps: ["Stek riset.", "Blanda i ägget.", "Servera."],
    estimatedCookingTime: 15,
    servings: 2,
  },
  preferences: {
    cuisines: [],
    maxCookingTime: 30,
    servings: 2,
  },
};

it("visar receptets steg utan numrering", () => {
  expect(toCookingView(result)).toEqual({
    title: "Stekt kokt ris med ägg",
    timeMinutes: 15,
    steps: ["Stek riset.", "Blanda i ägget.", "Servera."],
    ingredients: [
      { id: 1, text: "Kokt ris · 200 g" },
      { id: 2, text: "Ägg · 2 st" },
    ],
  });
});

it("saknar vy när receptet inte har några steg", () => {
  expect(toCookingView(null)).toBeNull();
  expect(
    toCookingView({
      ...result,
      recipe: { ...result.recipe, steps: [] },
    }),
  ).toBeNull();
});

it("räknar steg 1-baserat och markerar första och sista", () => {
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

it("klämmer stegindex inom receptets gränser", () => {
  expect(stepState(-5, 3).current).toBe(1);
  expect(stepState(99, 3).current).toBe(3);
  expect(nextStep(0, 3)).toBe(1);
  expect(nextStep(2, 3)).toBe(2);
  expect(previousStep(2)).toBe(1);
  expect(previousStep(0)).toBe(0);
});
