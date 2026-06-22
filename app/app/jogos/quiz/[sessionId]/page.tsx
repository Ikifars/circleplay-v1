import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { ArrowLeft, Brain } from 'lucide-react'
import { GameLobby } from '@/components/games/game-lobby'
import { QuizGame } from '@/components/games/quiz-game'

interface Props {
  params: Promise<{ sessionId: string }>
}

export default async function QuizSessionPage({ params }: Props) {
  const { sessionId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Get session
  const { data: session, error } = await supabase
    .from('game_sessions')
    .select(`
      *,
      host:profiles!game_sessions_host_id_fkey(id, username, display_name, avatar_url)
    `)
    .eq('id', sessionId)
    .single()

  if (error || !session) {
    notFound()
  }

  // Get players
  const { data: players } = await supabase
    .from('game_players')
    .select(`
      id,
      user_id,
      score,
      is_ready,
      user:profiles!game_players_user_id_fkey(id, username, display_name, avatar_url, status)
    `)
    .eq('session_id', sessionId)
    .order('score', { ascending: false })

  const isHost = session.host_id === user!.id
  const isPlayer = players?.some((p) => p.user_id === user!.id)

  // If not a player and game is waiting, auto-join
  if (!isPlayer && session.status === 'waiting') {
    await supabase.from('game_players').insert({
      session_id: sessionId,
      user_id: user!.id,
    })
  }

  if (session.status === 'finished' || session.status === 'cancelled') {
    redirect('/app/jogos')
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
        <SidebarTrigger className="-ml-1" />
        <Link href="/app/jogos">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex items-center gap-2 flex-1">
          <div className="p-1.5 rounded-lg bg-chart-1/10">
            <Brain className="h-4 w-4 text-chart-1" />
          </div>
          <h1 className="text-lg font-semibold">Quiz</h1>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-2xl mx-auto">
          {session.status === 'waiting' ? (
            <GameLobby
              session={session}
              players={players || []}
              currentUserId={user!.id}
              isHost={isHost}
              gameColor="chart-1"
              gameName="Quiz"
            />
          ) : (
            <QuizGame
              session={session}
              players={players || []}
              currentUserId={user!.id}
              isHost={isHost}
            />
          )}
        </div>
      </main>
    </div>
  )
}
