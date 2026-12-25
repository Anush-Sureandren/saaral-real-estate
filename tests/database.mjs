import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
const id = "11111111-1111-4111-8111-111111111111";
try {
  await db.exec(`create role anon;create role authenticated;
create schema auth;create schema storage;
create table auth.users(id uuid primary key);
insert into auth.users values ('${id}');
create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('app.uid',true),'')::uuid $$;
create table storage.buckets(id text,name text,public boolean,file_size_limit int,allowed_mime_types text[]);
create table storage.objects(name text,bucket_id text);
alter table storage.objects enable row level security;
grant usage on schema auth,storage to authenticated,anon;
grant all on storage.objects to authenticated,anon;`);
  await db.exec(
    readFileSync("supabase/migrations/202612250001_saaral.sql", "utf8"),
  );
  await db.exec(
    `insert into profiles values ('${id}','admin'); set role authenticated; set app.uid='${id}';`,
  );
  const row = {
    id,
    title: "Sample",
    location: "Here",
    kind: "lands",
    slug: "sample",
    price: 100,
    description: "Test",
    land_area: 1,
    published: false,
    featured: true,
    status: "available",
  };
  const save = () =>
    db.query("select save_listing($1,array['Road'],$2)", [
      JSON.stringify(row),
      JSON.stringify([{ path: "one", position: 0, plan: false }]),
    ]);
  await save();
  await db.exec(
    "insert into storage.objects values('one','estate');set role anon",
  );
  const count = async (table) =>
    (await db.query("select * from " + table)).rows.length;
  for (const t of ["properties", "images", "amenities", "storage.objects"])
    assert.equal(await count(t), 0);
  await assert.rejects(() =>
    db.exec("insert into storage.objects values('bad','estate')"),
  );
  await db.exec(
    "insert into enquiries(name,phone) values('Tester','12345678'); insert into visits(name,phone,preferred) values('Tester','12345678',current_date+1)",
  );
  for (const t of ["enquiries", "visits"]) await assert.rejects(() => count(t));
  await assert.rejects(() =>
    db.exec("insert into enquiries(name,phone) values('T','1')"),
  );
  await db.exec("set role authenticated");
  row.published = true;
  await save();
  assert.equal(await count("enquiries"), 1);
  await db.exec("update visits set status='scheduled';set role anon");
  for (const t of ["properties", "images", "amenities", "storage.objects"])
    assert.equal(await count(t), 1);
  await db.exec("set role authenticated;set app.uid=''");
  assert.equal(await count("enquiries"), 0);
  await assert.rejects(save);
  console.log("Database tests passed");
} catch (e) {
  console.error(e.message, e.position, e.where);
  process.exitCode = 1;
} finally {
  await db.close();
}
