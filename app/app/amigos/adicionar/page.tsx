'use client'

import { useState } from 'react'
import Link from 'next/link'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { sendFriendRequest } from '../actions'
import { ArrowLeft, UserPlus, Check } from 'lucide-react'

export default function AdicionarAmigoPage() {
  const [friendCode, setFriendCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccess(false)

    const result = await sendFriendRequest(friendCode)

    if (result.error) {
      setError(result.error)
    } else if (result.success) {
      setSuccess(true)
      setFriendCode('')
    }

    setIsLoading(false)
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
        <SidebarTrigger className="-ml-1" />
        <Link href="/app/amigos">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-lg font-semibold">Adicionar Amigo</h1>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-primary" />
                Adicionar amigo
              </CardTitle>
              <CardDescription>
                Digite o código de amigo da pessoa que você quer adicionar. 
                Você pode pedir o código para ela ou compartilhar o seu.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit}>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="friendCode">Código de Amigo</FieldLabel>
                    <Input
                      id="friendCode"
                      type="text"
                      placeholder="XXXXXXXX"
                      value={friendCode}
                      onChange={(e) => setFriendCode(e.target.value.toUpperCase())}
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

                {success && (
                  <div className="mt-4 p-3 rounded-lg bg-primary/10 border border-primary/20">
                    <p className="text-sm text-primary flex items-center gap-2">
                      <Check className="h-4 w-4" />
                      Solicitação enviada com sucesso!
                    </p>
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full mt-6"
                  disabled={isLoading || friendCode.length !== 8}
                >
                  {isLoading ? (
                    <>
                      <Spinner className="mr-2" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <UserPlus className="mr-2 h-4 w-4" />
                      Enviar solicitação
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
