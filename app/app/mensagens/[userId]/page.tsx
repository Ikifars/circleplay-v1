import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { ChatInterface } from '@/components/chat/chat-interface'

interface Props {
  params: Promise<{ userId: string }>
}

export default async function DMChatPage({ params }: Props) {
  const { userId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Get the other user's profile
  const { data: otherUser, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error || !otherUser) {
    notFound()
  }

  // Check if they are friends
  const { data: friendship } = await supabase
    .from('friendships')
    .select('id, status')
    .eq('status', 'accepted')
    .or(`and(requester_id.eq.${user!.id},addressee_id.eq.${userId}),and(requester_id.eq.${userId},addressee_id.eq.${user!.id})`)
    .single()

  const isFriend = !!friendship

  // Get existing messages
  const { data: messages } = await supabase
    .from('messages')
    .select(`
      id,
      content,
      sender_id,
      message_type,
      is_edited,
      created_at,
      sender:profiles!messages_sender_id_fkey(id, username, display_name, avatar_url)
    `)
    .or(`and(sender_id.eq.${user!.id},recipient_id.eq.${userId}),and(sender_id.eq.${userId},recipient_id.eq.${user!.id})`)
    .is('group_id', null)
    .order('created_at', { ascending: true })
    .limit(100)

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

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online':
        return 'Online'
      case 'away':
        return 'Ausente'
      case 'busy':
        return 'Ocupado'
      default:
        return 'Offline'
    }
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
        <SidebarTrigger className="-ml-1" />
        <Link href="/app/mensagens">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex items-center gap-3 flex-1">
          <div className="relative">
            <Avatar className="h-8 w-8">
              <AvatarImage src={otherUser.avatar_url || undefined} />
              <AvatarFallback className="bg-primary/10 text-primary text-xs">
                {getInitials(otherUser.display_name || otherUser.username)}
              </AvatarFallback>
            </Avatar>
            <span
              className={`absolute bottom-0 right-0 h-2 w-2 rounded-full border-2 border-background ${getStatusColor(otherUser.status)}`}
            />
          </div>
          <div>
            <h1 className="text-sm font-semibold">
              {otherUser.display_name || otherUser.username}
            </h1>
            <p className="text-xs text-muted-foreground">
              {getStatusText(otherUser.status)}
            </p>
          </div>
        </div>
      </header>

      {/* Chat */}
      <ChatInterface
        currentUserId={user!.id}
        recipientId={userId}
        initialMessages={messages || []}
        canSendMessages={isFriend}
        notFriendMessage="Vocês precisam ser amigos para trocar mensagens."
      />
    </div>
  )
}
