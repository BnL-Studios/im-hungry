# AGENTS

This repository contains an Expo/React Native mobile application in `mobile/`. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `mobile/package.json` (currently SDK 58).
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Run these from `mobile/`. Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx vitest run              # tests
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint, typecheck and tests before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `mobile/src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Git workflow and PR summary on task completion

- **No automatic push or PR:** Never run `git push` and never open a Pull Request automatically. The developer always reviews the diff and pushes/opens the PR manually.
- **Mandatory PR template in chat:** When an implementation or bug fix is complete and verified, your very last paragraph in chat must be a copyable `markdown` code block with the project's PR template filled in from the changes made.
- **How to fill it in:**
  - **What does this pull request do?:** Summarize the change concretely in 2–4 short bullet points.
  - **Linked issue:** Take the issue number from the branch name (e.g. `feat/126-129-...` → `#126, #129`) or from the user's prompt. Write `#<issue-nr>` if none is available.
  - **How to test the change?:** Write numbered, concrete steps for how the reviewer tests the flow in the app or from the terminal.
  - **Review checklist:** Mark only `[x]` for items you actually verified in the session (local tests, lint, typecheck, no secrets, updated docs). Leave items that require manual author or CI verification as `[ ]`.
- Use exactly this structure in the final code block:

```markdown
## What does this pull request do?

- <Concrete summary of the change>

**Linked issue:** #<issue-nr>

## How to test the change?

1. <Step 1>
2. <Step 2>

## Review checklist

- [ ] The branch is based on an up-to-date `main` and targets `main`.
- [ ] The change is scoped, and I have read my own diff.
- [ ] Relevant acceptance criteria have been tested manually.
- [ ] Mobile CI and relevant tests pass (including GitHub Actions).
- [ ] New or changed logic has appropriate test coverage.
- [ ] No secrets, temporary debugging code or accidental files are included.
- [ ] The local SQLite model is updated with a Drizzle schema and migration when relevant.
- [ ] README/`docs/` are updated if the workflow or usage changes.

See the CI workflow in `.github/workflows/ci.yml`.

## For the reviewer

- Review against the acceptance criteria and existing tests.
- Check that CI is green; request changes if anything needs fixing.
- **At least one approval is required before merge.**
- **The author does not merge their own PR. The reviewer uses Squash and merge after approval and passing checks.**
```

## Global code rules

- Never read entire directory trees or `node_modules`/`target`/`build`. Use targeted searches.
- Keep responses short and concise. Skip long explanations unless explicitly asked.
- When editing existing files, change only the affected functions — do not rewrite whole files unnecessarily.
- For git commands, suggest short, descriptive Conventional Commits (e.g. `feat:`, `fix:`).

## Context- and token-efficient working style

- Read only files you are about to change or that directly block the task. Use targeted searches and `read` with `offset`/`limit` instead of browsing the whole project.
- Look for an existing pattern or helper before creating a new one; prefer reuse over duplication.
- Make small, local changes. Leave surrounding code, formatting and comments untouched.
- Group independent searches and file reads in parallel calls when possible.
- Do not print whole files or large excerpts in the response. Summarize what changed and which checks were run.
- Run `npx tsc --noEmit`, `npx expo lint` and `npx vitest run` before declaring the task done. Report only relevant errors with line numbers.
- New Expo Router routes can cause temporary type errors in `.expo/types/router.d.ts` until the dev server has started; start Expo or use `RelativePathString` instead of guessing new href types.
