/** Drizzle table definitions and SQL integrity constraints used by migrations. */
import { sql } from "drizzle-orm";
import {
  sqliteTable,
  text,
  integer,
  check,
  index,
} from "drizzle-orm/sqlite-core";

/** Isolated JSON snapshots keyed by token hash, with revision and absolute expiry. */
export const sessions = sqliteTable(
  "demo_sessions",
  {
    tokenHash: text("token_hash").primaryKey().notNull(),
    snapshot: text("snapshot").notNull(),
    revision: integer("revision").notNull().default(0),
    createdAt: integer("created_at").notNull(),
    expiresAt: integer("expires_at").notNull(),
  },
  (t) => [
    index("session_expiry_idx").on(t.expiresAt),
    check(
      "valid_snapshot",
      sql`json_valid(${t.snapshot}) AND length(cast(${t.snapshot} as blob)) <= 262144`,
    ),
    check(
      "valid_revision",
      sql`typeof(${t.revision}) = 'integer' AND ${t.revision} >= 0`,
    ),
    check("valid_timestamps", sql`${t.expiresAt} > ${t.createdAt}`),
  ],
);

/** Singleton counter limiting new-session creation per database-clock minute. */
export const guard = sqliteTable(
  "demo_guard",
  {
    id: integer("id").primaryKey().notNull(),
    minute: integer("minute").notNull(),
    count: integer("count").notNull(),
  },
  (t) => [
    check("singleton", sql`${t.id} = 1`),
    check(
      "valid_count",
      sql`typeof(${t.count}) = 'integer' AND ${t.count} >= 0`,
    ),
  ],
);
