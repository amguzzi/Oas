-- Global leaderboard for OAS WARRIOR: anonymous submit + read, nothing else.
create table public.oas_scores (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 18),
  score integer not null check (score >= 0 and score <= 1000000),
  combo integer not null default 1 check (combo between 1 and 1000),
  archetype text not null default '' check (char_length(archetype) <= 60),
  created_at timestamptz not null default now()
);

alter table public.oas_scores enable row level security;

create policy "anyone can read the hall of grievances"
  on public.oas_scores for select
  using (true);

create policy "anyone can submit a score"
  on public.oas_scores for insert
  with check (true);

-- no update/delete policies: scores are immutable once witnessed

create index oas_scores_rank_idx on public.oas_scores (score desc, created_at asc);
