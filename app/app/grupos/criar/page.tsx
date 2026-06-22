'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { createGroup } from '../actions'
import { ArrowLeft, UsersRound } from 'lucide-react'

export default function CriarGrupoPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setIsLoading(true)
    setError(null)

    const result = await createGroup(formData)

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
          <h1 className="text-lg font-semibold">Criar Grupo</h1>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UsersRound className="h-5 w-5 text-primary" />
                Novo grupo
              </CardTitle>
              <CardDescription>
                Crie um grupo para reunir seus amigos e jogar juntos. 
                Após criar, você receberá um código de convite para compartilhar.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form action={handleSubmit}>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="name">Nome do grupo</FieldLabel>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Meu grupo de amigos"
                      minLength={3}
                      maxLength={50}
                      required
                      disabled={isLoading}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="description">Descrição (opcional)</FieldLabel>
                    <Textarea
                      id="description"
                      name="description"
                      placeholder="Uma breve descrição do grupo..."
                      rows={3}
                      maxLength={200}
                      disabled={isLoading}
                    />
                  </Field>
                </FieldGroup>

                {error && (
                  <div className="mt-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}

                <Button type="submit" className="w-full mt-6" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Spinner className="mr-2" />
                      Criando...
                    </>
                  ) : (
                    'Criar grupo'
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
