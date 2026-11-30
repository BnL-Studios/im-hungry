import {
  DEFAULT_PREFERENCES,
  type Cuisine,
  type RecipePreferences,
} from "../../../../shared/recipe-contract";

export { DEFAULT_PREFERENCES };

type Option<T> = { value: T; label: string };

export const cuisineOptions: Option<Cuisine>[] = [
  { value: "any", label: "Valfri stil" },
  { value: "swedish", label: "Svenskt" },
  { value: "italian", label: "Italienskt" },
  { value: "asian", label: "Asiatiskt" },
  { value: "mexican", label: "Mexikanskt" },
];

export const maxTimeOptions: Option<RecipePreferences["maxCookingTime"]>[] = [
  { value: 15, label: "15 min" },
  { value: 30, label: "30 min" },
  { value: 45, label: "45 min" },
  { value: 60, label: "60 min" },
];

export const servingOptions: Option<RecipePreferences["servings"]>[] = [
  { value: 1, label: "1 portion" },
  { value: 2, label: "2 portioner" },
  { value: 4, label: "4 portioner" },
  { value: 6, label: "6 portioner" },
];

export function describePreferences(preferences: RecipePreferences): string {
  const cuisine = cuisineOptions.find(option => option.value === preferences.cuisine)?.label;
  const maxTime = maxTimeOptions.find(option => option.value === preferences.maxCookingTime)?.label;
  const servings = servingOptions.find(option => option.value === preferences.servings)?.label;
  return `${cuisine ?? "Valfri stil"} · max ${maxTime ?? `${preferences.maxCookingTime} min`} · ${servings ?? `${preferences.servings} portioner`}`;
}
