-- L11 (v745) — La boucle de l'écran de la salle, réglable.
--
-- La durée de chaque annonce sur l'écran : { "secondes": 8 | 12 | 20 }.
-- Le code lit l'absence de la colonne comme la durée par défaut (12 s), et
-- n'écrit ce réglage que lorsque le gérant le change : avant cette migration,
-- les autres réglages s'enregistrent comme avant ; seule la durée est refusée.
-- La pause d'une annonce n'a pas besoin de colonne : c'est le visuel « Écran de
-- la salle » de l'annonce marqué écarté (studio_supports, support = 'ecran').
--
-- Idempotente. Aucune donnée existante n'est touchée.

alter table public.studio_preferences
  add column if not exists ecran jsonb not null default '{}'::jsonb;

comment on column public.studio_preferences.ecran is
  'L11 : réglage de l''écran de la salle — { secondes: 8 | 12 | 20 }';
