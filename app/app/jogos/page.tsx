import { createClient } from '@/lib/supabase/server'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { Gamepad2, Brain, Clock, MessageCircle, Users, Play } from 'lucide-react'

export default async function JogosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Get active game sessions the user is part of
  const { data: activeSessions } = await supabase
    .from('game_players')
    .select(`
      session:game_sessions(
        id,
        game_type,
        status,
        host_id,
        created_at,
        host:profiles!game_sessions_host_id_fkey(username, display_name)
      )
    `)
    .eq('user_id', user!.id)
    .in('session.status', ['waiting', 'playing'])

  const games = [
    {
      id: 'quiz',
      title: 'Quiz',
      description: 'Responda perguntas de conhecimento geral e compita com seus amigos.',
      icon: Brain,
      color: 'bg-chart-1',
      features: ['Múltiplas categorias', 'Dificuldades variadas', 'Tempo limitado'],
    },
    {
      id: 'stop',
      title: 'Stop / Adedonha',
      description: 'Complete as categorias com palavras que começam com a letra sorteada.',
      icon: Clock,
      color: 'bg-chart-2',
      features: ['Categorias personalizáveis', 'Votação de respostas', 'Ranking por rodada'],
    },
    {
      id: 'perguntas',
      title: 'Perguntas Pessoais',
      description: 'Descubra mais sobre seus amigos com perguntas divertidas e reveladoras.',
      icon: MessageCircle,
      color: 'bg-chart-3',
      features: ['Perguntas pessoais', 'Hipotéticas', 'O que você prefere?'],
    },
  ]

  const sessions = activeSessions
    ?.map((p) => p.session)
    .filter((s): s is NonNullable<typeof s> => s !== null) || []

  const getGameName = (type: string) => {
    switch (type) {
      case 'quiz':
        return 'Quiz'
      case 'stop':
        return 'Stop'
      case 'questions':
        return 'Perguntas'
      default:
        return type
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'waiting':
        return <Badge variant="outline">Aguardando</Badge>
      case 'playing':
        return <Badge className="bg-primary">Em andamento</Badge>
      default:
        return null
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
        <SidebarTrigger className="-ml-1" />
        <div className="flex-1">
          <h1 className="text-lg font-semibold">Jogos</h1>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
          {/* Active Sessions */}
          {sessions.length > 0 && (
            <div className="mb-8">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Play className="h-5 w-5 text-primary" />
                Suas Partidas Ativas
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {sessions.map((session) => (
                  <Link key={session.id} href={`/app/jogos/${session.game_type}/${session.id}`}>
                    <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{getGameName(session.game_type)}</p>
                            <p className="text-sm text-muted-foreground">
                              Host: {session.host?.display_name || session.host?.username}
                            </p>
                          </div>
                          {getStatusBadge(session.status)}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Available Games */}
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Gamepad2 className="h-5 w-5 text-primary" />
            Jogos Disponíveis
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {games.map((game) => (
              <Card key={game.id} className="overflow-hidden">
                <div className={`h-2 ${game.color}`} />
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${game.color}/10`}>
                      <game.icon className={`h-6 w-6`} style={{ color: `var(--${game.color.replace('bg-', '')})` }} />
                    </div>
                    <CardTitle className="text-lg">{game.title}</CardTitle>
                  </div>
                  <CardDescription className="mt-2">
                    {game.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1 mb-4">
                    {game.features.map((feature, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-muted-foreground" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link href={`/app/jogos/${game.id}`}>
                    <Button className="w-full">
                      <Play className="mr-2 h-4 w-4" />
                      Jogar
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* How to Play */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Como jogar
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3 text-sm text-muted-foreground">
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">
                    1
                  </span>
                  <span>Escolha um jogo e crie uma nova partida</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">
                    2
                  </span>
                  <span>Convide seus amigos compartilhando o link ou enviando pelo chat</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">
                    3
                  </span>
                  <span>Quando todos estiverem prontos, o host pode iniciar o jogo</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">
                    4
                  </span>
                  <span>Jogue, acumule pontos e suba no ranking!</span>
                </li>
              </ol>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
