-- Sessoes de jogos
create table if not exists game_sessions (
  id uuid primary key default gen_random_uuid(),
  game_type text not null check (game_type in ('quiz', 'stop', 'questions')),
  group_id uuid not null references groups(id) on delete cascade,
  host_id uuid not null references profiles(id) on delete cascade,
  status text default 'waiting' check (status in ('waiting', 'playing', 'finished')),
  -- Configuracoes do jogo (JSON)
  config jsonb default '{}',
  -- Estado atual do jogo (JSON)
  game_state jsonb default '{}',
  -- Rodada atual (para jogos com multiplas rodadas)
  current_round integer default 0,
  max_rounds integer default 5,
  -- Timestamps
  created_at timestamptz default now(),
  started_at timestamptz,
  ended_at timestamptz,
  updated_at timestamptz default now()
);

-- Indices
create index if not exists game_sessions_group_idx on game_sessions(group_id);
create index if not exists game_sessions_host_idx on game_sessions(host_id);
create index if not exists game_sessions_status_idx on game_sessions(status);

-- RLS
alter table game_sessions enable row level security;

-- Membros do grupo podem ver sessoes de jogo
create policy "game_sessions_select" on game_sessions
  for select to authenticated
  using (
    exists (
      select 1 from group_members
      where group_members.group_id = game_sessions.group_id
      and group_members.user_id = auth.uid()
    )
  );

-- Membros do grupo podem criar sessoes
create policy "game_sessions_insert" on game_sessions
  for insert to authenticated
  with check (
    auth.uid() = host_id
    and exists (
      select 1 from group_members
      where group_members.group_id = game_sessions.group_id
      and group_members.user_id = auth.uid()
    )
  );

-- Apenas o host pode atualizar a sessao
create policy "game_sessions_update" on game_sessions
  for update to authenticated
  using (auth.uid() = host_id);

-- Apenas o host pode deletar a sessao
create policy "game_sessions_delete" on game_sessions
  for delete to authenticated
  using (auth.uid() = host_id);

-- Participantes dos jogos
create table if not exists game_participants (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references game_sessions(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  score integer default 0,
  -- Respostas do jogador (JSON)
  answers jsonb default '[]',
  -- Status do participante
  is_ready boolean default false,
  is_connected boolean default true,
  joined_at timestamptz default now(),
  constraint unique_participant unique (session_id, user_id)
);

-- Indices
create index if not exists game_participants_session_idx on game_participants(session_id);
create index if not exists game_participants_user_idx on game_participants(user_id);

-- RLS
alter table game_participants enable row level security;

-- Participantes podem ver outros participantes da mesma sessao
create policy "game_participants_select" on game_participants
  for select to authenticated
  using (
    exists (
      select 1 from game_participants gp
      where gp.session_id = game_participants.session_id
      and gp.user_id = auth.uid()
    )
    or exists (
      select 1 from game_sessions gs
      where gs.id = game_participants.session_id
      and gs.host_id = auth.uid()
    )
  );

-- Usuarios podem entrar em jogos
create policy "game_participants_insert" on game_participants
  for insert to authenticated
  with check (auth.uid() = user_id);

-- Usuarios podem atualizar seu proprio status, host pode atualizar todos
create policy "game_participants_update" on game_participants
  for update to authenticated
  using (
    auth.uid() = user_id
    or exists (
      select 1 from game_sessions gs
      where gs.id = game_participants.session_id
      and gs.host_id = auth.uid()
    )
  );

-- Usuarios podem sair de jogos
create policy "game_participants_delete" on game_participants
  for delete to authenticated
  using (auth.uid() = user_id);

-- Trigger para updated_at
create trigger game_sessions_updated_at
  before update on game_sessions
  for each row execute function update_updated_at();
