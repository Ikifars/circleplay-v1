import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import Link from 'next/link'
import { ArrowLeft, Users } from 'lucide-react'
import { ChatInterface } from '@/components/chat/chat-interface'

interface Props {
  params: Promise<{ id: string }>
}

export default async function GroupChatPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Get group
  const { data: group, error } = await supabase
    .from('groups')
    .select('*')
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

  // Get member count
  const { count: memberCount } = await supabase
    .from('group_members')
    .select('*', { count: 'exact', head: true })
    .eq('group_id', id)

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
    .eq('group_id', id)
    .order('created_at', { ascending: true })
    .limit(100)

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
        <SidebarTrigger className="-ml-1" />
        <Link href={`/app/grupos/${id}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex items-center gap-3 flex-1">
          <Avatar className="h-8 w-8">
            <AvatarImage src={group.avatar_url || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary text-xs">
              {getInitials(group.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-sm font-semibold">{group.name}</h1>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Users className="h-3 w-3" />
              {memberCount} membros
            </p>
          </div>
        </div>
        <Link href={`/app/grupos/${id}`}>
          <Button variant="ghost" size="sm">
            Ver grupo
          </Button>
        </Link>
      </header>

      {/* Chat */}
      <ChatInterface
        currentUserId={user!.id}
        groupId={id}
        initialMessages={messages || []}
        canSendMessages={true}
      />
    </div>
  )
}
