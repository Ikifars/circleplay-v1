-- Pontuacao por usuario/grupo/jogo
create table if not exists scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  group_id uuid not null references groups(id) on delete cascade,
  game_type text not null check (game_type in ('quiz', 'stop', 'questions')),
  total_points integer default 0,
  games_played integer default 0,
  games_won integer default 0,
  best_score integer default 0,
  updated_at timestamptz default now(),
  constraint unique_score unique (user_id, group_id, game_type)
);

-- Indices
create index if not exists scores_user_idx on scores(user_id);
create index if not exists scores_group_idx on scores(group_id);
create index if not exists scores_ranking_idx on scores(group_id, game_type, total_points desc);

-- RLS
alter table scores enable row level security;

-- Membros do grupo podem ver pontuacoes do grupo
create policy "scores_select" on scores
  for select to authenticated
  using (
    exists (
      select 1 from group_members
      where group_members.group_id = scores.group_id
      and group_members.user_id = auth.uid()
    )
  );

-- Sistema pode inserir/atualizar pontuacoes (via functions)
create policy "scores_insert" on scores
  for insert to authenticated
  with check (auth.uid() = user_id);

create policy "scores_update" on scores
  for update to authenticated
  using (auth.uid() = user_id);

-- Funcao para atualizar pontuacao apos um jogo
create or replace function update_player_score(
  p_user_id uuid,
  p_group_id uuid,
  p_game_type text,
  p_points integer,
  p_won boolean default false
)
returns void as $$
begin
  insert into scores (user_id, group_id, game_type, total_points, games_played, games_won, best_score)
  values (p_user_id, p_group_id, p_game_type, p_points, 1, case when p_won then 1 else 0 end, p_points)
  on conflict (user_id, group_id, game_type)
  do update set
    total_points = scores.total_points + p_points,
    games_played = scores.games_played + 1,
    games_won = scores.games_won + case when p_won then 1 else 0 end,
    best_score = greatest(scores.best_score, p_points),
    updated_at = now();
  
  -- Atualiza pontuacao total no perfil
  update profiles
  set total_points = total_points + p_points,
      games_played = profiles.games_played + 1
  where id = p_user_id;
end;
$$ language plpgsql security definer;

-- Trigger para updated_at
create trigger scores_updated_at
  before update on scores
  for each row execute function update_updated_at();
