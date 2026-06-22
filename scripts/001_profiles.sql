-- Funcao para gerar friend_code unico
create or replace function generate_friend_code()
returns text as $$
declare
  chars text := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  result text := '';
  i integer;
begin
  for i in 1..8 loop
    result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
  end loop;
  return result;
end;
$$ language plpgsql;

-- Tabela de perfis (extends auth.users)
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text,
  avatar_url text,
  status text default 'offline' check (status in ('online', 'offline', 'away', 'busy')),
  friend_code text unique default generate_friend_code(),
  total_points integer default 0,
  games_played integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Indices para buscas rapidas
create index if not exists profiles_username_idx on profiles(username);
create index if not exists profiles_friend_code_idx on profiles(friend_code);

-- RLS Policies
alter table profiles enable row level security;

-- Usuarios autenticados podem ver todos os perfis (necessario para buscar amigos)
create policy "profiles_select_authenticated" on profiles
  for select to authenticated
  using (true);

-- Usuarios podem inserir seu proprio perfil
create policy "profiles_insert_own" on profiles
  for insert to authenticated
  with check (auth.uid() = id);

-- Usuarios podem atualizar seu proprio perfil
create policy "profiles_update_own" on profiles
  for update to authenticated
  using (auth.uid() = id);

-- Usuarios podem deletar seu proprio perfil
create policy "profiles_delete_own" on profiles
  for delete to authenticated
  using (auth.uid() = id);

-- Trigger para atualizar updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on profiles
  for each row execute function update_updated_at();

-- Trigger para criar perfil automaticamente ao cadastrar
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, username, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', 'user_' || substr(new.id::text, 1, 8)),
    coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'username', 'user_' || substr(new.id::text, 1, 8))
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
