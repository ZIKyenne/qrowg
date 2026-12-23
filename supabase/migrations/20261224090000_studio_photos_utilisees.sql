-- Studio QRowg — J8 : quelles photos importées servent encore (docs/STUDIO-ROADMAP-MAXIMUM.md, étape J).
--
-- Décision du 23 déc. (point 16) : une photo importée depuis le téléphone
-- (`page-assets/<compte>/studio-<instant>-<alea>.jpg`) est retirée seule au
-- bout de 90 jours si plus rien ne la porte. « Plus rien » ne se limite pas au
-- Studio : la bibliothèque d'images du builder liste tout le dossier du compte,
-- une photo importée a donc pu être posée sur une page, un QR, un profil.
--
-- Cette fonction reçoit des NOMS de fichiers et rend ceux qu'on trouve encore
-- quelque part — la ligne entière lue en texte, toutes colonnes comprises
-- (brouillon, version publiée, thème, styles, faits, identité…). Une table
-- absente est sautée. Au moindre doute, la purge ne retire rien : sans cette
-- fonction (migration non appliquée), l'appel échoue et le cron ne touche à
-- aucune photo.
--
-- Réservée au service : ni `anon` ni `authenticated` ne peuvent l'appeler.
-- Rejouable. À appliquer à la main dans l'éditeur SQL.

create or replace function public.studio_photos_utilisees(noms text[])
returns setof text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  t text;
  n text;
  trouve boolean;
begin
  foreach n in array coalesce(noms, '{}'::text[]) loop
    -- Seuls des noms de photos importées : jamais de joker LIKE, jamais un chemin.
    continue when n !~ '^studio-[0-9]{10,16}-[a-z0-9]{6,12}\.jpg$';
    trouve := false;
    foreach t in array array[
      'blocks', 'pages', 'qr_codes', 'instant_qrs', 'print_presets', 'profiles', 'teams',
      'studio_projets', 'studio_versions', 'studio_sources', 'studio_publications', 'studio_preferences', 'studio_supports'
    ] loop
      continue when to_regclass('public.' || t) is null;
      execute format('select exists (select 1 from public.%I x where x::text like $1)', t) into trouve using '%' || n || '%';
      exit when trouve;
    end loop;
    if trouve then
      return next n;
    end if;
  end loop;
end;
$$;

revoke all on function public.studio_photos_utilisees(text[]) from public, anon, authenticated;
grant execute on function public.studio_photos_utilisees(text[]) to service_role;
