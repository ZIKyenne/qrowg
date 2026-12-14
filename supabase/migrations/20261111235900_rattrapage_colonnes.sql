-- Colonnes et table ajoutées à la main en production, jamais écrites ici.
--
-- Constaté le 14 déc. 2026 en rejouant toutes les migrations sur un Postgres neuf :
-- 20261112090000 échouait (`free_published_since` n'existait pas), et le code écrit
-- dans des colonnes qu'aucun fichier ne créait (`scans.utm_*`, `qr_codes.print_*`,
-- `pages.paused_at`). Une base reconstruite depuis le dépôt aurait perdu les scans.
--
-- RIEN À FAIRE en production : tout y est déjà, `if not exists` ne touche à rien.

alter table public.profiles add column if not exists free_published_since timestamptz;
alter table public.profiles add column if not exists pro_bonus_until      timestamptz;
alter table public.profiles add column if not exists quota_alert_month    text;

alter table public.pages add column if not exists expires_at   timestamptz;
alter table public.pages add column if not exists paused_at    timestamptz;
alter table public.pages add column if not exists pause_reason text;

alter table public.scans add column if not exists utm_source   text;
alter table public.scans add column if not exists utm_medium   text;
alter table public.scans add column if not exists utm_campaign text;

alter table public.qr_codes add column if not exists print_design jsonb;
alter table public.qr_codes add column if not exists print_format text default 'a4';

create table if not exists public.plan_limits (
  plan              public.subscription_plan primary key,
  max_pages         integer not null,
  max_domains       integer not null,
  qr_dynamique      boolean not null,
  retention_stats_j integer not null,
  badge_qrowg       boolean not null,
  pause_apres_jours integer,
  equipe            boolean not null,
  api               boolean not null
);
