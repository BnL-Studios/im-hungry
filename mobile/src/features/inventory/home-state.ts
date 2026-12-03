export type HomeState = "loading" | "error" | "empty" | "ready";

export function getHomeState(input: {
  hasError: boolean;
  hasLoaded: boolean;
  ingredientCount: number;
}): HomeState {
  if (input.hasError) return "error";
  if (!input.hasLoaded) return "loading";
  return input.ingredientCount === 0 ? "empty" : "ready";
}
