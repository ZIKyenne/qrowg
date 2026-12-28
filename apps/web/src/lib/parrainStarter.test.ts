// parrainStarter — v959 : le mois offert par le parrainage, joué sur un vrai
// Postgres (PGlite) avec les fonctions de la migration 20261229090000.
//
// Ce que la garde tient :
//  - un parrain gratuit ET un parrain Starter passent en Établissement ('pro')
//    à la première publication du filleul ;
//  - un renouvellement Starter pendant le bonus ne le fait pas retomber ;
//  - à la fin, chacun retrouve ce qu'il paie (Starter), ou ce qu'il avait (gratuit) ;
//  - un parrain Multi-sites n'est jamais rétrogradé.

import { describe, it, expect, beforeAll } from "vitest"
import { PGlite } from "@electric-sql/pglite"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const MIGRATION = readFileSync(join(__dirname, "../../../../supabase/migrations/20261229090000_parrain_starter.sql"), "utf8")

const SCHEMA = `
  create role anon; create role authenticated;
  create type subscription_plan as enum ('free','starter','pro','business');
  create type subscription_status as enum ('active','trialing','past_due','canceled','paused','incomplete','incomplete_expired','unpaid');
  create table profiles (id text primary key, plan subscription_plan not null default 'free',
    pro_bonus_until timestamptz, plan_before_bonus subscription_plan, updated_at timestamptz);
  create table subscriptions (id serial primary key, user_id text, plan subscription_plan, status subscription_status,
    created_at timestamptz default now(), updated_at timestamptz default now());
  create table referrals (id serial primary key, referrer_id text, referred_id text, status text default 'pending',
    reward_months int default 1, validated_at timestamptz, created_at timestamptz default now());
  create table pages (id serial primary key, user_id text, status text);
`
const DECLENCHEURS = `
  create trigger trg_enforce_pro_bonus before insert or update on profiles
    for each row execute function enforce_pro_bonus();
  create trigger trg_grant_referral after insert or update of status on pages
    for each row execute function grant_referral_on_first_publish();
`

let db: PGlite
const plan = async (id: string) => (await db.query<{ plan: string }>("select plan from profiles where id = $1", [id])).rows[0].plan

/** Le filleul `f` de `parrain` publie sa première page. */
async function parraine(parrain: string, f: string) {
  await db.query("insert into profiles (id) values ($1)", [f])
  await db.query("insert into referrals (referrer_id, referred_id) values ($1, $2)", [parrain, f])
  await db.query("insert into pages (user_id, status) values ($1, 'published')", [f])
}
/** Fait passer la fin du bonus dans le passé, puis la tâche de nuit tourne. */
async function finDuMois(id: string) {
  await db.query("update profiles set pro_bonus_until = now() - interval '1 day' where id = $1", [id])
  await db.query("select expire_pro_bonuses()")
}

beforeAll(async () => {
  db = new PGlite()
  await db.exec(SCHEMA)
  await db.exec(MIGRATION)
  await db.exec(DECLENCHEURS)
})

describe("le mois offert par le parrainage", () => {
  it("parrain gratuit : Établissement pendant le mois, gratuit ensuite", async () => {
    await db.query("insert into profiles (id, plan) values ('g', 'free')")
    await parraine("g", "g-f")
    expect(await plan("g")).toBe("pro")
    await finDuMois("g")
    expect(await plan("g")).toBe("free")
  })

  it("parrain Starter : Établissement pendant le mois, même si Stripe réécrit « starter » ; Starter ensuite", async () => {
    await db.query("insert into profiles (id, plan) values ('s', 'starter')")
    await db.query("insert into subscriptions (user_id, plan, status) values ('s', 'starter', 'active')")
    await parraine("s", "s-f")
    expect(await plan("s")).toBe("pro")
    // Renouvellement de l'abonnement pendant le bonus : le webhook réécrit le plan.
    await db.query("update profiles set plan = 'starter' where id = 's'")
    expect(await plan("s")).toBe("pro")
    await finDuMois("s")
    expect(await plan("s"), "le parrain Starter ne garde pas Établissement gratuitement").toBe("starter")
  })

  it("parrain gratuit qui s'abonne à Établissement pendant le mois : il le garde", async () => {
    await db.query("insert into profiles (id, plan) values ('a', 'free')")
    await parraine("a", "a-f")
    await db.query("insert into subscriptions (user_id, plan, status) values ('a', 'pro', 'active')")
    await finDuMois("a")
    expect(await plan("a")).toBe("pro")
  })

  it("parrain Multi-sites : jamais rétrogradé", async () => {
    await db.query("insert into profiles (id, plan) values ('b', 'business')")
    await db.query("insert into subscriptions (user_id, plan, status) values ('b', 'business', 'active')")
    await parraine("b", "b-f")
    expect(await plan("b")).toBe("business")
    await finDuMois("b")
    expect(await plan("b")).toBe("business")
  })

  it("la deuxième page du filleul ne rapporte rien de plus", async () => {
    await db.query("insert into profiles (id, plan) values ('d', 'free')")
    await parraine("d", "d-f")
    const avant = (await db.query<{ u: string }>("select pro_bonus_until::text as u from profiles where id = 'd'")).rows[0].u
    await db.query("insert into pages (user_id, status) values ('d-f', 'published')")
    const apres = (await db.query<{ u: string }>("select pro_bonus_until::text as u from profiles where id = 'd'")).rows[0].u
    expect(apres).toBe(avant)
  })
})
