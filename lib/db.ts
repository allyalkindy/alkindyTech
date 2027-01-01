import { setDefaultAutoSelectFamilyAttemptTimeout } from "node:net"
import { Pool, type PoolClient, type QueryResultRow } from "pg"

// The Postgres database (Neon) behind accounts and codeMe. Only ever import
// this from server code. DATABASE_URL is the pooled connection string.

// Node gives each address of a server a quarter of a second to answer. From East
// Africa, Neon's in Europe often needs a little more, and the connection failed.
setDefaultAutoSelectFamilyAttemptTimeout(3_000)

export class DatabaseMissing extends Error {}

const store = globalThis as unknown as { kindyPool?: Pool; kindySchema?: { sql: string; done: Promise<void> } }

function pool() {
  const url = process.env.DATABASE_URL
  if (!url) throw new DatabaseMissing("DATABASE_URL is not set")
  if (!store.kindyPool) {
    // Neon's address says "require", which pg treats as "verify-full" but warns about.
    store.kindyPool = new Pool({ connectionString: url.replace(/sslmode=(require|prefer|verify-ca)\b/, "sslmode=verify-full"), max: 3, idleTimeoutMillis: 8_000, connectionTimeoutMillis: 10_000 })
    // Neon sleeps when nobody uses it and closes idle connections; that is not a crash.
    store.kindyPool.on("error", (err) => console.error("DB_IDLE_CONNECTION:", err.message))
  }
  return store.kindyPool
}

// One account works for every kindyTech solution that needs one, so the
// account tables carry no product name.
const SCHEMA = `
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password text not null,
  created_at timestamptz not null default now(),
  seen_at timestamptz not null default now()
);
create table if not exists sessions (
  token text primary key,
  user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null
);
create index if not exists sessions_user on sessions(user_id);
create table if not exists password_codes (
  user_id uuid primary key references users(id) on delete cascade,
  code text not null,
  tries int not null default 0,
  expires_at timestamptz not null
);
create table if not exists habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);
create index if not exists habits_user on habits(user_id);
create table if not exists habit_days (
  habit_id uuid not null references habits(id) on delete cascade,
  day date not null,
  marked_at timestamptz not null default now(),
  primary key (habit_id, day)
);
create index if not exists habit_days_marked on habit_days(marked_at);
-- Added later. Checked first, because changing a table makes everyone wait.
do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema = current_schema() and table_name = 'users' and column_name = 'username') then
    alter table users add column name text not null default '', add column username text unique;
    alter table habits add column icon text;
  end if;
end $$;
`

// The tables are made the first time the server needs them, so setting
// DATABASE_URL is all the setup there is.
function ready() {
  // Compared by its text, so a server that keeps running through a change runs it again.
  if (store.kindySchema?.sql !== SCHEMA) {
    const done = transaction(async (c) => {
      await c.query("select pg_advisory_xact_lock(20270101)") // two servers starting together take turns
      await c.query(SCHEMA)
    }, false).catch((err) => {
      store.kindySchema = undefined
      throw err
    })
    store.kindySchema = { sql: SCHEMA, done }
  }
  return store.kindySchema!.done
}

export async function query<T extends QueryResultRow>(sql: string, values: unknown[] = []): Promise<T[]> {
  await ready()
  return (await pool().query<T>(sql, values)).rows
}

export async function transaction<T>(work: (client: PoolClient) => Promise<T>, prepared = true): Promise<T> {
  if (prepared) await ready()
  const client = await pool().connect()
  try {
    await client.query("begin")
    const result = await work(client)
    await client.query("commit")
    return result
  } catch (err) {
    await client.query("rollback").catch(() => {})
    throw err
  } finally {
    client.release()
  }
}
