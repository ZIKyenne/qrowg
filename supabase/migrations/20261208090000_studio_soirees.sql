-- Studio QRowg — étape 2 : soirées, programmes, rappels, annulations, reports.
--
-- À appliquer APRÈS 20261207120000_studio_qrowg.sql. Uniquement des ajouts de
-- colonnes avec valeur par défaut et le remplacement d'une contrainte d'unicité
-- par une plus fine : les lignes de l'étape 1 restent valides telles quelles.

-- 1) Projets : faits à confirmer, annonce liée à l'alcool, relecture.
alter table public.studio_projets
  -- Faits lus dans un texte libre (date « 19 novembre ») : le gérant les
  -- confirme avant que la création soit présentée comme prête.
  add column if not exists a_confirmer jsonb not null default '[]'::jsonb,
  -- Annonce liée à l'alcool : repérée pour relecture (jamais « validée » par l'outil).
  add column if not exists alcool boolean not null default false,
  -- La version relue par le gérant. Pendant le pilote, une annonce liée à
  -- l'alcool ne peut être déclarée publiée que dans la version relue.
  add column if not exists relu_version integer;

-- 1 bis) Préférences : la mention sanitaire des annonces liées à l'alcool
--        (ajoutée d'office ; le commerçant peut la retirer de ses réglages).
alter table public.studio_preferences
  add column if not exists mention_alcool boolean not null default true;

-- 2) Supports : échéance (le rappel jour J d'une soirée).
alter table public.studio_supports
  add column if not exists echeance date;
create index if not exists studio_supports_echeance on public.studio_supports (user_id, echeance) where echeance is not null;

-- 3) Exports : un programme dense se découpe en plusieurs écrans (story 1/2, 2/2).
alter table public.studio_exports
  add column if not exists ecran integer not null default 1;
alter table public.studio_exports
  drop constraint if exists studio_exports_projet_id_version_format_key;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'studio_exports_projet_version_format_ecran_key') then
    alter table public.studio_exports
      add constraint studio_exports_projet_version_format_ecran_key unique (projet_id, version, format, ecran);
  end if;
end $$;
