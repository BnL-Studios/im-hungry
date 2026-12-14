# Git workflow

> **Quick version:** Trunk-Based Development. `main` must always work. We use small, short-lived branches, PR review and **Squash and merge** as the default. Nobody merges their own PR.

See the [Definition of Done](definition-of-done.md) and the [decision log](beslutslogg.md#beslut-05).

## From issue to finished change

1. Pick an issue and take ownership of it.
2. Start from the latest `main` and create a branch, e.g. `feature/20-add-ingredient`, `fix/42-invalid-quantity` or `docs/sqlite-architecture`.
3. Make small commits and sync with `main` regularly.
4. Verify the change locally and open a PR against `main`. Write `Closes #20` if the whole issue is resolved, otherwise `Refs #20`.
5. Review your own diff, fill in the PR template and request a review.
6. Let CI pass; fix any failures and request a new review after changes.
7. Once the review is approved and CI is green, the reviewer normally chooses **Squash and merge** and deletes the remote branch.
8. Update the issue, pull the latest `main` and start on the next task.

## Example commands

```bash
git status
git switch main
git pull --ff-only origin main
git switch -c feature/20-add-ingredient
# ... work ...
git diff
git add mobile/src/features/inventory
git commit -m "feat: add ingredient persistence"
git push -u origin feature/20-add-ingredient
```

Before the PR:

```bash
git fetch origin
git merge origin/main  # run from the feature branch
```

After a verified squash merge (and **only** when the branch has no remaining work):

```bash
git switch main
git pull --ff-only origin main
git branch -D feature/20-add-ingredient
```

With squash merge, `git branch -d` may refuse deletion because the branch commits are not identical in `main`; use `-D` **only after the merge has been verified**.

## CI and the mobile architecture

The CI workflow [`ci.yml`](../.github/workflows/ci.yml) runs on **Node 22** and does the following on pull requests and pushes to `main`:

1. `npm ci` in `mobile/`.
2. Validates that `package.json` contains `expo`/`expo-router` and that `app.json` is valid JSON.
3. `npm run lint` (`expo lint`).
4. `npx tsc --noEmit`.
5. `npm test` (Vitest: validation, scales, units, real SQL migrations, recipe client and recipe view model — 9 files / 61 tests).

CI also runs **Recipe Edge Function** (`deno test`) and **Supabase Preview**. Check the GitHub Actions result for the current branch in the PR review.

**No Supabase or Gemini secrets are needed for the mobile checks.** The Edge Function is tested separately with mocked AI responses and safe configuration; real generation is tested manually in the app. Lint (`npm run lint`) runs both locally and in CI.

**Branch protection:** the CI checks are named **Mobile (Node 22)**, **Recipe Edge Function** and **Supabase Preview**. If branch protection still requires the old **Backend (Java 21)** check, a GitHub administrator must switch to the new checks; otherwise PR merges can be blocked despite green CI. `ci.yml` does not update this setting automatically.

## Code review

- Check the story and its acceptance criteria.
- Try the change on the relevant mobile platform and read the code, especially data flows and migration changes.
- Validate offline behaviour for the pantry and network/AI errors for the recipe flow.
- Check that no private API keys are present in the mobile code.
- Write concrete comments; use **Approve** or **Request changes**. Comments alone do not count as approval.

## Troubleshooting

| Problem | Action |
|---|---|
| Conflict with `main` | Pull the latest `main`, resolve the conflict in the branch and test again. |
| CI fails | Read the GitHub Actions log, fix the branch and push again. |
| Migration conflict | Coordinate schema changes; review ordering and upgrade tests. |
| Change grows too large | Split it into smaller working vertical pieces. |
| `main` breaks | Prioritise a fix or a revert via PR. |

**Last updated:** 2026-12-14 (English translation; test counts updated to 9 files / 61 tests).
