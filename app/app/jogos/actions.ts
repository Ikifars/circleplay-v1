'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { GameType } from '@/lib/types'

export interface ActionResult {
  error?: string
  success?: boolean
  sessionId?: string
}

export async function createGameSession(
  gameType: GameType,
  groupId?: string,
  settings: Record<string, unknown> = {}
): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  // Default settings for each game type
  const defaultSettings: Record<GameType, Record<string, unknown>> = {
    quiz: {
      categories: ['general'],
      difficulty: 'mixed',
      time_per_question: 20,
      num_questions: 10,
    },
    stop: {
      categories: ['Nome', 'Animal', 'Cidade', 'Objeto', 'Comida'],
      time_limit: 60,
      num_rounds: 5,
    },
    questions: {
      question_types: ['personal', 'hypothetical'],
      time_per_question: 30,
      num_questions: 10,
    },
  }

  const { data: session, error } = await supabase
    .from('game_sessions')
    .insert({
      game_type: gameType,
      group_id: groupId || null,
      host_id: user.id,
      settings: { ...defaultSettings[gameType], ...settings },
      max_rounds: gameType === 'quiz' ? (settings.num_questions as number || 10) : (settings.num_rounds as number || 5),
    })
    .select('id')
    .single()

  if (error) {
    return { error: 'Erro ao criar sessão de jogo.' }
  }

  // Add host as player
  await supabase.from('game_players').insert({
    session_id: session.id,
    user_id: user.id,
  })

  return { success: true, sessionId: session.id }
}

export async function joinGameSession(sessionId: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  // Check if session exists and is waiting
  const { data: session } = await supabase
    .from('game_sessions')
    .select('id, status')
    .eq('id', sessionId)
    .single()

  if (!session) {
    return { error: 'Sessão não encontrada.' }
  }

  if (session.status !== 'waiting') {
    return { error: 'Esta sessão não está mais aceitando jogadores.' }
  }

  // Check if already joined
  const { data: existing } = await supabase
    .from('game_players')
    .select('id')
    .eq('session_id', sessionId)
    .eq('user_id', user.id)
    .single()

  if (existing) {
    return { success: true, sessionId }
  }

  const { error } = await supabase.from('game_players').insert({
    session_id: sessionId,
    user_id: user.id,
  })

  if (error) {
    return { error: 'Erro ao entrar na sessão.' }
  }

  return { success: true, sessionId }
}

export async function leaveGameSession(sessionId: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  const { error } = await supabase
    .from('game_players')
    .delete()
    .eq('session_id', sessionId)
    .eq('user_id', user.id)

  if (error) {
    return { error: 'Erro ao sair da sessão.' }
  }

  return { success: true }
}

export async function setPlayerReady(sessionId: string, ready: boolean): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  const { error } = await supabase
    .from('game_players')
    .update({ is_ready: ready })
    .eq('session_id', sessionId)
    .eq('user_id', user.id)

  if (error) {
    return { error: 'Erro ao atualizar status.' }
  }

  return { success: true }
}

export async function startGame(sessionId: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  // Verify user is host
  const { data: session } = await supabase
    .from('game_sessions')
    .select('id, host_id, status')
    .eq('id', sessionId)
    .single()

  if (!session || session.host_id !== user.id) {
    return { error: 'Apenas o host pode iniciar o jogo.' }
  }

  if (session.status !== 'waiting') {
    return { error: 'O jogo já foi iniciado.' }
  }

  // Check if all players are ready
  const { data: players } = await supabase
    .from('game_players')
    .select('is_ready')
    .eq('session_id', sessionId)

  if (!players || players.length === 0) {
    return { error: 'Não há jogadores na sessão.' }
  }

  const allReady = players.every((p) => p.is_ready)
  if (!allReady) {
    return { error: 'Nem todos os jogadores estão prontos.' }
  }

  // Start the game
  const { error } = await supabase
    .from('game_sessions')
    .update({
      status: 'playing',
      started_at: new Date().toISOString(),
      current_round: 1,
    })
    .eq('id', sessionId)

  if (error) {
    return { error: 'Erro ao iniciar o jogo.' }
  }

  return { success: true }
}

// Maximum points achievable per quiz question (matches client scoring:
// max(10, timeLeft * 5) with timeLeft capped at the configured time_per_question).
function maxPointsForQuiz(settings: Record<string, unknown>): number {
  const timePerQuestion = Number(settings?.time_per_question) || 20
  const numQuestions = Number(settings?.num_questions) || 10
  const maxPerQuestion = Math.max(10, timePerQuestion * 5)
  return maxPerQuestion * numQuestions
}

// Server-validated score submission. Prevents clients from writing arbitrary
// scores directly to the database.
export async function submitQuizScore(
  sessionId: string,
  score: number
): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  if (!Number.isFinite(score) || score < 0) {
    return { error: 'Pontuação inválida.' }
  }

  // Session must exist and be in progress
  const { data: session } = await supabase
    .from('game_sessions')
    .select('id, status, settings, game_type')
    .eq('id', sessionId)
    .single()

  if (!session) {
    return { error: 'Sessão não encontrada.' }
  }

  if (session.status !== 'playing') {
    return { error: 'A sessão não está em andamento.' }
  }

  // The caller must be a participant in this session
  const { data: player } = await supabase
    .from('game_players')
    .select('id, score')
    .eq('session_id', sessionId)
    .eq('user_id', user.id)
    .single()

  if (!player) {
    return { error: 'Você não participa desta sessão.' }
  }

  // Reject implausible scores above the theoretical maximum
  const maxScore = maxPointsForQuiz(session.settings as Record<string, unknown>)
  const safeScore = Math.min(Math.round(score), maxScore)

  const { error } = await supabase
    .from('game_players')
    .update({ score: safeScore })
    .eq('session_id', sessionId)
    .eq('user_id', user.id)

  if (error) {
    return { error: 'Erro ao registrar pontuação.' }
  }

  return { success: true }
}

// Only the host can mark the session as finished and persist final scores.
export async function finishGameSession(sessionId: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  const { data: session } = await supabase
    .from('game_sessions')
    .select('id, host_id, status, game_type, group_id')
    .eq('id', sessionId)
    .single()

  if (!session || session.host_id !== user.id) {
    return { error: 'Apenas o host pode finalizar o jogo.' }
  }

  if (session.status !== 'playing') {
    return { error: 'A sessão não está em andamento.' }
  }

  const { error } = await supabase
    .from('game_sessions')
    .update({ status: 'finished', finished_at: new Date().toISOString() })
    .eq('id', sessionId)
    .eq('host_id', user.id)

  if (error) {
    return { error: 'Erro ao finalizar o jogo.' }
  }

  return { success: true }
}

export async function cancelGame(sessionId: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Você precisa estar logado.' }
  }

  const { error } = await supabase
    .from('game_sessions')
    .update({ status: 'cancelled' })
    .eq('id', sessionId)
    .eq('host_id', user.id)

  if (error) {
    return { error: 'Erro ao cancelar o jogo.' }
  }

  return { success: true }
}
