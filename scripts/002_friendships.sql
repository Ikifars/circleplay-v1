-- Sistema de amizades (bidirecional)
create table if not exists friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references profiles(id) on delete cascade,
  addressee_id uuid not null references profiles(id) on delete cascade,
  status text default 'pending' check (status in ('pending', 'accepted', 'blocked')),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  -- Evita duplicatas e auto-amizade
  constraint no_self_friendship check (requester_id != addressee_id),
  constraint unique_friendship unique (requester_id, addressee_id)
);

-- Indices
create index if not exists friendships_requester_idx on friendships(requester_id);
create index if not exists friendships_addressee_idx on friendships(addressee_id);
create index if not exists friendships_status_idx on friendships(status);

-- RLS
alter table friendships enable row level security;

-- Usuarios podem ver suas proprias amizades (como requester ou addressee)
create policy "friendships_select_own" on friendships
  for select to authenticated
  using (auth.uid() = requester_id or auth.uid() = addressee_id);

-- Usuarios podem criar pedidos de amizade (como requester)
create policy "friendships_insert_own" on friendships
  for insert to authenticated
  with check (auth.uid() = requester_id);

-- Usuarios podem atualizar amizades onde sao o addressee (aceitar/recusar)
-- ou onde sao o requester (cancelar pedido)
create policy "friendships_update_own" on friendships
  for update to authenticated
  using (auth.uid() = requester_id or auth.uid() = addressee_id);

-- Usuarios podem deletar suas amizades
create policy "friendships_delete_own" on friendships
  for delete to authenticated
  using (auth.uid() = requester_id or auth.uid() = addressee_id);

-- Trigger para updated_at
create trigger friendships_updated_at
  before update on friendships
  for each row execute function update_updated_at();
