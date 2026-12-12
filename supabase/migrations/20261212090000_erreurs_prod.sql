-- Erreurs de production (v498, feuille de route vague 4 point 3, option « maison »). ADDITIVE, à appliquer à la main.
--
-- Une ligne par EMPREINTE (même origine, même lieu, même message nettoyé) : on compte
-- les occurrences au lieu d'empiler. Rien de personnel : le message arrive nettoyé
-- (e-mails, jetons, identifiants masqués par lib/erreursProd), le lieu est un chemin
-- sans requête. Lue et écrite par le seul serveur (service role) : RLS active, aucune
-- policy, la fonction n'est exécutable que par service_role.
--
-- `signaler_erreur` répond « faut-il alerter ? » : vrai pour une erreur nouvelle, ou
-- revenue après 24 h de silence. Tant que cette migration n'est pas appliquée, le
-- serveur retombe sur son limiteur (une alerte par empreinte et par 24 h).

create table if not exists public.erreurs_prod (
  empreinte   text primary key check (empreinte ~ '^[0-9a-f]{8}$'),
  origine     text not null check (origine in ('serveur', 'navigateur')),
  lieu        text not null check (char_length(lieu) <= 120),
  message     text not null check (char_length(message) <= 300),
  occurrences integer not null default 1,
  premiere    timestamptz not null default now(),
  derniere    timestamptz not null default now()
);

alter table public.erreurs_prod enable row level security;

create index if not exists erreurs_prod_derniere on public.erreurs_prod (derniere desc);

create or replace function public.signaler_erreur(p_empreinte text, p_origine text, p_lieu text, p_message text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_avant timestamptz;
begin
  select derniere into v_avant from public.erreurs_prod where empreinte = p_empreinte for update;
  if not found then
    insert into public.erreurs_prod (empreinte, origine, lieu, message)
    values (p_empreinte, p_origine, p_lieu, p_message)
    on conflict (empreinte) do update
      set occurrences = public.erreurs_prod.occurrences + 1, derniere = now();
    return true;
  end if;
  update public.erreurs_prod
    set occurrences = occurrences + 1, derniere = now()
    where empreinte = p_empreinte;
  return v_avant < now() - interval '1 day';
end;
$$;

revoke all on function public.signaler_erreur(text, text, text, text) from public, anon, authenticated;
grant execute on function public.signaler_erreur(text, text, text, text) to service_role;
