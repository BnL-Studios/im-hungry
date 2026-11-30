import { ApiError } from "../../../shared/recipe-contract.ts";
import { handle } from "./handler.ts";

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
const req = (body: unknown = { ingredients: stock }) => request(JSON.stringify(body));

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
    for (
      const body of [
        "{",
        "x".repeat(17000),
        "{}",
        JSON.stringify({
          ingredients: stock,
          preferences: { cuisine: "unknown", maxCookingTime: 30, servings: 2 },
        }),
      ]
    ) {
      if ((await handle(request(body))).status !== 400) {
        throw Error("Expected invalid request");
      }
    }
    const preferences = { cuisine: "italian", maxCookingTime: 30, servings: 4 };
    let received: unknown;
    const result = await handle(
      req({ ingredients: stock, preferences }),
      (_ingredients, selected) => {
        received = selected;
        return Promise.resolve(recipe);
      },
    );
    if (
      result.status !== 200 ||
      JSON.stringify(await result.json()) !== JSON.stringify(recipe) ||
      JSON.stringify(received) !== JSON.stringify(preferences)
    ) throw Error("Expected validated response with preferences");

    const tooSlow = await handle(
      req({
        ingredients: stock,
        preferences: { ...preferences, maxCookingTime: 15 },
      }),
      () => Promise.resolve({ ...recipe, estimatedCookingTime: 20 }),
    );
    if (tooSlow.status !== 502) throw Error("Expected rejected time limit");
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
