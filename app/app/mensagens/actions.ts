'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export interface ActionResult {
  error?: string
  success?: boolean
  messageId?: string
}

export async function sendMessage(
  content: string,
  recipientId?: string,
  groupId?: string
): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  const trimmed = content.trim()

  if (!trimmed) {
    return { error: 'Mensagem não pode estar vazia.' }
  }

  if (trimmed.length > 2000) {
    return { error: 'A mensagem deve ter no máximo 2000 caracteres.' }
  }

  if (!recipientId && !groupId) {
    return { error: 'Destinatário ou grupo é obrigatório.' }
  }

  // A message targets a DM or a group, never both
  if (recipientId && groupId) {
    return { error: 'Mensagem não pode ser para um amigo e um grupo ao mesmo tempo.' }
  }

  const { data: message, error } = await supabase
    .from('messages')
    .insert({
      content: trimmed,
      sender_id: user.id,
      recipient_id: recipientId || null,
      group_id: groupId || null,
      message_type: 'text',
    })
    .select('id')
    .single()

  if (error) {
    return { error: 'Erro ao enviar mensagem. Tente novamente.' }
  }

  return { success: true, messageId: message.id }
}

export async function deleteMessage(messageId: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  const { error } = await supabase
    .from('messages')
    .delete()
    .eq('id', messageId)
    .eq('sender_id', user.id)

  if (error) {
    return { error: 'Erro ao deletar mensagem.' }
  }

  return { success: true }
}

export async function editMessage(messageId: string, content: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  if (!content.trim()) {
    return { error: 'Mensagem não pode estar vazia.' }
  }

  const { error } = await supabase
    .from('messages')
    .update({
      content: content.trim(),
      is_edited: true,
    })
    .eq('id', messageId)
    .eq('sender_id', user.id)

  if (error) {
    return { error: 'Erro ao editar mensagem.' }
  }

  return { success: true }
}
