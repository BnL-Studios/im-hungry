# Database schema

> **Status (2026-11-25):** Implemented in `mobile/src/db/schema.ts` with two version-controlled Drizzle migrations in `mobile/drizzle/`. **SQLite is on the phone**, not in Supabase. The pantry list and the forms for adding/editing/removing ingredients use the table. The generation modal reads the same table via a snapshot, and the recipe screen displays the result without writing to it; therefore there are no new tables in the schema.

## Diagram

![Database schema: inventory_items](images/database-schema.png)

```mermaid
erDiagram
    inventory_items {
        integer id PK "AUTOINCREMENT"
        text name "NOT NULL"
        real quantity "NOT NULL, CHECK > 0"
        text unit "NOT NULL, CHECK in g/ml/qty"
    }
```

## Tables

| Table | Contents |
|---|---|
| `inventory_items` | Locally available ingredients with name, quantity, and unit. |

| Field | SQLite type | Rule | Description |
|---|---|---|---|
| `id` | `INTEGER` | Primary key, `AUTOINCREMENT` | Unique ID per ingredient. |
| `name` | `TEXT` | `NOT NULL` | The ingredient's name. Length and trimming are validated in the app (max 80 characters). |
| `quantity` | `REAL` | `NOT NULL`, `CHECK (quantity > 0)` | Quantity, e.g. `500` or `1.5`. |
| `unit` | `TEXT` | `NOT NULL`, `CHECK (unit IN ('g','ml','qty'))` | `qty` is the internal token for "piece" and is shown as `st` in the UI. |

## Constraints

- `inventory_items_quantity_positive`: `quantity > 0`.
- `inventory_items_unit_allowed`: `unit in ('g', 'ml', 'qty')`.

The app also validates the name (1–80 characters), a positive quantity, and a maximum quantity of `1,000,000` before attempting an insert. The database has no length limit on `name`; that check is in the app's validation.

## Migrations

| Migration | Contents |
|---|---|
| `0000_freezing_rick_jones.sql` | Creates `inventory_items` with `id`, `name`, `quantity`, and `unit`. |
| `0001_woozy_the_order.sql` | Rebuilds the table with the `CHECK` constraints and copies existing rows before replacing the old table. |

The migrations run at app startup via `DatabaseProvider` before database queries are executed. `migrations.test.ts` runs the actual SQL files against a temporary SQLite database and verifies both valid and invalid rows.

## Validation and types

Drizzle provides TypeScript types and generates SQL migrations. `quantity` is `REAL`; the choice is provisional and may be reconsidered if exact decimal handling is required. `qty` is the internal value for "piece" and is shown as `st` in the app. There are no timestamps, categories, or expiration dates in sprint 1.

## Connection to the MVP

No `users` table is needed because each app installation has its own pantry. Recipes are generated on demand via a deployed **Supabase Edge Function**, but the recipes and AI calls require no new SQLite tables in the MVP. The function does not store the pantry in Supabase.

`mobile/src/db/schema.ts` and the version-controlled migrations in `mobile/drizzle/` are the technical source of truth. Update the diagram when the model changes.

**Last updated:** 2026-11-25 (the recipe flow is read-only against the same schema).
