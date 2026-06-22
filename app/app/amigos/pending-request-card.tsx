'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Profile } from '@/lib/types'
import { acceptFriendRequest, rejectFriendRequest } from './actions'
import { Check, X } from 'lucide-react'

interface PendingRequestCardProps {
  requestId: string
  requester: Profile
  createdAt: string
}

export function PendingRequestCard({ requestId, requester, createdAt }: PendingRequestCardProps) {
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

  async function handleAccept() {
    setIsLoading(true)
    await acceptFriendRequest(requestId)
    setIsLoading(false)
  }

  async function handleReject() {
    setIsLoading(true)
    await rejectFriendRequest(requestId)
    setIsLoading(false)
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-12 w-12">
            <AvatarImage src={requester.avatar_url || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary">
              {getInitials(requester.display_name || requester.username)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">
              {requester.display_name || requester.username}
            </p>
            <p className="text-sm text-muted-foreground truncate">
              @{requester.username}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {formatDate(createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="default"
              size="icon"
              onClick={handleAccept}
              disabled={isLoading}
            >
              <Check className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={handleReject}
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
