/** Session persistence, bounded creation, and atomic optimistic-concurrency writes. */
import {
  createClient,
  type Client,
  type Transaction,
} from "@libsql/client/node";
import { drizzle } from "drizzle-orm/libsql";
import { and, eq, gt, sql } from "drizzle-orm";
import { randomBytes, createHash } from "node:crypto";
import { sessions } from "./schema";
import { databaseConfig } from "./config";
import { validateSnapshot, mutate, type Mutation } from "../domain/engine";
import { DomainError } from "../domain/model";
import { createFixture } from "../demo/fixture";

// Expiry checks and creation limits use the database clock across all app instances.
const now = sql<number>`cast((julianday('now') - 2440587.5) * 86400000 as integer)`;
const nowSql = "cast((julianday('now') - 2440587.5) * 86400000 as integer)";

/** Keep raw bearer tokens in cookies only; store their SHA-256 hashes. */
const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

export const COOKIE = "shift_demo";
export const LIFETIME = 2 * 60 * 60 * 1000;

/** Create a libSQL client with bounded concurrency and a hosted-fetch deadline. */
function createDatabaseClient(
  config: { url: string; authToken?: string },
  concurrency: number,
) {
  return createClient({
    ...config,
    concurrency,
    timeout: 0,
    fetch: (input: Request, init?: RequestInit) =>
      fetch(input, {
        ...init,
        signal: AbortSignal.any([
          input.signal,
          ...(init?.signal ? [init.signal] : []),
          AbortSignal.timeout(5000),
        ]),
      }),
  });
}

/** Own database connections and enforce session isolation and revision checks. */
export class DemoStore {
  readonly client: Client;
  readonly db;

  constructor(
    private config: { url: string; authToken?: string },
    private limits = { sessions: 100, creation: 10 },
  ) {
    this.client = createDatabaseClient(config, 5);
    this.db = drizzle(this.client);
  }

  /** Read and validate an unexpired session without writing or renewing it. */
  async read(token: string) {
    const [row] = await this.db
      .select()
      .from(sessions)
      .where(
        and(
          eq(sessions.tokenHash, hashToken(token)),
          gt(sessions.expiresAt, now),
        ),
      );

    if (!row) {
      throw new DomainError(
        "Demoistunto on vanhentunut. Avaa uusi demo jatkaaksesi.",
        401,
      );
    }

    return {
      snapshot: validateSnapshot(JSON.parse(row.snapshot)),
      revision: row.revision,
      expiresAt: row.expiresAt,
    };
  }

  /** Reuse a valid session or create a fixture within transactional rate/cap limits. */
  async bootstrap(token?: string) {
    if (token) {
      try {
        return { token, ...(await this.read(token)), fresh: false };
      } catch (error) {
        if (!(error instanceof DomainError) || error.status !== 401) {
          throw error;
        }
      }
    }

    const snapshot = validateSnapshot(createFixture());
    const serialized = JSON.stringify(snapshot);
    if (Buffer.byteLength(serialized) > 262144) {
      throw new DomainError("Demotietojen koko ylittyi.", 500);
    }

    return this.retryWhenBusy(async () => {
      // Isolate creation transactions so a failed local BEGIN cannot poison a reused client.
      const connection = createDatabaseClient(this.config, 1);
      let transaction: Transaction | undefined;

      try {
        transaction = await connection.transaction("write");
        const clock = await transaction.execute(`SELECT ${nowSql} AS now`);
        const createdAt = Number(clock.rows[0].now);
        const minute = Math.floor(createdAt / 60000);

        const guardResult = await transaction.execute(
          "SELECT minute, count FROM demo_guard WHERE id=1",
        );
        const guardRow = guardResult.rows[0];
        const creationCount =
          guardRow && Number(guardRow.minute) === minute
            ? Number(guardRow.count)
            : 0;

        if (creationCount >= this.limits.creation) {
          throw new DomainError(
            "Uusia demoja avataan nyt paljon. Yritä minuutin kuluttua uudelleen.",
            429,
          );
        }

        await transaction.execute({
          sql: `DELETE FROM demo_sessions WHERE token_hash IN (SELECT token_hash FROM demo_sessions WHERE expires_at <= ${nowSql} ORDER BY expires_at LIMIT 20)`,
          args: [],
        });

        const total = await transaction.execute(
          "SELECT count(*) AS total FROM demo_sessions",
        );
        if (Number(total.rows[0].total) >= this.limits.sessions) {
          throw new DomainError(
            "Demo on juuri nyt täynnä. Yritä myöhemmin uudelleen.",
            503,
          );
        }

        const freshToken = randomBytes(32).toString("base64url");
        const expiresAt = createdAt + LIFETIME;

        await transaction.execute({
          sql: "INSERT INTO demo_sessions(token_hash,snapshot,revision,created_at,expires_at) VALUES (?,?,0,?,?)",
          args: [hashToken(freshToken), serialized, createdAt, expiresAt],
        });
        await transaction.execute({
          sql: "INSERT INTO demo_guard(id,minute,count) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET minute=excluded.minute,count=excluded.count",
          args: [minute, creationCount + 1],
        });
        await transaction.commit();

        return {
          token: freshToken,
          snapshot,
          revision: 0,
          expiresAt,
          fresh: true,
        };
      } catch (error) {
        if (transaction && !transaction.closed) {
          await transaction.rollback();
        }
        throw error;
      } finally {
        transaction?.close();
        connection.close();
      }
    });
  }

  /** Validate a command and atomically replace its expected revision, preserving expiry. */
  async apply(token: string, revision: number, action: Mutation) {
    const [row] = await this.db
      .select()
      .from(sessions)
      .where(
        and(
          eq(sessions.tokenHash, hashToken(token)),
          gt(sessions.expiresAt, now),
        ),
      );
    if (!row) {
      throw new DomainError("Demoistunto on vanhentunut.", 401);
    }
    if (row.revision !== revision) {
      throw new DomainError(
        "Aikataulu muuttui toisessa välilehdessä. Päivitä tiedot ja yritä uudelleen.",
        409,
      );
    }

    const snapshot =
      action.type === "reset"
        ? validateSnapshot(createFixture())
        : mutate(validateSnapshot(JSON.parse(row.snapshot)), action);
    const serialized = JSON.stringify(snapshot);
    if (Buffer.byteLength(serialized) > 262144) {
      throw new DomainError(
        "Demon tietoraja täyttyi. Palauta demo alkutilaan.",
        413,
      );
    }

    // Recheck revision and expiry in the write itself: either may change after the read.
    const updated = await this.retryWhenBusy(() =>
      this.db
        .update(sessions)
        .set({ snapshot: serialized, revision: sql`${sessions.revision} + 1` })
        .where(
          and(
            eq(sessions.tokenHash, hashToken(token)),
            eq(sessions.revision, revision),
            gt(sessions.expiresAt, now),
          ),
        )
        .returning({ revision: sessions.revision }),
    );
    if (updated.length !== 1) {
      throw new DomainError(
        "Aikataulu tai demoistunto muuttui. Päivitä tiedot ennen uutta yritystä.",
        409,
      );
    }

    return {
      snapshot,
      revision: updated[0].revision,
      expiresAt: row.expiresAt,
    };
  }

  /** Retry only explicit SQLite lock failures, at most twice; propagate other failures. */
  private async retryWhenBusy<T>(operation: () => Promise<T>): Promise<T> {
    for (let attempt = 0; ; attempt++) {
      try {
        return await operation();
      } catch (error) {
        let cause: unknown = error;
        let code = "";

        for (
          let depth = 0;
          depth < 4 && cause && typeof cause === "object";
          depth++
        ) {
          if ("code" in cause) {
            code = String(cause.code);
            break;
          }
          cause = "cause" in cause ? cause.cause : undefined;
        }

        if (!["SQLITE_BUSY", "SQLITE_LOCKED"].includes(code)) {
          throw error;
        }
        if (attempt >= 2) {
          throw new DomainError(
            "Tietokanta on varattu. Yritä hetken kuluttua uudelleen.",
            503,
          );
        }

        await new Promise((r) => setTimeout(r, 25 * (attempt + 1)));
      }
    }
  }

  /** Release the shared client, including when a test or script finishes. */
  close() {
    this.client.close();
  }
}

let instance: DemoStore | undefined;

/** Lazily reuse one store per server module instance. */
export function getStore() {
  return (instance ??= new DemoStore(databaseConfig()));
}
