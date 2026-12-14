import {
  type Craving, type Cuisine, type MealType, type CookingComplexity, type RecipePreferences,
} from "../../../../shared/recipe-contract";

export const cravingLabels: Record<Craving, string> = {
  comforting: "Comforting", fresh: "Fresh", hearty: "Filling", light: "Light",
  indulgent: "Indulgent", spicy: "Spicy", sweet: "Sweet", adventurous: "Adventurous",
};

export const cuisineLabels: Record<Cuisine, string> = {
  swedish: "Swedish",
  italian: "Italian",
  french: "French",
  greek: "Greek",
  mexican: "Mexican",
  indian: "Indian",
  thai: "Thai",
  japanese: "Japanese",
  chinese: "Chinese",
  korean: "Korean",
  "middle-eastern": "Middle Eastern",
  asian: "Asian",
};

export const mealLabels: Record<MealType, string> = {
  breakfast: "Breakfast", brunch: "Brunch", lunch: "Lunch",
  dinner: "Dinner", snack: "Snack", dessert: "Dessert",
};

export const complexityLabels: Record<CookingComplexity, string> = {
  effortless: "Effortless", simple: "Simple",
  moderate: "Moderate", challenging: "Challenging",
};


export function describePreferences(preferences: RecipePreferences, confirmedServings?: number): string {
  const values: string[] = [];
  if (preferences.cravings?.length) values.push(preferences.cravings.map(item => cravingLabels[item]).join(", "));
  if (preferences.cuisines?.length) values.push(preferences.cuisines.map(item => cuisineLabels[item]).join(", "));
  if (preferences.mealType) values.push(mealLabels[preferences.mealType]);
  if (preferences.complexity) values.push(complexityLabels[preferences.complexity]);
  if (preferences.maxCookingTime !== undefined) values.push(`max ${preferences.maxCookingTime} min`);
  if (confirmedServings !== undefined) values.push(`${confirmedServings} ${confirmedServings === 1 ? "portion" : "portions"}`);
  return values.length ? values.join(" · ") : "Any style";
}
