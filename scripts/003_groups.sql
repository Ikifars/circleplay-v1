-- Funcao para gerar invite_code unico
create or replace function generate_invite_code()
returns text as $$
declare
  chars text := 'abcdefghijklmnopqrstuvwxyz0123456789';
  result text := '';
  i integer;
begin
  for i in 1..8 loop
    result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
  end loop;
  return result;
end;
$$ language plpgsql;

-- Grupos/Salas
create table if not exists groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  avatar_url text,
  invite_code text unique default generate_invite_code(),
  owner_id uuid not null references profiles(id) on delete cascade,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Indices
create index if not exists groups_owner_idx on groups(owner_id);
create index if not exists groups_invite_code_idx on groups(invite_code);

-- RLS
alter table groups enable row level security;

-- Usuarios podem ver grupos dos quais sao membros
create policy "groups_select_member" on groups
  for select to authenticated
  using (
    exists (
      select 1 from group_members
      where group_members.group_id = groups.id
      and group_members.user_id = auth.uid()
    )
    or owner_id = auth.uid()
  );

-- Usuarios podem criar grupos
create policy "groups_insert_own" on groups
  for insert to authenticated
  with check (auth.uid() = owner_id);

-- Apenas o dono pode atualizar o grupo
create policy "groups_update_owner" on groups
  for update to authenticated
  using (auth.uid() = owner_id);

-- Apenas o dono pode deletar o grupo
create policy "groups_delete_owner" on groups
  for delete to authenticated
  using (auth.uid() = owner_id);

-- Membros do grupo
create table if not exists group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references groups(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  role text default 'member' check (role in ('admin', 'member')),
  joined_at timestamptz default now(),
  constraint unique_membership unique (group_id, user_id)
);

-- Indices
create index if not exists group_members_group_idx on group_members(group_id);
create index if not exists group_members_user_idx on group_members(user_id);

-- RLS
alter table group_members enable row level security;

-- Membros podem ver outros membros do mesmo grupo
create policy "group_members_select" on group_members
  for select to authenticated
  using (
    exists (
      select 1 from group_members gm
      where gm.group_id = group_members.group_id
      and gm.user_id = auth.uid()
    )
    or exists (
      select 1 from groups g
      where g.id = group_members.group_id
      and g.owner_id = auth.uid()
    )
  );

-- Usuarios podem entrar em grupos (via convite)
create policy "group_members_insert" on group_members
  for insert to authenticated
  with check (auth.uid() = user_id);

-- Admins podem atualizar membros, usuarios podem atualizar a si mesmos
create policy "group_members_update" on group_members
  for update to authenticated
  using (
    auth.uid() = user_id
    or exists (
      select 1 from groups g
      where g.id = group_members.group_id
      and g.owner_id = auth.uid()
    )
    or exists (
      select 1 from group_members gm
      where gm.group_id = group_members.group_id
      and gm.user_id = auth.uid()
      and gm.role = 'admin'
    )
  );

-- Usuarios podem sair de grupos, admins podem remover membros
create policy "group_members_delete" on group_members
  for delete to authenticated
  using (
    auth.uid() = user_id
    or exists (
      select 1 from groups g
      where g.id = group_members.group_id
      and g.owner_id = auth.uid()
    )
    or exists (
      select 1 from group_members gm
      where gm.group_id = group_members.group_id
      and gm.user_id = auth.uid()
      and gm.role = 'admin'
    )
  );

-- Trigger para updated_at no groups
create trigger groups_updated_at
  before update on groups
  for each row execute function update_updated_at();
