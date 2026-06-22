import { createClient } from '@/lib/supabase/server'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Empty } from '@/components/ui/empty'
import Link from 'next/link'
import { Plus, Users, UsersRound, LogIn } from 'lucide-react'

export default async function GruposPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Get user's groups
  const { data: memberships } = await supabase
    .from('group_members')
    .select(`
      id,
      role,
      group:groups(
        id,
        name,
        description,
        avatar_url,
        invite_code,
        owner_id,
        created_at
      )
    `)
    .eq('user_id', user!.id)
    .order('joined_at', { ascending: false })

  const groups = memberships?.map((m) => ({
    ...m.group,
    role: m.role,
  })) || []

  // Get member counts for each group
  const groupsWithCounts = await Promise.all(
    groups.map(async (group) => {
      const { count } = await supabase
        .from('group_members')
        .select('*', { count: 'exact', head: true })
        .eq('group_id', group.id)
      
      return {
        ...group,
        memberCount: count || 0,
      }
    })
  )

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
        <div className="flex-1">
          <h1 className="text-lg font-semibold">Grupos</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/app/grupos/entrar">
            <Button variant="outline" size="sm">
              <LogIn className="mr-2 h-4 w-4" />
              Entrar
            </Button>
          </Link>
          <Link href="/app/grupos/criar">
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Criar
            </Button>
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
          {groupsWithCounts.length === 0 ? (
            <Empty>
              <Empty.Icon>
                <UsersRound className="h-10 w-10" />
              </Empty.Icon>
              <Empty.Title>Nenhum grupo ainda</Empty.Title>
              <Empty.Description>
                Crie um grupo para reunir seus amigos ou entre em um grupo existente usando um código de convite.
              </Empty.Description>
              <Empty.Actions>
                <Link href="/app/grupos/criar">
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Criar grupo
                  </Button>
                </Link>
                <Link href="/app/grupos/entrar">
                  <Button variant="outline">
                    <LogIn className="mr-2 h-4 w-4" />
                    Entrar com código
                  </Button>
                </Link>
              </Empty.Actions>
            </Empty>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {groupsWithCounts.map((group) => (
                <Link key={group.id} href={`/app/grupos/${group.id}`}>
                  <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={group.avatar_url || undefined} />
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {getInitials(group.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-base truncate">
                            {group.name}
                          </CardTitle>
                          <CardDescription className="truncate">
                            {group.description || 'Sem descrição'}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {group.memberCount} {group.memberCount === 1 ? 'membro' : 'membros'}
                        </span>
                        {group.role === 'owner' && (
                          <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs">
                            Dono
                          </span>
                        )}
                        {group.role === 'admin' && (
                          <span className="px-2 py-0.5 rounded-full bg-accent/50 text-accent-foreground text-xs">
                            Admin
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
