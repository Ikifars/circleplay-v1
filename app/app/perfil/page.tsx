'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Spinner } from '@/components/ui/spinner'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { updateProfile, updateStatus } from '@/app/auth/actions'
import { User, Copy, Check, Trophy, Gamepad2 } from 'lucide-react'
import { Profile } from '@/lib/types'

export default function PerfilPage() {
  const router = useRouter()
  const supabase = createClient()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [copied, setCopied] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/login')
        return
      }

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (data) {
        setProfile(data)
      }
      setIsLoading(false)
    }

    loadProfile()
  }, [supabase, router])

  async function handleSubmit(formData: FormData) {
    setIsSaving(true)
    setMessage(null)

    const result = await updateProfile(formData)

    if (result.error) {
      setMessage({ type: 'error', text: result.error })
    } else {
      setMessage({ type: 'success', text: 'Perfil atualizado com sucesso!' })
      // Reload profile
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        if (data) setProfile(data)
      }
    }

    setIsSaving(false)
  }

  async function handleStatusChange(status: string) {
    await updateStatus(status as 'online' | 'offline' | 'away' | 'busy')
    setProfile((prev) => prev ? { ...prev, status: status as Profile['status'] } : null)
  }

  function handleCopy() {
    if (profile?.friend_code) {
      navigator.clipboard.writeText(profile.friend_code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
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

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen">
        <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
          <SidebarTrigger className="-ml-1" />
          <h1 className="text-lg font-semibold">Perfil</h1>
        </header>
        <main className="flex-1 flex items-center justify-center">
          <Spinner className="h-8 w-8" />
        </main>
      </div>
    )
  }

  if (!profile) return null

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
        <SidebarTrigger className="-ml-1" />
        <div className="flex-1">
          <h1 className="text-lg font-semibold">Configurações do Perfil</h1>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Profile Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={profile.avatar_url || undefined} />
                  <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                    {getInitials(profile.display_name || profile.username)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-xl">
                    {profile.display_name || profile.username}
                  </CardTitle>
                  <CardDescription>@{profile.username}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <Trophy className="h-5 w-5 mx-auto mb-1 text-primary" />
                  <p className="text-2xl font-bold">{profile.total_points}</p>
                  <p className="text-xs text-muted-foreground">Pontos</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <Gamepad2 className="h-5 w-5 mx-auto mb-1 text-primary" />
                  <p className="text-2xl font-bold">{profile.games_played}</p>
                  <p className="text-xs text-muted-foreground">Jogos</p>
                </div>
                <div className="col-span-2 p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-1">Código de Amigo</p>
                  <div className="flex items-center gap-2">
                    <code className="font-mono text-lg tracking-widest text-primary">
                      {profile.friend_code}
                    </code>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleCopy}>
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Edit Profile */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Editar Perfil
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form action={handleSubmit}>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="displayName">Nome de Exibição</FieldLabel>
                    <Input
                      id="displayName"
                      name="displayName"
                      type="text"
                      defaultValue={profile.display_name || ''}
                      placeholder="Como você quer ser chamado"
                      disabled={isSaving}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="avatarUrl">URL do Avatar</FieldLabel>
                    <Input
                      id="avatarUrl"
                      name="avatarUrl"
                      type="url"
                      defaultValue={profile.avatar_url || ''}
                      placeholder="https://exemplo.com/avatar.jpg"
                      disabled={isSaving}
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Status</FieldLabel>
                    <Select
                      value={profile.status}
                      onValueChange={handleStatusChange}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="online">Online</SelectItem>
                        <SelectItem value="away">Ausente</SelectItem>
                        <SelectItem value="busy">Ocupado</SelectItem>
                        <SelectItem value="offline">Offline</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                </FieldGroup>

                {message && (
                  <div
                    className={`mt-4 p-3 rounded-lg ${
                      message.type === 'error'
                        ? 'bg-destructive/10 border border-destructive/20 text-destructive'
                        : 'bg-primary/10 border border-primary/20 text-primary'
                    }`}
                  >
                    <p className="text-sm">{message.text}</p>
                  </div>
                )}

                <Button type="submit" className="w-full mt-6" disabled={isSaving}>
                  {isSaving ? (
                    <>
                      <Spinner className="mr-2" />
                      Salvando...
                    </>
                  ) : (
                    'Salvar Alterações'
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
