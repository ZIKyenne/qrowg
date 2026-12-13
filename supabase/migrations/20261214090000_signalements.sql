-- « Signaler ce contenu » et suspension (vague 2, point 6 ; 13 déc. 2026).
--
-- Pourquoi : si UNE page d'hameçonnage hébergée ici est signalée à Google Safe
-- Browsing, c'est le domaine entier qui s'affiche en rouge — tous les QR
-- imprimés de tous les commerçants. C'est aussi une obligation d'hébergeur
-- (LCEN, art. 6) : offrir un moyen de signaler, et retirer promptement.
--
-- 1) `signalements` : ce que les visiteurs signalent. Écrit et lu par le
--    serveur seul (RLS sans policy) ; aucune donnée sur l'auteur, hormis un
--    contact facultatif qu'il choisit de laisser.
-- 2) `suspendu_le` sur pages, qr_codes et instant_qrs : un contenu suspendu ne
--    s'affiche plus et ne redirige plus. Seul le serveur (service_role) pose ou
--    lève une suspension : le propriétaire ne peut pas se rétablir lui-même.
--
-- Le code déployé AVANT cette migration tient : il lit ces colonnes par
-- `select *` (absentes = non suspendu) et retombe sur l'e-mail aux admins si la
-- table manque.

create table if not exists public.signalements (
  id          uuid primary key default gen_random_uuid(),
  cible       text not null check (cible in ('page', 'qr')),
  reference   text not null check (char_length(reference) between 1 and 120),
  motif       text not null check (motif in ('hameconnage', 'arnaque', 'illicite', 'droits', 'autre')),
  details     text check (char_length(details) <= 1000),
  contact     text check (char_length(contact) <= 200),
  statut      text not null default 'nouveau' check (statut in ('nouveau', 'suspendu', 'classe')),
  cree_le     timestamptz not null default now(),
  traite_le   timestamptz
);

alter table public.signalements enable row level security;
create index if not exists signalements_statut_cree_le on public.signalements (statut, cree_le desc);
revoke all on public.signalements from anon, authenticated;

alter table public.pages       add column if not exists suspendu_le timestamptz;
alter table public.qr_codes    add column if not exists suspendu_le timestamptz;
alter table public.instant_qrs add column if not exists suspendu_le timestamptz;

-- Seul le serveur suspend ou rétablit.
create or replace function public.garde_suspension()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    if tg_op = 'INSERT' then
      new.suspendu_le := null;
    elsif new.suspendu_le is distinct from old.suspendu_le then
      raise exception 'Modification non autorisée : seule la modération suspend ou rétablit un contenu.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists garde_suspension on public.pages;
create trigger garde_suspension before insert or update on public.pages
  for each row execute function public.garde_suspension();
drop trigger if exists garde_suspension on public.qr_codes;
create trigger garde_suspension before insert or update on public.qr_codes
  for each row execute function public.garde_suspension();
drop trigger if exists garde_suspension on public.instant_qrs;
create trigger garde_suspension before insert or update on public.instant_qrs
  for each row execute function public.garde_suspension();

revoke execute on function public.garde_suspension() from public, anon, authenticated;
