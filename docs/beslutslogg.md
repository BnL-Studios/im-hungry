# Decision Log

Documentation of important product and technical decisions for **I'm Hungry!**. Each decision describes the background, alternatives considered, rationale and consequences.

> **Current (2026-11-30):** We use local Expo SQLite + Drizzle ORM for the inventory and a Supabase Edge Function for AI. Spring Boot/PostgreSQL are replaced technology choices. The pantry has been merged via #122/#130/#141; the recipe flow with `/generate-recipe` and `/recipe` has been merged via #150. On the branch `feature/us-26-27-28-recipe-preferences`, validated preferences for #29–#31 are also sent. The updated v1.1 function is deployed and recipe generation works in the app; the preference selections are test-verified but not separately manually verified. Six Vitest test files / 36 tests are green locally. #135/#138 remain. Historical decisions are kept below.

## Overview

| Nr | Decision | Date | Status |
|:--:|---|---|---|
| **01** | [App idea and MVP](#beslut-01) | 2026-10-27 | **Current** |
| **02** | [Previous tech stack](#beslut-02) | 2026-10-27 | **Replaced by 06** |
| **03** | [AI provider: Gemini Flash](#beslut-03) | 2026-10-27 | **Current; model chosen, integration deployed and real call verified** |
| **04** | [Database provider: Supabase](#beslut-04) | 2026-10-27 | **Replaced by 06** (Edge Function per 07) |
| **05** | [Development workflow: Trunk-Based Development](#beslut-05) | 2026-10-27 | **Current** |
| **06** | [Local mobile architecture: Expo, SQLite and Drizzle](#beslut-06) | 2026-11-02 | **Current** |
| **07** | [AI gateway: Supabase Edge Function](#beslut-07) | 2026-11-02 | **Current; implemented and deployed** |
| **08** | [Visual identity and UI/UX](#beslut-08) | 2026-12-03 | **Current; joint decision by Benjamin and Leo** |
| **09** | [Design system: typography, colors and components](#beslut-09) | 2026-12-03 | **Current; not implemented** |

---

<a id="beslut-01"></a>
## 01 — App idea and MVP

**Date:** 2026-10-27 · **Status:** Current

> **Decision**
> We are building an everyday app where the user keeps track of the food and ingredients they have at home. Based on what is in the fridge and pantry, an AI generates a recipe suggestion.

### Background

We needed to agree on what type of app we were building and what would be included in the first version (MVP) before setting up the project and choosing the technology.

### Alternatives considered

- **Option A:** Recipe app with search and saved favorites.
- **Option B:** Shopping list app with household sharing.
- **Option C (chosen):** Everyday app for keeping track of food and ingredients at home, using AI to suggest recipes based on what is in the fridge and pantry.

### Rationale

We chose option C because it solves a real problem: you don't know what to cook and end up throwing food away unnecessarily. The AI part is what makes the app unique compared to a regular recipe app, and it ties inventory tracking to a concrete value for the user. Options A and B were ruled out because they already exist as ready-made apps and don't provide the same connection between what you have at home and a concrete recipe.

### Consequences

**The MVP includes:**

- Register, view, edit and delete ingredients with quantity and unit.
- An AI recipe suggestion that takes **the ingredient list and optional simple preferences** as input and returns a recipe title, ingredients used, preparation steps and estimated time in minutes.
- Clear error and empty states when a valid recipe cannot be obtained.

**Outside the MVP:** food mood (US-06; previously planned for the MVP), login/accounts, household sharing, cloud sync, shopping list, nutrition calculation, barcode scanning, favorites, recipe history and automatic deductions. These are in the backlog.

**Status 2026-11-25:** The entire pantry flow has been merged (#122, #130, #141). Recipe integration is implemented and deployed (#140–#142); on the feature branch the **Generate Recipe** tab opens the `/generate-recipe` modal and the result is shown on `/recipe`. A real call with the team key produces a recipe in the app. The code on the branch is awaiting PR/merge for #143/#129; food mood has been moved to after the MVP per the 2026-11-19 simplification.

---

<a id="beslut-02"></a>
## 02 — Previous tech stack: React Native, Spring Boot and PostgreSQL

**Date:** 2026-10-27 · **Status:** Replaced by [decision 06](#beslut-06)

> **Historical description:** The section below shows previous choices; see decision 06 for the current technology choice.

> **Decision**
> React Native in the frontend, Spring Boot in the backend and PostgreSQL as the database. PostgreSQL is hosted via **Supabase** according to [decision 04](#beslut-04).

### Background

We needed to choose the technology before setting up the project. The app should work as a mobile everyday app and have both food storage and AI-generated recipes.

### Alternatives considered

- **Option A:** React + Node/Express + PostgreSQL (web first).
- **Option B:** Flutter + Firebase.
- **Option C (chosen at the time):** React Native, Spring Boot and PostgreSQL.

### Rationale

React Native provides a native mobile app for both iOS and Android with a single codebase, which suits an app used in the kitchen and in the store. Spring Boot provides a stable backend with good support for REST APIs and integration with the AI service. PostgreSQL fits the data model with food, locations and recipes and has good support in Spring Boot via JPA. Firebase was ruled out because we didn't want to lock ourselves into a single vendor.

### Consequences

- The frontend (TypeScript) and backend (Java) are different languages, so the API contract needs to be kept clear.
- The team needed to learn Spring Boot and PostgreSQL.
- A shared PostgreSQL environment needed to be set up.

**Why the decision was replaced:** For the MVP's small local pantry, the extra backend and database hosting did not provide proportional benefit. The Spring Boot code was removed in PR #104.

---

<a id="beslut-03"></a>
## 03 — AI provider: Gemini Flash

**Date:** 2026-10-27 · **Updated:** 2026-11-25 · **Status:** Current for the AI choice; the integration is built and real calls are tested, the model choice can be controlled via env · **Replaces:** earlier DeepSeek idea

> **Decision**
> We use **Google Gemini 3.8 Flash** (API ID `gemini-3.8-flash`) as the design choice for recipe generation. The fallback for manual evaluation is **Gemini 3.5 Flash-Lite** (`gemini-3.5-flash-lite`), which is also the code default. Set `GEMINI_MODEL=gemini-3.8-flash` on the server to run the design choice.

### Background

The app's core function is to generate recipe suggestions based on the food at home. We needed to choose an AI provider and model before building the backend integration. After first looking at DeepSeek, we settled on Gemini.

### Alternatives considered

- DeepSeek (open source, but the API is billed per token).
- OpenAI (GPT).
- Anthropic (Claude).
- Google Gemini Flash (**chosen**, exact model `gemini-3.8-flash`; fallback `gemini-3.5-flash-lite`).
- Our own local model via e.g. Ollama.

### Rationale

Gemini 3.8 Flash has structured JSON responses and text input/output listed as free on the Gemini API Free Tier (checked 2026-11-19). We prioritize a stable Flash model with sufficient ability to follow inventory and quantity requirements over a heavier paid model. Gemini 3.5 Flash-Lite can be tested with the same contract in case of quota or capacity issues. **This is a provider and model recommendation based on official terms, not a verified API subscription or guaranteed availability in our project.** Exact rate limits and access must be checked with the team's own API key. See [the AI integration design](ai-integration.md).

### Consequences

- **API key:** the code reads `Deno.env.get("GEMINI_API")` (previously documented as `GEMINI_API_KEY`). The key is stored in the Edge Function's secret management, never in the React Native app, Git or `EXPO_PUBLIC_*`. Real calls with the team's key produce recipes in the app; quota and model access are followed up in AI Studio.
- **Free-tier limitations:** The free tier is rate-limited and account-dependent. Exact RPM/TPM/RPD figures are shown per project in Google AI Studio's rate-limit console. Handle 429 responses, bounded retries and quota exhaustion; no billing is enabled without a new decision.
- **Data usage:** On the free tier, Google may use prompts and responses to improve its products. We therefore do **not** send sensitive personal data – only food lists. If more capacity or data protection is needed, we move the project to a paid tier.
- **Replaceable AI service:** The AI call is placed behind the Edge Function so we can switch model or provider without touching the mobile app.
- **Contract:** The request and response are specified in [the AI integration design](ai-integration.md) (#125), including inventory ID, quantity checks and errors.
- **Status (2026-11-25):** Model and design chosen; the Edge Function is implemented and deployed. The secret is named `GEMINI_API`, the code defaults to `gemini-3.5-flash-lite`, and a real call has been tested in the app. Sources: [model card](https://aistudio.google.com/docs/models/gemini-3.8-flash), [rate limits](https://aistudio.google.com/docs/rate-limits), [pricing](https://aistudio.google.com/docs/pricing) and [terms](https://ai.google.dev/gemini-api/terms).

---

<a id="beslut-04"></a>
## 04 — Database provider: Supabase

**Date:** 2026-10-27 · **Status:** Replaced by [decision 06](#beslut-06)

> **Historical description:** Supabase is no longer used as the inventory database. The Supabase Edge Function is used, however, according to decision 07. · **Related:** [Decision 02 – Tech stack](#beslut-02)

> **Decision**
> We use **Supabase as the provider for our PostgreSQL database**. PostgreSQL is still the database technology and Spring Boot is still the app's backend.

### Background

We had chosen PostgreSQL in the tech stack but also needed to decide where the database would run and how the team would access a shared development environment.

### Alternatives

- Host PostgreSQL ourselves, locally or on our own server.
- Use another managed PostgreSQL service.
- **Use Supabase as a managed PostgreSQL provider (chosen).**

### Rationale

Supabase provides a managed PostgreSQL environment and reduces the need to set up and maintain the database server. This makes it easier for a two-person team to focus on the application's features.

### Consequences

- **Architecture:** React Native would communicate with the Spring Boot backend's API, which reads and modifies data in PostgreSQL via Supabase.
- **Configuration and security:** The database credentials and connection information are kept out of version control.
- **Database schema:** We document tables and relationships in `docs/database-schema.md` and keep the DBML source.
- **Scope:** Supabase Auth, Storage and direct access from the mobile app require separate decisions.

**Why the decision was replaced:** The inventory does not need a cloud database in the MVP; it is stored locally in SQLite according to decision 06. Supabase is kept only as the host for the Edge Function according to decision 07.

---

<a id="beslut-05"></a>
## 05 — Development workflow: Trunk-Based Development

**Date:** 2026-10-27 · **Status:** Current

> **Decision**
> We follow **Trunk-Based Development (TBD)** with `main` as the shared main branch. We work in small, short-lived branches and integrate changes regularly via pull requests. **Squash and merge is the standard.**

### Background

We are two developers building the same application during a Scrum course. We need a simple Git workflow that facilitates code review and continuous integration without changes accumulating in long-lived branches.

### Alternatives

- GitFlow with separate, more long-lived `develop` and release branches.
- Working directly on `main` without pull request review.
- **Trunk-Based Development with small, short-lived branches and pull requests (chosen).**

### Rationale

Frequent integrations and smaller changes reduce the risk of large merge conflicts and make it easier to review each other's code. This suits a small team that needs to show working results in every sprint.

### Consequences

- **Main branch:** `main` is our trunk and must be kept in a working state. We do not use a long-lived `develop` branch.
- **Branches:** Each bounded change is made on a short-lived branch based on the current `main`. We pull changes from `main` regularly.
- **Pull requests:** We open small pull requests and let the other team member review before merging. According to the group contract, we review within 24 hours and do not merge our own PR. Branch protection on `main` should require at least one approval.
- **Merge strategy:** **Squash and merge** is the standard so that a PR becomes a single coherent commit on `main`.
- **Integration:** Completed, reviewed changes are merged back into `main` as soon as possible.
- **Work in progress:** Larger features are split into smaller, safe deliveries. Features not yet ready to be exposed are kept disabled or isolated.
- **Quality:** Every merge must meet the team's Definition of Done and relevant CI checks.

---

<a id="beslut-06"></a>
## 06 — Local mobile architecture: Expo, SQLite and Drizzle ORM

**Date:** 2026-11-02 · **Status:** Current · **Replaces:** [02](#beslut-02) and [04](#beslut-04)

> **Decision**
> React Native + Expo + TypeScript is used for the mobile app. The pantry is stored **locally in Expo SQLite** and database access is handled with **Drizzle ORM**. Drizzle Kit generates migration files that are version-controlled and applied in the app.

### Background

The previous Spring Boot/PostgreSQL stack's extra hosting and API layer did not provide proportional benefit for the MVP's small local pantry.

### Alternatives considered

- Keep Spring Boot and Supabase PostgreSQL.
- Expo SQLite with hand-written SQL and custom migration handling.
- **Expo SQLite with Drizzle ORM and Drizzle Kit (chosen).**

### Rationale

Local inventory operations must work without internet. Drizzle provides a unified TypeScript schema, typed queries and a clear migration process, while SQLite handles actual storage and transactions.

### Consequences

- UI calls go through business operations to repositories/Drizzle, not directly via SQL in components. This is implemented in `features/inventory/`.
- There is one SQLite database per app installation; no account sync or automatic reset in the MVP.
- The schema and migrations are the technical source of truth. [The database schema](database-schema.md) is implemented, not a draft.
- Validate quantity and unit both in code and with SQLite constraints. Test migration from an existing database without data loss.
- The old backend files were removed in PR #104 along with the move to `mobile/`. CI uses `Mobile (Node 22)`; branch protection may need to be updated manually.
- **Sprint 1–2 (2026-11-17):** The list reads from SQLite (PR #122). Adding, changing quantity and deleting with confirmation are implemented; scales are saved as base units. Four test files cover validation, scales, units and migrations.

---

<a id="beslut-07"></a>
## 07 — Recipe generation via Supabase Edge Function

**Date:** 2026-11-02 · **Status:** Current; implemented and deployed (v1.1 deployed 2026-11-30)

> **Decision**
> On a recipe request, the Expo app sends **only the ingredient list** to a **Supabase Edge Function (Deno/TypeScript)**. The function validates the input, calls Gemini with a **server-stored private API key** and, on success, returns exactly four fields: `title`, `ingredients`, `steps`, `estimatedCookingTime`. The pantry is still stored only locally in SQLite.

### Background

AI recipes require a secure call path. A private AI key built into a distributed mobile app can be extracted. At the same time, the team does not want to run its own long-lived application server.

### Alternatives considered

- Call Gemini directly from the mobile app with a private key (**ruled out for security reasons**).
- Our own Spring Boot/Node server as an AI gateway.
- On-device AI without internet (outside the MVP's current scope).
- **Supabase Edge Function as a serverless AI gateway (chosen).**

### Rationale

An Edge Function can keep the AI key on the server side and makes it possible to validate and limit API calls without introducing a separate database or an extensive backend.

### Consequences

- **Data flow:** SQLite → the app's request (`ingredients` with ID, name, quantity, unit plus optional, validated preferences) → Edge Function → AI → function → app. A successful response contains four recipe fields without a `status` or `recipe` wrapper. The request is made only when the user wants a recipe.
- **Online requirement:** Recipe generation requires a connection. The pantry works offline.
- **Security:** Place the AI key in the Supabase function's secret management. Validate request size, allowed values and the AI response format; handle errors and quota limits.
- **Abuse protection:** The MVP has no user accounts. A public Edge Function can be abused; secure rate limiting, quotas, monitoring and reasonable call control **before public launch**. A public Supabase key is not a secret.
- **Correctness:** The function can check the AI's recipe against the **submitted** ingredients but does not know the actual balance of the local database. The mobile app must check the recipe against its local inventory before showing it as feasible.
- **Data minimization:** Do not send user account or other personal data unnecessarily.
- **Future:** The AI provider can be swapped behind the function without changing the mobile app's local data store.
- **Status in sprint 2:** No `supabase/` code, no call client and no recipe view exist yet. The inventory CRUD is now complete in the code; the recipe flow is the next step.

Details and the API contract are in [the architecture document](architecture.md) and [the AI integration design](ai-integration.md).

---

<a id="beslut-08"></a>
## 08 — Visual identity and UI/UX

**Date:** 2026-12-03 · **Status:** Current; joint decision by Benjamin and Leo. Screen layout remains; the design system foundation was chosen in decision 09.

> **Decision**
> We start from the Fresh Kitchen color palette and Bob Le Chef as a living chef's hat. The interface should be clean, airy and native-first, with a consistent, playful and flat illustration style. We (Benjamin and Leo) have also chosen UI concept A — Fresh & Friendly as the basis for continued screen design.

### Background

So far we have prioritized functionality. As we now work on the app's appearance, we want to create a clear identity where Bob feels like the user's own chef.

### Alternatives considered

- Color palettes: Fresh Kitchen (chosen), Chez Bob and Pop Kitchen.
- Character design: human chef, abstract figure and living chef's hat (chosen).
- Traditional cartoon restaurant mascot or simple flat illustration (chosen, with Duolingo as the main inspiration reference).
- UI concepts: A — Fresh & Friendly (chosen), B — Kitchen Editorial and C — Playful Kitchen.

### Rationale

A simple, recognizable figure can express different emotions and be used at many sizes. Fresh Kitchen provides a light, fresh base with clear accents. Native-first and plenty of air give room for Bob without making everyday features harder to use. Fresh & Friendly is closest to our shared ambition of a clean, airy and playful interface with Bob in a clear role.

### Consequences

- Follow the approved Bob reference and color palette in [UI/UX and visual identity](ui-ux-design.md).
- Develop the illustration style consistently for other graphics; use the platform's functional icons where appropriate.
- Start from Fresh & Friendly and decision 09 for continued screen design. Existing tabs and features are not changed by this decision.
- We make further design decisions jointly and document choices and rationale as we go. Changes to code and documentation are reviewed through PRs.

---

<a id="beslut-09"></a>
## 09 — Design system: typography, colors and components

**Date:** 2026-12-03 · **Status:** Current; joint decision by Benjamin and Leo. Implementation and verification remain.

> **Decision**
> We choose Fredoka for expressive headings and the platform's system font for functional text. The component direction is Soft & Friendly: lime-colored, pill-shaped primary buttons with forest green text, softly rounded fields, generous spacing and few decorative borders or shadows. We start from the semantic colors, sizes and radii documented in [the design system](ui-ux-design.md).

### Background

After choosing Fresh & Friendly, we needed a shared foundation for components and typography so that upcoming screens have a consistent look.

### Alternatives considered

- Typography: Fredoka + system font (chosen), Nunito + system font and Plus Jakarta Sans + system font.
- Component shapes: Soft & Friendly (chosen), Modern & Structured and Native & Understated.

### Rationale

Fredoka's soft shapes suit Bob and give the headings their own identity, while the system font retains natural readability in everyday features. Rounded primary actions, open lists and airy surfaces fit the chosen expression without turning the whole interface into an illustration. Forest on Lime has a calculated contrast of 8.19:1; white text on Lime is only 1.46:1 and is therefore not used for primary buttons.

### Consequences

- Start from shared color, typography, spacing and component tokens during implementation. Sizes and radii are starting values adjusted as needed.
- Use native navigation, sheets, menus and pickers where appropriate. Avoid rebuilding system behaviors for decoration.
- Verify font license, Swedish characters, dynamic text size, contrast, accessible labels, tap targets, reduced motion and states on iOS/Android.
- Screen layout, final navigation, Bob states and further illustrations are the next design steps. No changes to app code are made through the documentation decision.

---

## Updates

| Date | Change | Why |
|---|---|---|
| 2026-10-27 | Decisions 01–05 created. | First technology and product choices. |
| 2026-11-02 | Decisions 06–07 replaced Spring Boot/PostgreSQL with local SQLite and Edge Function. | Simpler MVP with local data and a secure AI gateway. |
| 2026-11-13 | Status and consequences updated; placeholders removed. | Documentation should reflect sprint 1. No new architectural decisions were made. |
| 2026-11-17 | Status synced with the code: PR #122 merged, US-03/US-04, scales and 4 test files implemented. CI runs lint. | Documentation should reflect sprint 2. No new architectural decisions were made. |
| 2026-11-19 | Decision 03 specified as `gemini-3.8-flash` with Flash-Lite as fallback. AI contract, validation and security boundary documented in `ai-integration.md`. | #125 design ready for review; #127 API account/key not yet verified. |
| 2026-11-19 | Decision 01/07 and API v1 simplified: only ingredient list in, four recipe fields out; US-06 moved outside the MVP. | The team's decision to minimize the first vertical recipe slice. |
| 2026-11-23 | Status synced with `main`: recipe flow implemented/deployed (#140–#142). Documented that the code reads `GEMINI_API` and defaults to Flash-Lite. | No new technical decisions; the description had to match the code until the model/secret was verified. |
| 2026-11-25 | Recipe flow documented with `/generate-recipe` modal and `/recipe` screen on feature branch; real Gemini generation verified, 6 test files / 34 tests. | Documentation should reflect the code and distinguish code status from open issues/PRs (#143/#129, #135, #138). |
| 2026-11-30 | Contract v1.1 extends the request with validated preferences for cuisine, max time and servings; the response is still four fields. 6 test files / 36 tests. | #29–#31 should be able to build on the recipe flow without changing the inventory or widening the response contract. |
| 2026-12-03 | Decision 08 and UI/UX document added. | Preserve the team's joint choice of brand direction and Fresh & Friendly and distinguish them from open detail questions. |
| 2026-12-03 | Decision 09 added. | Document our joint choice of Fredoka, system font, Soft & Friendly and the design system foundation. |
