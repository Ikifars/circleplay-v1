'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Send, Lock } from 'lucide-react'
import { sendMessage } from '@/app/app/mensagens/actions'

interface Message {
  id: string
  content: string
  sender_id: string
  message_type: string
  is_edited: boolean
  created_at: string
  sender: {
    id: string
    username: string
    display_name: string | null
    avatar_url: string | null
  }
}

interface ChatInterfaceProps {
  currentUserId: string
  recipientId?: string
  groupId?: string
  initialMessages: Message[]
  canSendMessages: boolean
  notFriendMessage?: string
}

export function ChatInterface({
  currentUserId,
  recipientId,
  groupId,
  initialMessages,
  canSendMessages,
  notFriendMessage,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [newMessage, setNewMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Subscribe to realtime messages
  useEffect(() => {
    const channel = supabase
      .channel('messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: groupId
            ? `group_id=eq.${groupId}`
            : `or(and(sender_id.eq.${currentUserId},recipient_id.eq.${recipientId}),and(sender_id.eq.${recipientId},recipient_id.eq.${currentUserId}))`,
        },
        async (payload) => {
          // Fetch the full message with sender info
          const { data: newMsg } = await supabase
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
            .eq('id', payload.new.id)
            .single()

          if (newMsg) {
            setMessages((prev) => {
              // Avoid duplicates
              if (prev.some((m) => m.id === newMsg.id)) return prev
              return [...prev, newMsg]
            })
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase, currentUserId, recipientId, groupId])

  async function handleSend() {
    if (!newMessage.trim() || isSending) return

    setIsSending(true)
    const result = await sendMessage(newMessage, recipientId, groupId)
    
    if (result.success) {
      setNewMessage('')
    }
    
    setIsSending(false)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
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

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const formatDate = (date: string) => {
    const d = new Date(date)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (d.toDateString() === today.toDateString()) {
      return 'Hoje'
    }
    if (d.toDateString() === yesterday.toDateString()) {
      return 'Ontem'
    }
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })
  }

  // Group messages by date
  const groupedMessages: { date: string; messages: Message[] }[] = []
  messages.forEach((msg) => {
    const date = formatDate(msg.created_at)
    const lastGroup = groupedMessages[groupedMessages.length - 1]
    if (lastGroup && lastGroup.date === date) {
      lastGroup.messages.push(msg)
    } else {
      groupedMessages.push({ date, messages: [msg] })
    }
  })

  return (
    <>
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>Nenhuma mensagem ainda.</p>
              <p className="text-sm">Envie a primeira mensagem!</p>
            </div>
          ) : (
            groupedMessages.map((group) => (
              <div key={group.date}>
                <div className="flex items-center justify-center mb-4">
                  <span className="px-3 py-1 rounded-full bg-muted text-xs text-muted-foreground">
                    {group.date}
                  </span>
                </div>
                <div className="space-y-3">
                  {group.messages.map((msg, idx) => {
                    const isOwn = msg.sender_id === currentUserId
                    const showAvatar =
                      idx === 0 ||
                      group.messages[idx - 1].sender_id !== msg.sender_id

                    return (
                      <div
                        key={msg.id}
                        className={`flex items-end gap-2 ${isOwn ? 'flex-row-reverse' : ''}`}
                      >
                        {!isOwn && showAvatar ? (
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={msg.sender.avatar_url || undefined} />
                            <AvatarFallback className="bg-primary/10 text-primary text-xs">
                              {getInitials(msg.sender.display_name || msg.sender.username)}
                            </AvatarFallback>
                          </Avatar>
                        ) : !isOwn ? (
                          <div className="w-8" />
                        ) : null}
                        <div
                          className={`max-w-[70%] ${isOwn ? 'items-end' : 'items-start'}`}
                        >
                          {!isOwn && showAvatar && (
                            <p className="text-xs text-muted-foreground mb-1 ml-1">
                              {msg.sender.display_name || msg.sender.username}
                            </p>
                          )}
                          <div
                            className={`px-4 py-2 rounded-2xl ${
                              isOwn
                                ? 'bg-primary text-primary-foreground rounded-br-md'
                                : 'bg-muted rounded-bl-md'
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap break-words">
                              {msg.content}
                            </p>
                          </div>
                          <div
                            className={`flex items-center gap-1 mt-1 ${isOwn ? 'justify-end' : 'justify-start'}`}
                          >
                            <span className="text-xs text-muted-foreground">
                              {formatTime(msg.created_at)}
                            </span>
                            {msg.is_edited && (
                              <span className="text-xs text-muted-foreground">(editado)</span>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="border-t border-border p-4 bg-background">
        <div className="max-w-3xl mx-auto">
          {canSendMessages ? (
            <div className="flex items-end gap-2">
              <Textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Digite uma mensagem..."
                className="min-h-[44px] max-h-32 resize-none"
                rows={1}
                disabled={isSending}
              />
              <Button
                onClick={handleSend}
                disabled={!newMessage.trim() || isSending}
                size="icon"
                className="h-11 w-11 shrink-0"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 py-3 text-muted-foreground">
              <Lock className="h-4 w-4" />
              <span className="text-sm">{notFriendMessage}</span>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
