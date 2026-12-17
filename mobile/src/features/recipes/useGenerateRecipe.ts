import { useRef, useState } from "react";
import { useDatabase } from "@/db/client";
import { readInventory } from "@/features/inventory/repository";
import type { RecipePreferences } from "../../../../shared/recipe-contract";
import { generateFromInventory } from "./generate";
import { useRecipeContext } from "./recipe-context";

/** Generates from the current stock and saves the result for the recipe screen. */
export function useGenerateRecipe() {
  const db = useDatabase();
  const { save } = useRecipeContext();
  const pending = useRef(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generate(
    preferences: RecipePreferences,
    avoidTitles: string[] = [],
  ): Promise<boolean> {
    if (pending.current) return false;
    pending.current = true;
    setLoading(true);
    setError("");
    try {
      save(await generateFromInventory(() => readInventory(db), preferences, undefined, fetch, avoidTitles));
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not generate a recipe.");
      return false;
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }

  return { generate, loading, error };
}
