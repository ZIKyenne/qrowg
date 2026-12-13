-- Suite de D1-B (brouillon séparé) : un clic ne dépend plus de l'existence du bloc
-- dans le brouillon.
--
-- `block_clicks.block_id` était obligatoire et supprimé en cascade avec le bloc.
-- Depuis que l'éditeur écrit un brouillon, un bloc retiré du brouillon reste EN
-- LIGNE jusqu'à « Mettre à jour la page » : les clics qu'il recevait étaient refusés
-- (clé étrangère), et ceux déjà comptés disparaissaient avec lui.
--
-- Après : le clic reste, avec sa page, sa cible et son support ; seul le lien vers
-- le bloc se vide. Les clics partent toujours avec la page (cascade sur page_id).
--
-- La clé étrangère est gardée : les statistiques lisent `blocks(type)` à travers elle.
--
-- Retour arrière : supprimer les lignes où block_id est null, puis
-- `alter column block_id set not null` et recréer la clé en `on delete cascade`.

alter table public.block_clicks alter column block_id drop not null;

alter table public.block_clicks drop constraint if exists block_clicks_block_id_fkey;
alter table public.block_clicks
  add constraint block_clicks_block_id_fkey
  foreign key (block_id) references public.blocks(id) on delete set null;
