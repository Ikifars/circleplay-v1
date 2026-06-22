import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Link from 'next/link'
import { ArrowLeft, Users, MessageCircle, Gamepad2, Settings, Copy, Trophy } from 'lucide-react'
import { GroupMembersList } from './members-list'
import { GroupActions } from './group-actions'

interface Props {
  params: Promise<{ id: string }>
}

export default async function GrupoDetalhePage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Get group details
  const { data: group, error } = await supabase
    .from('groups')
    .select(`
      *,
      owner:profiles!groups_owner_id_fkey(id, username, display_name, avatar_url)
    `)
    .eq('id', id)
    .single()

  if (error || !group) {
    notFound()
  }

  // Check if user is member
  const { data: membership } = await supabase
    .from('group_members')
    .select('role')
    .eq('group_id', id)
    .eq('user_id', user!.id)
    .single()

  if (!membership) {
    redirect('/app/grupos')
  }

  // Get members
  const { data: members } = await supabase
    .from('group_members')
    .select(`
      id,
      role,
      joined_at,
      user:profiles!group_members_user_id_fkey(id, username, display_name, avatar_url, status)
    `)
    .eq('group_id', id)
    .order('role', { ascending: true })
    .order('joined_at', { ascending: true })

  const isOwner = group.owner_id === user!.id
  const isAdmin = membership.role === 'admin' || isOwner

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
        <SidebarTrigger className="-ml-1" />
        <Link href="/app/grupos">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1 flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={group.avatar_url || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary text-xs">
              {getInitials(group.name)}
            </AvatarFallback>
          </Avatar>
          <h1 className="text-lg font-semibold truncate">{group.name}</h1>
        </div>
        <GroupActions
          groupId={group.id}
          isOwner={isOwner}
          isAdmin={isAdmin}
        />
      </header>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
          {/* Group Info Card */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-start gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={group.avatar_url || undefined} />
                  <AvatarFallback className="bg-primary/10 text-primary text-xl">
                    {getInitials(group.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="text-xl">{group.name}</CardTitle>
                  <CardDescription className="mt-1">
                    {group.description || 'Sem descrição'}
                  </CardDescription>
                  <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {members?.length || 0} membros
                    </span>
                    <span>
                      Criado por @{group.owner?.username}
                    </span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 p-4 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-1">Código de Convite</p>
                  <div className="flex items-center gap-2">
                    <code className="font-mono text-lg tracking-widest text-primary">
                      {group.invite_code}
                    </code>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => {
                        navigator.clipboard.writeText(group.invite_code)
                      }}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link href={`/app/grupos/${group.id}/chat`}>
                    <Button className="flex-1 sm:flex-none">
                      <MessageCircle className="mr-2 h-4 w-4" />
                      Chat
                    </Button>
                  </Link>
                  <Link href={`/app/jogos?grupo=${group.id}`}>
                    <Button variant="outline" className="flex-1 sm:flex-none">
                      <Gamepad2 className="mr-2 h-4 w-4" />
                      Jogar
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabs */}
          <Tabs defaultValue="membros">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="membros" className="gap-2">
                <Users className="h-4 w-4" />
                Membros
              </TabsTrigger>
              <TabsTrigger value="ranking" className="gap-2">
                <Trophy className="h-4 w-4" />
                Ranking
              </TabsTrigger>
            </TabsList>

            <TabsContent value="membros">
              <GroupMembersList
                members={members || []}
                groupId={group.id}
                currentUserId={user!.id}
                isAdmin={isAdmin}
                ownerId={group.owner_id}
              />
            </TabsContent>

            <TabsContent value="ranking">
              <Card>
                <CardHeader>
                  <CardTitle>Ranking do Grupo</CardTitle>
                  <CardDescription>
                    Pontuação dos membros neste grupo
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center py-8">
                    Nenhuma partida jogada ainda neste grupo.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
