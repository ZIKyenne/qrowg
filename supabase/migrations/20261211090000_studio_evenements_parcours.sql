-- Studio QRowg — mesure du parcours (v480). ADDITIVE, à appliquer à la main.
--
-- Six événements de plus, toujours sans contenu (ni faits, ni titre, ni
-- adresse) : identifiants techniques, catégorie (format, origine), durée.
--   fichier_recupere       un fichier d'une version téléchargé (origine : telechargement | partage)
--   publication_declaree   « publié » déclaré sur un support (origine : premiere | redeclaration)
--   support_a_relire       un support publié devient périmé (la page a changé)
--   date_confirmee         la date lue dans la page est confirmée
--   date_corrigee          la date ou l'heure changée APRÈS une confirmation
--   soiree_choisie         une soirée choisie dans la liste de la page (origine : nouvelle | existante)
-- Les lignes existantes restent valides : la contrainte ne fait que s'élargir.

alter table public.studio_evenements drop constraint if exists studio_evenements_nom_check;
alter table public.studio_evenements add constraint studio_evenements_nom_check check (nom in (
  'preparation_demarree', 'export_reussi', 'export_echoue', 'pack_recupere', 'seconde_creation_autre_jour',
  'fichier_recupere', 'publication_declaree', 'support_a_relire', 'date_confirmee', 'date_corrigee', 'soiree_choisie'
));

create index if not exists studio_evenements_projet on public.studio_evenements (projet_id, nom) where projet_id is not null;
