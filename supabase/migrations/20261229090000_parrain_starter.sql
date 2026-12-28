-- Parrainage : le parrain Starter reçoit aussi son mois d'Établissement (v959).
--
-- Avant : à la première publication du filleul, seul un parrain GRATUIT passait
-- en Établissement (plan 'pro') pendant 30 jours. Un parrain qui payait Starter
-- voyait `pro_bonus_until` prolongé… sans que rien ne s'en serve : il ne
-- recevait rien. Décision du propriétaire (29 déc.) : il reçoit le même mois.
--
-- Trois fonctions changent ; les déclencheurs et la tâche de nuit
-- (`qrowg-expire-pro-bonuses`, 3 h) restent ceux qui existent.
--
--  1. grant_referral_on_first_publish : 'free' OU 'starter' -> 'pro'.
--  2. enforce_pro_bonus : pendant le bonus, si un événement de paiement réécrit
--     le plan en 'starter' (renouvellement), il reste 'pro' jusqu'à la fin.
--  3. expire_pro_bonuses : la fin du bonus rendait le plan TEL QUEL à tout
--     client qui paie (`has_paid`) — un parrain Starter serait resté
--     Établissement pour toujours. Désormais, à la fin, un compte encore en
--     'pro' reprend la formule de son abonnement payé actif s'il en a un,
--     sinon celle d'avant le bonus.
--
-- À APPLIQUER par le propriétaire (éditeur SQL). Rejouable : `create or replace`.

create or replace function public.enforce_pro_bonus()
returns trigger language plpgsql set search_path to 'public' as $$
begin
  if NEW.pro_bonus_until is not null
     and NEW.pro_bonus_until > now()
     and NEW.plan in ('free', 'starter') then
    NEW.plan := 'pro'::subscription_plan;
  end if;
  return NEW;
end $$;

create or replace function public.expire_pro_bonuses()
returns integer language plpgsql security definer set search_path to 'public' as $$
declare v_count int;
begin
  with expired as (
    select p.id, p.plan_before_bonus,
           (select s.plan from public.subscriptions s
             where s.user_id = p.id and s.status in ('active','trialing','past_due')
             order by s.updated_at desc nulls last, s.created_at desc
             limit 1) as paid_plan
    from public.profiles p
    where p.pro_bonus_until is not null and p.pro_bonus_until < now()
  )
  update public.profiles p set
    -- On efface d'abord la date du bonus (même instruction) : le déclencheur
    -- enforce_pro_bonus ne remet donc pas 'pro' sur la ligne qu'on rend.
    plan = case when p.plan <> 'pro'          then p.plan
                when e.paid_plan is not null  then e.paid_plan
                else coalesce(e.plan_before_bonus, 'free'::subscription_plan) end,
    pro_bonus_until   = null,
    plan_before_bonus = null,
    updated_at        = now()
  from expired e where p.id = e.id;
  get diagnostics v_count = row_count;
  return v_count;
end $$;

create or replace function public.grant_referral_on_first_publish()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare
  v_ref public.referrals%rowtype;
begin
  if NEW.status <> 'published' then return NEW; end if;
  if TG_OP = 'UPDATE' and OLD.status = 'published' then return NEW; end if;
  if exists (select 1 from public.pages
             where user_id = NEW.user_id and status = 'published' and id <> NEW.id) then
    return NEW;
  end if;
  select * into v_ref from public.referrals
  where referred_id = NEW.user_id and status = 'pending'
  order by created_at asc limit 1;
  if not found then return NEW; end if;
  update public.referrals
  set status = 'validated', validated_at = now(), reward_months = greatest(reward_months, 1)
  where id = v_ref.id and status = 'pending';
  if not found then return NEW; end if;
  update public.profiles p set
    plan_before_bonus = case when p.pro_bonus_until is null or p.pro_bonus_until < now()
                             then p.plan else p.plan_before_bonus end,
    pro_bonus_until   = case when p.pro_bonus_until is null or p.pro_bonus_until < now()
                             then now() + interval '30 days' else p.pro_bonus_until + interval '30 days' end,
    plan              = case when p.plan in ('free', 'starter') then 'pro'::subscription_plan else p.plan end,
    updated_at        = now()
  where p.id = v_ref.referrer_id;
  return NEW;
end $$;

revoke all on function public.expire_pro_bonuses() from public, anon, authenticated;
revoke all on function public.grant_referral_on_first_publish() from public, anon, authenticated;
