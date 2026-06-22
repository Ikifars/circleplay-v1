'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Profile } from '@/lib/types'
import { removeFriend } from './actions'
import { MessageCircle, MoreVertical, UserMinus, Gamepad2 } from 'lucide-react'

interface FriendCardProps {
  friendshipId: string
  friend: Profile
}

export function FriendCard({ friendshipId, friend }: FriendCardProps) {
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

  async function handleRemove() {
    if (!confirm('Tem certeza que deseja remover este amigo?')) return
    setIsLoading(true)
    await removeFriend(friendshipId)
    setIsLoading(false)
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Avatar className="h-12 w-12">
              <AvatarImage src={friend.avatar_url || undefined} />
              <AvatarFallback className="bg-primary/10 text-primary">
                {getInitials(friend.display_name || friend.username)}
              </AvatarFallback>
            </Avatar>
            <span
              className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-card ${getStatusColor(friend.status)}`}
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">
              {friend.display_name || friend.username}
            </p>
            <p className="text-sm text-muted-foreground truncate">
              @{friend.username}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {getStatusText(friend.status)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href={`/app/mensagens/${friend.id}`}>
              <Button variant="outline" size="icon">
                <MessageCircle className="h-4 w-4" />
              </Button>
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={`/app/jogos?convidar=${friend.id}`}>
                    <Gamepad2 className="mr-2 h-4 w-4" />
                    Convidar para jogar
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleRemove}
                  disabled={isLoading}
                  className="text-destructive focus:text-destructive"
                >
                  <UserMinus className="mr-2 h-4 w-4" />
                  Remover amigo
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
