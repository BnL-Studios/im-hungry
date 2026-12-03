import {
  ApiError,
  isNoRecipe,
  parseRecipeRequest,
  validateRecipe,
  matchesRecipeConstraints,
  recipeResponse,
} from "../../../shared/recipe-contract.ts";
import { generateRecipe, readRecipeBody } from "./core.ts";

const demoOrigin = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export async function handle(request: Request, generate = generateRecipe) {
  const origin = request.headers.get("origin");
  const headers = {
    "Access-Control-Allow-Origin": origin ?? "http://localhost",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  // Require the local demo runner. Hosted Supabase must fail closed.
  if (
    Deno.env.get("RECIPE_LOCAL_DEMO") !== "1" ||
    Deno.env.get("DENO_DEPLOYMENT_ID") ||
    !demoOrigin.test(new URL(request.url).origin) ||
    (origin && !demoOrigin.test(origin))
  ) {
    return new Response(null, { status: 403 });
  }
  if (new URL(request.url).pathname !== "/functions/v1/generate-recipe") {
    return new Response(null, { status: 404 });
  }
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }
  try {
    if (request.method !== "POST") {
      throw new ApiError("METHOD_NOT_ALLOWED", 405, "Use POST.");
    }
    if (
      request.headers.get("content-type")?.split(";")[0].trim() !==
        "application/json"
    ) {
      throw new ApiError("INVALID_REQUEST", 400, "Expected JSON.");
    }
    const { ingredients: inventory, preferences, avoidTitles = [], legacyResponse } = parseRecipeRequest(await readRecipeBody(request));
    const recipe = await generate(inventory, preferences, { avoidTitles });
    if (isNoRecipe(recipe)) {
      throw new ApiError("NO_RECIPE", 422, "No feasible recipe.");
    }
    if (!validateRecipe(recipe, inventory)) {
      throw new ApiError("INVALID_RECIPE", 502, "Invalid recipe.");
    }
    if (!matchesRecipeConstraints(recipe, preferences)) {
      throw new ApiError("NO_RECIPE", 422, "No recipe satisfying the requested time and servings was found.");
    }
    return Response.json(recipeResponse(recipe, legacyResponse), { headers });
  } catch (cause) {
    const error = cause instanceof ApiError
      ? cause
      : new ApiError("INTERNAL_ERROR", 500, "Unexpected server error.");
    return Response.json({
      error: { code: error.code, message: error.message },
    }, { status: error.status, headers });
  }
}
