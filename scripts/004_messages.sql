-- Mensagens (chat de grupo e DM)
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  sender_id uuid not null references profiles(id) on delete cascade,
  -- Para mensagens de grupo
  group_id uuid references groups(id) on delete cascade,
  -- Para mensagens diretas (DM)
  recipient_id uuid references profiles(id) on delete cascade,
  -- Metadados
  message_type text default 'text' check (message_type in ('text', 'emoji', 'system')),
  is_edited boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  -- Uma mensagem deve ter group_id OU recipient_id, nao ambos
  constraint message_target check (
    (group_id is not null and recipient_id is null) or
    (group_id is null and recipient_id is not null)
  )
);

-- Indices
create index if not exists messages_group_idx on messages(group_id);
create index if not exists messages_sender_idx on messages(sender_id);
create index if not exists messages_recipient_idx on messages(recipient_id);
create index if not exists messages_created_at_idx on messages(created_at desc);

-- RLS
alter table messages enable row level security;

-- Usuarios podem ver mensagens de grupos que pertencem ou DMs onde sao sender/recipient
create policy "messages_select" on messages
  for select to authenticated
  using (
    -- Mensagens de grupo: usuario e membro
    (
      group_id is not null
      and exists (
        select 1 from group_members
        where group_members.group_id = messages.group_id
        and group_members.user_id = auth.uid()
      )
    )
    or
    -- DMs: usuario e sender ou recipient
    (
      group_id is null
      and (sender_id = auth.uid() or recipient_id = auth.uid())
    )
  );

-- Usuarios podem enviar mensagens para grupos que pertencem ou DMs para amigos
create policy "messages_insert" on messages
  for insert to authenticated
  with check (
    auth.uid() = sender_id
    and (
      -- Mensagem de grupo: deve ser membro
      (
        group_id is not null
        and exists (
          select 1 from group_members
          where group_members.group_id = messages.group_id
          and group_members.user_id = auth.uid()
        )
      )
      or
      -- DM: deve ser amigo
      (
        group_id is null
        and exists (
          select 1 from friendships
          where status = 'accepted'
          and (
            (requester_id = auth.uid() and addressee_id = messages.recipient_id)
            or (addressee_id = auth.uid() and requester_id = messages.recipient_id)
          )
        )
      )
    )
  );

-- Usuarios podem editar suas proprias mensagens
create policy "messages_update" on messages
  for update to authenticated
  using (auth.uid() = sender_id);

-- Usuarios podem deletar suas proprias mensagens
create policy "messages_delete" on messages
  for delete to authenticated
  using (auth.uid() = sender_id);

-- Trigger para updated_at
create trigger messages_updated_at
  before update on messages
  for each row execute function update_updated_at();
