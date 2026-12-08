-- Studio QRowg — seul le serveur écrit (v440).
--
-- Relecture sécurité du 8 décembre : les politiques d'écriture de
-- `studio_preferences`, `studio_projets` et `studio_supports` laissaient le
-- client Supabase du NAVIGATEUR (clé publique + session) écrire n'importe
-- quelle colonne, sans passer par les contrôles des actions serveur. Exemples :
--   · poser soi-même `destinataire_confirme_le` → contourner la confirmation
--     d'adresse et faire envoyer des e-mails par QRowg à n'importe qui ;
--   · écrire `faits.qr` = une adresse quelconque → un QR de hameçonnage sur
--     l'affiche imprimée ; `identite.couleurs` = `url(...)` → le moteur de
--     rendu irait chercher cette adresse ;
--   · écrire `relu_version` / `etat` → passer la relecture « alcool ».
--
-- Désormais : LECTURE sous RLS (propriétaire et équipe), ÉCRITURE par la clé de
-- service seule, dans les actions serveur, après contrôle du rôle (éditeur au
-- moins ; admin pour les réglages d'envoi) et validation des valeurs.
-- Rejouable. À appliquer à la main, APRÈS les trois migrations Studio précédentes.

drop policy if exists "studio_preferences ecriture" on public.studio_preferences;
drop policy if exists "studio_preferences maj" on public.studio_preferences;
drop policy if exists "studio_projets creation" on public.studio_projets;
drop policy if exists "studio_projets maj" on public.studio_projets;
drop policy if exists "studio_projets suppression" on public.studio_projets;
drop policy if exists "studio_supports maj" on public.studio_supports;
drop policy if exists "studio_supports creation" on public.studio_supports;

-- Ceinture et bretelles : même si une politique d'écriture revenait un jour,
-- les rôles du navigateur n'ont plus le DROIT d'écrire sur ces tables.
revoke insert, update, delete on
  public.studio_preferences, public.studio_sources, public.studio_jobs, public.studio_projets,
  public.studio_versions, public.studio_exports, public.studio_supports, public.studio_envois,
  public.studio_evenements
from anon, authenticated;
