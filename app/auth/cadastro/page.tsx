'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { signUp } from '../actions'
import { Gamepad2, Mail, Lock, User, AtSign } from 'lucide-react'

export default function CadastroPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // CORREÇÃO 1: Mudança para capturar o evento nativo do formulário de forma assíncrona controlada
  // async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  //   e.preventDefault() // Impede o recarregamento indesejado da página
  //   setIsLoading(true)
  //   setError(null)
    
  //   try {
  //     // Coleta os dados dos inputs manualmente para garantir integridade
  //     const formData = new FormData(e.currentTarget)
  //     const result = await signUp(formData)
      
  //     if (result.error) {
  //       // CORREÇÃO 2: Garante que salvamos texto puro (string) no estado para evitar o feedback `{}`
  //       setError(typeof result.error === 'object' ? JSON.stringify(result.error) : result.error)
  //       setIsLoading(false)
  //     } else if (result.success) {
  //       setSuccess(true)
  //       setIsLoading(false)
  //     }
  //   } catch (err: any) {
  //     setError(err?.message || 'Ocorreu um erro inesperado ao processar o formulário.')
  //     setIsLoading(false)
  //   }
  // }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    
    try {
      const formData = new FormData(e.currentTarget)
      const result = await signUp(formData)
      
      if (result && result.error) {
        // Filtro de segurança no frontend
        let msg = typeof result.error === 'object' ? JSON.stringify(result.error) : result.error
        
        if (msg === "{}" || !msg) {
          msg = "Este e-mail ou usuário já pode estar em uso. Verifique as credenciais."
        }
        
        setError(msg)
        setIsLoading(false)
      } else if (result && result.success) {
        setSuccess(true)
        setIsLoading(false)
      } else {
        setError("Resposta inesperada da aplicação.")
        setIsLoading(false)
      }
    } catch (err: any) {
      setError(err?.message || 'Ocorreu um erro inesperado ao processar o formulário.')
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="w-full max-w-md">
          <Card className="border-border bg-card">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 p-4 rounded-full bg-primary/10 w-fit">
                <Mail className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-xl text-card-foreground">Verifique seu e-mail</CardTitle>
              <CardDescription className="mt-2">
                Enviamos um link de confirmação para o seu e-mail. 
                Clique no link para ativar sua conta e começar a jogar!
              </CardDescription>
            </CardHeader>
            <CardFooter className="flex justify-center">
              <Link href="/auth/login">
                <Button variant="outline">Voltar para o login</Button>
              </Link>
            </CardFooter>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-primary/10">
              <Gamepad2 className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground">CirclePlay</h1>
          </div>
          <p className="text-muted-foreground text-center">
            Crie sua conta e comece a jogar
          </p>
        </div>

        <Card className="border-border bg-card">
          <CardHeader className="text-center">
            <CardTitle className="text-xl text-card-foreground">Criar conta</CardTitle>
            <CardDescription>
              Preencha os dados para se cadastrar
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* CORREÇÃO 3: Alterado de action={handleSubmit} para onSubmit={handleSubmit} */}
            <form onSubmit={handleSubmit}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="username">Nome de usuário</FieldLabel>
                  <div className="relative">
                    <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="username"
                      name="username"
                      type="text"
                      placeholder="seunome"
                      className="pl-10"
                      pattern="[a-zA-Z0-9_]+"
                      title="Apenas letras, números e underscore"
                      required
                      disabled={isLoading}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Apenas letras, números e underscore. Mínimo 3 caracteres.
                  </p>
                </Field>
                <Field>
                  <FieldLabel htmlFor="displayName">Nome de exibição</FieldLabel>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="displayName"
                      name="displayName"
                      type="text"
                      placeholder="Seu Nome"
                      className="pl-10"
                      disabled={isLoading}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Como seus amigos vão te ver (opcional)
                  </p>
                </Field>
                <Field>
                  <FieldLabel htmlFor="email">E-mail</FieldLabel>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="seu@email.com"
                      className="pl-10"
                      required
                      disabled={isLoading}
                    />
                  </div>
                </Field>
                <Field>
                  <FieldLabel htmlFor="password">Senha</FieldLabel>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      placeholder="********"
                      className="pl-10"
                      minLength={6}
                      required
                      disabled={isLoading}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Mínimo 6 caracteres
                  </p>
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
                    Criando conta...
                  </>
                ) : (
                  'Criar conta'
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <div className="text-sm text-muted-foreground text-center">
              Já tem uma conta?{' '}
              <Link href="/auth/login" className="text-primary hover:underline font-medium">
                Entrar
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}