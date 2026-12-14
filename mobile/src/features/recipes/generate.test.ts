import { expect, it, vi } from "vitest";
import type { RecipePreferences } from "../../../../shared/recipe-contract";
import { generateFromInventory } from "./generate";

const endpoint = "http://127.0.0.1:8787/functions/v1/generate-recipe";
const stock = [{ id: 1, name: "Rice", unit: "g" as const, quantity: 120 }];
const preferences: RecipePreferences = {
  cuisines: ["italian"],
  maxCookingTime: 30,
  servings: 2,
};
const recipe = { title: "Rice", ingredients: [{ id: 1, quantity: 80, unit: "g" }],
  steps: ["Cook the rice."], estimatedCookingTime: 15, servings: 2 };

it("sends stock and preferences, reads again and hands the original snapshot to the result view", async () => {
  const read = vi.fn(() => stock.map(row => ({ ...row, private: true })));
  const send = vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => Response.json(recipe));
  await expect(generateFromInventory(read, preferences, endpoint, send))
    .resolves.toEqual({ recipe, snapshot: stock, preferences });
  expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toEqual({ ingredients: stock, preferences });
  expect(read).toHaveBeenCalledTimes(2);
});

it("asks the service to avoid previously shown titles", async () => {
  const send = vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => Response.json(recipe));
  await generateFromInventory(() => stock, preferences, endpoint, send, [
    "Pasta",
    "Pasta",
    " Soup ",
  ]);
  expect(JSON.parse(String(send.mock.calls[0][1]?.body)).avoidTitles).toEqual([
    "Pasta",
    "Soup",
  ]);
});

it("retries without avoidTitles when an older service rejects the field", async () => {
  const send = vi.fn()
    .mockResolvedValueOnce(Response.json(
      { error: { code: "INVALID_REQUEST" } },
      { status: 400 },
    ))
    .mockResolvedValueOnce(Response.json(recipe));
  await expect(generateFromInventory(
    () => stock,
    preferences,
    endpoint,
    send,
    ["Pasta"],
  )).resolves.toEqual({ recipe, snapshot: stock, preferences });
  expect(send).toHaveBeenCalledTimes(2);
  expect(JSON.parse(String(send.mock.calls[0][1]?.body)).avoidTitles).toEqual(["Pasta"]);
  expect(JSON.parse(String(send.mock.calls[1][1]?.body))).not.toHaveProperty("avoidTitles");
});

it("rejects stock consumed during generation", async () => {
  const read = vi.fn().mockReturnValueOnce(stock).mockReturnValueOnce([]);
  await expect(generateFromInventory(read, preferences, endpoint, async () => Response.json(recipe)))
    .rejects.toThrow("changed");
});

it("does not call the service for empty inventory", async () => {
  const send = vi.fn();
  await expect(generateFromInventory(() => [], preferences, endpoint, send)).rejects.toThrow("Add ingredients");
  expect(send).not.toHaveBeenCalled();
});

it("reports no recipe separately from an invalid success response", async () => {
  await expect(generateFromInventory(() => stock, preferences, endpoint, async () =>
    Response.json({ error: { code: "NO_RECIPE" } }, { status: 422 }))).rejects.toThrow("matches your choices");
  await expect(generateFromInventory(() => stock, preferences, endpoint, async () =>
    Response.json({ ...recipe, steps: [] }))).rejects.toThrow("did not match");
});

it("rejects a recipe that exceeds the chosen maximum time", async () => {
  const tight: RecipePreferences = { ...preferences, maxCookingTime: 15 };
  await expect(generateFromInventory(() => stock, tight, endpoint, async () =>
    Response.json({ ...recipe, estimatedCookingTime: 20 }))).rejects.toThrow("matches your choices");
});

it("rejects unsupported preferences before calling the service", async () => {
  const send = vi.fn();
  await expect(generateFromInventory(
    () => stock,
    { ...preferences, cuisines: ["bogus"] } as unknown as RecipePreferences,
    endpoint,
    send,
  )).rejects.toThrow("recipe settings");
  expect(send).not.toHaveBeenCalled();
});

it("sends and retains every setting with the validated result", async () => {
  const selected: RecipePreferences = {
    cravings: ["fresh", "spicy"], cuisines: ["thai", "italian"],
    maxCookingTime: 45, servings: 3, mealType: "dinner", complexity: "simple",
  };
  const response = { ...recipe, servings: 3 };
  const send = vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => Response.json(response));
  await expect(generateFromInventory(() => stock, selected, endpoint, send)).resolves.toEqual({
    recipe: response, snapshot: stock, preferences: selected,
  });
  expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toEqual({ ingredients: stock, preferences: selected });
});

it("supports explicitly unrestricted generation without legacy defaults", async () => {
  const unrestricted = { title: recipe.title, ingredients: recipe.ingredients, steps: recipe.steps, estimatedCookingTime: recipe.estimatedCookingTime };
  const send = vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) =>
    Response.json({ ...unrestricted, estimatedCookingTime: 90 }));
  await expect(generateFromInventory(() => stock, {}, endpoint, send)).resolves.toMatchObject({ preferences: {} });
  expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toEqual({ ingredients: stock, preferences: {} });
});

it("sends all 300 inventory entries without truncation", async () => {
  const largeStock = Array.from({ length: 300 }, (_, i) => ({ ...stock[0], id: i + 1, name: `Ingredient ${i + 1}` }));
  const send = vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => Response.json(recipe));
  await expect(generateFromInventory(() => largeStock, preferences, endpoint, send)).resolves.toEqual({
    recipe, snapshot: largeStock, preferences,
  });
  expect(JSON.parse(String(send.mock.calls[0][1]?.body)).ingredients).toEqual(largeStock);
});

it("rejects missing and mismatched returned serving counts", async () => {
  for (const response of [{ ...recipe, servings: undefined }, { ...recipe, servings: 1 }]) {
    await expect(generateFromInventory(() => stock, preferences, endpoint, async () => Response.json(response)))
      .rejects.toThrow("matches your choices");
  }
});

it("does not bypass stock validation for a matching serving count", async () => {
  await expect(generateFromInventory(() => stock, preferences, endpoint, async () => Response.json({
    ...recipe, ingredients: [{ id: 1, quantity: 121, unit: "g" }],
  }))).rejects.toThrow("did not match");
});

it("reports oversized requests separately", async () => {
  await expect(generateFromInventory(() => stock, preferences, endpoint, async () =>
    Response.json({ error: { code: "REQUEST_TOO_LARGE" } }, { status: 413 })))
    .rejects.toThrow("The pantry is too large");
});
