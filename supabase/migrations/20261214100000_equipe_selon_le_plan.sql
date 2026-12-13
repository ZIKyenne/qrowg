-- Équipe : les droits suivent le plan du propriétaire, et un éditeur ne supprime plus
-- (ROADMAP-PERFECTION, vague 0, point 9).
--
-- Deux défauts, tous deux dans la base :
--
--   1. `can_read_owner` / `can_write_owner` ne regardaient que l'appartenance à
--      l'équipe. Un propriétaire revenu au gratuit gardait donc une équipe qui
--      lisait et modifiait tout son contenu — l'équipe est une fonction Multi-sites.
--   2. « Suppression pages equipe » et « Suppression qr equipe » utilisaient
--      `can_write_owner`, qui vaut pour le rôle éditeur. Supprimer une page supprime
--      ses QR imprimés (cascade), sans corbeille : un éditeur pouvait rendre muets
--      tous les supports d'un commerce.
--
-- Après : un membre n'accède au contenu que si le plan du propriétaire comprend
-- l'équipe (`business`, seul palier où `limits.team` > 0 dans lib/plans.ts). La
-- suppression d'une page ou d'un QR revient au propriétaire et aux administrateurs
-- de son équipe. Le propriétaire, lui, garde tous ses droits quel que soit son plan.
--
-- Rien n'est effacé : les équipes et leurs membres restent en place, et l'accès
-- revient tel quel si le propriétaire reprend Multi-sites.
--
-- Au moment de l'écriture (13 déc.) : 2 équipes, 0 membre — aucun accès réel ne change.
--
-- Retour arrière : recréer can_read_owner / can_write_owner depuis
-- 20260728120000_team_foundation.sql et les deux policies de suppression avec
-- `using (public.can_write_owner(user_id))` ; supprimer les trois fonctions ajoutées.

-- Le plan du propriétaire ouvre-t-il l'équipe ? (Seule source en base ; lib/plans.ts
-- `canTeam` est la même règle côté code.)
create or replace function public.equipe_ouverte(p_owner uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = p_owner and p.plan = 'business')
$$;

create or replace function public.can_read_owner(p_owner uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select p_owner = auth.uid()
    or (
      exists (
        select 1
        from public.team_members tm
        join public.teams t on t.id = tm.team_id
        where t.owner_id = p_owner and tm.user_id = auth.uid()
      )
      and public.equipe_ouverte(p_owner)
    )
$$;

create or replace function public.can_write_owner(p_owner uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select p_owner = auth.uid()
    or (
      exists (
        select 1
        from public.team_members tm
        join public.teams t on t.id = tm.team_id
        where t.owner_id = p_owner and tm.user_id = auth.uid()
          and public.team_role_rank(tm.role) >= public.team_role_rank('editor')
      )
      and public.equipe_ouverte(p_owner)
    )
$$;

-- Supprimer (page, QR) : le propriétaire, ou un administrateur de son équipe.
create or replace function public.can_delete_owner(p_owner uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select p_owner = auth.uid()
    or (
      exists (
        select 1
        from public.team_members tm
        join public.teams t on t.id = tm.team_id
        where t.owner_id = p_owner and tm.user_id = auth.uid()
          and public.team_role_rank(tm.role) >= public.team_role_rank('admin')
      )
      and public.equipe_ouverte(p_owner)
    )
$$;

drop policy if exists "Suppression pages equipe" on public.pages;
create policy "Suppression pages equipe" on public.pages
  for delete using (public.can_delete_owner(user_id));

drop policy if exists "Suppression qr equipe" on public.qr_codes;
create policy "Suppression qr equipe" on public.qr_codes
  for delete using (public.can_delete_owner(user_id));

-- Les propriétaires dont `p_user` voit le contenu par une équipe OUVERTE (lui-même
-- exclu, le code l'ajoute). Lu par lib/team.ts `accessibleOwnerIds`, la source des
-- listes et des routes serveur : sans elle, un membre d'une équipe fermée voyait
-- encore la page en ligne du propriétaire comme « la sienne » dans l'éditeur.
-- Ne répond que pour soi (ou pour le serveur, qui l'appelle pour un rapport).
create or replace function public.proprietaires_accessibles(p_user uuid)
returns table(owner_id uuid) language sql stable security definer set search_path = public as $$
  select distinct t.owner_id
  from public.team_members tm
  join public.teams t on t.id = tm.team_id
  where tm.user_id = p_user
    and (p_user = auth.uid() or auth.role() = 'service_role')
    and public.equipe_ouverte(t.owner_id)
$$;

-- Droits : `equipe_ouverte` ne sert qu'aux fonctions ci-dessus (exécutées en tant
-- que propriétaire) : fermée aux comptes. `can_delete_owner` est lue par une policy
-- (même régime que can_write_owner). `proprietaires_accessibles` : comptes connectés
-- et serveur.
revoke execute on function public.equipe_ouverte(uuid) from public, anon, authenticated;
revoke execute on function public.can_delete_owner(uuid) from public;
grant execute on function public.can_delete_owner(uuid) to anon, authenticated, service_role;
revoke execute on function public.proprietaires_accessibles(uuid) from public, anon;
grant execute on function public.proprietaires_accessibles(uuid) to authenticated, service_role;
