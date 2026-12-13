-- D1-B — le brouillon séparé (ROADMAP-PERFECTION, vague 1, point 5).
--
-- Avant : la page publique lisait les mêmes lignes que l'éditeur. Sur une page en
-- ligne, une saisie à moitié tapée partait chez les clients 800 ms plus tard.
--
-- Après : `pages.version_publiee` garde ce que les clients voient — titre, thème et
-- blocs, figés au moment où l'on publie. L'éditeur continue d'écrire `pages` et
-- `blocks` (le brouillon) ; la page publique lit la version publiée.
--
--   - Passer une page en ligne (éditeur, tableau de bord, n'importe quel chemin)
--     fige la version (à la mise à jour seulement : à l'insertion, ses blocs
--     n'existent pas encore ; une page créée déjà en ligne est lue en direct) : déclencheur `version_au_passage_en_ligne`, dans la base,
--     pour qu'aucun chemin ne l'oublie.
--   - « Mettre à jour la page » sur une page déjà en ligne : `publier_la_version`.
--   - « Ma carte » reste en direct, c'est son rôle : `reporter_en_ligne` recopie
--     dans la version publiée les seuls blocs qu'elle vient d'écrire.
--
-- Toutes les fonctions sont « invoker » : elles lisent et écrivent sous la RLS de qui
-- les appelle. Écrire `version_publiee` directement ne donne rien de plus que ce que
-- le propriétaire peut déjà faire (écrire ses blocs, puis publier).
--
-- Une page publiée sans version (avant cette migration, ou si `version_publiee` est
-- vidée) est lue en direct, comme avant : rien ne casse.
--
-- Au 13 déc. : 7 pages, 5 publiées, 21 blocs au plus par page, 2,3 Ko au plus par bloc.
-- Les 5 pages publiées reçoivent leur version telle qu'elles sont en ligne (aucun
-- changement visible).
--
-- Retour arrière : `drop trigger version_au_passage_en_ligne on public.pages;` puis
-- `alter table public.pages drop column version_publiee;` et supprimer les fonctions
-- (le code relit alors le direct, sans erreur).

alter table public.pages add column if not exists version_publiee jsonb;

comment on column public.pages.version_publiee is
  'Ce que les clients voient : {title, theme, blocks[], publiee_le}. Null = page lue en direct (ancien comportement).';

-- Les blocs de la page, tels qu'ils sont dans le brouillon, dans l'ordre.
create or replace function public.blocs_de_la_page(p_page uuid)
returns jsonb language sql stable set search_path = public as $$
  select coalesce(jsonb_agg(to_jsonb(b) order by b.position, b.created_at), '[]'::jsonb)
  from public.blocks b where b.page_id = p_page
$$;

-- Au passage en ligne (quel que soit le chemin) : la version est figée.
create or replace function public.version_au_passage_en_ligne()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.status = 'published' and old.status is distinct from 'published' then
    new.version_publiee := jsonb_build_object(
      'title', new.title, 'theme', new.theme,
      'blocks', public.blocs_de_la_page(new.id), 'publiee_le', now());
  end if;
  return new;
end $$;

drop trigger if exists version_au_passage_en_ligne on public.pages;
create trigger version_au_passage_en_ligne before update of status on public.pages
  for each row execute function public.version_au_passage_en_ligne();

-- « Mettre à jour la page » : la version en ligne devient le brouillon. Vrai si
-- une ligne a été écrite (page en ligne ET droit de l'écrire).
create or replace function public.publier_la_version(p_page uuid)
returns boolean language sql volatile set search_path = public as $$
  with ecrite as (
    update public.pages p
       set version_publiee = jsonb_build_object(
             'title', p.title, 'theme', p.theme,
             'blocks', public.blocs_de_la_page(p.id), 'publiee_le', now())
     where p.id = p_page and p.status = 'published'
    returning 1
  )
  select exists (select 1 from ecrite)
$$;

-- « Ma carte » : les blocs qu'elle vient d'écrire passent en ligne, eux seuls.
-- Un bloc déjà publié est remplacé ; un bloc nouveau (import, ardoise) est ajouté ;
-- l'ordre suit les positions. Le reste de la version publiée ne bouge pas.
-- Vrai si une version a été écrite ; faux si la page n'a pas de version (lue en
-- direct : rien à reporter) ou n'est pas accessible.
create or replace function public.reporter_en_ligne(p_page uuid, p_blocs uuid[])
returns boolean language sql volatile set search_path = public as $$
  with ecrite as (
    update public.pages p
       set version_publiee = jsonb_set(p.version_publiee, '{blocks}', (
             select coalesce(jsonb_agg(e order by coalesce((e->>'position')::int, 0), e->>'created_at'), '[]'::jsonb)
             from (
               select e from jsonb_array_elements(coalesce(p.version_publiee->'blocks', '[]'::jsonb)) e
                where not ((e->>'id') = any (select x::text from unnest(p_blocs) x))
               union all
               select to_jsonb(b) from public.blocks b where b.page_id = p_page and b.id = any (p_blocs)
             ) tous(e)))
     where p.id = p_page and p.version_publiee is not null
    returning 1
  )
  select exists (select 1 from ecrite)
$$;

-- Les pages en ligne reçoivent leur version : exactement ce qu'elles montrent.
update public.pages p
   set version_publiee = jsonb_build_object(
         'title', p.title, 'theme', p.theme,
         'blocks', public.blocs_de_la_page(p.id), 'publiee_le', now())
 where p.status = 'published' and p.version_publiee is null;

revoke execute on function public.blocs_de_la_page(uuid) from public, anon;
grant execute on function public.blocs_de_la_page(uuid) to authenticated, service_role;
revoke execute on function public.publier_la_version(uuid) from public, anon;
grant execute on function public.publier_la_version(uuid) to authenticated, service_role;
revoke execute on function public.reporter_en_ligne(uuid, uuid[]) from public, anon;
grant execute on function public.reporter_en_ligne(uuid, uuid[]) to authenticated, service_role;
