-- Studio QRowg — publication directe sur Instagram (v543, étape 5 de
-- docs/STUDIO-FEUILLE-DE-ROUTE.md ; cadrage : docs/STUDIO-CADRAGE-PUBLICATION-DIRECTE.md).
--
-- Deux tables.
--
-- 1. `studio_comptes_sociaux` : le compte Instagram que le commerce a relié.
--    Elle porte un JETON, c'est-à-dire un moyen d'accès : il est chiffré par le
--    serveur avant d'être écrit (AES-256-GCM, clé dérivée de STUDIO_SECRET), et
--    AUCUNE politique de lecture n'est ouverte — ni au propriétaire, ni à son
--    équipe. Seule la clé de service la lit. L'écran ne reçoit que le nom du
--    compte et la date d'échéance, par le serveur.
--
-- 2. `studio_publications` : une ligne par (création, version, support, écran,
--    réseau). La contrainte d'unicité EST la protection contre le doublon : un
--    double clic ou une reprise après panne retrouve la même ligne au lieu de
--    publier deux fois. Lecture sous RLS (propriétaire et équipe), écriture par
--    la clé de service seule, comme toutes les tables du Studio.
--
-- Additive, rejouable, aucune colonne existante touchée. Sans elle, ou sans
-- `STUDIO_PUBLICATION=1` côté serveur, rien ne change. À appliquer à la main.

create table if not exists public.studio_comptes_sociaux (
  user_id uuid not null references auth.users(id) on delete cascade,
  reseau text not null check (reseau in ('instagram')),
  -- l'identifiant du compte chez le réseau, et son nom public (@…)
  compte_id text not null,
  nom text not null default '',
  -- chiffré par le serveur ; jamais rendu, jamais exporté
  jeton text not null,
  expire_le timestamptz not null,
  connecte_le timestamptz not null default now(),
  maj_le timestamptz not null default now(),
  primary key (user_id, reseau)
);

alter table public.studio_comptes_sociaux enable row level security;
-- Aucune politique : RLS activée sans politique = aucune ligne pour anon et authenticated.
revoke all on public.studio_comptes_sociaux from anon, authenticated;

create table if not exists public.studio_publications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  projet_id uuid not null references public.studio_projets(id) on delete cascade,
  version integer not null,
  support text not null,
  ecran integer not null default 1,
  reseau text not null check (reseau in ('instagram')),
  statut text not null check (statut in ('en_cours', 'publie', 'echec')),
  -- chez le réseau : le conteneur créé, puis la publication
  conteneur_id text,
  media_id text,
  erreur text,
  tentatives integer not null default 1,
  par uuid,
  cree_le timestamptz not null default now(),
  maj_le timestamptz not null default now(),
  unique (projet_id, version, support, ecran, reseau)
);
create index if not exists studio_publications_compte on public.studio_publications (user_id, cree_le desc);

alter table public.studio_publications enable row level security;
drop policy if exists "studio_publications lecture" on public.studio_publications;
create policy "studio_publications lecture" on public.studio_publications for select using (public.can_read_owner(user_id));

revoke insert, update, delete on public.studio_publications from anon, authenticated;
