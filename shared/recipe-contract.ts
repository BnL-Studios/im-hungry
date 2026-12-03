export type Unit = "g" | "ml" | "qty";

export type Ingredient = {
  id: number;
  name: string;
  quantity: number;
  unit: Unit;
};

export const CRAVINGS = [
  "comforting", "fresh", "hearty", "light", "indulgent",
  "spicy", "sweet", "adventurous",
] as const;

export type Craving = typeof CRAVINGS[number];

export const CUISINES = [
  "swedish", "italian", "french", "greek", "mexican", "indian",
  "thai", "japanese", "chinese", "korean", "middle-eastern",
  "asian", // legacy v1.1 broad cuisine; not exposed in the new picker
] as const;

export type Cuisine = typeof CUISINES[number];

export const MEAL_TYPES = ["breakfast", "brunch", "lunch", "dinner", "snack", "dessert"] as const;
export type MealType = typeof MEAL_TYPES[number];

export const COMPLEXITIES = ["effortless", "simple", "moderate", "challenging"] as const;
export type CookingComplexity = typeof COMPLEXITIES[number];

export const COOKING_TIME_OPTIONS = [15, 30, 45, 60, 90, 120] as const;
export const MAX_COOKING_TIME_MINUTES = 480;
export const MIN_SERVINGS = 1;
export const MAX_SERVINGS = 12;

export type RecipePreferences = {
  cravings?: Craving[];
  cuisines?: Cuisine[];
  maxCookingTime?: number;
  servings?: number;
  mealType?: MealType;
  complexity?: CookingComplexity;
};

export const DEFAULT_PREFERENCES: RecipePreferences = { servings: 1 };

const LEGACY_CUISINES = ["any", "swedish", "italian", "asian", "mexican"] as const;
const LEGACY_TIMES = [15, 30, 45, 60] as const;
const LEGACY_SERVINGS = [1, 2, 4, 6] as const;

export type RecipeRequest = {
  ingredients: Ingredient[];
  preferences: RecipePreferences;
  /** Titlar som redan visats och som AI:n bör undvika att upprepa. */
  avoidTitles?: string[];
  legacyResponse?: true;
};

export type Recipe = {
  title: string;
  ingredients: { id: number; quantity: number; unit: Unit }[];
  steps: string[];
  estimatedCookingTime: number;
  servings?: number;
};

export class ApiError extends Error {
  constructor(
    public code: string,
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" &&
    value !== null &&
    !Array.isArray(value);
}

function hasKeys(value: Record<string, unknown>, keys: string[]): boolean {
  const actual = Object.keys(value);
  return actual.length === keys.length &&
    actual.every((key) => keys.includes(key));
}

function isUnit(value: unknown): value is Unit {
  return value === "g" || value === "ml" || value === "qty";
}

export function parseIngredients(body: unknown): Ingredient[] {
  if (
    !isObject(body) ||
    !hasKeys(body, ["ingredients"]) ||
    !Array.isArray(body.ingredients) ||
    body.ingredients.length < 1
  ) {
    throw new ApiError("INVALID_REQUEST", 400, "Invalid ingredient list.");
  }

  const result: Ingredient[] = [];
  const seen = new Set<number>();

  for (const item of body.ingredients) {
    if (!isObject(item) || !hasKeys(item, ["id", "name", "quantity", "unit"])) {
      throw new ApiError("INVALID_REQUEST", 400, "Invalid ingredient.");
    }

    const { id, name, quantity, unit } = item;

    if (
      typeof id !== "number" ||
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      seen.has(id) ||
      typeof name !== "string" ||
      name.trim().length < 1 ||
      name.length > 80 ||
      typeof quantity !== "number" ||
      !Number.isFinite(quantity) ||
      quantity <= 0 ||
      quantity > 1_000_000 ||
      !isUnit(unit)
    ) {
      throw new ApiError("INVALID_REQUEST", 400, "Invalid ingredient.");
    }

    seen.add(id);
    result.push({ id, name: name.trim(), quantity, unit });
  }

  return result;
}

/** Validate the full request separately from the inventory snapshot. */
export function parseRecipeRequest(body: unknown): RecipeRequest {
  if (
    !isObject(body) ||
    !Object.keys(body).every(key =>
      key === "ingredients" || key === "preferences" || key === "avoidTitles"
    )
  ) {
    throw new ApiError("INVALID_REQUEST", 400, "Invalid recipe request.");
  }

  const ingredients = parseIngredients({ ingredients: body.ingredients });
  const avoidTitles = parseAvoidTitles(body.avoidTitles);
  if (!("preferences" in body)) {
    // v1.1 clients without preferences relied on the original defaults.
    return { ingredients, preferences: { maxCookingTime: 30, servings: 2 }, avoidTitles, legacyResponse: true };
  }

  const preferences = body.preferences;
  if (isObject(preferences) && "cuisine" in preferences) {
    if (!hasKeys(preferences, ["cuisine", "maxCookingTime", "servings"])) {
      throw new ApiError("INVALID_REQUEST", 400, "Invalid legacy recipe preferences.");
    }
    const cuisine = parseOption(preferences.cuisine, LEGACY_CUISINES, "cuisine");
    const maxCookingTime = parseNumberOption(preferences.maxCookingTime, LEGACY_TIMES, "maximum cooking time");
    const servings = parseNumberOption(preferences.servings, LEGACY_SERVINGS, "servings");
    return {
      ingredients,
      preferences: { cuisines: cuisine === "any" ? [] : [cuisine], maxCookingTime, servings },
      avoidTitles,
      legacyResponse: true,
    };
  }
  return { ingredients, preferences: parsePreferences(preferences), avoidTitles };
}

/** Validate a bounded list of previously shown recipe titles. */
export function parseAvoidTitles(value: unknown): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 20) {
    throw new ApiError("INVALID_REQUEST", 400, "Invalid avoid titles.");
  }

  const titles = value.map(title => typeof title === "string" ? title.trim() : "");
  if (
    titles.some(title => title.length < 1 || title.length > 120) ||
    new Set(titles).size !== titles.length
  ) {
    throw new ApiError("INVALID_REQUEST", 400, "Invalid avoid titles.");
  }

  return titles;
}

/** Validate current preference fields independently of the inventory. */
export function parsePreferences(preferences: unknown): RecipePreferences {
  if (preferences === undefined) return {};
  if (!isObject(preferences) || !Object.keys(preferences).every(key => ["cravings", "cuisines", "maxCookingTime", "servings", "mealType", "complexity"].includes(key))) {
    throw new ApiError("INVALID_REQUEST", 400, "Invalid recipe preferences.");
  }

  const result: RecipePreferences = {};
  if ("cravings" in preferences) {
    result.cravings = parseSelections(preferences.cravings, CRAVINGS, "cravings");
  }
  if ("cuisines" in preferences) {
    result.cuisines = parseSelections(preferences.cuisines, CUISINES, "cuisines");
  }
  if ("maxCookingTime" in preferences) {
    result.maxCookingTime = parseInteger(preferences.maxCookingTime, 1, MAX_COOKING_TIME_MINUTES, "maximum cooking time");
  }
  if ("servings" in preferences) {
    result.servings = parseInteger(preferences.servings, MIN_SERVINGS, MAX_SERVINGS, "servings");
  }
  if ("mealType" in preferences) {
    result.mealType = parseOption(preferences.mealType, MEAL_TYPES, "meal type");
  }
  if ("complexity" in preferences) {
    result.complexity = parseOption(preferences.complexity, COMPLEXITIES, "complexity");
  }
  return result;
}

function parseNumberOption<T extends number>(value: unknown, allowed: readonly T[], label: string): T {
  const match = allowed.find(option => option === value);
  if (match === undefined) throw new ApiError("INVALID_REQUEST", 400, `Invalid ${label}.`);
  return match;
}

/** Preserve the four-field response expected by the v1.1 mobile client. */
export function recipeResponse(recipe: Recipe, legacyResponse?: true): Recipe {
  if (!legacyResponse) return recipe;
  return { title: recipe.title, ingredients: recipe.ingredients, steps: recipe.steps, estimatedCookingTime: recipe.estimatedCookingTime };
}

function parseInteger(value: unknown, min: number, max: number, label: string): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
    throw new ApiError("INVALID_REQUEST", 400, `Invalid ${label}.`);
  }
  return value;
}

function parseOption<T extends string>(value: unknown, allowed: readonly T[], label: string): T {
  const match = allowed.find(option => option === value);
  if (match === undefined) throw new ApiError("INVALID_REQUEST", 400, `Invalid ${label}.`);
  return match;
}

function parseSelections<T extends string>(
  value: unknown,
  allowed: readonly T[],
  label: string,
): T[] {
  if (
    !Array.isArray(value) ||
    value.length > allowed.length ||
    !value.every(item => allowed.some(option => option === item)) ||
    new Set(value).size !== value.length
  ) {
    throw new ApiError("INVALID_REQUEST", 400, `Invalid ${label}.`);
  }
  return value as T[];
}

function hasRecipeKeys(value: Record<string, unknown>): boolean {
  const keys = ["title", "ingredients", "steps", "estimatedCookingTime"];
  return hasKeys(value, "servings" in value ? [...keys, "servings"] : keys);
}

export function isNoRecipe(value: unknown): boolean {
  return isObject(value) &&
    hasRecipeKeys(value) &&
    (!("servings" in value) || value.servings === 0) &&
    value.title === "" &&
    Array.isArray(value.ingredients) &&
    value.ingredients.length === 0 &&
    Array.isArray(value.steps) &&
    value.steps.length === 0 &&
    value.estimatedCookingTime === 0;
}

export function validateRecipe(
  value: unknown,
  inventory: Ingredient[],
): value is Recipe {
  if (
    !isObject(value) ||
    !hasRecipeKeys(value)
  ) {
    return false;
  }

  const { title, ingredients, steps, estimatedCookingTime } = value;

  if (
    typeof title !== "string" ||
    title.trim().length < 1 ||
    title.length > 120 ||
    typeof estimatedCookingTime !== "number" ||
    !Number.isInteger(estimatedCookingTime) ||
    estimatedCookingTime < 1 ||
    estimatedCookingTime > MAX_COOKING_TIME_MINUTES ||
    ("servings" in value && (typeof value.servings !== "number" || !Number.isInteger(value.servings) || value.servings < MIN_SERVINGS || value.servings > MAX_SERVINGS)) ||
    !Array.isArray(steps) ||
    steps.length < 1 ||
    steps.length > 20 ||
    !steps.every((s: unknown) =>
      typeof s === "string" && s.trim().length > 0 && s.length <= 500
    ) ||
    !Array.isArray(ingredients) ||
    ingredients.length < 1 ||
    ingredients.length > inventory.length
  ) {
    return false;
  }

  const stock = new Map(inventory.map((item) => [item.id, item]));
  const seen = new Set<number>();

  for (const item of ingredients) {
    if (!isObject(item) || !hasKeys(item, ["id", "quantity", "unit"])) {
      return false;
    }

    const { id, quantity, unit } = item;

    if (
      typeof id !== "number" ||
      !Number.isSafeInteger(id) ||
      seen.has(id) ||
      typeof quantity !== "number" ||
      !Number.isFinite(quantity) ||
      quantity <= 0 ||
      !isUnit(unit)
    ) {
      return false;
    }

    const available = stock.get(id);

    if (
      !available ||
      available.unit !== unit ||
      quantity > available.quantity
    ) {
      return false;
    }

    seen.add(id);
  }

  return true;
}

/** Check only machine-verifiable constraints after validating recipe shape and stock. */
export function matchesRecipeConstraints(recipe: Recipe, preferences: RecipePreferences = {}): boolean {
  return (preferences.maxCookingTime === undefined || recipe.estimatedCookingTime <= preferences.maxCookingTime) &&
    (preferences.servings === undefined || recipe.servings === preferences.servings);
}
