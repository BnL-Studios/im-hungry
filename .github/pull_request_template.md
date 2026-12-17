## What does this pull request do?

**Linked issue:**

## How to test the change?

1.
2.

## Review checklist

- [ ] The branch is based on an up-to-date `main` and targets `main`.
- [ ] The change is scoped, and I have read my own diff.
- [ ] Relevant acceptance criteria have been tested manually.
- [ ] Mobile CI and relevant tests pass (including GitHub Actions).
- [ ] New or changed logic has appropriate test coverage.
- [ ] No secrets, temporary debugging code or accidental files are included.
- [ ] The local SQLite model is updated with a Drizzle schema and migration when relevant.
- [ ] README/`docs/` are updated if the workflow or usage changes.

See the CI workflow in [.github/workflows/ci.yml](../.github/workflows/ci.yml).

## For the reviewer

- Review against the acceptance criteria and existing tests.
- Check that CI is green; request changes if anything needs fixing.
- **At least one approval is required before merge.**
- **The author does not merge their own PR. The reviewer uses Squash and merge after approval and passing checks.**
