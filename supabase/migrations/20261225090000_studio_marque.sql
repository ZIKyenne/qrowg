-- L7 (v744) — Sa marque en un réglage.
--
-- La couleur principale et « toujours aux couleurs de ma page », posées sur
-- chaque annonce NEUVE du Studio : { "accent": "#RRGGBB" | "", "couleurs": "page" | "" }.
-- Le code lit l'absence de la colonne comme une marque vide, et n'écrit la
-- marque que lorsque le gérant la change : avant cette migration, les autres
-- réglages s'enregistrent comme avant ; seule la marque est refusée.
--
-- Idempotente. Aucune donnée existante n'est touchée.

alter table public.studio_preferences
  add column if not exists marque jsonb not null default '{}'::jsonb;

comment on column public.studio_preferences.marque is
  'L7 : marque du gérant posée sur chaque annonce neuve — { accent: "#RRGGBB" | "", couleurs: "page" | "" }';
