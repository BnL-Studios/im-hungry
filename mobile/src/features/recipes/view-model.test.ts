import { expect, it } from "vitest";
import { toRecipeView } from "./view-model";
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
    steps: ["Fry the rice.", "Mix in the egg."],
    estimatedCookingTime: 15,
    servings: 2,
  },
  preferences: {
    cuisines: [],
    maxCookingTime: 30,
    servings: 2,
  },
};

it("shows the four fields with names from the snapshot", () => {
  expect(toRecipeView(result)).toEqual({
    title: "Fried boiled rice with egg",
    timeMinutes: 15,
    summary: "max 30 min · 2 portions",
    ingredients: [
      { id: 1, text: "Boiled rice · 200 g" },
      { id: 2, text: "Egg · 2 pc" },
    ],
    steps: ["1. Fry the rice.", "2. Mix in the egg."],
  });
});

it("hides ingredients without a name in the snapshot or with an invalid quantity", () => {
  const broken: RecipeResult = {
    ...result,
    recipe: {
      ...result.recipe,
      ingredients: [
        { id: 1, quantity: 200, unit: "g" },
        { id: 2, quantity: 0, unit: "qty" },
        { id: 3, quantity: 10, unit: "g" },
      ],
    },
  };

  expect(toRecipeView(broken)?.ingredients).toEqual([
    { id: 1, text: "Boiled rice · 200 g" },
  ]);
});

it("returns no recipe when nothing has been generated", () => {
  expect(toRecipeView(null)).toBeNull();
});

it("shows preferences and confirmed serving count without scaling quantities", () => {
  const selected = toRecipeView({ ...result,
    preferences: { cravings: ["fresh"], cuisines: ["thai"], mealType: "lunch", complexity: "simple", servings: 4 },
    recipe: { ...result.recipe, servings: 4 },
  });
  expect(selected?.summary).toBe("Fresh · Thai · Lunch · Simple · 4 portions");
  expect(selected?.ingredients).toEqual(toRecipeView(result)?.ingredients);
});

it("does not show a requested serving count as if it were confirmed", () => {
  const recipe = { ...result.recipe, servings: undefined };
  expect(toRecipeView({ ...result, recipe })?.summary).toBe("max 30 min");
});
