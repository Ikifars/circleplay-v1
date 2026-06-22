import { createClient } from '@/lib/supabase/server'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Empty } from '@/components/ui/empty'
import Link from 'next/link'
import { UserPlus, Users, Clock, Send } from 'lucide-react'
import { FriendCard } from './friend-card'
import { PendingRequestCard } from './pending-request-card'
import { SentRequestCard } from './sent-request-card'

export default async function AmigosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Get accepted friendships
  const { data: friendships } = await supabase
    .from('friendships')
    .select(`
      id,
      requester_id,
      addressee_id,
      status,
      created_at,
      requester:profiles!friendships_requester_id_fkey(id, username, display_name, avatar_url, status),
      addressee:profiles!friendships_addressee_id_fkey(id, username, display_name, avatar_url, status)
    `)
    .eq('status', 'accepted')
    .or(`requester_id.eq.${user!.id},addressee_id.eq.${user!.id}`)
    .order('created_at', { ascending: false })

  // Get pending requests (received)
  const { data: pendingRequests } = await supabase
    .from('friendships')
    .select(`
      id,
      requester_id,
      addressee_id,
      status,
      created_at,
      requester:profiles!friendships_requester_id_fkey(id, username, display_name, avatar_url, status)
    `)
    .eq('status', 'pending')
    .eq('addressee_id', user!.id)
    .order('created_at', { ascending: false })

  // Get sent requests
  const { data: sentRequests } = await supabase
    .from('friendships')
    .select(`
      id,
      requester_id,
      addressee_id,
      status,
      created_at,
      addressee:profiles!friendships_addressee_id_fkey(id, username, display_name, avatar_url, status)
    `)
    .eq('status', 'pending')
    .eq('requester_id', user!.id)
    .order('created_at', { ascending: false })

  // Transform friendships to get the friend profile
  const friends = friendships?.map((f) => ({
    id: f.id,
    friend: f.requester_id === user!.id ? f.addressee : f.requester,
  })) || []

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
        <SidebarTrigger className="-ml-1" />
        <div className="flex-1">
          <h1 className="text-lg font-semibold">Amigos</h1>
        </div>
        <Link href="/app/amigos/adicionar">
          <Button size="sm">
            <UserPlus className="mr-2 h-4 w-4" />
            Adicionar
          </Button>
        </Link>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
          <Tabs defaultValue="amigos">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="amigos" className="gap-2">
                <Users className="h-4 w-4" />
                Amigos ({friends.length})
              </TabsTrigger>
              <TabsTrigger value="pendentes" className="gap-2">
                <Clock className="h-4 w-4" />
                Pendentes ({pendingRequests?.length || 0})
              </TabsTrigger>
              <TabsTrigger value="enviadas" className="gap-2">
                <Send className="h-4 w-4" />
                Enviadas ({sentRequests?.length || 0})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="amigos">
              {friends.length === 0 ? (
                <Empty>
                  <Empty.Icon>
                    <Users className="h-10 w-10" />
                  </Empty.Icon>
                  <Empty.Title>Nenhum amigo ainda</Empty.Title>
                  <Empty.Description>
                    Adicione amigos usando o código deles para começar a jogar juntos!
                  </Empty.Description>
                  <Empty.Actions>
                    <Link href="/app/amigos/adicionar">
                      <Button>
                        <UserPlus className="mr-2 h-4 w-4" />
                        Adicionar amigo
                      </Button>
                    </Link>
                  </Empty.Actions>
                </Empty>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {friends.map((item) => (
                    <FriendCard
                      key={item.id}
                      friendshipId={item.id}
                      friend={item.friend}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="pendentes">
              {!pendingRequests || pendingRequests.length === 0 ? (
                <Empty>
                  <Empty.Icon>
                    <Clock className="h-10 w-10" />
                  </Empty.Icon>
                  <Empty.Title>Nenhuma solicitação pendente</Empty.Title>
                  <Empty.Description>
                    Quando alguém te adicionar como amigo, a solicitação aparecerá aqui.
                  </Empty.Description>
                </Empty>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {pendingRequests.map((request) => (
                    <PendingRequestCard
                      key={request.id}
                      requestId={request.id}
                      requester={request.requester}
                      createdAt={request.created_at}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="enviadas">
              {!sentRequests || sentRequests.length === 0 ? (
                <Empty>
                  <Empty.Icon>
                    <Send className="h-10 w-10" />
                  </Empty.Icon>
                  <Empty.Title>Nenhuma solicitação enviada</Empty.Title>
                  <Empty.Description>
                    Suas solicitações de amizade enviadas aparecerão aqui.
                  </Empty.Description>
                </Empty>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {sentRequests.map((request) => (
                    <SentRequestCard
                      key={request.id}
                      requestId={request.id}
                      addressee={request.addressee}
                      createdAt={request.created_at}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
