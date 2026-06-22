'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export interface ActionResult {
  error?: string
  success?: boolean
}

export async function sendFriendRequest(friendCode: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  if (!friendCode || friendCode.length !== 8) {
    return { error: 'Código de amigo inválido.' }
  }

  // Find user by friend code
  const { data: targetUser, error: findError } = await supabase
    .from('profiles')
    .select('id, username')
    .eq('friend_code', friendCode.toUpperCase())
    .single()

  if (findError || !targetUser) {
    return { error: 'Usuário não encontrado com esse código.' }
  }

  if (targetUser.id === user.id) {
    return { error: 'Você não pode adicionar você mesmo.' }
  }

  // Check if friendship already exists
  const { data: existingFriendship } = await supabase
    .from('friendships')
    .select('id, status')
    .or(`and(requester_id.eq.${user.id},addressee_id.eq.${targetUser.id}),and(requester_id.eq.${targetUser.id},addressee_id.eq.${user.id})`)
    .single()

  if (existingFriendship) {
    if (existingFriendship.status === 'accepted') {
      return { error: 'Vocês já são amigos.' }
    }
    if (existingFriendship.status === 'pending') {
      return { error: 'Já existe uma solicitação pendente.' }
    }
    if (existingFriendship.status === 'blocked') {
      return { error: 'Não foi possível enviar a solicitação.' }
    }
  }

  // Create friendship request
  const { error: insertError } = await supabase
    .from('friendships')
    .insert({
      requester_id: user.id,
      addressee_id: targetUser.id,
      status: 'pending',
    })

  if (insertError) {
    return { error: 'Erro ao enviar solicitação. Tente novamente.' }
  }

  revalidatePath('/app/amigos')
  return { success: true }
}

export async function acceptFriendRequest(friendshipId: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  const { error } = await supabase
    .from('friendships')
    .update({ status: 'accepted' })
    .eq('id', friendshipId)
    .eq('addressee_id', user.id)

  if (error) {
    return { error: 'Erro ao aceitar solicitação.' }
  }

  revalidatePath('/app/amigos')
  return { success: true }
}

export async function rejectFriendRequest(friendshipId: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  const { error } = await supabase
    .from('friendships')
    .delete()
    .eq('id', friendshipId)
    .eq('addressee_id', user.id)

  if (error) {
    return { error: 'Erro ao rejeitar solicitação.' }
  }

  revalidatePath('/app/amigos')
  return { success: true }
}

export async function removeFriend(friendshipId: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  const { error } = await supabase
    .from('friendships')
    .delete()
    .eq('id', friendshipId)
    .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`)

  if (error) {
    return { error: 'Erro ao remover amigo.' }
  }

  revalidatePath('/app/amigos')
  return { success: true }
}

export async function cancelFriendRequest(friendshipId: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  const { error } = await supabase
    .from('friendships')
    .delete()
    .eq('id', friendshipId)
    .eq('requester_id', user.id)

  if (error) {
    return { error: 'Erro ao cancelar solicitação.' }
  }

  revalidatePath('/app/amigos')
  return { success: true }
}
