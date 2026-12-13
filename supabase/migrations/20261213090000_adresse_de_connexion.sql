-- Les e-mails automatiques ne partent qu'à l'adresse de CONNEXION (13 déc. 2026).
--
-- AVANT : une dizaine d'envois signés QRowg (rapports, rappels, fin d'essai,
-- facturation, premier scan…) prennent leur destinataire dans `profiles.email`,
-- et le rapport détaillé dans `report_subscriptions.email`. Les deux colonnes
-- sont modifiables par l'utilisateur lui-même (droits UPDATE/INSERT + RLS
-- « propre ») depuis le navigateur :
--   supabase.from('profiles').update({ email: 'victime@…' }).eq('id', MON_ID)
-- -> chaque semaine, un e-mail QRowg part à l'adresse de son choix, avec le
-- nom qu'il s'est donné (« Bonjour <full_name> »).
-- Relevé en base le 13 déc. : 0 profil et 0 abonnement divergents (rien d'exploité).
--
-- APRÈS : ces deux colonnes sont une COPIE de auth.users.email, que seul le
-- service d'authentification change (avec confirmation de l'adresse) :
--   1) toute écriture de profiles.email hors service_role est ramenée à
--      l'adresse de connexion ;
--   2) un changement d'adresse confirmé se recopie dans profiles ;
--   3) report_subscriptions.email suit toujours l'adresse de connexion.
-- Le code fait déjà ce choix côté envoi (reports/subscribe, reports/send,
-- v500) : cette migration ferme les autres envois d'un coup.
-- Aucune donnée n'est modifiée par la migration elle-même (0 divergence).

-- 1) profiles.email : copie de l'adresse de connexion.
create or replace function public.email_du_profil_depuis_connexion()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    new.email := coalesce((select u.email from auth.users u where u.id = new.id), case when tg_op = 'UPDATE' then old.email end);
  end if;
  return new;
end;
$$;

drop trigger if exists email_du_profil_depuis_connexion on public.profiles;
create trigger email_du_profil_depuis_connexion
  before insert or update of email on public.profiles
  for each row execute function public.email_du_profil_depuis_connexion();

-- 2) Une adresse de connexion changée (et confirmée) se recopie dans le profil.
create or replace function public.recopier_email_de_connexion()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles set email = new.email where id = new.id and email is distinct from new.email;
  return new;
end;
$$;

drop trigger if exists recopier_email_de_connexion on auth.users;
create trigger recopier_email_de_connexion
  after update of email on auth.users
  for each row execute function public.recopier_email_de_connexion();

-- 3) report_subscriptions.email : toujours l'adresse de connexion du compte.
create or replace function public.email_du_rapport_depuis_connexion()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.email := coalesce((select u.email from auth.users u where u.id = new.user_id), new.email);
  return new;
end;
$$;

drop trigger if exists email_du_rapport_depuis_connexion on public.report_subscriptions;
create trigger email_du_rapport_depuis_connexion
  before insert or update on public.report_subscriptions
  for each row execute function public.email_du_rapport_depuis_connexion();

-- Fonctions de trigger : personne ne les appelle directement.
revoke execute on function public.email_du_profil_depuis_connexion() from public, anon, authenticated;
revoke execute on function public.recopier_email_de_connexion() from public, anon, authenticated;
revoke execute on function public.email_du_rapport_depuis_connexion() from public, anon, authenticated;
