'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Profile } from '@/lib/types'
import { cancelFriendRequest } from './actions'
import { X } from 'lucide-react'

interface SentRequestCardProps {
  requestId: string
  addressee: Profile
  createdAt: string
}

export function SentRequestCard({ requestId, addressee, createdAt }: SentRequestCardProps) {
  const [isLoading, setIsLoading] = useState(false)

  const getInitials = (name: string | null) => {
    if (!name) return '?'
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const formatDate = (date: string) => {
    const d = new Date(date)
    const now = new Date()
    const diff = now.getTime() - d.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    
    if (days === 0) return 'Hoje'
    if (days === 1) return 'Ontem'
    if (days < 7) return `${days} dias atrás`
    return d.toLocaleDateString('pt-BR')
  }

  async function handleCancel() {
    setIsLoading(true)
    await cancelFriendRequest(requestId)
    setIsLoading(false)
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-12 w-12">
            <AvatarImage src={addressee.avatar_url || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary">
              {getInitials(addressee.display_name || addressee.username)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">
              {addressee.display_name || addressee.username}
            </p>
            <p className="text-sm text-muted-foreground truncate">
              @{addressee.username}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Enviada {formatDate(createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground px-2 py-1 rounded-full bg-muted">
              Aguardando
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleCancel}
              disabled={isLoading}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
