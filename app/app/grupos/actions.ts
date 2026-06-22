'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export interface ActionResult {
  error?: string
  success?: boolean
  groupId?: string
}

export async function createGroup(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  const name = (formData.get('name') as string)?.trim()
  const description = (formData.get('description') as string)?.trim()

  if (!name || name.length < 3) {
    return { error: 'O nome do grupo deve ter pelo menos 3 caracteres.' }
  }

  if (name.length > 50) {
    return { error: 'O nome do grupo deve ter no máximo 50 caracteres.' }
  }

  if (description && description.length > 300) {
    return { error: 'A descrição deve ter no máximo 300 caracteres.' }
  }

  const { data: group, error } = await supabase
    .from('groups')
    .insert({
      name,
      description: description || null,
      owner_id: user.id,
    })
    .select('id')
    .single()

  if (error) {
    return { error: 'Erro ao criar grupo. Tente novamente.' }
  }

  revalidatePath('/app/grupos')
  return { success: true, groupId: group.id }
}

export async function joinGroupByCode(inviteCode: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  if (!inviteCode || inviteCode.length !== 8) {
    return { error: 'Código de convite inválido.' }
  }

  // Find group by invite code
  const { data: group, error: findError } = await supabase
    .from('groups')
    .select('id, name, max_members')
    .eq('invite_code', inviteCode.toUpperCase())
    .single()

  if (findError || !group) {
    return { error: 'Grupo não encontrado com esse código.' }
  }

  // Check if already a member
  const { data: existingMember } = await supabase
    .from('group_members')
    .select('id')
    .eq('group_id', group.id)
    .eq('user_id', user.id)
    .single()

  if (existingMember) {
    return { error: 'Você já é membro deste grupo.' }
  }

  // Check member count
  const { count } = await supabase
    .from('group_members')
    .select('*', { count: 'exact', head: true })
    .eq('group_id', group.id)

  if (count && count >= group.max_members) {
    return { error: 'Este grupo está cheio.' }
  }

  // Join group
  const { error: joinError } = await supabase
    .from('group_members')
    .insert({
      group_id: group.id,
      user_id: user.id,
      role: 'member',
    })

  if (joinError) {
    return { error: 'Erro ao entrar no grupo. Tente novamente.' }
  }

  revalidatePath('/app/grupos')
  return { success: true, groupId: group.id }
}

export async function leaveGroup(groupId: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  // Check if user is owner
  const { data: group } = await supabase
    .from('groups')
    .select('owner_id')
    .eq('id', groupId)
    .single()

  if (group?.owner_id === user.id) {
    return { error: 'O dono do grupo não pode sair. Transfira a propriedade ou delete o grupo.' }
  }

  const { error } = await supabase
    .from('group_members')
    .delete()
    .eq('group_id', groupId)
    .eq('user_id', user.id)

  if (error) {
    return { error: 'Erro ao sair do grupo.' }
  }

  revalidatePath('/app/grupos')
  return { success: true }
}

export async function deleteGroup(groupId: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  const { error } = await supabase
    .from('groups')
    .delete()
    .eq('id', groupId)
    .eq('owner_id', user.id)

  if (error) {
    return { error: 'Erro ao deletar grupo. Você precisa ser o dono.' }
  }

  revalidatePath('/app/grupos')
  return { success: true }
}

export async function removeMember(groupId: string, memberId: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  if (memberId === user.id) {
    return { error: 'Use a opção "Sair do grupo" para se remover.' }
  }

  // Check the acting user's role in this group
  const { data: membership } = await supabase
    .from('group_members')
    .select('role')
    .eq('group_id', groupId)
    .eq('user_id', user.id)
    .single()

  if (!membership || !['owner', 'admin'].includes(membership.role)) {
    return { error: 'Você não tem permissão para remover membros.' }
  }

  // Check the target member's role to enforce the role hierarchy
  const { data: targetMember } = await supabase
    .from('group_members')
    .select('role')
    .eq('group_id', groupId)
    .eq('user_id', memberId)
    .single()

  if (!targetMember) {
    return { error: 'Membro não encontrado neste grupo.' }
  }

  // The owner can never be removed
  if (targetMember.role === 'owner') {
    return { error: 'O dono do grupo não pode ser removido.' }
  }

  // Admins can only remove regular members; only the owner can remove admins
  if (membership.role === 'admin' && targetMember.role === 'admin') {
    return { error: 'Apenas o dono pode remover administradores.' }
  }

  const { error } = await supabase
    .from('group_members')
    .delete()
    .eq('group_id', groupId)
    .eq('user_id', memberId)

  if (error) {
    return { error: 'Erro ao remover membro.' }
  }

  revalidatePath(`/app/grupos/${groupId}`)
  return { success: true }
}

export async function updateGroup(groupId: string, formData: FormData): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  const name = (formData.get('name') as string)?.trim()
  const description = (formData.get('description') as string)?.trim()

  if (!name || name.length < 3) {
    return { error: 'O nome do grupo deve ter pelo menos 3 caracteres.' }
  }

  if (name.length > 50) {
    return { error: 'O nome do grupo deve ter no máximo 50 caracteres.' }
  }

  if (description && description.length > 300) {
    return { error: 'A descrição deve ter no máximo 300 caracteres.' }
  }

  const { error } = await supabase
    .from('groups')
    .update({
      name,
      description: description || null,
    })
    .eq('id', groupId)
    .eq('owner_id', user.id)

  if (error) {
    return { error: 'Erro ao atualizar grupo.' }
  }

  revalidatePath(`/app/grupos/${groupId}`)
  return { success: true }
}
