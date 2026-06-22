// Database types
export interface Profile {
  id: string
  username: string
  display_name: string | null
  avatar_url: string | null
  status: 'online' | 'offline' | 'away' | 'busy'
  friend_code: string
  total_points: number
  games_played: number
  created_at: string
  updated_at: string
}

export interface Friendship {
  id: string
  requester_id: string
  addressee_id: string
  status: 'pending' | 'accepted' | 'blocked'
  created_at: string
  updated_at: string
  // Joined data
  requester?: Profile
  addressee?: Profile
}

export interface Group {
  id: string
  name: string
  description: string | null
  avatar_url: string | null
  invite_code: string
  owner_id: string
  is_public: boolean
  max_members: number
  created_at: string
  updated_at: string
  // Joined data
  owner?: Profile
  members?: GroupMember[]
  member_count?: number
}

export interface GroupMember {
  id: string
  group_id: string
  user_id: string
  role: 'owner' | 'admin' | 'member'
  joined_at: string
  // Joined data
  user?: Profile
}

export interface Message {
  id: string
  content: string
  sender_id: string
  recipient_id: string | null
  group_id: string | null
  message_type: 'text' | 'image' | 'system' | 'game_invite'
  metadata: Record<string, unknown>
  is_edited: boolean
  created_at: string
  updated_at: string
  // Joined data
  sender?: Profile
}

export type GameType = 'quiz' | 'stop' | 'questions'

export interface GameSession {
  id: string
  game_type: GameType
  group_id: string | null
  host_id: string
  status: 'waiting' | 'playing' | 'finished' | 'cancelled'
  settings: Record<string, unknown>
  game_state: Record<string, unknown>
  results: Record<string, unknown>
  current_round: number
  max_rounds: number
  started_at: string | null
  finished_at: string | null
  created_at: string
  updated_at: string
  // Joined data
  host?: Profile
  players?: GamePlayer[]
}

export interface GamePlayer {
  id: string
  session_id: string
  user_id: string
  score: number
  answers: unknown[]
  is_ready: boolean
  joined_at: string
  // Joined data
  user?: Profile
}

export interface Score {
  id: string
  user_id: string
  group_id: string | null
  game_type: GameType
  session_id: string | null
  points: number
  position: number | null
  created_at: string
}

// Quiz specific types
export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correct_answer: number
  category: string
  difficulty: 'easy' | 'medium' | 'hard'
}

export interface QuizSettings {
  categories: string[]
  difficulty: 'easy' | 'medium' | 'hard' | 'mixed'
  time_per_question: number
  num_questions: number
}

export interface QuizGameState {
  current_question: QuizQuestion | null
  question_index: number
  answers_submitted: Record<string, number>
  round_started_at: string | null
}

// Stop specific types
export interface StopSettings {
  categories: string[]
  time_limit: number
  num_rounds: number
}

export interface StopGameState {
  current_letter: string
  answers: Record<string, Record<string, string>>
  round_started_at: string | null
}

// Questions specific types
export interface QuestionsSettings {
  question_types: ('personal' | 'hypothetical' | 'wouldyourather')[]
  time_per_question: number
  num_questions: number
}

export interface QuestionsGameState {
  current_question: string
  target_player_id: string | null
  answers: Record<string, string>
  votes: Record<string, string>
}

// Conversation helper type
export interface Conversation {
  type: 'dm' | 'group'
  id: string
  name: string
  avatar_url: string | null
  last_message?: Message
  unread_count: number
  participant?: Profile
  group?: Group
}
