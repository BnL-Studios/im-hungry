import {
  type Craving, type Cuisine, type MealType, type CookingComplexity, type RecipePreferences,
} from "../../../../shared/recipe-contract";

export const cravingLabels: Record<Craving, string> = {
  comforting: "Värmande", fresh: "Fräscht", hearty: "Mättande", light: "Lätt",
  indulgent: "Lyxigt", spicy: "Starkt", sweet: "Sött", adventurous: "Äventyrligt",
};

export const cuisineLabels: Record<Cuisine, string> = {
  swedish: "Svenskt",
  italian: "Italienskt",
  french: "Franskt",
  greek: "Grekiskt",
  mexican: "Mexikanskt",
  indian: "Indiskt",
  thai: "Thailändskt",
  japanese: "Japanskt",
  chinese: "Kinesiskt",
  korean: "Koreanskt",
  "middle-eastern": "Mellanöstern",
  asian: "Asiatiskt",
};

export const mealLabels: Record<MealType, string> = {
  breakfast: "Frukost", brunch: "Brunch", lunch: "Lunch",
  dinner: "Middag", snack: "Mellanmål", dessert: "Efterrätt",
};

export const complexityLabels: Record<CookingComplexity, string> = {
  effortless: "Minimal ansträngning", simple: "Enkelt",
  moderate: "Medel", challenging: "Utmanande",
};


export function describePreferences(preferences: RecipePreferences, confirmedServings?: number): string {
  const values: string[] = [];
  if (preferences.cravings?.length) values.push(preferences.cravings.map(item => cravingLabels[item]).join(", "));
  if (preferences.cuisines?.length) values.push(preferences.cuisines.map(item => cuisineLabels[item]).join(", "));
  if (preferences.mealType) values.push(mealLabels[preferences.mealType]);
  if (preferences.complexity) values.push(complexityLabels[preferences.complexity]);
  if (preferences.maxCookingTime !== undefined) values.push(`max ${preferences.maxCookingTime} min`);
  if (confirmedServings !== undefined) values.push(`${confirmedServings} ${confirmedServings === 1 ? "portion" : "portioner"}`);
  return values.length ? values.join(" · ") : "Valfri stil";
}
