-- Studio QRowg — étape 1 (fermeture exceptionnelle) et socle des étapes suivantes.
--
-- Le Studio prépare ce qu'il faut publier, envoyer et imprimer quand une page
-- change PUBLIQUEMENT. QRowg n'a pas de révision publiée (les blocs sont édités
-- en place) : le Studio tient donc SA photo des faits publiés, page par page,
-- et numérote lui-même les révisions qu'il traite (`studio_sources`).
--
-- Cloisonnement : le locataire est le compte PROPRIÉTAIRE (`user_id`), comme
-- pour pages/blocks/qr_codes. Lecture via `can_read_owner`, écriture via
-- `can_write_owner` (rôle editor au moins) — les helpers de l'équipe.
-- Les tâches de fond, les rendus et les envois n'écrivent qu'avec la clé de
-- service : aucune policy d'écriture n'est ouverte sur ces tables-là.
--
-- Compatible avec l'existant : uniquement des créations, rien n'est modifié.

-- 1) Préférences du Studio, une ligne par compte propriétaire.
create table if not exists public.studio_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  -- { "fermeture": "auto" | "proposer" | "demande", "horaires": …, "soiree": … }
  modes jsonb not null default '{}'::jsonb,
  -- { "fermeture": ["story","a4","post","legende"], … }
  formats jsonb not null default '{}'::jsonb,
  -- { "fermeture": "fermeture-affiche", … } : modèle par défaut par usage
  modeles jsonb not null default '{}'::jsonb,
  -- Destinataire du récapitulatif : n'est utilisé qu'une fois confirmé.
  destinataire text,
  destinataire_confirme_le timestamptz,
  -- Envoi automatique du récapitulatif, réglé À PART de la génération.
  envoi_auto boolean not null default false,
  instagram text,
  updated_at timestamptz not null default now()
);
alter table public.studio_preferences enable row level security;
drop policy if exists "studio_preferences lecture" on public.studio_preferences;
create policy "studio_preferences lecture" on public.studio_preferences for select using (public.can_read_owner(user_id));
drop policy if exists "studio_preferences ecriture" on public.studio_preferences;
create policy "studio_preferences ecriture" on public.studio_preferences for insert with check (public.can_write_owner(user_id));
drop policy if exists "studio_preferences maj" on public.studio_preferences;
create policy "studio_preferences maj" on public.studio_preferences for update using (public.can_write_owner(user_id)) with check (public.can_write_owner(user_id));

-- 2) La photo des faits publiés, par page (révision traitée + faits normalisés).
create table if not exists public.studio_sources (
  page_id uuid primary key references public.pages(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  revision integer not null default 0,
  faits jsonb,
  publie_le timestamptz not null default now()
);
alter table public.studio_sources enable row level security;
drop policy if exists "studio_sources lecture" on public.studio_sources;
create policy "studio_sources lecture" on public.studio_sources for select using (public.can_read_owner(user_id));

-- 3) Le travail de fond : une ligne par (page, révision) — clé d'idempotence.
create table if not exists public.studio_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  page_id uuid not null references public.pages(id) on delete cascade,
  revision integer not null,
  origine text not null default 'publication',
  changements jsonb not null default '[]'::jsonb,
  -- en_file | en_cours | a_confirmer | termine | partiel | echec | ignore
  statut text not null default 'en_file',
  tentatives integer not null default 0,
  erreur text,
  cree_le timestamptz not null default now(),
  maj_le timestamptz not null default now(),
  unique (page_id, revision)
);
create index if not exists studio_jobs_reprise on public.studio_jobs (statut, maj_le);
alter table public.studio_jobs enable row level security;
drop policy if exists "studio_jobs lecture" on public.studio_jobs;
create policy "studio_jobs lecture" on public.studio_jobs for select using (public.can_read_owner(user_id));

-- 4) Les projets : un par (page, source métier stable, usage).
create table if not exists public.studio_projets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  page_id uuid references public.pages(id) on delete set null,
  usage text not null,
  -- 'page' (né d'une publication) ou 'manuel'
  source_type text not null default 'page',
  source_cle text not null,
  revision_source integer not null default 0,
  modele_id text not null,
  modele_version integer not null,
  identite jsonb not null default '{}'::jsonb,
  faits_origine jsonb not null default '{}'::jsonb,
  faits jsonb not null default '{}'::jsonb,
  conflits jsonb not null default '[]'::jsonb,
  alertes jsonb not null default '[]'::jsonb,
  retouches jsonb not null default '{}'::jsonb,
  version integer not null default 1,
  -- pret | a_relire | conflit | source_annulee | remplace
  etat text not null default 'pret',
  cree_le timestamptz not null default now(),
  maj_le timestamptz not null default now(),
  unique (user_id, source_cle, usage)
);
create index if not exists studio_projets_compte on public.studio_projets (user_id, maj_le desc);
alter table public.studio_projets enable row level security;
drop policy if exists "studio_projets lecture" on public.studio_projets;
create policy "studio_projets lecture" on public.studio_projets for select using (public.can_read_owner(user_id));
drop policy if exists "studio_projets creation" on public.studio_projets;
create policy "studio_projets creation" on public.studio_projets for insert with check (public.can_write_owner(user_id));
drop policy if exists "studio_projets maj" on public.studio_projets;
create policy "studio_projets maj" on public.studio_projets for update using (public.can_write_owner(user_id)) with check (public.can_write_owner(user_id));
drop policy if exists "studio_projets suppression" on public.studio_projets;
create policy "studio_projets suppression" on public.studio_projets for delete using (public.can_write_owner(user_id));

-- 5) Versions immuables : ce qui a servi à produire un fichier.
create table if not exists public.studio_versions (
  projet_id uuid not null references public.studio_projets(id) on delete cascade,
  version integer not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  modele_id text not null,
  modele_version integer not null,
  faits jsonb not null,
  retouches jsonb not null,
  identite jsonb not null,
  cree_le timestamptz not null default now(),
  primary key (projet_id, version)
);
alter table public.studio_versions enable row level security;
drop policy if exists "studio_versions lecture" on public.studio_versions;
create policy "studio_versions lecture" on public.studio_versions for select using (public.can_read_owner(user_id));

-- 6) Exports : un par (projet, version, format). Fichier dans le bucket PRIVÉ.
create table if not exists public.studio_exports (
  id uuid primary key default gen_random_uuid(),
  projet_id uuid not null references public.studio_projets(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  version integer not null,
  format text not null,
  -- en_file | en_cours | pret | echec
  statut text not null default 'en_file',
  chemin text,
  fichier text,
  octets integer,
  tentatives integer not null default 0,
  erreur text,
  telecharge_le timestamptz,
  maj_le timestamptz not null default now(),
  unique (projet_id, version, format)
);
alter table public.studio_exports enable row level security;
drop policy if exists "studio_exports lecture" on public.studio_exports;
create policy "studio_exports lecture" on public.studio_exports for select using (public.can_read_owner(user_id));

-- 7) Suivi par support : publié par le gérant, avec la version diffusée.
create table if not exists public.studio_supports (
  projet_id uuid not null references public.studio_projets(id) on delete cascade,
  support text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  -- a_faire | publie | ecarte
  statut text not null default 'a_faire',
  version_publiee integer,
  publie_le timestamptz,
  a_relire boolean not null default false,
  historique jsonb not null default '[]'::jsonb,
  primary key (projet_id, support)
);
alter table public.studio_supports enable row level security;
drop policy if exists "studio_supports lecture" on public.studio_supports;
create policy "studio_supports lecture" on public.studio_supports for select using (public.can_read_owner(user_id));
drop policy if exists "studio_supports maj" on public.studio_supports;
create policy "studio_supports maj" on public.studio_supports for update using (public.can_write_owner(user_id)) with check (public.can_write_owner(user_id));
drop policy if exists "studio_supports creation" on public.studio_supports;
create policy "studio_supports creation" on public.studio_supports for insert with check (public.can_write_owner(user_id));

-- 8) Récapitulatifs : un par (page, révision, destinataire) — jamais deux fois.
create table if not exists public.studio_envois (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  page_id uuid references public.pages(id) on delete cascade,
  revision integer not null,
  destinataire text not null,
  cle text not null unique,
  -- prepare | envoye | echec | remplace | desactive
  statut text not null default 'prepare',
  sujet text,
  projets jsonb not null default '[]'::jsonb,
  tentatives integer not null default 0,
  erreur text,
  fournisseur_id text,
  envoye_le timestamptz,
  cree_le timestamptz not null default now()
);
alter table public.studio_envois enable row level security;
drop policy if exists "studio_envois lecture" on public.studio_envois;
create policy "studio_envois lecture" on public.studio_envois for select using (public.can_read_owner(user_id));

-- 9) Fichiers produits : bucket PRIVÉ, aucune policy utilisateur. Le
--    téléchargement passe par /api/studio/fichier, qui vérifie l'accès au
--    projet sous RLS avant de lire le fichier avec la clé de service.
insert into storage.buckets (id, name, public, file_size_limit)
values ('studio-exports', 'studio-exports', false, 26214400)
on conflict (id) do nothing;
