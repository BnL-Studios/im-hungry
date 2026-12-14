# I'm Hungry! — mobile app

The Expo/React Native application for [I'm Hungry!](../README.md). The pantry is stored locally in SQLite with Drizzle ORM; recipe generation uses a Supabase Edge Function that keeps the Gemini key on the server.

## Local setup

Prerequisites: Node.js 22 or later and npm, plus an iOS simulator, Android emulator or physical device. Node 22+ is required by the migration test, which uses `node:sqlite`.

```bash
cd mobile
npm ci
cp .env.example .env
npx expo start
```

Use `npm run web` for the browser build. A development build may be needed when native modules are added. The project uses [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/) and [Expo Router](https://docs.expo.dev/router/introduction/).

### Environment variables

| Variable | Purpose |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL. `/functions/v1/generate-recipe` is derived from it. |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Public anon key for the endpoint. |
| `EXPO_PUBLIC_GENERATE_RECIPE_URL` | Optional full URL override, e.g. `http://127.0.0.1:8787/functions/v1/generate-recipe` for the local demo. |

Private keys must never be placed in `EXPO_PUBLIC_*`. The Edge Function reads `GEMINI_API` from its own secrets; see [AI integration](../docs/ai-integration.md).

## Structure

```text
src/
  app/                         # Routes (Expo Router)
    _layout.tsx                # Root Stack + DatabaseProvider + RecipeProvider
    add-ingredient.tsx         # Modal route
    edit-ingredient.tsx        # Modal route
    generate-recipe.tsx        # Thin modal route
    recipe.tsx                 # Thin recipe route
    (tabs)/
      _layout.tsx              # Home + Generate Recipe + Pantry
      index.tsx                # Home: greeting and getting started
      generate.tsx             # Web fallback to the modal
      ingredients/index.tsx    # Thin route to IngredientsScreen
  screens/                     # Screen components
  features/
    inventory/                 # Units, scales, validation, repository + tests
    recipes/                   # Generation, context, view model + tests
  db/                          # Drizzle schema, client and provider
drizzle/                       # Generated SQL migrations and metadata
```

Routes in `src/app/` stay thin and import screens and logic from `src/screens/` and `src/features/`. All non-route code lives outside `src/app/`.

## Architecture

- **UI and navigation:** Expo Router with three tabs — Home, Generate Recipe and Pantry. Modal routes handle add/edit and recipe generation; a successful generation navigates to `/recipe`. The app is locked to light mode (`userInterfaceStyle: "light"`).
- **Pantry:** SQLite via `expo-sqlite` and Drizzle ORM. `useInventoryItems` runs a live query against `inventory_items`, so the list updates automatically after inserts, updates and deletes.
- **Add and edit:** `parseIngredientInput` and `parseQuantityInput` validate form input; scale factors are converted to base units before `useAddIngredient` / `useUpdateIngredient` write to the database.
- **Delete:** confirmed through `useRemoveIngredient` (`Alert.alert` on native, `window.confirm` on web).
- **Migrations:** Drizzle Kit-generated files in `drizzle/`, executed at startup before any query. Do not edit existing SQL files or snapshots — generate a new migration instead.
- **Recipes:** the client validates preferences, sends the full pantry snapshot and re-checks the response against both the snapshot and the current stock. See the [v1.2 contract](../docs/ai-integration.md).

## Adding an ingredient

1. Open the **Pantry** tab.
2. Tap **Add ingredient** to open the `/add-ingredient` modal.
3. Enter a name and a quantity; choose a unit and scale.
4. `parseIngredientInput` validates the input and converts the scale to a base unit (`g`, `ml` or `pc`).
5. `useAddIngredient` writes through Drizzle to SQLite.
6. The live query refreshes the list and the modal closes.

## Database and migrations

The schema in `src/db/schema.ts` defines one table, `inventory_items`, with `CHECK` constraints for positive quantity and allowed units. After a schema change:

```bash
npx drizzle-kit generate
```

Commit the generated migration together with the schema change. Two migrations exist: `0000_freezing_rick_jones.sql` (table) and `0001_woozy_the_order.sql` (checks, preserving existing rows).

## Commands

```bash
npm ci                    # install from the lockfile
npx expo start            # development server
npm test                  # Vitest
npx tsc --noEmit          # typecheck
npm run lint              # ESLint via expo lint
npx expo-doctor           # dependency and config diagnostics
npx expo install --check  # check SDK-compatible versions
```

## Tests

Vitest covers validation, scales, units, real SQL migrations, the recipe client and the recipe view model — 9 files / 61 tests. CI also runs `deno test` for the Edge Function. Never place secret API keys in Expo environment variables that are bundled into the app, especially `EXPO_PUBLIC_*`.

Last updated: 2026-12-14 (English standardization and legacy cleanup).
