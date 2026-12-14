// Le vrai schéma de QRowg dans un Postgres en mémoire (PGlite), sans Docker ni
// compte : les migrations du dépôt, rejouées dans l'ordre. Droits d'accès (RLS),
// déclencheurs, contraintes et fonctions sont donc ceux de la base, pas une
// imitation écrite pour un test.
//
// Ce que Supabase fournit avant nos migrations — rôles, schémas `auth` et
// `storage`, `auth.uid()` — est posé ici, au strict nécessaire.
import { PGlite } from "@electric-sql/pglite"
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto"
import { uuid_ossp } from "@electric-sql/pglite/contrib/uuid_ossp"
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm"
import { readFileSync, readdirSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

export const DOSSIER_DES_MIGRATIONS = join(dirname(fileURLToPath(import.meta.url)), "../../supabase/migrations")

const SOCLE = `
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema extensions; create schema auth; create schema storage;
create extension pgcrypto with schema extensions;
create extension "uuid-ossp" with schema extensions;

create table auth.users(
  id uuid primary key default gen_random_uuid(), email text unique, encrypted_password text,
  raw_user_meta_data jsonb default '{}', raw_app_meta_data jsonb default '{"provider":"email","providers":["email"]}',
  email_confirmed_at timestamptz, last_sign_in_at timestamptz, created_at timestamptz default now(), updated_at timestamptz default now());
create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;
create function auth.role() returns text language sql stable as $$ select auth.jwt()->>'role' $$;
create function auth.email() returns text language sql stable as $$ select auth.jwt()->>'email' $$;

create table storage.buckets(id text primary key, name text, public boolean default false, file_size_limit bigint,
  allowed_mime_types text[], created_at timestamptz default now(), updated_at timestamptz default now());
create table storage.objects(id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner uuid, owner_id text,
  metadata jsonb, created_at timestamptz default now(), updated_at timestamptz default now());
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql immutable as
  $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;

grant usage on schema public, auth, storage, extensions to anon, authenticated, service_role;
grant all on all tables in schema storage to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
`

const CHEMIN = "set search_path to public, extensions"

/** Une base neuve, migrations passées. Rend aussi celles qui ont échoué (aucune, normalement). */
export async function baseNeuve(dossier = DOSSIER_DES_MIGRATIONS) {
  const db = new PGlite({ extensions: { pgcrypto, uuid_ossp, pg_trgm } })
  await db.exec(SOCLE)
  const echecs = []
  for (const fichier of readdirSync(dossier).filter(f => f.endsWith(".sql")).sort()) {
    await db.exec(CHEMIN)
    // Les premiers fichiers portent une marque d'encodage (BOM), que psql ignore.
    const sql = readFileSync(join(dossier, fichier), "utf8").replace(/^﻿/, "")
    try { await db.exec(sql) } catch (e) {
      echecs.push({ fichier, message: e.message })
      await db.exec("rollback").catch(() => {})
    }
  }
  await db.exec(CHEMIN)
  return { db, echecs }
}
