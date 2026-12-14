-- Fonctions, déclencheurs, index et règles d'accès qui n'existaient qu'en
-- production (suite de 20261111235900). Relevés le 14 déc. 2026 par comparaison
-- entre la base et les migrations rejouées sur un Postgres neuf.
--
-- RIEN À FAIRE en production : chaque objet y est déjà, à l'identique.

-- ── Le parrainage : 30 jours offerts au parrain à la 1re publication du filleul ──

create or replace function public.enforce_pro_bonus()
returns trigger language plpgsql set search_path to 'public' as $$
begin
  if NEW.pro_bonus_until is not null
     and NEW.pro_bonus_until > now()
     and NEW.plan = 'free' then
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
           exists(select 1 from public.subscriptions s
                  where s.user_id = p.id and s.status in ('active','trialing','past_due')) as has_paid
    from public.profiles p
    where p.pro_bonus_until is not null and p.pro_bonus_until < now()
  )
  update public.profiles p set
    plan = case when e.has_paid       then p.plan
                when p.plan = 'pro'   then coalesce(e.plan_before_bonus, 'free'::subscription_plan)
                else p.plan end,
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
    plan              = case when p.plan = 'free' then 'pro'::subscription_plan else p.plan end,
    updated_at        = now()
  where p.id = v_ref.referrer_id;
  return NEW;
end $$;

revoke all on function public.expire_pro_bonuses() from public, anon, authenticated;
revoke all on function public.grant_referral_on_first_publish() from public, anon, authenticated;

drop trigger if exists trg_enforce_pro_bonus on public.profiles;
create trigger trg_enforce_pro_bonus before insert or update on public.profiles
  for each row execute function public.enforce_pro_bonus();

drop trigger if exists trg_grant_referral on public.pages;
create trigger trg_grant_referral after insert or update of status on public.pages
  for each row execute function public.grant_referral_on_first_publish();

-- ── Index ──

create index if not exists block_clicks_block_id_idx   on public.block_clicks (block_id);
create index if not exists pages_team_id_idx           on public.pages (team_id);
create index if not exists qr_codes_user_id_idx        on public.qr_codes (user_id);
create index if not exists team_members_user_id_idx    on public.team_members (user_id);
create index if not exists pages_a_mettre_en_pause_idx on public.pages (user_id, published_at)
  where paused_at is null and published_at is not null;

-- ── Règles d'accès : les mêmes qu'en production, sous les mêmes noms ──
--
-- La différence qui compte : `pages` n'a PAS de lecture publique en production (la
-- page d'un commerçant est servie par le serveur). Le dépôt en recréait une.

drop policy if exists "Création page"                        on public.pages;
drop policy if exists "Lecture pages propres"                on public.pages;
drop policy if exists "Lecture pages publiées"               on public.pages;
drop policy if exists "Modification page propre"             on public.pages;
drop policy if exists "Suppression page propre"              on public.pages;
drop policy if exists "Lecture clicks propres"               on public.block_clicks;

drop policy if exists "CRUD blocs via page"                  on public.blocks;
drop policy if exists "CRUD blocs"                           on public.blocks;
create policy "CRUD blocs" on public.blocks for all
  using (exists (select 1 from public.pages where pages.id = blocks.page_id and pages.user_id = auth.uid()));

drop policy if exists "CRUD QR codes propres"                on public.qr_codes;
drop policy if exists "CRUD QR propres"                      on public.qr_codes;
create policy "CRUD QR propres" on public.qr_codes for all using (auth.uid() = user_id);

drop policy if exists "CRUD API keys propres"                on public.api_keys;
drop policy if exists "CRUD api keys"                        on public.api_keys;
create policy "CRUD api keys" on public.api_keys for all using (auth.uid() = user_id);

drop policy if exists "Lecture abonnement propre"            on public.subscriptions;
drop policy if exists "Lecture abonnement"                   on public.subscriptions;
create policy "Lecture abonnement" on public.subscriptions for select using (auth.uid() = user_id);

alter table public.plan_domain_limits enable row level security;
drop policy if exists "Lecture limites domaine (authentifie)" on public.plan_domain_limits;
drop policy if exists "limites lisibles par tous"             on public.plan_domain_limits;
create policy "limites lisibles par tous" on public.plan_domain_limits for select using (true);

alter table public.plan_limits enable row level security;
drop policy if exists plan_limits_lecture_publique on public.plan_limits;
create policy plan_limits_lecture_publique on public.plan_limits for select using (true);
