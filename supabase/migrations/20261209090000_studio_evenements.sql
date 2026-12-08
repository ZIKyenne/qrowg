-- Studio QRowg — mesure de l'usage (v439).
--
-- Cinq événements invariants, sans aucun contenu d'annonce (ni faits, ni
-- titre, ni adresse) : de quoi mesurer l'usage Multi-sites et le coût par pack.
-- `cle` est unique : un retry ou une tâche reprise ne compte pas deux fois.
-- Écrit et lu par le serveur seul (client service-role) : RLS activée, aucune
-- politique — un compte ne lit ni n'écrit cette table depuis le navigateur.
-- À appliquer à la main dans l'éditeur SQL (voir mémoire « migrations hors tracker »).

create table if not exists public.studio_evenements (
  id bigint generated always as identity primary key,
  cle text not null unique,
  nom text not null check (nom in ('preparation_demarree', 'export_reussi', 'export_echoue', 'pack_recupere', 'seconde_creation_autre_jour')),
  user_id uuid not null references auth.users(id) on delete cascade,
  projet_id uuid references public.studio_projets(id) on delete set null,
  usage text,
  format text,
  origine text,
  duree_ms integer check (duree_ms is null or duree_ms >= 0),
  octets integer check (octets is null or octets >= 0),
  cree_le timestamptz not null default now()
);

create index if not exists studio_evenements_nom_date on public.studio_evenements (nom, cree_le desc);
create index if not exists studio_evenements_compte on public.studio_evenements (user_id, nom, cree_le);

alter table public.studio_evenements enable row level security;
