import { expect, it, vi } from "vitest";
import { generateFromInventory } from "./generate";

const endpoint = "http://127.0.0.1:8787/functions/v1/generate-recipe";
const stock = [{ id: 1, name: "Ris", unit: "g" as const, quantity: 120 }];
const recipe = { title: "Ris", ingredients: [{ id: 1, quantity: 80, unit: "g" }],
  steps: ["Tillaga riset."], estimatedCookingTime: 15 };

it("sends only stock fields, reads again and hands the original snapshot to the result view", async () => {
  const read = vi.fn(() => stock.map(row => ({ ...row, private: true })));
  const send = vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => Response.json(recipe));
  await expect(generateFromInventory(read, endpoint, send)).resolves.toEqual({ recipe, snapshot: stock });
  expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toEqual({ ingredients: stock });
  expect(read).toHaveBeenCalledTimes(2);
});

it("rejects stock consumed during generation", async () => {
  const read = vi.fn().mockReturnValueOnce(stock).mockReturnValueOnce([]);
  await expect(generateFromInventory(read, endpoint, async () => Response.json(recipe))).rejects.toThrow("ändrats");
});

it("does not call the service for empty inventory", async () => {
  const send = vi.fn();
  await expect(generateFromInventory(() => [], endpoint, send)).rejects.toThrow("Lägg till");
  expect(send).not.toHaveBeenCalled();
});

it("reports no recipe separately from an invalid success response", async () => {
  await expect(generateFromInventory(() => stock, endpoint, async () =>
    Response.json({ error: { code: "NO_RECIPE" } }, { status: 422 }))).rejects.toThrow("inte att laga");
  await expect(generateFromInventory(() => stock, endpoint, async () =>
    Response.json({ ...recipe, steps: [] }))).rejects.toThrow("stämde inte");
});

it("sends selected cravings without changing the inventory snapshot", async () => {
  const send = vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => Response.json(recipe));
  await expect(generateFromInventory(() => stock, endpoint, send, {
    cravings: ["comforting", "spicy"],
  })).resolves.toEqual({ recipe, snapshot: stock });
  expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toEqual({
    ingredients: stock,
    preferences: { cravings: ["comforting", "spicy"] },
  });
});

it("keeps surprise requests compatible with the inventory-only contract", async () => {
  const send = vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => Response.json(recipe));
  await generateFromInventory(() => stock, endpoint, send, { cravings: [] });
  expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toEqual({ ingredients: stock });
});

it("rejects a recipe exceeding stock even when cravings are selected", async () => {
  await expect(generateFromInventory(() => stock, endpoint, async () =>
    Response.json({ ...recipe, ingredients: [{ id: 1, quantity: 121, unit: "g" }] }),
    { cravings: ["hearty"] })).rejects.toThrow("stämde inte");
});

it("sends the entire inventory when it contains more than 50 ingredients", async () => {
  const largeStock = Array.from({ length: 300 }, (_, i) => ({
    ...stock[0], id: i + 1, name: `Råvara ${i + 1}`,
  }));
  const send = vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => Response.json(recipe));
  await expect(generateFromInventory(() => largeStock, endpoint, send, {
    cravings: ["fresh"],
  })).resolves.toEqual({ recipe, snapshot: largeStock });
  expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toEqual({
    ingredients: largeStock, preferences: { cravings: ["fresh"] },
  });
});

it("reports an oversized request separately from invalid inventory", async () => {
  await expect(generateFromInventory(() => stock, endpoint, async () =>
    Response.json({ error: { code: "REQUEST_TOO_LARGE" } }, { status: 413 }),
  )).rejects.toThrow("Matförrådet är för stort");
});

it("sends cuisine preferences even without a craving", async () => {
  const send = vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => Response.json(recipe));
  await generateFromInventory(() => stock, endpoint, send, {
    cuisines: ["italian", "greek"],
  });
  expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toEqual({
    ingredients: stock, preferences: { cuisines: ["italian", "greek"] },
  });
});

it("combines cravings and cuisines without changing stock", async () => {
  const send = vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => Response.json(recipe));
  const preferences = { cravings: ["fresh"] as const, cuisines: ["thai"] as const };
  await expect(generateFromInventory(() => stock, endpoint, send, {
    cravings: [...preferences.cravings], cuisines: [...preferences.cuisines],
  })).resolves.toEqual({ recipe, snapshot: stock });
  expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toEqual({
    ingredients: stock, preferences,
  });
});

it("sends all four settings together and accepts the matching recipe", async () => {
  const preferences = { maxCookingTime: 30, servings: 2, mealType: "dinner", complexity: "simple" } as const;
  const response = { ...recipe, servings: 2 };
  const send = vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => Response.json(response));
  await expect(generateFromInventory(() => stock, endpoint, send, preferences)).resolves.toEqual({
    recipe: response, snapshot: stock,
  });
  expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toEqual({ ingredients: stock, preferences });
});

it("rejects time or serving count mismatches without displaying the recipe", async () => {
  for (const response of [
    { ...recipe, servings: 2, estimatedCookingTime: 31 },
    { ...recipe, servings: 1 },
    recipe,
  ]) {
    await expect(generateFromInventory(() => stock, endpoint, async () => Response.json(response), {
      maxCookingTime: 30, servings: 2,
    })).rejects.toThrow("uppfyller");
  }
});

it("explains when selected constraints cannot be satisfied", async () => {
  await expect(generateFromInventory(() => stock, endpoint, async () =>
    Response.json({ error: { code: "NO_RECIPE" } }, { status: 422 }),
    { servings: 12 })).rejects.toThrow("uppfyller");
});

it("does not bypass inventory checks when serving count matches", async () => {
  await expect(generateFromInventory(() => stock, endpoint, async () => Response.json({
    ...recipe, servings: 2, ingredients: [{ id: 1, quantity: 121, unit: "g" }],
  }), { servings: 2 })).rejects.toThrow("stämde inte");
});
