
import {
  ApiError,
  isNoRecipe,
  parseRecipeRequest,
  validateRecipe,
  matchesRecipeConstraints,
  recipeResponse,
} from "../../../shared/recipe-contract.ts";
import { generateRecipe, readRecipeBody } from "./core.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function errorResponse(error: ApiError): Response {
  return Response.json(
    { error: { code: error.code, message: error.message } },
    { status: error.status, headers: corsHeaders },
  );
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return errorResponse(
      new ApiError("METHOD_NOT_ALLOWED", 405, "Use POST."),
    );
  }

  try {
    if (!request.headers.get("content-type")?.includes("application/json")) {
      throw new ApiError("INVALID_REQUEST", 400, "Expected JSON.");
    }

    const body = await readRecipeBody(request);

    const { ingredients, preferences, legacyResponse } = parseRecipeRequest(body);
    const recipe = await generateRecipe(ingredients, preferences);

    if (isNoRecipe(recipe)) {
      throw new ApiError("NO_RECIPE", 422, "No feasible recipe found.");
    }

    if (!validateRecipe(recipe, ingredients)) {
      throw new ApiError("INVALID_RECIPE", 502, "Recipe failed validation.");
    }

    if (!matchesRecipeConstraints(recipe, preferences)) {
      throw new ApiError("NO_RECIPE", 422, "No recipe satisfying the requested time and servings was found.");
    }
    return Response.json(recipeResponse(recipe, legacyResponse), { headers: corsHeaders });
  } catch (cause) {
    if (cause instanceof ApiError) {
      return errorResponse(cause);
    }

    console.error("Unexpected Edge Function error:", cause);
    return errorResponse(
      new ApiError("INTERNAL_ERROR", 500, "Unexpected server error."),
    );
  }
});
