-- Studio QRowg — un tirage ne bloque plus la suppression d'une page (K2, docs/STUDIO-ROADMAP-MAXIMUM.md, étape K).
--
-- `studio_tirages.qr_code_id` était en `on delete restrict`. Or supprimer une
-- page supprime ses QR en cascade (`qr_codes.page_id … on delete cascade`) :
-- un seul tirage faisait donc échouer la suppression de la page, et celle du
-- compte. Désormais le tirage suit son QR (`cascade`) ; la création, elle,
-- reste (`studio_projets.page_id … on delete set null`) et reprend le QR de sa
-- page à la prochaine affiche. Ne plus supprimer un QR imprimé par erreur est
-- une règle de l'application (le mettre en pause), pas de la base.
--
-- Rejouable, et sans effet si la table n'existe pas encore : la migration
-- 20261218090000 (corrigée dans le même lot) la crée alors directement en `cascade`.
-- À appliquer à la main, APRÈS 20261218090000 si celle-ci l'a déjà été.

do $$
begin
  if to_regclass('public.studio_tirages') is not null then
    alter table public.studio_tirages drop constraint if exists studio_tirages_qr_code_id_fkey;
    alter table public.studio_tirages
      add constraint studio_tirages_qr_code_id_fkey
      foreign key (qr_code_id) references public.qr_codes(id) on delete cascade;
  end if;
end $$;
