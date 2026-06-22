import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { BotaoCopiar } from '@/components/ui/botao-copiar'
import Link from 'next/link'
import { Users, UsersRound, Gamepad2, Trophy, UserPlus, Plus, Play } from 'lucide-react'

export default async function AppHomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Get profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user!.id)
    .single()

  // Get friend count
  const { count: friendCount } = await supabase
    .from('friendships')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'accepted')
    .or(`requester_id.eq.${user!.id},addressee_id.eq.${user!.id}`)

  // Get pending friend requests count
  const { count: pendingCount } = await supabase
    .from('friendships')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending')
    .eq('addressee_id', user!.id)

  // Get group count
  const { count: groupCount } = await supabase
    .from('group_members')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user!.id)

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
        <SidebarTrigger className="-ml-1" />
        <div className="flex-1">
          <h1 className="text-lg font-semibold">Início</h1>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-6xl mx-auto">
          {/* Welcome */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-foreground mb-2">
              Olá, {profile?.display_name || profile?.username}!
            </h2>
            <p className="text-muted-foreground">
              Pronto para se divertir com seus amigos?
            </p>
          </div>

          {/* Quick Stats */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Amigos
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{friendCount || 0}</div>
                {pendingCount && pendingCount > 0 ? (
                  <p className="text-xs text-primary">
                    {pendingCount} {pendingCount === 1 ? 'solicitação pendente' : 'solicitações pendentes'}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    amigos conectados
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Grupos
                </CardTitle>
                <UsersRound className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{groupCount || 0}</div>
                <p className="text-xs text-muted-foreground">
                  grupos ativos
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Pontos
                </CardTitle>
                <Trophy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{profile?.total_points || 0}</div>
                <p className="text-xs text-muted-foreground">
                  pontuação total
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Jogos
                </CardTitle>
                <Gamepad2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{profile?.games_played || 0}</div>
                <p className="text-xs text-muted-foreground">
                  partidas jogadas
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
            <Card className="hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5 text-primary" />
                  Adicionar Amigo
                </CardTitle>
                <CardDescription>
                  Convide amigos usando o código único
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/app/amigos/adicionar">
                  <Button className="w-full">
                    <Plus className="mr-2 h-4 w-4" />
                    Adicionar
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UsersRound className="h-5 w-5 text-primary" />
                  Criar Grupo
                </CardTitle>
                <CardDescription>
                  Reúna seus amigos em um grupo
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/app/grupos/criar">
                  <Button className="w-full">
                    <Plus className="mr-2 h-4 w-4" />
                    Criar Grupo
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gamepad2 className="h-5 w-5 text-primary" />
                  Jogar Agora
                </CardTitle>
                <CardDescription>
                  Inicie uma partida com seus amigos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/app/jogos">
                  <Button className="w-full">
                    <Play className="mr-2 h-4 w-4" />
                    Ver Jogos
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Friend Code */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Seu Código de Amigo</CardTitle>
              <CardDescription>
                Compartilhe este código com seus amigos para que eles possam te adicionar
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <code className="relative rounded bg-muted px-4 py-3 font-mono text-xl tracking-widest text-primary">
                  {profile?.friend_code || '---'}
                </code>
                {/* CORREÇÃO AQUI: Componente isolado para o Client Side */}
                <BotaoCopiar texto={profile?.friend_code || ''} />
              </div>
            </CardContent>
          </Card>

          {/* Available Games */}
          <h3 className="text-lg font-semibold mb-4">Jogos Disponíveis</h3>
          <div className="grid gap-4 md:grid-cols-3">
            <Link href="/app/jogos/quiz">
              <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                <CardHeader>
                  <div className="h-1 w-full bg-chart-1 rounded-full mb-2" />
                  <CardTitle>Quiz</CardTitle>
                  <CardDescription>
                    Teste seus conhecimentos em diversas categorias
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>

            <Link href="/app/jogos/stop">
              <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                <CardHeader>
                  <div className="h-1 w-full bg-chart-2 rounded-full mb-2" />
                  <CardTitle>Stop / Adedonha</CardTitle>
                  <CardDescription>
                    Complete as categorias com a letra sorteada
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>

            <Link href="/app/jogos/perguntas">
              <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                <CardHeader>
                  <div className="h-1 w-full bg-chart-3 rounded-full mb-2" />
                  <CardTitle>Perguntas Pessoais</CardTitle>
                  <CardDescription>
                    Descubra mais sobre seus amigos
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}