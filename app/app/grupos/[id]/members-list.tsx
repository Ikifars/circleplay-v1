'use client'

import { useState } from 'react'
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
import { removeMember } from '../actions'
import { MoreVertical, UserMinus, MessageCircle, Crown, Shield } from 'lucide-react'
import Link from 'next/link'

interface GroupMember {
  id: string
  role: 'owner' | 'admin' | 'member'
  joined_at: string
  user: Profile
}

interface GroupMembersListProps {
  members: GroupMember[]
  groupId: string
  currentUserId: string
  isAdmin: boolean
  ownerId: string
}

export function GroupMembersList({
  members,
  groupId,
  currentUserId,
  isAdmin,
  ownerId,
}: GroupMembersListProps) {
  const [isLoading, setIsLoading] = useState<string | null>(null)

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

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'owner':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs">
            <Crown className="h-3 w-3" />
            Dono
          </span>
        )
      case 'admin':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent/50 text-accent-foreground text-xs">
            <Shield className="h-3 w-3" />
            Admin
          </span>
        )
      default:
        return null
    }
  }

  async function handleRemove(memberId: string) {
    if (!confirm('Tem certeza que deseja remover este membro?')) return
    setIsLoading(memberId)
    await removeMember(groupId, memberId)
    setIsLoading(null)
  }

  return (
    <div className="grid gap-3">
      {members.map((member) => (
        <Card key={member.id}>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={member.user.avatar_url || undefined} />
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">
                    {getInitials(member.user.display_name || member.user.username)}
                  </AvatarFallback>
                </Avatar>
                <span
                  className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-card ${getStatusColor(member.user.status)}`}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium truncate">
                    {member.user.display_name || member.user.username}
                  </p>
                  {getRoleBadge(member.role)}
                </div>
                <p className="text-sm text-muted-foreground truncate">
                  @{member.user.username}
                </p>
              </div>
              {member.user.id !== currentUserId && (
                <div className="flex items-center gap-2">
                  <Link href={`/app/mensagens/${member.user.id}`}>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MessageCircle className="h-4 w-4" />
                    </Button>
                  </Link>
                  {isAdmin && member.role !== 'owner' && member.user.id !== ownerId && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => handleRemove(member.user.id)}
                          disabled={isLoading === member.user.id}
                          className="text-destructive focus:text-destructive"
                        >
                          <UserMinus className="mr-2 h-4 w-4" />
                          Remover do grupo
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              )}
              {member.user.id === currentUserId && (
                <span className="text-xs text-muted-foreground px-2 py-1 rounded-full bg-muted">
                  Você
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
