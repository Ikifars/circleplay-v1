'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export interface AuthResult {
  error?: string
  success?: boolean
}

export async function signUp(formData: FormData): Promise<AuthResult> {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const username = formData.get('username') as string
  const displayName = formData.get('displayName') as string

  if (!email || !password || !username) {
    return { error: 'Por favor, preencha todos os campos obrigatórios.' }
  }

  if (password.length < 6) {
    return { error: 'A senha deve ter pelo menos 6 caracteres.' }
  }

  if (username.length < 3) {
    return { error: 'O nome de usuário deve ter pelo menos 3 caracteres.' }
  }

  try {
    // Verifica a disponibilidade do username
    const { data: existingUser, error: checkError } = await supabase
      .from('profiles')
      .select('username')
      .eq('username', username.toLowerCase())
      .maybeSingle()

    if (checkError) {
      console.error('Erro ao checar username:', checkError.message)
      return { error: 'Erro ao verificar disponibilidade do nome de usuário.' }
    }

    if (existingUser) {
      return { error: 'Este nome de usuário já está em uso.' }
    }

    // Executa o cadastro no Auth
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
          `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/callback`,
        data: {
          username: username.toLowerCase(),
          display_name: displayName || username,
        },
      },
    })

    if (signUpError) {
      if (signUpError.message.includes('already registered') || signUpError.status === 422) {
        return { error: 'Este e-mail já está cadastrado.' }
      }
      return { error: signUpError.message }
    }

    if (!data.user) {
      return { error: 'Não foi possível criar o usuário. Verifique se o e-mail já existe.' }
    }

    return { success: true }
    
  } catch (err: any) {
    // CRUCIAL: Se o erro for um redirecionamento interno do Next.js, jogue-o para frente 
    // para evitar que o framework envie uma resposta instável "{}" ao cliente.
    if (err?.digest?.startsWith('NEXT_REDIRECT')) {
      throw err
    }
    
    console.error('Erro crítico no cadastro:', err)
    return { error: err?.message || 'Erro interno no servidor de autenticação.' }
  }
}

export async function signIn(formData: FormData): Promise<AuthResult> {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Por favor, preencha todos os campos.' }
  }

  try {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      if (error.message.includes('Invalid login credentials')) {
        return { error: 'E-mail ou senha incorretos.' }
      }
      return { error: error.message }
    }
  } catch (err: any) {
    if (err?.digest?.startsWith('NEXT_REDIRECT')) throw err
    return { error: 'Ocorreu um erro ao tentar fazer login.' }
  }

  // O redirect deve preferencialmente ficar fora do bloco try/catch
  redirect('/app')
}

export async function signOut(): Promise<void> {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/auth/login')
}

export async function getUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export async function getProfile() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  return profile
}

export async function updateProfile(formData: FormData): Promise<AuthResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  const displayName = formData.get('displayName') as string
  const avatarUrl = formData.get('avatarUrl') as string

  let safeAvatarUrl: string | null = null
  if (avatarUrl) {
    try {
      const parsed = new URL(avatarUrl)
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        safeAvatarUrl = parsed.toString()
      } else {
        return { error: 'A URL do avatar deve começar com http:// ou https://.' }
      }
    } catch {
      return { error: 'URL de avatar inválida.' }
    }
  }

  if (displayName && displayName.length > 50) {
    return { error: 'O nome de exibição deve ter no máximo 50 caracteres.' }
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      display_name: displayName,
      avatar_url: safeAvatarUrl,
    })
    .eq('id', user.id)

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}

export async function updateStatus(status: 'online' | 'offline' | 'away' | 'busy'): Promise<AuthResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  const { error } = await supabase
    .from('profiles')
    .update({ status })
    .eq('id', user.id)

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}