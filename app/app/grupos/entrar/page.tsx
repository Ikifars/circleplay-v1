'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { joinGroupByCode } from '../actions'
import { ArrowLeft, LogIn, Check } from 'lucide-react'

export default function EntrarGrupoPage() {
  const router = useRouter()
  const [inviteCode, setInviteCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const result = await joinGroupByCode(inviteCode)

    if (result.error) {
      setError(result.error)
      setIsLoading(false)
    } else if (result.success && result.groupId) {
      router.push(`/app/grupos/${result.groupId}`)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
        <SidebarTrigger className="-ml-1" />
        <Link href="/app/grupos">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-lg font-semibold">Entrar em Grupo</h1>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LogIn className="h-5 w-5 text-primary" />
                Entrar com código
              </CardTitle>
              <CardDescription>
                Digite o código de convite do grupo que você quer entrar. 
                Peça o código para o dono ou admin do grupo.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit}>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="inviteCode">Código de Convite</FieldLabel>
                    <Input
                      id="inviteCode"
                      type="text"
                      placeholder="XXXXXXXX"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                      maxLength={8}
                      className="font-mono text-lg tracking-widest text-center"
                      disabled={isLoading}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      O código tem 8 caracteres (letras e números)
                    </p>
                  </Field>
                </FieldGroup>

                {error && (
                  <div className="mt-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full mt-6"
                  disabled={isLoading || inviteCode.length !== 8}
                >
                  {isLoading ? (
                    <>
                      <Spinner className="mr-2" />
                      Entrando...
                    </>
                  ) : (
                    <>
                      <LogIn className="mr-2 h-4 w-4" />
                      Entrar no grupo
                    </>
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
