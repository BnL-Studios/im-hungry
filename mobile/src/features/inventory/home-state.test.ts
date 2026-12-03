import { describe, expect, it } from "vitest";
import { getHomeState } from "./home-state";

describe("home inventory state", () => {
  it("does not mistake an initial empty query for an empty pantry", () => {
    expect(getHomeState({ hasError: false, hasLoaded: false, ingredientCount: 0 })).toBe("loading");
  });
  it("does not mistake a failed query for an empty pantry", () => {
    expect(getHomeState({ hasError: true, hasLoaded: false, ingredientCount: 0 })).toBe("error");
    expect(getHomeState({ hasError: true, hasLoaded: true, ingredientCount: 4 })).toBe("error");
  });
  it("uses the empty state only after a successful query", () => {
    expect(getHomeState({ hasError: false, hasLoaded: true, ingredientCount: 0 })).toBe("empty");
  });
  it("offers recipe generation with a populated pantry", () => {
    expect(getHomeState({ hasError: false, hasLoaded: true, ingredientCount: 24 })).toBe("ready");
  });
});
