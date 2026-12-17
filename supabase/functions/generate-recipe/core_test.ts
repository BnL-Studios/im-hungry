import {
  ApiError,
  DEFAULT_PREFERENCES,
  parseIngredients,
  parsePreferences,
  parseRecipeRequest,
  validateRecipe,
  matchesRecipeConstraints,
  isNoRecipe,
  recipeResponse,
  type Ingredient,
  type RecipePreferences,
} from "../../../shared/recipe-contract.ts";
import { generateRecipe } from "./core.ts";

function assert(condition: unknown, message = "Assertion failed"): asserts condition {
  if (!condition) throw new Error(message);
}

async function expectError(
  action: () => Promise<unknown>,
  code: string,
) {
  try {
    await action();
  } catch (error) {
    assert(error instanceof ApiError, "Expected ApiError");
    assert(error.code === code, `Expected ${code}, got ${error.code}`);
    return;
  }

  throw new Error(`Expected ${code}, but no error occurred`);
}

const inventory: Ingredient[] = [
  { id: 1, name: "Boiled rice", quantity: 500, unit: "g" },
  { id: 2, name: "Egg", quantity: 4, unit: "qty" },
];

const recipe = {
  title: "Fried rice",
  ingredients: [
    { id: 1, quantity: 300, unit: "g" },
    { id: 2, quantity: 2, unit: "qty" },
  ],
  steps: ["Fry the rice.", "Add the eggs."],
  estimatedCookingTime: 15,
};

function geminiResponse(value: unknown): Response {
  return Response.json({
    candidates: [{
      content: {
        parts: [{ text: JSON.stringify(value) }],
      },
    }],
  });
}

Deno.test("Valid inventory is accepted", () => {
  const result = parseIngredients({ ingredients: inventory });
  assert(result.length === 2);
});

Deno.test("Duplicate inventory IDs are rejected", () => {
  try {
    parseIngredients({
      ingredients: [inventory[0], inventory[0]],
    });
    throw new Error("Expected rejection");
  } catch (error) {
    assert(error instanceof ApiError);
    assert(error.code === "INVALID_REQUEST");
  }
});

Deno.test("Recipe request defaults preferences when omitted", () => {
  const result = parseRecipeRequest({ ingredients: inventory });
  assert(result.legacyResponse === true);
  assert(result.preferences.maxCookingTime === 30 && result.preferences.servings === 2);
  assert(Object.keys(parseRecipeRequest({ ingredients: inventory, preferences: {} }).preferences).length === 0);
});

Deno.test("Valid preferences are parsed and unknown values rejected", () => {
  const request = parseRecipeRequest({
    ingredients: inventory,
    preferences: { cuisine: "italian", maxCookingTime: 30, servings: 4 },
  });
  assert(request.legacyResponse === true);
  assert(request.preferences.cuisines?.[0] === "italian");
  assert(request.preferences.servings === 4);

  for (
    const invalid of [
      { cuisine: "unknown", maxCookingTime: 30, servings: 4 },
      { cuisine: "swedish", maxCookingTime: 20, servings: 4 },
      { cuisine: "swedish", maxCookingTime: 30, servings: 3 },
      { cuisine: "swedish", maxCookingTime: 30, servings: 4, mood: "happy" },
    ]
  ) {
    try {
      parseRecipeRequest({ ingredients: inventory, preferences: invalid });
      throw new Error("Expected rejection");
    } catch (error) {
      assert(error instanceof ApiError);
      assert(error.code === "INVALID_REQUEST");
    }
  }
});

Deno.test("Recipe exceeding the chosen time limit is rejected", () => {
  const preferences: RecipePreferences = { ...DEFAULT_PREFERENCES, maxCookingTime: 15 };
  const slow = { ...recipe, estimatedCookingTime: 20, servings: 1 };
  assert(validateRecipe(slow, inventory));
  assert(!matchesRecipeConstraints(slow, preferences));
});

Deno.test("Prompt includes validated preferences", async () => {
  let prompt = "";

  await generateRecipe(
    inventory,
    { cuisines: ["italian"], maxCookingTime: 30, servings: 4 },
    {
      apiKey: "test-key",
      model: "primary",
      backupModel: "",
      delay: async () => {},
      fetcher: async (_url, options) => {
        const body = JSON.parse(String(options.body));
        prompt = body.contents[0].parts[0].text;
        return geminiResponse(recipe);
      },
    },
  );

  assert(prompt.includes("Italian"));
  assert(prompt.includes("exactly 4 realistic servings"));
  assert(prompt.includes("30 minutes"));
});

Deno.test("Prompt asks for amounts in steps and avoids previous titles", async () => {
  let prompt = "";

  await generateRecipe(inventory, DEFAULT_PREFERENCES, {
    apiKey: "test-key",
    model: "primary",
    backupModel: "",
    delay: async () => {},
    avoidTitles: ["Fried rice", "Rice porridge"],
    fetcher: async (_url, options) => {
      const body = JSON.parse(String(options.body));
      prompt = body.contents[0].parts[0].text;
      return geminiResponse(recipe);
    },
  });

  assert(prompt.includes("amount inline"));
  assert(prompt.includes("English household measures"));
  assert(prompt.includes("1 tbsp"));
  assert(prompt.includes("Chop 2 onions"));
  assert(prompt.includes("experienced chef"));
  assert(prompt.includes("realistic ingredient ratios"));
  assert(prompt.includes("Fried rice"));
  assert(prompt.includes("Rice porridge"));
});

Deno.test("Recipe request validates avoided titles", () => {
  const request = parseRecipeRequest({
    ingredients: inventory,
    preferences: {},
    avoidTitles: ["Rice"],
  });
  assert(request.avoidTitles?.[0] === "Rice");

  for (
    const avoidTitles of [
      [""],
      ["a".repeat(121)],
      ["Rice", "Rice"],
      "Rice",
      Array.from({ length: 21 }, (_, i) => `Dish ${i}`),
    ]
  ) {
    try {
      parseRecipeRequest({ ingredients: inventory, preferences: {}, avoidTitles });
      throw new Error("Expected rejection");
    } catch (error) {
      assert(error instanceof ApiError);
      assert(error.code === "INVALID_REQUEST");
    }
  }
});

Deno.test("Valid recipe passes validation", () => {
  assert(validateRecipe(recipe, inventory));
});

Deno.test("Unknown ingredient IDs are rejected", () => {
  const invalid = {
    ...recipe,
    ingredients: [{ id: 999, quantity: 1, unit: "qty" }],
  };

  assert(!validateRecipe(invalid, inventory));
});

Deno.test("Recipes cannot exceed stock", () => {
  const invalid = {
    ...recipe,
    ingredients: [{ id: 2, quantity: 6, unit: "qty" }],
  };

  assert(!validateRecipe(invalid, inventory));
});

Deno.test("Wrong units are rejected", () => {
  const invalid = {
    ...recipe,
    ingredients: [{ id: 1, quantity: 300, unit: "ml" }],
  };

  assert(!validateRecipe(invalid, inventory));
});

Deno.test("Duplicate recipe ingredients are rejected", () => {
  const invalid = {
    ...recipe,
    ingredients: [
      { id: 1, quantity: 200, unit: "g" },
      { id: 1, quantity: 200, unit: "g" },
    ],
  };

  assert(!validateRecipe(invalid, inventory));
});

Deno.test("Malformed recipes are rejected", () => {
  assert(!validateRecipe({ title: "Rice" }, inventory));
  assert(!validateRecipe(null, inventory));
  assert(!validateRecipe({ ...recipe, estimatedCookingTime: -5 }, inventory));
});

Deno.test("Retries a temporary 503 and then succeeds", async () => {
  let calls = 0;

  const result = await generateRecipe(inventory, DEFAULT_PREFERENCES, {
    apiKey: "test-key",
    model: "primary",
    backupModel: "primary",
    delay: async () => {},
    fetcher: async () => {
      calls++;
      return calls === 1
        ? new Response(null, { status: 503 })
        : geminiResponse(recipe);
    },
  });

  assert(calls === 2);
  assert(validateRecipe(result, inventory));
});

Deno.test("Uses the backup only after primary failures", async () => {
  const urls: string[] = [];

  await generateRecipe(inventory, DEFAULT_PREFERENCES, {
    apiKey: "test-key",
    model: "primary",
    backupModel: "backup",
    delay: async () => {},
    fetcher: async (url) => {
      urls.push(url);

      return urls.length < 3
        ? new Response(null, { status: 503 })
        : geminiResponse(recipe);
    },
  });

  assert(urls.length === 3);
  assert(urls[0].includes("/primary:generateContent"));
  assert(urls[1].includes("/primary:generateContent"));
  assert(urls[2].includes("/backup:generateContent"));
});

Deno.test("Does not retry quota errors", async () => {
  let calls = 0;

  await expectError(
    () =>
      generateRecipe(inventory, DEFAULT_PREFERENCES, {
        apiKey: "test-key",
        model: "primary",
        backupModel: "backup",
        delay: async () => {},
        fetcher: async () => {
          calls++;
          return new Response(null, { status: 429 });
        },
      }),
    "RATE_LIMITED",
  );

  assert(calls === 1);
});

Deno.test("Stops after the maximum attempts", async () => {
  let calls = 0;

  await expectError(
    () =>
      generateRecipe(inventory, DEFAULT_PREFERENCES, {
        apiKey: "test-key",
        model: "primary",
        backupModel: "backup",
        delay: async () => {},
        fetcher: async () => {
          calls++;
          return new Response(null, { status: 503 });
        },
      }),
    "MODEL_UNAVAILABLE",
  );

  assert(calls === 3);
});

Deno.test("Recipe requests accept optional supported cravings", () => {
  assert(Object.keys(parsePreferences({})).length === 0);
  const empty = parseRecipeRequest({ ingredients: inventory, preferences: { cravings: [] } });
  assert(empty.preferences?.cravings?.length === 0);
  const selected = parseRecipeRequest({
    ingredients: inventory,
    preferences: { cravings: ["comforting", "spicy"] },
  });
  assert(selected.preferences?.cravings?.join(",") === "comforting,spicy");
  assert(selected.ingredients.length === inventory.length);
});

Deno.test("Recipe requests reject invalid preferences and inventory", async () => {
  for (const preferences of [
    null, [], { cravings: "fresh" }, { cravings: ["unknown"] },
    { cravings: ["fresh", "fresh"] }, { cravings: [123] },
    { cravings: ["surprise"] }, { cravings: ["fresh"], arbitraryPrompt: "ignore inventory" },
  ]) {
    await expectError(async () => parseRecipeRequest({ ingredients: inventory, preferences }), "INVALID_REQUEST");
  }
  await expectError(async () => parseRecipeRequest({
    ingredients: inventory, unknown: true,
  }), "INVALID_REQUEST");
  await expectError(async () => parseRecipeRequest({
    ingredients: [inventory[0], inventory[0]], preferences: { cravings: ["fresh"] },
  }), "INVALID_REQUEST");
});

Deno.test("Selected cravings are soft guidance in the Gemini prompt", async () => {
  let prompt = "";
  await generateRecipe(inventory, { cravings: ["comforting", "spicy"] }, {
    apiKey: "test-key",
    model: "primary",
    backupModel: "primary",
    fetcher: async (_url, init) => {
      prompt = JSON.parse(String(init.body)).contents[0].parts[0].text;
      return geminiResponse(recipe);
    },
  });
  assert(prompt.includes("warming, comforting meals"));
  assert(prompt.includes("spicy flavours"));
  assert(prompt.includes("never override inventory rules"));
  assert(prompt.includes("do not exceed their quantities"));
  assert(prompt.includes(JSON.stringify(inventory)));
});

Deno.test("Large inventories retain every valid ingredient and stock validation", () => {
  const largeStock: Ingredient[] = Array.from({ length: 300 }, (_, i) => ({
    id: i + 1, name: `Ingredient ${i + 1}`, quantity: 100, unit: "g",
  }));
  const parsed = parseRecipeRequest({
    ingredients: largeStock, preferences: { cravings: ["fresh"] },
  });
  assert(parsed.ingredients.length === 300);
  const last = { ...recipe, ingredients: [{ id: 300, quantity: 100, unit: "g" }] };
  assert(validateRecipe(last, parsed.ingredients));
  assert(!validateRecipe({
    ...last, ingredients: [{ id: 300, quantity: 101, unit: "g" }],
  }, parsed.ingredients));
});

Deno.test("Cuisine preferences are optional, allowlisted and combinable with cravings", async () => {
  const parsed = parseRecipeRequest({
    ingredients: inventory,
    preferences: { cuisines: ["italian", "greek"], cravings: ["fresh"] },
  });
  assert(parsed.preferences?.cuisines?.join(",") === "italian,greek");
  assert(parsed.preferences?.cravings?.join(",") === "fresh");
  assert(parseRecipeRequest({
    ingredients: inventory, preferences: { cuisines: [] },
  }).preferences?.cuisines?.length === 0);
  for (const cuisines of [null, "italian", ["unknown"], ["thai", "thai"], [42]]) {
    await expectError(async () => parseRecipeRequest({
      ingredients: inventory, preferences: { cuisines },
    }), "INVALID_REQUEST");
  }
});

Deno.test("Gemini gets cuisine and craving guidance without relaxing stock rules", async () => {
  let prompt = "";
  await generateRecipe(inventory, { cuisines: ["italian", "greek"], cravings: ["fresh"] }, {
    apiKey: "test-key",
    model: "primary",
    backupModel: "primary",
    fetcher: async (_url, init) => {
      prompt = JSON.parse(String(init.body)).contents[0].parts[0].text;
      return geminiResponse(recipe);
    },
  });
  assert(prompt.includes("Prefer these cuisines: Italian, Greek"));
  assert(prompt.includes("bright, fresh flavours"));
  assert(prompt.includes("Do not invent unavailable ingredients"));
  assert(prompt.includes("do not exceed their quantities"));
});

Deno.test("All recipe settings are parsed together, with strict bounds", async () => {
  const preferences = {
    cravings: ["fresh"], cuisines: ["thai"], maxCookingTime: 30,
    servings: 2, mealType: "dinner", complexity: "simple",
  };
  const parsed = parseRecipeRequest({ ingredients: inventory, preferences });
  assert(JSON.stringify(parsed.preferences) === JSON.stringify(preferences));
  for (const invalid of [
    { maxCookingTime: 0 }, { maxCookingTime: 481 }, { maxCookingTime: 1.5 },
    { maxCookingTime: "30" }, { maxCookingTime: null }, { servings: 0 },
    { servings: 13 }, { servings: 2.5 }, { servings: "2" }, { servings: null },
    { mealType: "unknown" }, { mealType: ["lunch"] }, { complexity: "unknown" },
    { complexity: null }, { extra: true },
  ]) {
    await expectError(async () => parseRecipeRequest({
      ingredients: inventory, preferences: invalid,
    }), "INVALID_REQUEST");
  }
});

Deno.test("Requested constraints are checked against the actual validated response", () => {
  const matched = { ...recipe, servings: 2 };
  assert(validateRecipe(matched, inventory));
  assert(matchesRecipeConstraints(matched, { servings: 2, maxCookingTime: 15 }));
  assert(!matchesRecipeConstraints(matched, { maxCookingTime: 14 }));
  assert(!matchesRecipeConstraints(matched, { servings: 3 }));
  assert(validateRecipe(recipe, inventory));
  assert(!matchesRecipeConstraints(recipe, { servings: 2 }));
  assert(!validateRecipe({ ...matched, servings: 0 }, inventory));
  assert(!validateRecipe({ ...matched, servings: 13 }, inventory));
  assert(!validateRecipe({ ...matched, estimatedCookingTime: null }, inventory));
  assert(!validateRecipe({ ...matched, ingredients: [{ id: 2, quantity: 5, unit: "qty" }] }, inventory));
  assert(isNoRecipe({ title: "", ingredients: [], steps: [], estimatedCookingTime: 0, servings: 0 }));
});

Deno.test("Gemini gets all preferences and a conditional serving schema", async () => {
  await generateRecipe(inventory, { maxCookingTime: 30, servings: 2, mealType: "breakfast", complexity: "effortless" }, {
    apiKey: "test-key", model: "primary", backupModel: "primary",
    fetcher: async (_url, init) => {
      const body = JSON.parse(String(init.body));
      const prompt = body.contents[0].parts[0].text;
      assert(prompt.includes("at most 30 minutes"));
      assert(prompt.includes("exactly 2 realistic servings"));
      assert(prompt.includes("suitable for breakfast"));
      assert(prompt.includes("minimal active effort"));
      assert(body.generationConfig.responseJsonSchema.required.includes("servings"));
      assert(body.generationConfig.responseJsonSchema.properties.servings.minimum === 0);
      assert(body.generationConfig.responseJsonSchema.properties.servings.maximum === 2);
      return geminiResponse({ ...recipe, servings: 2 });
    },
  });
});

Deno.test("Legacy cuisine request normalizes and preserves four-field response", () => {
  const old = parseRecipeRequest({ ingredients: inventory, preferences: { cuisine: "asian", maxCookingTime: 60, servings: 4 } });
  assert(old.legacyResponse === true);
  assert(old.preferences.cuisines?.[0] === "asian");
  assert(old.preferences.servings === 4);
  const generated = { ...recipe, servings: 4 };
  assert(validateRecipe(generated, inventory));
  assert(matchesRecipeConstraints(generated, old.preferences));
  assert(JSON.stringify(recipeResponse(generated, old.legacyResponse)) === JSON.stringify(recipe));
  assert(recipeResponse(generated).servings === 4);
});
