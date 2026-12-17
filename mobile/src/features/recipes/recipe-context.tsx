import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { RecipeResult } from "./generate";

interface RecipeContextValue {
  result: RecipeResult | null;
  /** Titles of shown suggestions, oldest first. Used to avoid repetitions. */
  history: string[];
  save: (result: RecipeResult) => void;
  clear: () => void;
}

const RecipeContext = createContext<RecipeContextValue | null>(null);

const MAX_HISTORY = 20;

/** Keeps the latest recipe in memory between the modal and the recipe screen. */
export function RecipeProvider({ children }: { children: ReactNode }) {
  const [result, setResult] = useState<RecipeResult | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  const value = useMemo<RecipeContextValue>(() => ({
    result,
    history,
    save: (next: RecipeResult) => {
      setResult(next);
      setHistory(current =>
        current.includes(next.recipe.title)
          ? current
          : [...current, next.recipe.title].slice(-MAX_HISTORY)
      );
    },
    clear: () => {
      setResult(null);
      setHistory([]);
    },
  }), [result, history]);

  return <RecipeContext.Provider value={value}>{children}</RecipeContext.Provider>;
}

export function useRecipeContext(): RecipeContextValue {
  const value = useContext(RecipeContext);
  if (!value) throw new Error("RecipeProvider is missing from the root layout.");
  return value;
}
