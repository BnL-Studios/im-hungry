import { useMemo } from "react";
import { useSQLiteContext, type SQLiteDatabase } from "expo-sqlite";
import { drizzle } from "drizzle-orm/expo-sqlite";

export function createDatabase(sqlite: SQLiteDatabase) {
  return drizzle(sqlite);
}

export type AppDatabase = ReturnType<typeof createDatabase>;

/**
 * Returns a stable Drizzle instance for the open SQLite database.
 * Stability matters for useLiveQuery, which would otherwise resubscribe on every render.
 */
export function useDatabase(): AppDatabase {
  const sqlite = useSQLiteContext();

  return useMemo(() => createDatabase(sqlite), [sqlite]);
}
