-- Les clics sur « Fait avec QRowg » n'étaient jamais enregistrés.
--
-- L'application écrit l'événement `badge` dans `page_events` ; la contrainte
-- n'acceptait que scroll, impression, dwell et tap. La base refusait la ligne, et
-- l'application ne lisait pas le refus : 0 clic enregistré depuis le lot v173,
-- contre plus de 2 400 événements des autres types (relevé du 14 déc. 2026).
--
-- À APPLIQUER en production. Aucune donnée n'est touchée.

alter table public.page_events drop constraint if exists page_events_kind_check;
alter table public.page_events add constraint page_events_kind_check
  check (kind in ('scroll', 'impression', 'dwell', 'tap', 'badge'));
