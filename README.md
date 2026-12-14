# I'm Hungry!

**From ingredients to dinner.** I'm Hungry! is a mobile app that helps home cooks see what they already have and get one AI-generated recipe suggestion based on the available ingredients and quantities.

The pantry lives entirely on the device via SQLite and Drizzle ORM and works offline. Recipe generation goes through a small Supabase Edge Function so the Gemini API key never reaches the app. The codebase is written in English and prepared for future multi-language (i18n) support.

> **Status:** Expo SDK 58, TypeScript and Expo Router. The pantry flow and the v1.2 recipe contract are implemented. The public recipe endpoint still needs authentication, rate limiting and monitoring before broad commercial deployment.

## Product scope

| Capability | Details |
|---|---|
| Pantry | View, add, correct and remove ingredients with quantity and unit. Scales are converted to base units (`g`, `ml` or `pc`, internally `qty`). |
| Recipe suggestion | Send a snapshot of the pantry plus optional preferences over HTTPS and receive one validated recipe. |
| Result and errors | Show title, time, ingredients with amounts and steps, or a clear error/empty state. |
| Offline behaviour | Pantry CRUD works offline; recipe generation requires a network connection. |

Out of scope: accounts, cloud sync, favourites, recipe history, automatic stock deduction, shopping lists and barcode scanning.

## Architecture

```mermaid
flowchart LR
  U[User] --> M[Mobile app - Expo Router]
  M --> S[(SQLite on device)]
  M -->|HTTPS: ingredients + preferences| E[Supabase Edge Function]
  E --> G[Gemini]
  E -->|validated JSON| M
```

- **Mobile app:** Expo Router routes in `mobile/src/app/`, screens in `mobile/src/screens/`, domain logic in `mobile/src/features/` and Drizzle schema/database provider in `mobile/src/db/`.
- **Pantry:** local SQLite database, read live with Drizzle `useLiveQuery`. Writes go through repository hooks. Migrations in `mobile/drizzle/` run at startup.
- **Recipe gateway:** the Edge Function validates the request and the AI response against `shared/recipe-contract.ts`, then returns the contract fields `title`, `ingredients`, `steps`, `estimatedCookingTime` and optionally `servings`.
- **Responsibility split:** the app re-checks suggested amounts against both the snapshot and the current pantry before displaying a recipe. The Edge Function cannot read the device database and never writes to it.

See [Architecture](docs/architecture.md), [AI integration](docs/ai-integration.md) and [Database schema](docs/database-schema.md).

## Technology

| Area | Choice |
|---|---|
| App | Expo SDK 58, React Native, TypeScript, Expo Router |
| Local storage | `expo-sqlite` + Drizzle ORM with versioned SQL migrations |
| Recipe gateway | Supabase Edge Function (Deno/TypeScript) |
| AI model | `gemini-3.5-flash-lite` by default; `GEMINI_MODEL` can select `gemini-3.8-flash` |
| CI | GitHub Actions (mobile, Edge Function, Supabase preview) |
| Build and release | EAS Build / EAS Update / EAS Submit |

## Getting started

Prerequisites: Git, Node.js 22 or later with npm, and an iOS simulator, Android emulator or physical device with Expo installed. Node 22+ is required by the migration test, which uses `node:sqlite`.

```bash
cd mobile
npm ci
cp .env.example .env
npx expo start
```

Choose a simulator, emulator or device in the Expo terminal. A development build may be needed once native modules are added.

### Environment variables

| Variable | Location | Purpose |
|---|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | `mobile/.env` | Supabase project URL; the recipe endpoint path is derived from it. |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | `mobile/.env` | Public anon key for the endpoint. |
| `EXPO_PUBLIC_GENERATE_RECIPE_URL` | `mobile/.env` | Optional full override of the function URL, e.g. the local demo at `http://127.0.0.1:8787/functions/v1/generate-recipe`. |
| `GEMINI_API` | `supabase/.env` (server only) | Private Gemini key read by the Edge Function. Never use `EXPO_PUBLIC_*`. |
| `GEMINI_MODEL`, `GEMINI_BACKUP_MODEL` | Supabase secrets | Optional model selection. |

Copy `supabase/.env.example` to `supabase/.env` for local Edge Function work. Keep both `.env` files out of Git.

## Testing

```bash
cd mobile
npx tsc --noEmit
npm run lint
npm test                  # Vitest: 9 test files / 61 tests

cd ../supabase/functions/generate-recipe
deno test                 # Deno 2
```

CI runs the same checks on pull requests and pushes to `main`; see [ci.yml](.github/workflows/ci.yml). CI checks are named **Mobile (Node 22)**, **Recipe Edge Function** and **Supabase Preview**.

## Project structure

```text
mobile/
  src/app/                # Expo Router routes (screens are thin)
  src/screens/            # Screen components
  src/features/           # Inventory and recipe domain logic + tests
  src/db/                 # Drizzle schema, client and provider
  drizzle/                # Versioned SQL migrations and snapshots (do not edit manually)
shared/recipe-contract.ts # API contract shared by app and Edge Function
supabase/functions/generate-recipe/
  index.ts, handler.ts, core.ts, local-demo.ts, *_test.ts
docs/                     # Technical documentation
.github/workflows/ci.yml  # CI workflow
```

Non-route code belongs outside `mobile/src/app/`. Native folders (`ios/`, `android/`) are generated by Continuous Native Generation and are not committed.

## Deployment readiness

- Build and ship with EAS: `npx eas-cli@latest build`, `npx eas-cli@latest submit` and `npx eas-cli@latest update`.
- Deploy the Edge Function from the **repository root**: `npx supabase functions deploy generate-recipe --no-verify-jwt`.
- Before public release, add authentication or request limits, server-side rate limiting/quotas and monitoring for the recipe endpoint. `verify_jwt = false` is not abuse protection.
- Log neither full pantry payloads nor API keys.

## Documentation

| Document | Purpose |
|---|---|
| [Architecture](docs/architecture.md) | Responsibilities, data flows, AI gateway and security |
| [AI integration](docs/ai-integration.md) | Model choice, API contract, validation, errors and local demo |
| [Database schema](docs/database-schema.md) · [DBML source](docs/database-schema.dbml) | Local SQLite model |
| [UI/UX design](docs/ui-ux-design.md) | Brand, Bob Le Chef, illustration language and design system |
| [Mobile app README](mobile/README.md) | Local setup and architecture details for `mobile/` |

Last updated: 2026-12-14 (English standardization and legacy cleanup).
