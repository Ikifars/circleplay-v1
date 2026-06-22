'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { setPlayerReady, startGame, cancelGame, leaveGameSession } from '@/app/app/jogos/actions'
import { Copy, Check, Play, X, Users, Crown, Clock } from 'lucide-react'

interface Player {
  id: string
  user_id: string
  score: number
  is_ready: boolean
  user: {
    id: string
    username: string
    display_name: string | null
    avatar_url: string | null
    status: string
  }
}

interface GameLobbyProps {
  session: {
    id: string
    host_id: string
    status: string
    settings: Record<string, unknown>
  }
  players: Player[]
  currentUserId: string
  isHost: boolean
  gameColor: string
  gameName: string
}

export function GameLobby({
  session,
  players: initialPlayers,
  currentUserId,
  isHost,
  gameColor,
  gameName,
}: GameLobbyProps) {
  const router = useRouter()
  const [players, setPlayers] = useState(initialPlayers)
  const [isLoading, setIsLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const supabase = createClient()

  const currentPlayer = players.find((p) => p.user_id === currentUserId)
  const allReady = players.length > 0 && players.every((p) => p.is_ready)
  const canStart = isHost && allReady && players.length >= 1

  // Subscribe to player updates
  useEffect(() => {
    const channel = supabase
      .channel(`game-${session.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'game_players',
          filter: `session_id=eq.${session.id}`,
        },
        async () => {
          // Refetch players
          const { data } = await supabase
            .from('game_players')
            .select(`
              id,
              user_id,
              score,
              is_ready,
              user:profiles!game_players_user_id_fkey(id, username, display_name, avatar_url, status)
            `)
            .eq('session_id', session.id)

          if (data) {
            setPlayers(data as Player[])
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'game_sessions',
          filter: `id=eq.${session.id}`,
        },
        (payload) => {
          if (payload.new.status === 'playing') {
            router.refresh()
          } else if (payload.new.status === 'cancelled') {
            router.push('/app/jogos')
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase, session.id, router])

  async function handleReady() {
    setIsLoading(true)
    await setPlayerReady(session.id, !currentPlayer?.is_ready)
    setIsLoading(false)
  }

  async function handleStart() {
    setIsLoading(true)
    const result = await startGame(session.id)
    if (result.error) {
      alert(result.error)
    }
    setIsLoading(false)
  }

  async function handleCancel() {
    if (!confirm('Tem certeza que deseja cancelar a partida?')) return
    setIsLoading(true)
    await cancelGame(session.id)
    router.push('/app/jogos')
  }

  async function handleLeave() {
    setIsLoading(true)
    await leaveGameSession(session.id)
    router.push('/app/jogos')
  }

  function handleCopy() {
    const url = `${window.location.origin}/app/jogos/quiz/${session.id}`
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const getInitials = (name: string | null) => {
    if (!name) return '?'
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-green-500'
      case 'away':
        return 'bg-yellow-500'
      case 'busy':
        return 'bg-red-500'
      default:
        return 'bg-muted-foreground'
    }
  }

  return (
    <div className="space-y-6">
      {/* Game Info */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-muted-foreground" />
                Aguardando jogadores
              </CardTitle>
              <CardDescription>
                Compartilhe o link para convidar seus amigos
              </CardDescription>
            </div>
            <Badge variant="outline" className="gap-1">
              <Users className="h-3 w-3" />
              {players.length} {players.length === 1 ? 'jogador' : 'jogadores'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <code className="flex-1 p-3 rounded-lg bg-muted text-sm truncate">
              {typeof window !== 'undefined'
                ? `${window.location.origin}/app/jogos/quiz/${session.id}`
                : `.../${session.id}`}
            </code>
            <Button variant="outline" onClick={handleCopy}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Players */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Jogadores</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {players.map((player) => (
              <div
                key={player.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
              >
                <div className="relative">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={player.user.avatar_url || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary text-sm">
                      {getInitials(player.user.display_name || player.user.username)}
                    </AvatarFallback>
                  </Avatar>
                  <span
                    className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-muted ${getStatusColor(player.user.status)}`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium truncate">
                      {player.user.display_name || player.user.username}
                    </p>
                    {player.user_id === session.host_id && (
                      <Crown className="h-4 w-4 text-yellow-500" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    @{player.user.username}
                  </p>
                </div>
                {player.is_ready ? (
                  <Badge className="bg-primary">Pronto</Badge>
                ) : (
                  <Badge variant="outline">Aguardando</Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-col gap-3">
        {isHost ? (
          <>
            <Button
              onClick={handleStart}
              disabled={!canStart || isLoading}
              className="w-full"
            >
              {isLoading ? (
                <Spinner className="mr-2" />
              ) : (
                <Play className="mr-2 h-4 w-4" />
              )}
              {allReady ? 'Iniciar Jogo' : 'Aguardando todos ficarem prontos'}
            </Button>
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isLoading}
              className="w-full"
            >
              <X className="mr-2 h-4 w-4" />
              Cancelar Partida
            </Button>
          </>
        ) : (
          <>
            <Button
              onClick={handleReady}
              disabled={isLoading}
              variant={currentPlayer?.is_ready ? 'outline' : 'default'}
              className="w-full"
            >
              {isLoading ? (
                <Spinner className="mr-2" />
              ) : currentPlayer?.is_ready ? (
                <X className="mr-2 h-4 w-4" />
              ) : (
                <Check className="mr-2 h-4 w-4" />
              )}
              {currentPlayer?.is_ready ? 'Cancelar Pronto' : 'Estou Pronto'}
            </Button>
            <Button
              variant="ghost"
              onClick={handleLeave}
              disabled={isLoading}
              className="w-full text-muted-foreground"
            >
              Sair da Partida
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
