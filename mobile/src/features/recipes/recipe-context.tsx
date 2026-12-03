import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { RecipeResult } from "./generate";

interface RecipeContextValue {
  result: RecipeResult | null;
  /** Titlar på visade förslag, äldst först. Används för att undvika upprepningar. */
  history: string[];
  save: (result: RecipeResult) => void;
  clear: () => void;
}

const RecipeContext = createContext<RecipeContextValue | null>(null);

const MAX_HISTORY = 20;

/** Håller det senaste receptet i minnet mellan modalen och receptskärmen. */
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
  if (!value) throw new Error("RecipeProvider saknas i rot-layouten.");
  return value;
}
