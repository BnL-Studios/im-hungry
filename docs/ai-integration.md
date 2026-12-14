# AI integration — decisions and contract (sprint 3)

**Design decided:** 2026-11-19 · **Status (2026-12-02):** v1.1 merged via #151. On `feature/extended-recipe-preferences` there is v1.2 with food moods, extended choices, and maintained compatibility with v1.1. A new deployment and manual verification remain. #135 and abuse protection (#138) are still outstanding.

Related cards: [#125](https://github.com/BnL-Studios/im-hungry/issues/125) (design), [#127](https://github.com/BnL-Studios/im-hungry/issues/127) (model and free API access), [#128](https://github.com/BnL-Studios/im-hungry/issues/128) (integration), [#126](https://github.com/BnL-Studios/im-hungry/issues/126) (generate page), [#129](https://github.com/BnL-Studios/im-hungry/issues/129) (recipe view), [#29](https://github.com/BnL-Studios/im-hungry/issues/29) (US-26), [#30](https://github.com/BnL-Studios/im-hungry/issues/30) (US-27), [#31](https://github.com/BnL-Studios/im-hungry/issues/31) (US-28), [#22](https://github.com/BnL-Studios/im-hungry/issues/22) (US-05), [#23](https://github.com/BnL-Studios/im-hungry/issues/23) (US-68), [#24](https://github.com/BnL-Studios/im-hungry/issues/24) (US-67).

## 1. Model choice

- **Design decision:** Google Gemini 3.8 Flash, API ID `gemini-3.8-flash`, is the preferred model for recipe quality.
- **Code default:** `gemini-3.5-flash-lite` is used if `GEMINI_MODEL` is not set. Set `GEMINI_MODEL=gemini-3.8-flash` on the server to run the design choice.
- **Backup:** `GEMINI_BACKUP_MODEL` enables an extra attempt with another model **only when it is set**. The code makes two attempts with the primary model and then one backup attempt; the default configuration therefore has no backup.
- **Rationale:** both are listed with free text input and output on the Gemini API Free Tier. 3.8 Flash supports structured JSON and provides more room for recipe quality; Flash-Lite serves as the fast default in the implemented code.
- **Verified in the team:** real calls produce recipes in the app. Still check in **our** AI Studio project which RPM/TPM/RPD limits apply and whether account/age verification is required; the free tier does not mean unlimited calls.
- **Cost:** avoid enabling billing to bypass the free quota without a new joint decision. Treat 429 and quota exhaustion as errors. Do not put fixed quota figures in code or documentation; they can change.
- **Data protection:** the Gemini Free Tier may use submitted content for product improvement. Send only the minimum necessary inventory data, never account details, device identifiers, or secrets. Inform the user before public use.

Verified 2026-11-19 in [Gemini 3.8 Flash model card](https://aistudio.google.com/docs/models/gemini-3.8-flash), [Flash-Lite model card](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite), [API pricing](https://aistudio.google.com/docs/pricing), [project-specific limits](https://aistudio.google.com/docs/rate-limits), and [terms](https://ai.google.dev/gemini-api/terms).

## 2. Architecture and responsibilities

`MVP decision 2026-11-19, extended 2026-12-02:` The request contains `ingredients` and `preferences`. v1.2 adds six independent settings. The four basic fields in the response are `title`, `ingredients`, `steps`, and `estimatedCookingTime`; `servings` is added when the new client requests a serving count. Older clients still receive four fields.

```mermaid
flowchart TD
  UI[Generate Recipe modal] --> SNAP[Inventory snapshot via repository]
  DB[(Local SQLite + Drizzle)] --> SNAP
  SNAP -->|HTTPS: ingredients + optional preferences| EDGE[Supabase Edge Function: generate-recipe]
  EDGE -->|GEMINI_API as server secret| GEM[Gemini - default gemini-3.5-flash-lite]
  GEM -->|Structured JSON| EDGE
  EDGE -->|Recipe with optional serving count or HTTP error| CLIENT[features/recipes: schema and stock validation]
  CLIENT --> RESULT[/recipe or a clear error state in the modal]
```

- **The mobile app** owns the inventory locally and sends a snapshot only when the user taps Generate. It validates the response against this snapshot and the current stock before marking the recipe as cookable. Generation never changes the inventory.
- **The Edge Function** in `supabase/functions/generate-recipe/` is a small Deno/TypeScript layer (`index.ts`, `handler.ts`, `core.ts`) that validates the request and AI response, uses the server secret, and returns the contract below or a clear HTTP error. It cannot read the mobile app's SQLite directly.
- **Gemini** creates a recipe based only on the listed ingredients; the app and Edge Function are responsible for the availability check.
- No separate Java/Node server or cloud storage for the pantry is needed. The mobile app's routes are kept in `src/app/`, screens in `src/screens/`, and the recipe API/validation in `src/features/recipes/`.

## 3. API contract v1.2 — extended preferences

**Endpoint:** `POST /functions/v1/generate-recipe` with `Content-Type: application/json`. The endpoint's access protection is described in section 5.

### Request (`ingredients` + optional `preferences`)

```json
{
  "ingredients": [
    { "id": 1, "name": "Cooked rice", "quantity": 500, "unit": "g" },
    { "id": 2, "name": "Eggs", "quantity": 4, "unit": "qty" },
    { "id": 3, "name": "Onion", "quantity": 2, "unit": "qty" }
  ],
  "preferences": {
    "cravings": ["comforting"],
    "cuisines": ["swedish", "italian"],
    "maxCookingTime": 30,
    "servings": 2,
    "mealType": "dinner",
    "complexity": "simple"
  },
  "avoidTitles": ["Previously shown recipe name"]
}
```

The ingredient entries correspond to existing SQLite fields: a positive integer `id`, `name` (1–80 characters), a positive finite `quantity`, and `unit` (`g`, `ml`, or `qty`; the user interface displays `qty` as `st`). There is no fixed limit on the number of ingredients; the entire list is sent. The local and hosted functions have the same size limit of 256 KiB (UTF-8). Reject unknown top-level fields, duplicate IDs, disallowed units, and oversized requests.

The new client always sends the `preferences` object, even if it is empty. The following fields are optional:

- `cravings`: several of `comforting`, `fresh`, `hearty`, `light`, `indulgent`, `spicy`, `sweet`, `adventurous`. Empty list or omitted field = Surprise me.
- `cuisines`: several of `swedish`, `italian`, `french`, `greek`, `mexican`, `indian`, `thai`, `japanese`, `chinese`, `korean`, `middle-eastern`. `asian` is supported for older clients. Empty list or omitted field = all.
- `maxCookingTime`: integer 1–480 minutes; the app offers 15, 30, 45, 60, 90, 120, or no limit.
- `servings`: integer 1–12, default 1 in the new modal.
- `mealType`: `breakfast`, `brunch`, `lunch`, `dinner`, `snack`, `dessert`.
- `complexity`: `effortless`, `simple`, `moderate`, `challenging`.
- `avoidTitles`: optional list of 0–20 unique, previously shown recipe names (1–120 characters). The client sends its recipe history so that the AI prioritizes a different suggestion (#145). The field never affects stock or time requirements. If an older deployed function rejects the field, the client automatically retries without `avoidTitles`, so the app works even before the new function is deployed.

Maximum time and serving count are requirements. The other fields are preferences that the AI tries to satisfy without going outside the available stock. Unknown fields, duplicates, and invalid values are rejected.

**Backward compatibility:** v1.1 calls with only `cuisine`, `maxCookingTime`, and `servings` are normalized to the new internal contract, with the previously allowed values. Calls without `preferences` retain the v1.1 defaults (30 minutes, 2 servings, any cuisine). Both older forms receive four response fields. An explicitly empty object in v1.2, by contrast, means no extra requirements.

### Successful response (HTTP 200: four basic fields plus serving count when requested)

```json
{
  "title": "Pan-fried cooked rice with eggs and onion",
  "ingredients": [
    { "id": 1, "quantity": 200, "unit": "g" },
    { "id": 2, "quantity": 2, "unit": "qty" },
    { "id": 3, "quantity": 1, "unit": "qty" }
  ],
  "steps": [
    "Heat the already cooked rice in a frying pan.",
    "Add the finely chopped onion and stir-fry.",
    "Stir in the eggs and cook until set."
  ],
  "estimatedCookingTime": 20,
  "servings": 2
}
```

- `title`: the recipe's name, a non-empty string.
- `ingredients`: the ingredients used, with the `id` from the request, a positive `quantity`, and the same `unit` as in the inventory. The name is taken from the snapshot in the app — the AI does not need to recreate it. The implementation allows **only unique IDs**; duplicates are rejected rather than summed.
- `steps`: a non-empty list of clear, ordered cooking steps. Each step that uses an ingredient repeats the quantity and unit, e.g. "Fry 200 g of rice" (#135).
- `estimatedCookingTime`: estimated **total cooking time in minutes**, a positive integer that must not exceed `preferences.maxCookingTime` when preferences were sent.

- `servings`: required in the v1.2 response if a serving count was requested and must match the choice. All quantities refer to the whole recipe. Older v1.1 responses must not include this extra field.

**No `status`, `recipe` wrapper, or other metadata in a successful response.** The field names are the contract's exact spelling and must be used the same way in Supabase, the mobile app, tests, and the recipe screen.

### Errors (separate from a successful recipe)

When no reasonable recipe can be generated or the call fails, an HTTP error is returned; this is **not** a recipe with four empty fields.

```json
{
  "error": {
    "code": "NO_RECIPE",
    "message": "No recipe can be made with these ingredients and quantities."
  }
}
```

- `NO_RECIPE` (422): no valid recipe could be found with the available stock and any time/serving requirements; show a clear message.
- `INVALID_REQUEST` (400): empty/invalid ingredient list, duplicate ID, disallowed unit, invalid preferences, or malformed JSON.
- `REQUEST_TOO_LARGE` (413): the request is larger than 256 KiB.
- `RATE_LIMITED` (429): API quota or rate limit reached.
- `MODEL_UNAVAILABLE` (502/503), `MODEL_ERROR` (502), `INVALID_RECIPE` (502), `TIMEOUT` (504), and `INTERNAL_ERROR` (500): technical errors without exposing secrets or the provider's raw internal errors. `METHOD_NOT_ALLOWED` (405) is returned for methods other than POST/OPTIONS.
- Network errors can occur without an HTTP response and must be shown clearly in the app. The inventory must still work offline.

## 4. Recipe rules and validation

1. The prompt requires that **only submitted ingredients** are used. Water, salt, and cooking fat may be assumed to be available as staples without an inventory ID; other spices must be in the list. No implicit shopping list.
2. Request Gemini's **structured output / JSON Schema** for the basic fields and, where needed, the serving count. Still validate the result in the Edge Function and the mobile app: the model is not a source of truth for availability.
3. Every `ingredients[].id` must exist in the request's snapshot. The unit must match and the proposed quantity per unique ID must not exceed the available quantity; duplicate IDs are rejected. Any tolerances may only concern documented floating-point rounding, never an actual shortage.
4. Do not try to correct the model's recipe by automatically adding to or increasing stock rows. Reject an invalid result with `INVALID_RECIPE` or `NO_RECIPE` and show nothing as cookable.
5. If the inventory changes while the call is running, the mobile app checks against the current balance before showing the recipe. `toRecipeView` also hides rows without a snapshot name or with a quantity ≤ 0.
6. The recipe request is **read-only**: no ingredients are added, changed, or deducted; the result is not stored permanently in the MVP.
7. Maximum time and serving count are checked against the validated recipe response both on the server and in the app. The AI judges reasonable portion size; stock quantities and the declared serving count can be checked deterministically, but not the actual size of the meal. Preferences for cuisine, food mood, meal type, and difficulty must never override stock rules or explicit requirements.

[Google: Structured outputs](https://aistudio.google.com/docs/structured-output).

## 5. API key, security, and access

- Generate a project API key in [Google AI Studio](https://aistudio.google.com/api-keys). A real API call has been tested in the app and produces recipes. Continuously verify that the project has the correct free quota and access to the chosen model.
- **Important:** the code reads the key from `Deno.env.get("GEMINI_API")` in `core.ts`, not from `GEMINI_API_KEY` as earlier documentation stated. For local runs, an ignored env file is used (`supabase/.env` per `supabase/.env.example`). **Never** put the private key in Git or `EXPO_PUBLIC_*`.
- **Model choice:** the design prescribes `gemini-3.8-flash`, but the code defaults to `gemini-3.5-flash-lite`. Set the non-secret `GEMINI_MODEL=gemini-3.8-flash` in Supabase to run the design choice. `GEMINI_BACKUP_MODEL` enables an extra backup attempt when set.
- An app without login cannot secure a public function merely by sending a publicly embedded key. `verify_jwt = false` is **not** abuse protection. Before public deployment, require concrete request limits and server-side rate limiting/quotas, monitoring, and a deliberate access decision.
- For the sprint demo: start with a local or access-restricted test environment; do not expose an unprotected, cost-incurring endpoint. Never log full pantry payloads or API keys.
- See [Supabase Secrets](https://supabase.com/docs/guides/functions/secrets), [Securing Edge Functions](https://supabase.com/docs/guides/functions/auth), and [Rate limiting](https://supabase.com/docs/guides/functions/examples/rate-limiting).

## 6. Implementation order and acceptance

- [x] **#125 — Design decision:** model, limits, responsibilities, request/response, errors, and validation strategy documented and merged via #132.
- [x] **#127 — Model choice:** `gemini-3.8-flash` is the design choice; the code runs `gemini-3.5-flash-lite` by default and can set the primary/backup model via env.
- [x] **#127 — Account:** real calls with a server-stored key produce recipes in the app. Quota limits can change and are monitored in AI Studio.
- [x] **#128 — Code:** the Edge Function validates input/AI responses and handles 429, timeouts, and errors; the basic flow was deployed via #140, v1.1 was deployed 2026-11-30, and it is tested in CI.
- [x] **#126 — Code:** the mobile app reads the SQLite snapshot, calls the service, and shows loading, empty state, and errors in the modal.
- [x] **#129 / US-68 — Code:** `/recipe` presents the title, time, ingredients, and steps; merged via #150.
- [x] **US-05 / US-67 — Code:** the client re-reads the stock and rejects changed/insufficient quantities; generation never writes to SQLite. Covered by `generate.test.ts`, `view-model.test.ts`, and contract tests.
- [x] **#29 / US-26 — Code:** the modal offers multiple selectable cuisines/food styles, and the choice is sent to Gemini. The basic version was merged via #151.
- [x] **#30 / US-27 — Code on branch:** maximum time is selected before generation, and recipes with a longer time are rejected by both the Edge Function and the client.
- [x] **#31 / US-28 — Code:** the serving count is selected before generation, shown on the recipe screen, and never missing from the call.
- [x] **#28 / #145 — Code:** `/recipe` offers a new suggestion with the same preferences, and the history is sent as `avoidTitles` so that the AI prioritizes a different recipe.
- [x] **#135 — Code:** the prompt requires quantity and unit in every step, and cooking mode shows an ingredient row with quantities so the user does not have to scroll.
- [ ] **#147 — Prompt:** the role of an experienced chef, realistic proportions, and clear doneness signals have been added to the prompt, but the effect must be verified manually against real Gemini.

**Status:** v1.1 merged via #151; v1.2 is on the feature branch and needs deployment. #28, #135, and #145 are in the working tree; #147 has an improved prompt but has not been evaluated. CI and manual verification are followed up in the PR.

## Running the recipe flow

**Hosted (normal mode):** copy `mobile/.env.example` to `mobile/.env` and set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`. The client builds the URL `/functions/v1/generate-recipe` itself; alternatively, the full URL can be set with `EXPO_PUBLIC_GENERATE_RECIPE_URL`. Restart Expo, add ingredients, open the **Generate Recipe** tab, choose cuisine/style, maximum time, and servings, then tap **Generate recipe**. A successful result is shown on `/recipe` with the choices summarized.

Deploy changes to the Edge Function from the **repository root** with `npx supabase functions deploy generate-recipe --no-verify-jwt`. If the project is not linked, first run `npx supabase link --project-ref <PROJECT_REF>` from the root. Running the commands in `mobile/` creates a misplaced `mobile/supabase/.temp/linked-project.json`; remove that folder and link again from the root. The existing `GEMINI_API` secret is retained.

**Local demo (optional):** copy `supabase/.env.example` to `supabase/.env`, fill in `GEMINI_API`, and run from the repository root:

```sh
RECIPE_LOCAL_DEMO=1 deno run \
  --env-file=supabase/.env \
  --allow-env=RECIPE_LOCAL_DEMO,DENO_DEPLOYMENT_ID,GEMINI_API,GEMINI_MODEL,GEMINI_BACKUP_MODEL \
  --allow-net=127.0.0.1:8787,generativelanguage.googleapis.com \
  supabase/functions/generate-recipe/local-demo.ts
```

`local-demo.ts` calls `handle()` from `handler.ts` and listens on port 8787. `handler.ts` requires `RECIPE_LOCAL_DEMO=1`, a loopback origin, and the absence of `DENO_DEPLOYMENT_ID`; the hosted `index.ts` fails closed with 403. Set `EXPO_PUBLIC_GENERATE_RECIPE_URL=http://127.0.0.1:8787/functions/v1/generate-recipe` in `mobile/.env` and restart Expo. The Android emulator needs `adb reverse tcp:8787 tcp:8787`. Never use a tunnel/public proxy for the local demo.

Install Deno 2 to run the Edge Function tests:

```sh
deno test --allow-env=RECIPE_LOCAL_DEMO,DENO_DEPLOYMENT_ID supabase/functions/generate-recipe
```

The Gemini key is used only on the server (`GEMINI_API`, see section 5). Before broad publication, access protection and quota limiting are needed (#138).

`generateFromInventory` returns a `RecipeResult` with `recipe` (the basic fields and possibly a serving count), `snapshot` (name per ingredient ID), and the selected `preferences`. The result is held in `RecipeProvider` and shown on `/recipe`. The service re-reads the stock before display and never writes to SQLite.

**Last updated:** 2026-11-30.
