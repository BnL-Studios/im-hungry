# Architecture — local database and implemented AI gateway

**Status (2026-12-03):** The data layer, pantry UI, and basic flow are merged. Cuisine/maximum time/servings were merged via #151; `feature/extended-recipe-preferences` extends the contract to v1.2. A new deployment and manual verification remain. #28, #135, and #145 are implemented in the working tree; #147 has a sharpened prompt that requires manual AI verification. #138 is still outstanding.

## Overview

```
flowchart TD
  subgraph Phone[User's phone]
    UI[Expo / React Native]
    S[Screens: IngredientsScreen + Add/EditIngredientScreen]
    V[features/inventory: scales, validation, and units]
    R[Repository and useLiveQuery]
    DB[(SQLite on device)]
    UI --> S
    S --> V
    S --> R
    V --> R
    R --> DB
    DB -->|"change event"| R
  end
  S -->|"HTTPS: ingredients + optional preferences"| Edge[Supabase Edge Function - Deno/TypeScript]
  Edge -->|"GEMINI_API as server secret"| AI[Gemini - default gemini-3.5-flash-lite]
  AI -->|"structured recipe"| Edge
  Edge -->|"validated recipe"| Recipe[/recipe]
```

The basic flow is tested with v1.1. The v1.2 extension must be deployed and verified. Model choice and abuse protection (#138) remain.

**Two distinct responsibilities:** SQLite stores *data on the phone*. Supabase is used **only** to run an Edge Function that securely calls the AI; no Supabase PostgreSQL database is required for the MVP.

## 1. The pantry: fully local

Implemented in sprints 1–2:

- The inventory is stored per app installation with `expo-sqlite` in the database `imhungry.db`.
- Drizzle ORM sits behind `features/inventory/repository.ts`. The screens contain no SQL.
- `IngredientsScreen` reads via `useInventoryItems` (`useLiveQuery`). The list updates automatically when `inventory_items` changes and shows loading, empty state, and errors.
- `AddIngredientScreen` uses a numeric keyboard, a scale selector (`scales.ts`), and `parseIngredientInput`. Scales are converted with floating-point rounding to the base units g/ml/st before `useAddIngredient` saves. The form opens as a modal from the **Ingredients** tab.
- `EditIngredientScreen` opens as a modal via `/edit-ingredient?id=<id>`, validates with `parseQuantityInput`, and writes with `useUpdateIngredient`.
- `IngredientsScreen` removes ingredients via `useRemoveIngredient` after confirmation (`Alert.alert` on native, `window.confirm` on web).
- The app is locked to light mode (`userInterfaceStyle: "light"`) and uses Fresh Kitchen tokens in `mobile/src/theme.ts` (cream, lime, forest, Fredoka) throughout the flow.
- SQLite constraints protect stored values even if TypeScript validation misses them: `quantity > 0` and `unit in ('g', 'ml', 'qty')`.
- Drizzle Kit creates reviewed, version-controlled migrations that run at app startup before database queries are executed.
- Two migrations exist: `0000_freezing_rick_jones.sql` creates the table and `0001_woozy_the_order.sql` adds the `CHECK` constraints and preserves existing rows.
- The inventory works without internet. There is **no** automatic backup, account sync, or transfer between phones.

**Not yet implemented:** abuse protection (#138). A new recipe suggestion with preserved preferences (#28), quantities in steps (#135), and avoidance of repeated suggestions (#145) are in the working tree and require manual verification. #147 has a sharpened prompt but has not been evaluated against real Gemini.

## 2. Recipe request: implemented and deployed

**Decision 2026-11-19, extended 2026-12-02:** The model choice is unchanged. API v1.2 sends `ingredients` and optional fields in `preferences` for food mood, cuisine, maximum time, servings, meal type, and difficulty. The recipe response has four basic fields and, with the new serving selection, `servings`. See [the AI integration design](ai-integration.md). The flow works as follows:

1. The user taps the **Generate Recipe** tab, which opens the `/generate-recipe` modal with six recipe settings.
2. The mobile app fetches a **snapshot** from local SQLite. The ingredient list (ID, name, quantity, and base unit) and the validated preferences are sent over HTTPS.
3. The Supabase Edge Function (Deno/TypeScript) validates input, restricts allowed fields and reasonable size, and calls the AI provider with an API key from a server-stored secret.
4. The function validates the structure of the AI response and basic recipe constraints. It returns a JSON result or a clear error (e.g. timeout, service unavailable, quota reached).
5. The app validates that suggested ingredients refer to **existing inventory IDs with correct base units and available quantities per unique ID**, first against the snapshot and then against the current stock if anything has changed. Duplicate IDs are rejected. If the recipe is invalid, a clear error/alternative view is shown. Nothing is automatically deducted from the stock.

**Limitation:** the Edge Function has no direct visibility into SQLite and therefore **cannot independently verify the phone's actual balance**. It can validate against the submitted list. The app is responsible for checking against the stock on the device and any change since the request was made.

## 3. Security and abuse protection

- **Never:** put a private Gemini/OpenAI key in React Native code, Git, the app package, or `EXPO_PUBLIC_*`.
- **Server secrets:** store the AI key via Supabase's Edge Function secrets management.
- **No login in the MVP:** the function is currently deployed and callable without user authentication. A public/`verify_jwt = false` configuration is **not** abuse protection; #138 (auth, rate limiting, monitoring) is open. Limit exposure until the protections are in place. A public/anon key in the app is not a secret.
- **Input validation:** no fixed limit on the number of ingredients. Limit the total request size to 256 KiB, validate names, quantities, units, and all preferences. Reject unknown fields and free text.
- **Response:** validate against [contract v1.2](ai-integration.md). Check ID, unit, quantity, maximum time, and requested serving count; the AI is responsible for reasonable portion sizes.
- **Data minimization:** do not send identity, device ID, or other personal data for the recipe request when it is not needed.
- **Offline errors:** show clearly when the AI function cannot be reached. The pantry must continue to work.

## 4. Folder structure

```text
mobile/
  src/
    app/                       # Expo Router: routes only
      _layout.tsx              # Root stack + DatabaseProvider + RecipeProvider
      add-ingredient.tsx       # Modal route
      edit-ingredient.tsx      # Modal route
      generate-recipe.tsx      # Thin modal route
      recipe.tsx               # Thin recipe route
      (tabs)/
        _layout.tsx            # Home + Generate Recipe + Ingredients
        index.tsx              # Home: Im hungry + instructions
        generate.tsx           # Web fallback to the modal
        ingredients/index.tsx  # Thin route
    screens/                   # Screen components
      IngredientsScreen.tsx
      AddIngredientScreen.tsx
      EditIngredientScreen.tsx
      GenerateRecipeModalScreen.tsx
      RecipePreferencesForm.tsx
      GeneratedRecipeScreen.tsx
    features/
      inventory/               # Units, scales, validation, repository, 4 tests
      recipes/                 # generate, preferences, context, view-model, 2 tests
    db/
      client.ts                # Memoized Drizzle instance (useDatabase)
      provider.tsx             # SQLiteProvider + migrations at startup
      schema.ts                # Drizzle schema (source of truth)
  drizzle/                     # Generated SQL migrations and metadata
shared/recipe-contract.ts      # API contract v1.2, shared with the server
supabase/functions/
  generate-recipe/             # Deployed Deno function: index.ts, handler.ts, core.ts, tests
```

Routes in `src/app/` are kept thin: they import screens from `src/screens/` and domain logic from `src/features/`. `db/` contains everything related to the database, so screens and features avoid SQL. `features/inventory/` holds the shared data layer for the pantry, `features/recipes/` the recipe calls, context, and display logic, and `shared/` the contract used by both the mobile app and the Edge Function.

## 5. Technical verification

**Implemented:**

- List, empty state, and error view are implemented against local SQLite.
- Adding, changing quantity, and confirmed removal are implemented with shared validation and repository hooks.
- Scales are converted and rounded to base units.
- The recipe flow has a modal with preference choices, loading/errors, snapshot, and a re-check against the stock; `/recipe` shows the recipe and the choices, including the confirmed serving count.

**Automatically verified:**

- Invalid quantity/unit is stopped by validation and SQLite `CHECK` constraints; scales and floating-point rounding are covered by dedicated tests.
- Migration from an empty installation and from the previous database version preserves existing data.
- The recipe contract, preference validation, maximum time, duplicate rejection, stock checks, and display filtering are covered by `generate.test.ts`, `view-model.test.ts`, and Edge Function tests.
- Six Vitest test files / 44 tests. CI runs lint, type checking, Vitest, and `deno test`.

**Manually verified in the session:**

- Recipe generation with a real Gemini key has been tested with v1.1; v1.2 needs to be deployed and verified.

**To check during PR review:**

- That the list updates immediately after saving and that the data persists after an app restart.
- That the flow works on both native and web, including modal dismissal and keyboard behavior.
- That GitHub Actions is green on the updated branch and that no secrets appear in built code or Git.
- That the flow works with network errors and changed balances.

## Decisions and external references

- The decision record, decisions 03, 06–07 · [AI integration design and API contract](ai-integration.md) (#125).
- [Database schema](database-schema.md) · [DBML source](database-schema.dbml).
- [Expo SQLite](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/) · [Drizzle / Expo SQLite](https://orm.drizzle.team/docs/sqlite/connect-expo-sqlite) · [Supabase Edge Functions](https://supabase.com/docs/guides/functions).

**Last updated:** 2026-12-02 (v1.2 on the feature branch; deployment remains).
