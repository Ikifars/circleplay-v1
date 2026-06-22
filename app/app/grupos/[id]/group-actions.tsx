'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { leaveGroup, deleteGroup } from '../actions'
import { MoreVertical, Settings, LogOut, Trash2 } from 'lucide-react'

interface GroupActionsProps {
  groupId: string
  isOwner: boolean
  isAdmin: boolean
}

export function GroupActions({ groupId, isOwner, isAdmin }: GroupActionsProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  async function handleLeave() {
    if (!confirm('Tem certeza que deseja sair deste grupo?')) return
    setIsLoading(true)
    const result = await leaveGroup(groupId)
    if (result.error) {
      alert(result.error)
      setIsLoading(false)
    } else {
      router.push('/app/grupos')
    }
  }

  async function handleDelete() {
    if (!confirm('Tem certeza que deseja deletar este grupo? Esta ação não pode ser desfeita.')) return
    setIsLoading(true)
    const result = await deleteGroup(groupId)
    if (result.error) {
      alert(result.error)
      setIsLoading(false)
    } else {
      router.push('/app/grupos')
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" disabled={isLoading}>
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {isAdmin && (
          <>
            <DropdownMenuItem asChild>
              <a href={`/app/grupos/${groupId}/configuracoes`}>
                <Settings className="mr-2 h-4 w-4" />
                Configurações
              </a>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        {!isOwner && (
          <DropdownMenuItem
            onClick={handleLeave}
            className="text-destructive focus:text-destructive"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sair do grupo
          </DropdownMenuItem>
        )}
        {isOwner && (
          <DropdownMenuItem
            onClick={handleDelete}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Deletar grupo
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
