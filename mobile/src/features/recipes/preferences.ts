import {
  CUISINES,
  MAX_COOKING_TIMES,
  SERVINGS,
  type Cuisine,
  type RecipePreferences,
} from "../../../../shared/recipe-contract";

export type PreferenceOption<T> = { value: T; label: string };

const cuisineLabels: Record<Cuisine, string> = {
  any: "Valfri stil",
  swedish: "Svenskt",
  italian: "Italienskt",
  asian: "Asiatiskt",
  mexican: "Mexikanskt",
};

const maxTimeLabels: Record<RecipePreferences["maxCookingTime"], string> = {
  15: "15 min",
  30: "30 min",
  45: "45 min",
  60: "60 min",
};

const servingLabels: Record<RecipePreferences["servings"], string> = {
  1: "1 portion",
  2: "2 portioner",
  4: "4 portioner",
  6: "6 portioner",
};

export const cuisineOptions: PreferenceOption<Cuisine>[] = CUISINES.map(value => ({
  value,
  label: cuisineLabels[value],
}));

export const maxTimeOptions: PreferenceOption<RecipePreferences["maxCookingTime"]>[] =
  MAX_COOKING_TIMES.map(value => ({ value, label: maxTimeLabels[value] }));

export const servingOptions: PreferenceOption<RecipePreferences["servings"]>[] =
  SERVINGS.map(value => ({ value, label: servingLabels[value] }));

export function describePreferences(preferences: RecipePreferences): string {
  return `${cuisineLabels[preferences.cuisine]} · max ${maxTimeLabels[preferences.maxCookingTime]} · ${servingLabels[preferences.servings]}`;
}
