-- Studio QRowg — un QR par affiche (v539, étape 5 de docs/STUDIO-FEUILLE-DE-ROUTE.md).
--
-- Une affiche imprimée reçoit SON QR (une ligne de `qr_codes` de plus sur la
-- même page, comme un support « Vitrine » ou « Table 4 ») : ses scans se
-- comptent à part, par les mécanismes qui existent déjà (`/q/[code]`, `scans`,
-- `qr_source`, écran « Par support »). Cette table ne fait que LIER une
-- création du Studio à son QR. Cadrage : docs/STUDIO-P3-CADRAGE.md.
--
-- · Une clé stable par création et par emplacement, pas par version : le QR
--   imprimé survit à une correction (seul `version` avance).
-- · `on delete cascade` sur le QR (K2, 23 déc. — était `restrict`) : supprimer
--   une page supprime ses QR, et un tirage bloquait alors la suppression de la
--   page et du compte. Ne pas supprimer un QR imprimé par erreur est une règle
--   de l'application (le mettre en pause), pas de la base.
-- · Lecture sous RLS (propriétaire et équipe) ; écriture par la clé de service
--   seule, comme toutes les tables du Studio depuis le 10 décembre.
--
-- Additive, rejouable, aucune colonne existante touchée. Sans elle, ou sans
-- `STUDIO_QR_TIRAGE=1` côté serveur, rien ne change : l'affiche garde le QR de
-- la page. À appliquer à la main.

create table if not exists public.studio_tirages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  projet_id uuid not null references public.studio_projets(id) on delete cascade,
  -- version du dernier fichier tiré avec ce QR
  version integer not null,
  qr_code_id uuid not null references public.qr_codes(id) on delete cascade,
  emplacement text not null default 'affiche' check (emplacement in ('affiche', 'vitrine', 'tables')),
  exemplaires integer check (exemplaires is null or exemplaires > 0),
  -- déclaré par le gérant, sinon null
  imprime_le date,
  cree_le timestamptz not null default now(),
  unique (projet_id, emplacement)
);
create index if not exists studio_tirages_qr on public.studio_tirages (qr_code_id);

alter table public.studio_tirages enable row level security;
drop policy if exists "studio_tirages lecture" on public.studio_tirages;
create policy "studio_tirages lecture" on public.studio_tirages for select using (public.can_read_owner(user_id));

revoke insert, update, delete on public.studio_tirages from anon, authenticated;
