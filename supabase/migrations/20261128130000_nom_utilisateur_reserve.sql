-- Nom d'utilisateur = sous-domaine : la même règle en base que dans l'appli.
--
-- `profiles.username` sert `nom.qrowg.com` (app/api/subdomain/resolve). Deux
-- écrans l'écrivent : la page Sous-domaine (par la route, qui refuse les noms
-- réservés) et l'écran Profil, qui écrit DIRECTEMENT sous RLS. Celui-ci ne
-- connaissait pas la liste : « admin », « support », « billing »… passaient,
-- ainsi que « -abc » ou « abc_ », que la règle initiale `^[a-z0-9_-]{3,30}$`
-- accepte. L'appli partage maintenant lib/sousDomaine.ts ; la base doit dire la
-- même chose, puisqu'un client peut écrire sans passer par l'écran.
--
-- La liste ci-dessous est celle de NOMS_RESERVES (lib/sousDomaine.ts) ;
-- lib/sousDomaine.test.ts échoue si les deux divergent.
--
-- Relevé du 28/11/2026 (v415), en production : 1 profil avec un nom, 0 hors de
-- la nouvelle forme, 0 nom réservé. Sans risque ; idempotente.

begin;

alter table public.profiles drop constraint if exists username_format;

alter table public.profiles add constraint username_format check (
  username ~ '^[a-z0-9][a-z0-9_-]{1,28}[a-z0-9]$'
  and username <> all (array[
    'www','app','api','admin','dashboard','auth','login','signup','register',
    'support','help','blog','docs','status','mail','smtp','ftp','dev','staging',
    'production','beta','test','demo','static','assets','cdn','media','images',
    'qrfolio','qrowg','team','account','profile','settings','billing','pricing','legal',
    'terms','privacy','contact','about','careers','press','partners'
  ])
);

commit;
