import {
  DEFAULT_PREFERENCES,
  parseIngredients,
  parsePreferences,
  validateRecipe,
  matchesRecipeConstraints,
  type Ingredient,
  type Recipe,
  type RecipePreferences,
} from "../../../../shared/recipe-contract";

export interface RecipeResult {
  recipe: Recipe;
  snapshot: Ingredient[];
  preferences: RecipePreferences;
}

const messages: Record<string, string> = {
  REQUEST_TOO_LARGE: "The pantry is too large for a single recipe request.",
  NO_RECIPE: "No recipe matches your choices with the ingredients you have. Try a different style, a longer time, or fewer servings.",
  RATE_LIMITED: "The AI service quota has been reached. Try again later.",
  TIMEOUT: "Generating the recipe took too long.",
  INVALID_RECIPE: "The recipe did not match your pantry.",
};

const projectUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;

export const hostedRecipeUrl =
  process.env.EXPO_PUBLIC_GENERATE_RECIPE_URL ??
  (projectUrl
    ? `${projectUrl.replace(/\/$/, "")}/functions/v1/generate-recipe`
    : "");

export async function generateFromInventory(
  readInventory: () => Ingredient[] | Promise<Ingredient[]>,
  preferences: RecipePreferences = DEFAULT_PREFERENCES,
  endpoint: string | undefined = hostedRecipeUrl,
  request = fetch,
  avoidTitles: string[] = [],
): Promise<RecipeResult> {
  let selected: RecipePreferences;
  try {
    selected = parsePreferences(preferences);
  } catch {
    throw new Error("Check your recipe settings.");
  }
  const isLocal = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/functions\/v1\/generate-recipe$/.test(endpoint ?? "");
  const isHosted = /^https:\/\/.+\/functions\/v1\/generate-recipe$/.test(endpoint ?? "");
  if (!isLocal && !isHosted) {
    throw new Error(
      "The recipe service is not configured. Check EXPO_PUBLIC_SUPABASE_URL in mobile/.env.",
    );
  }
  const rows = await readInventory();
  if (!rows.length) throw new Error("Add ingredients to the pantry first.");
  let snapshot: Ingredient[];
  try {
    snapshot = parseIngredients({ ingredients: rows.map(({ id, name, quantity, unit }) => ({ id, name, quantity, unit })) });
  } catch {
    throw new Error("Check that the ingredients have valid quantities, names, and units.");
  }
  const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (anonKey) {
    headers.apikey = anonKey;
    headers.Authorization = `Bearer ${anonKey}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 50000);
  const avoid = [...new Set(avoidTitles.map(title => title.trim()).filter(Boolean))]
    .slice(0, 20);
  const createRequest = (includeAvoid: boolean) => ({
    method: "POST",
    headers,
    body: JSON.stringify({
      ingredients: snapshot,
      preferences: selected,
      ...(includeAvoid && avoid.length ? { avoidTitles: avoid } : {}),
    }),
    signal: controller.signal,
  });
  let body;
  try {
    let response = await request(endpoint, createRequest(true));
    body = await response.json();
    if (
      !response.ok &&
      response.status === 400 &&
      body?.error?.code === "INVALID_REQUEST" &&
      avoid.length
    ) {
      // An older deployed function rejects the new field. Fetch a suggestion
      // without history instead of showing a technical error to the user.
      response = await request(endpoint, createRequest(false));
      body = await response.json();
    }
    if (!response.ok) {
      const code = body?.error?.code;
      const message = body?.error?.message ?? body?.message;

      console.warn("[Recipe API]", {
        status: response.status,
        code,
        message,
      });

      throw new Error(
        messages[code] ??
          `The recipe service responded with HTTP ${response.status}${
            code ? ` (${code})` : ""
          }.`,
      );
    }
  } catch (error) {
    if (controller.signal.aborted) throw new Error(messages.TIMEOUT);
    if (error instanceof TypeError) throw new Error("Could not reach the recipe service.");
    if (error instanceof SyntaxError) throw new Error(messages.INVALID_RECIPE);
    throw error;
  } finally {
    clearTimeout(timer);
  }
  if (!validateRecipe(body, snapshot)) throw new Error(messages.INVALID_RECIPE);
  if (!matchesRecipeConstraints(body, selected)) throw new Error(messages.NO_RECIPE);
  const current = await readInventory();
  if (!validateRecipe(body, current) || body.ingredients.some(({ id }) =>
    current.find(item => item.id === id)?.name.trim() !== snapshot.find(item => item.id === id)?.name
  )) throw new Error("The pantry has changed. Generate a new recipe.");
  return { recipe: body, snapshot, preferences: selected };
}
