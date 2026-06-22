import { createClient } from '@/lib/supabase/server'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Empty } from '@/components/ui/empty'
import { Trophy, Medal, Award, Gamepad2 } from 'lucide-react'

export default async function RankingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Get global ranking
  const { data: globalRanking } = await supabase
    .from('profiles')
    .select('id, username, display_name, avatar_url, total_points, games_played')
    .gt('games_played', 0)
    .order('total_points', { ascending: false })
    .limit(50)

  // Get user's position
  const { data: currentUserProfile } = await supabase
    .from('profiles')
    .select('total_points')
    .eq('id', user!.id)
    .single()

  const userRank = globalRanking?.findIndex((p) => p.id === user!.id) ?? -1

  const getInitials = (name: string | null) => {
    if (!name) return '?'
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 0:
        return <Trophy className="h-5 w-5 text-yellow-500" />
      case 1:
        return <Medal className="h-5 w-5 text-gray-400" />
      case 2:
        return <Award className="h-5 w-5 text-amber-600" />
      default:
        return <span className="w-5 text-center text-muted-foreground">{rank + 1}</span>
    }
  }

  const getRankBg = (rank: number) => {
    switch (rank) {
      case 0:
        return 'bg-yellow-500/10 border-yellow-500/20'
      case 1:
        return 'bg-gray-500/10 border-gray-500/20'
      case 2:
        return 'bg-amber-500/10 border-amber-500/20'
      default:
        return 'bg-muted/50'
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
        <SidebarTrigger className="-ml-1" />
        <div className="flex-1">
          <h1 className="text-lg font-semibold">Ranking</h1>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-2xl mx-auto">
          {/* User Stats */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-primary" />
                Sua Posição
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-3xl font-bold text-primary">
                    {userRank >= 0 ? `#${userRank + 1}` : '-'}
                  </p>
                  <p className="text-sm text-muted-foreground">Posição</p>
                </div>
                <div>
                  <p className="text-3xl font-bold">
                    {currentUserProfile?.total_points || 0}
                  </p>
                  <p className="text-sm text-muted-foreground">Pontos</p>
                </div>
                <div>
                  <p className="text-3xl font-bold">
                    {globalRanking?.find((p) => p.id === user!.id)?.games_played || 0}
                  </p>
                  <p className="text-sm text-muted-foreground">Jogos</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Ranking List */}
          <Tabs defaultValue="global">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="global">Ranking Global</TabsTrigger>
              <TabsTrigger value="mensal">Este Mês</TabsTrigger>
            </TabsList>

            <TabsContent value="global">
              {!globalRanking || globalRanking.length === 0 ? (
                <Empty>
                  <Empty.Icon>
                    <Gamepad2 className="h-10 w-10" />
                  </Empty.Icon>
                  <Empty.Title>Nenhum jogador ainda</Empty.Title>
                  <Empty.Description>
                    Seja o primeiro a jogar e aparecer no ranking!
                  </Empty.Description>
                </Empty>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Top Jogadores</CardTitle>
                    <CardDescription>
                      Ranking baseado na pontuação total
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {globalRanking.map((player, idx) => (
                        <div
                          key={player.id}
                          className={`flex items-center gap-3 p-3 rounded-lg border ${
                            player.id === user!.id
                              ? 'bg-primary/10 border-primary/20'
                              : getRankBg(idx)
                          }`}
                        >
                          <div className="w-8 flex justify-center">
                            {getRankIcon(idx)}
                          </div>
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={player.avatar_url || undefined} />
                            <AvatarFallback className="bg-primary/10 text-primary text-sm">
                              {getInitials(player.display_name || player.username)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">
                              {player.display_name || player.username}
                              {player.id === user!.id && (
                                <span className="text-primary ml-1">(você)</span>
                              )}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {player.games_played} {player.games_played === 1 ? 'jogo' : 'jogos'}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-primary">{player.total_points}</p>
                            <p className="text-xs text-muted-foreground">pontos</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="mensal">
              <Empty>
                <Empty.Icon>
                  <Trophy className="h-10 w-10" />
                </Empty.Icon>
                <Empty.Title>Em breve</Empty.Title>
                <Empty.Description>
                  O ranking mensal estará disponível em breve!
                </Empty.Description>
              </Empty>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
