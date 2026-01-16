import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { drizzle as drizzleSqlite } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";

const useSqlite = process.env.DATABASE_URL?.startsWith("file:");

export const db = useSqlite
  ? drizzleSqlite(new Database(process.env.DATABASE_URL ?? "file:local.db"))
  : drizzle(
      postgres(process.env.DATABASE_URL ?? "postgres://localhost:5432/atlas", {
        max: 8,
      })
    );
