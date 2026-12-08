/**
 * Database tests for schema.sql, policies.sql and migrations/001_hardening.sql.
 *
 * Runs the real SQL files in PGlite (PostgreSQL compiled to WebAssembly), with a
 * small stand-in for the parts of Supabase they rely on: the auth.users table,
 * auth.uid(), and the anon and authenticated roles with Supabase's default table
 * grants. Each test switches to the authenticated role as one user, so the row
 * level security policies apply exactly as they do for a signed-in user.
 */
import { readFileSync } from "node:fs";
import { PGlite, type PGliteInterface } from "@electric-sql/pglite";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";

const sql = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

const SUPABASE_STUB = `
  create schema auth;
  create table auth.users (id uuid primary key);
  -- Same lookup Supabase uses: the user ID from the request's JWT claims.
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;
  create role anon nologin;
  create role authenticated nologin;
  grant usage on schema public, auth to anon, authenticated;
`;
const SUPABASE_GRANTS = `grant select, insert, update, delete on all tables in schema public to anon, authenticated;`;

const A = "aaaaaaaa-0000-4000-8000-000000000001";
const B = "bbbbbbbb-0000-4000-8000-000000000002";
const APP: Record<string, string> = { [A]: "aaaaaaaa-1111-4000-8000-000000000001", [B]: "bbbbbbbb-1111-4000-8000-000000000002" };
// Each table with a text column the tests try to change, and the value seed() gives it.
const EDITABLE: Record<string, [column: string, seeded: string]> = {
  applications: ["company", "Company"],
  notes: ["title", "Note"],
  global_notes: ["content", "Scratchpad"],
  plans: ["title", "Plan"],
  reminders: ["title", "Follow up"],
};
const TABLES = Object.keys(EDITABLE);

async function seed(db: PGliteInterface) {
  for (const user of [A, B]) {
    await db.exec(`
      insert into auth.users (id) values ('${user}');
      insert into public.applications (id, user_id, company, role, date_applied)
        values ('${APP[user]}', '${user}', 'Company', 'Role', '2026-12-01');
      insert into public.notes (user_id, title) values ('${user}', 'Note');
      insert into public.global_notes (user_id, content) values ('${user}', 'Scratchpad');
      insert into public.plans (user_id, title) values ('${user}', 'Plan');
      insert into public.reminders (user_id, application_id, title, due_date)
        values ('${user}', '${APP[user]}', 'Follow up', '2026-12-08');
    `);
  }
}

async function actAs(db: PGliteInterface, user: string | null) {
  await db.exec(`reset role; set request.jwt.claim.sub = '${user ?? ""}'; set role ${user ? "authenticated" : "anon"};`);
}

async function asAdmin(db: PGliteInterface) {
  await db.exec("reset role;");
}

const builds: [string, (db: PGliteInterface) => Promise<void>][] = [
  ["new database (schema.sql + policies.sql)", async (db) => {
    await db.exec(sql("schema.sql"));
    await db.exec(sql("policies.sql"));
  }],
  ["after running the migration and policies again", async (db) => {
    await db.exec(sql("schema.sql"));
    await db.exec(sql("policies.sql"));
    await db.exec(sql("migrations/001_hardening.sql"));
    await db.exec(sql("policies.sql"));
  }],
];

describe.each(builds)("%s", (_name, build) => {
  let base: PGlite;
  let db: PGliteInterface;

  // Build and seed once, then give every test its own copy of that database.
  beforeAll(async () => {
    base = new PGlite();
    await base.exec(SUPABASE_STUB);
    await build(base);
    await base.exec(SUPABASE_GRANTS);
    await seed(base);
  });

  beforeEach(async () => {
    db = await base.clone();
  });

  afterEach(async () => {
    await db.close();
  });

  it.each(TABLES)("%s: a user sees only their own rows", async (table) => {
    await actAs(db, A);
    const { rows } = await db.query<{ user_id: string }>(`select user_id from public.${table}`);
    expect(rows.map((r) => r.user_id)).toEqual([A]);
  });

  it.each(TABLES)("%s: signed-out requests see nothing", async (table) => {
    await actAs(db, null);
    const { rows } = await db.query(`select * from public.${table}`);
    expect(rows).toEqual([]);
  });

  it.each(TABLES)("%s: a user can't change or delete another user's rows", async (table) => {
    await actAs(db, A);
    const [column, seeded] = EDITABLE[table];
    const updated = await db.query(`update public.${table} set ${column} = 'changed' where user_id = '${B}'`);
    const deleted = await db.query(`delete from public.${table} where user_id = '${B}'`);
    expect(updated.affectedRows).toBe(0);
    expect(deleted.affectedRows).toBe(0);

    await asAdmin(db);
    const { rows } = await db.query(`select ${column} as value from public.${table} where user_id = '${B}'`);
    expect(rows).toEqual([{ value: seeded }]);
  });

  it("a user can't create rows for someone else or hand their rows to someone else", async () => {
    await actAs(db, A);
    await expect(db.query(`insert into public.notes (user_id, title) values ('${B}', 'Planted')`)).rejects.toThrow(/row-level security/);
    await expect(db.query(`update public.notes set user_id = '${B}' where user_id = '${A}'`)).rejects.toThrow(/row-level security/);
  });

  it("a user can manage their own rows", async () => {
    await actAs(db, A);
    await db.query(`insert into public.notes (user_id, title) values ('${A}', 'Second')`);
    const updated = await db.query(`update public.applications set status = 'Interview' where user_id = '${A}'`);
    const deleted = await db.query(`delete from public.notes where user_id = '${A}' and title = 'Second'`);
    expect([updated.affectedRows, deleted.affectedRows]).toEqual([1, 1]);
  });

  it("a reminder can't link to another user's application", async () => {
    await actAs(db, A);
    await expect(
      db.query(`insert into public.reminders (user_id, application_id, title, due_date) values ('${A}', '${APP[B]}', 'Probe', '2026-12-08')`)
    ).rejects.toThrow(/foreign key/);
    await expect(
      db.query(`update public.reminders set application_id = '${APP[B]}' where user_id = '${A}'`)
    ).rejects.toThrow(/foreign key/);
  });

  it("deleting an application keeps its reminders but unlinks them", async () => {
    await actAs(db, A);
    await db.query(`delete from public.applications where id = '${APP[A]}'`);
    const { rows } = await db.query(`select user_id, application_id from public.reminders`);
    expect(rows).toEqual([{ user_id: A, application_id: null }]);
  });

  it("deleting a user deletes all of their rows and nobody else's", async () => {
    await asAdmin(db);
    await db.query(`delete from auth.users where id = '${A}'`);
    for (const table of TABLES) {
      const { rows } = await db.query<{ user_id: string }>(`select user_id from public.${table}`);
      expect(rows.map((r) => r.user_id)).toEqual([B]);
    }
  });

  it.each([
    ["an unknown application status", `update public.applications set status = 'Hired'`],
    ["a negative salary", `update public.applications set salary_min = -1`],
    ["a max salary below the min", `update public.applications set salary_min = 100, salary_max = 50`],
    ["a javascript: job URL", `update public.applications set job_url = 'javascript:alert(1)'`],
    ["an unknown reminder status", `update public.reminders set status = 'done'`],
  ])("rejects %s", async (_label, statement) => {
    await actAs(db, A);
    await expect(db.query(statement)).rejects.toThrow(/check constraint/);
  });

  it("global notes can't be deleted", async () => {
    await actAs(db, A);
    const deleted = await db.query(`delete from public.global_notes`);
    expect(deleted.affectedRows).toBe(0);
  });
});
