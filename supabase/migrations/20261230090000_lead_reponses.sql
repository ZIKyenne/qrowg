-- Les réponses envoyées depuis QRowg à un message reçu (Étape 4, messagerie).
--
-- Une ligne = une réponse PARTIE par e-mail au client. Écrite uniquement par la
-- route /api/leads/[id]/repondre (clé de service), APRÈS avoir vérifié que
-- l'auteur peut modifier le message (RLS « Maj leads equipe »). Aucune politique
-- d'écriture pour les comptes : le navigateur ne peut ni créer ni modifier une
-- réponse. Lecture : qui lit le message lit ses réponses (propriétaire + équipe).
--
-- Tant que cette migration n'est pas appliquée, « Répondre » n'apparaît pas :
-- l'écran Messages garde « Écrire » (messagerie du téléphone), comme avant.

create table if not exists public.lead_reponses (
  id         uuid primary key default gen_random_uuid(),
  lead_id    uuid not null references public.leads(id) on delete cascade,
  owner_id   uuid not null,                                   -- = leads.user_id (propriétaire de la page)
  auteur_id  uuid references auth.users(id) on delete set null, -- qui a répondu (propriétaire ou membre)
  corps      text not null check (char_length(corps) between 1 and 2000),
  created_at timestamptz not null default now()
);

alter table public.lead_reponses enable row level security;

do $$ begin
  if not exists (select 1 from pg_policies where tablename='lead_reponses' and policyname='Lecture reponses equipe') then
    execute $p$ create policy "Lecture reponses equipe" on public.lead_reponses for select using (public.can_read_owner(owner_id)); $p$;
  end if;
end $$;

create index if not exists idx_lead_reponses_owner on public.lead_reponses(owner_id, created_at desc);
create index if not exists idx_lead_reponses_lead on public.lead_reponses(lead_id, created_at);
