import {
  parseIngredients,
  validateRecipe,
  matchesRecipeConstraints,
  type Ingredient,
  type Recipe,
  type RecipePreferences,
} from "../../../../shared/recipe-contract";

export interface RecipeResult {
  recipe: Recipe;
  snapshot: Ingredient[];
}

const messages: Record<string, string> = {
  REQUEST_TOO_LARGE: "Matförrådet är för stort för att skickas i en enda receptbegäran.",
  NO_RECIPE: "Det går inte att laga ett recept med de här råvarorna.",
  RATE_LIMITED: "AI-tjänstens kvot är nådd. Försök igen senare.",
  TIMEOUT: "Det tog för lång tid att generera receptet.",
  INVALID_RECIPE: "Receptet stämde inte med ditt matförråd.",
};

const projectUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;

export const hostedRecipeUrl =
  process.env.EXPO_PUBLIC_GENERATE_RECIPE_URL ??
  (projectUrl
    ? `${projectUrl.replace(/\/$/, "")}/functions/v1/generate-recipe`
    : "");

export async function generateFromInventory(
  readInventory: () => Ingredient[] | Promise<Ingredient[]>,
  endpoint: string | undefined = hostedRecipeUrl,
  request = fetch,
  preferences: RecipePreferences = {},
): Promise<RecipeResult> {
  const isLocal = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/functions\/v1\/generate-recipe$/.test(endpoint ?? "");
  const isHosted = /^https:\/\/.+\/functions\/v1\/generate-recipe$/.test(endpoint ?? "");
  if (!isLocal && !isHosted) {
    throw new Error(
      "Recepttjänsten är inte konfigurerad. Kontrollera EXPO_PUBLIC_SUPABASE_URL i mobile/.env.",
    );
  }
  const constrained = preferences.maxCookingTime !== undefined || preferences.servings !== undefined;
  const noMatchingRecipe = "Hittade inget recept som uppfyller vald tid och portionsantal med ditt matförråd. Ändra inställningarna och försök igen.";
  const rows = await readInventory();
  if (!rows.length) throw new Error("Lägg till råvaror i matförrådet först.");
  let snapshot: Ingredient[];
  try {
    snapshot = parseIngredients({ ingredients: rows.map(({ id, name, quantity, unit }) => ({ id, name, quantity, unit })) });
  } catch {
    throw new Error("Kontrollera att råvarorna har giltiga mängder, namn och enheter.");
  }
  const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (anonKey) {
    headers.apikey = anonKey;
    headers.Authorization = `Bearer ${anonKey}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 50000);
  let body;
  try {
    const response = await request(endpoint, {
      method: "POST", headers,
      body: JSON.stringify({
        ingredients: snapshot,
        ...(preferences.cravings?.length || preferences.cuisines?.length || preferences.maxCookingTime !== undefined || preferences.servings !== undefined || preferences.mealType !== undefined || preferences.complexity !== undefined ? { preferences } : {}),
      }), signal: controller.signal,
    });
    body = await response.json();
    if (!response.ok) {
      const code = body?.error?.code;
      const message = body?.error?.message ?? body?.message;

      console.warn("[Recipe API]", {
        status: response.status,
        code,
        message,
      });

      throw new Error(
        (code === "NO_RECIPE" && constrained ? noMatchingRecipe : messages[code]) ??
          `Recepttjänsten svarade med HTTP ${response.status}${
            code ? ` (${code})` : ""
          }.`,
      );
    }
  } catch (error) {
    if (controller.signal.aborted) throw new Error(messages.TIMEOUT);
    if (error instanceof TypeError) throw new Error("Kunde inte nå recepttjänsten.");
    if (error instanceof SyntaxError) throw new Error(messages.INVALID_RECIPE);
    throw error;
  } finally {
    clearTimeout(timer);
  }
  if (!validateRecipe(body, snapshot)) throw new Error(messages.INVALID_RECIPE);
  if (!matchesRecipeConstraints(body, preferences)) throw new Error(noMatchingRecipe);
  const current = await readInventory();
  if (!validateRecipe(body, current) || body.ingredients.some(({ id }) =>
    current.find(item => item.id === id)?.name.trim() !== snapshot.find(item => item.id === id)?.name
  )) throw new Error("Matförrådet har ändrats. Generera ett nytt recept.");
  return { recipe: body, snapshot };
}
