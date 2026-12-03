import { handle } from "./handler.ts";
import { ApiError } from "../../../shared/recipe-contract.ts";
import { MAX_REQUEST_BYTES } from "./core.ts";

const url = "http://127.0.0.1:8787/functions/v1/generate-recipe";
const stock = [{ id: 1, name: "Ägg", quantity: 2, unit: "qty" }];
const recipe = {
  title: "Ägg",
  ingredients: [{ id: 1, quantity: 1, unit: "qty" }],
  steps: ["Tillaga."],
  estimatedCookingTime: 5,
};
const request = (body: string, origin = "http://localhost:8081") =>
  new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body,
  });

Deno.test("demo handler validates both directions and preserves provider errors", async () => {
  const previous = Deno.env.get("RECIPE_LOCAL_DEMO");
  try {
    Deno.env.delete("RECIPE_LOCAL_DEMO");
    if ((await handle(request("{}"))).status !== 403) {
      throw Error("Expected disabled");
    }
    Deno.env.set("RECIPE_LOCAL_DEMO", "1");
    if ((await handle(request("{}", "https://example.com"))).status !== 403) {
      throw Error("Expected forbidden origin");
    }
    for (const body of ["{", "{}"]) {
      if ((await handle(request(body))).status !== 400) {
        throw Error("Expected invalid request");
      }
    }
    const tooLarge = await handle(request("x".repeat(MAX_REQUEST_BYTES + 1)), () => {
      throw Error("Provider must not be called");
    });
    if (tooLarge.status !== 413) throw Error("Expected payload size rejection");
    if ((await tooLarge.json()).error.code !== "REQUEST_TOO_LARGE") {
      throw Error("Expected payload size error");
    }
    const largeStock = Array.from({ length: 300 }, (_, i) => ({
      ...stock[0], id: i + 1, name: `Råvara ${i + 1} med ett längre namn`,
    }));
    const largeBody = JSON.stringify({ ingredients: largeStock, preferences: {} });
    if (new TextEncoder().encode(largeBody).length <= 16_384) {
      throw Error("Fixture should exceed old size limit");
    }
    const largeResponse = await handle(request(largeBody), (received) => {
      if (received.length !== largeStock.length) throw Error("Lost ingredients");
      return Promise.resolve(recipe);
    });
    if (largeResponse.status !== 200) throw Error("Expected large inventory accepted");
    const moodRequest = () => request(JSON.stringify({
      ingredients: stock,
      preferences: { cravings: ["hearty", "spicy"] },
    }));
    const selected = await handle(moodRequest(), (_inventory, options) => {
      if (options?.cravings?.join(",") !== "hearty,spicy") {
        throw Error("Expected selected cravings");
      }
      return Promise.resolve(recipe);
    });
    if (selected.status !== 200) throw Error("Expected valid preferences");
    const avoidRequest = () => request(JSON.stringify({
      ingredients: stock,
      preferences: {},
      avoidTitles: ["Ägg"],
    }));
    const avoided = await handle(avoidRequest(), (_inventory, _preferences, options) => {
      if (options?.avoidTitles?.[0] !== "Ägg") throw Error("Missing avoided titles");
      return Promise.resolve(recipe);
    });
    if (avoided.status !== 200) throw Error("Expected avoided titles to pass through");
    const excessive = await handle(moodRequest(), () => Promise.resolve({
      ...recipe,
      ingredients: [{ id: 1, quantity: 3, unit: "qty" }],
    }));
    if (excessive.status !== 502) throw Error("Expected stock rejection");
    const invalidPreferences = await handle(request(JSON.stringify({
      ingredients: stock,
      preferences: { cravings: ["unknown"] },
    })), () => { throw Error("Provider must not be called"); });
    if (invalidPreferences.status !== 400) throw Error("Expected invalid preferences");
    const cuisineRequest = () => request(JSON.stringify({
      ingredients: stock,
      preferences: { cuisines: ["italian"], cravings: ["fresh"] },
    }));
    const cuisineResponse = await handle(cuisineRequest(), (_inventory, options) => {
      if (options?.cuisines?.[0] !== "italian") throw Error("Missing cuisine");
      if (options?.cravings?.[0] !== "fresh") throw Error("Missing craving");
      return Promise.resolve(recipe);
    });
    if (cuisineResponse.status !== 200) throw Error("Expected valid cuisine request");
    if ((await handle(cuisineRequest(), () => Promise.resolve({
      ...recipe, ingredients: [{ id: 1, quantity: 3, unit: "qty" }],
    }))).status !== 502) throw Error("Cuisine cannot override inventory");
    const settings = { maxCookingTime: 15, servings: 2, mealType: "lunch", complexity: "simple" };
    const settingsRequest = () => request(JSON.stringify({ ingredients: stock, preferences: settings }));
    const settingsResponse = await handle(settingsRequest(), (_inventory, options) => {
      if (JSON.stringify(options) !== JSON.stringify(settings)) throw Error("Missing settings");
      return Promise.resolve({ ...recipe, servings: 2 });
    });
    if (settingsResponse.status !== 200) throw Error("Expected matching recipe");
    for (const value of [
      { ...recipe, servings: 2, estimatedCookingTime: 16 },
      { ...recipe, servings: 1 },
      recipe,
      { title: "", ingredients: [], steps: [], estimatedCookingTime: 0, servings: 0 },
    ]) {
      const response = await handle(settingsRequest(), () => Promise.resolve(value));
      if (response.status !== 422) throw Error("Expected no feasible recipe");
    }
    const insufficientStock = await handle(settingsRequest(), () => Promise.resolve({
      ...recipe, servings: 2, ingredients: [{ id: 1, quantity: 3, unit: "qty" }],
    }));
    if (insufficientStock.status !== 502) throw Error("Expected stock rejection");
    const legacy = await handle(request(JSON.stringify({
      ingredients: stock, preferences: { cuisine: "italian", maxCookingTime: 30, servings: 2 },
    })), (_inventory, selected) => {
      if (!selected || selected.cuisines?.[0] !== "italian" || selected.servings !== 2) throw Error("Expected normalized legacy choices");
      return Promise.resolve({ ...recipe, servings: 2 });
    });
    if (legacy.status !== 200 || JSON.stringify(await legacy.json()) !== JSON.stringify(recipe)) {
      throw Error("Legacy app must receive exactly four fields");
    }
    const legacyDefault = await handle(request(JSON.stringify({ ingredients: stock })), (_inventory, selected) => {
      if (!selected || selected.maxCookingTime !== 30 || selected.servings !== 2) throw Error("Expected legacy defaults");
      return Promise.resolve({ ...recipe, servings: 2 });
    });
    if (legacyDefault.status !== 200 || JSON.stringify(await legacyDefault.json()) !== JSON.stringify(recipe)) {
      throw Error("Legacy default response must contain four fields");
    }
    const req = () => request(JSON.stringify({ ingredients: stock, preferences: {} }));
    const result = await handle(req(), () => Promise.resolve(recipe));
    if (
      result.status !== 200 ||
      JSON.stringify(await result.json()) !== JSON.stringify(recipe)
    ) throw Error("Expected validated response");
    for (
      const [generate, status] of [
        [() => Promise.resolve({ ...recipe, steps: [] }), 502],
        [
          () =>
            Promise.resolve({
              title: "",
              ingredients: [],
              steps: [],
              estimatedCookingTime: 0,
            }),
          422,
        ],
        [() => Promise.reject(new ApiError("TIMEOUT", 504, "Timed out")), 504],
      ] as const
    ) {
      if ((await handle(req(), generate)).status !== status) {
        throw Error("Unexpected error status");
      }
    }
  } finally {
    if (previous === undefined) Deno.env.delete("RECIPE_LOCAL_DEMO");
    else Deno.env.set("RECIPE_LOCAL_DEMO", previous);
  }
});
