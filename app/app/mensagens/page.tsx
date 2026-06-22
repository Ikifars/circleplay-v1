import { createClient } from '@/lib/supabase/server'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Empty } from '@/components/ui/empty'
import Link from 'next/link'
import { MessageCircle, Users, UsersRound } from 'lucide-react'

export default async function MensagensPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Get DM conversations (unique users we've chatted with)
  const { data: dmMessages } = await supabase
    .from('messages')
    .select(`
      id,
      content,
      created_at,
      sender_id,
      recipient_id,
      sender:profiles!messages_sender_id_fkey(id, username, display_name, avatar_url, status),
      recipient:profiles!messages_recipient_id_fkey(id, username, display_name, avatar_url, status)
    `)
    .or(`sender_id.eq.${user!.id},recipient_id.eq.${user!.id}`)
    .is('group_id', null)
    .order('created_at', { ascending: false })

  // Get unique conversations
  const conversationsMap = new Map()
  dmMessages?.forEach((msg) => {
    const otherUser = msg.sender_id === user!.id ? msg.recipient : msg.sender
    if (otherUser && !conversationsMap.has(otherUser.id)) {
      conversationsMap.set(otherUser.id, {
        user: otherUser,
        lastMessage: msg,
      })
    }
  })
  const dmConversations = Array.from(conversationsMap.values())

  // Get group conversations
  const { data: memberships } = await supabase
    .from('group_members')
    .select(`
      group:groups(
        id,
        name,
        avatar_url
      )
    `)
    .eq('user_id', user!.id)

  const groups = memberships?.map((m) => m.group).filter(Boolean) || []

  // Get last message for each group
  const groupsWithLastMessage = await Promise.all(
    groups.map(async (group) => {
      const { data: lastMessage } = await supabase
        .from('messages')
        .select(`
          id,
          content,
          created_at,
          sender:profiles!messages_sender_id_fkey(username, display_name)
        `)
        .eq('group_id', group.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      return {
        ...group,
        lastMessage,
      }
    })
  )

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

  const formatTime = (date: string) => {
    const d = new Date(date)
    const now = new Date()
    const diff = now.getTime() - d.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    
    if (days === 0) {
      return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    }
    if (days === 1) return 'Ontem'
    if (days < 7) return `${days}d`
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
  }

  const hasConversations = dmConversations.length > 0 || groupsWithLastMessage.length > 0

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
        <SidebarTrigger className="-ml-1" />
        <div className="flex-1">
          <h1 className="text-lg font-semibold">Mensagens</h1>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-2xl mx-auto">
          {!hasConversations ? (
            <Empty>
              <Empty.Icon>
                <MessageCircle className="h-10 w-10" />
              </Empty.Icon>
              <Empty.Title>Nenhuma conversa ainda</Empty.Title>
              <Empty.Description>
                Adicione amigos ou entre em grupos para começar a conversar!
              </Empty.Description>
            </Empty>
          ) : (
            <div className="space-y-6">
              {/* DM Conversations */}
              {dmConversations.length > 0 && (
                <div>
                  <h2 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Mensagens Diretas
                  </h2>
                  <div className="space-y-2">
                    {dmConversations.map(({ user: otherUser, lastMessage }) => (
                      <Link key={otherUser.id} href={`/app/mensagens/${otherUser.id}`}>
                        <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                          <CardContent className="p-3">
                            <div className="flex items-center gap-3">
                              <div className="relative">
                                <Avatar className="h-10 w-10">
                                  <AvatarImage src={otherUser.avatar_url || undefined} />
                                  <AvatarFallback className="bg-primary/10 text-primary text-sm">
                                    {getInitials(otherUser.display_name || otherUser.username)}
                                  </AvatarFallback>
                                </Avatar>
                                <span
                                  className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-card ${getStatusColor(otherUser.status)}`}
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <p className="font-medium truncate">
                                    {otherUser.display_name || otherUser.username}
                                  </p>
                                  <span className="text-xs text-muted-foreground">
                                    {formatTime(lastMessage.created_at)}
                                  </span>
                                </div>
                                <p className="text-sm text-muted-foreground truncate">
                                  {lastMessage.sender_id === user!.id ? 'Você: ' : ''}
                                  {lastMessage.content}
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Group Conversations */}
              {groupsWithLastMessage.length > 0 && (
                <div>
                  <h2 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                    <UsersRound className="h-4 w-4" />
                    Grupos
                  </h2>
                  <div className="space-y-2">
                    {groupsWithLastMessage.map((group) => (
                      <Link key={group.id} href={`/app/grupos/${group.id}/chat`}>
                        <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                          <CardContent className="p-3">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-10 w-10">
                                <AvatarImage src={group.avatar_url || undefined} />
                                <AvatarFallback className="bg-primary/10 text-primary text-sm">
                                  {getInitials(group.name)}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <p className="font-medium truncate">{group.name}</p>
                                  {group.lastMessage && (
                                    <span className="text-xs text-muted-foreground">
                                      {formatTime(group.lastMessage.created_at)}
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm text-muted-foreground truncate">
                                  {group.lastMessage
                                    ? `${group.lastMessage.sender?.display_name || group.lastMessage.sender?.username}: ${group.lastMessage.content}`
                                    : 'Nenhuma mensagem ainda'}
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
