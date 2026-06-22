'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Spinner } from '@/components/ui/spinner'
import { Checkbox } from '@/components/ui/checkbox'
import { createGameSession } from '../actions'
import { ArrowLeft, MessageCircle, Play } from 'lucide-react'

const QUESTION_TYPES = [
  { id: 'personal', label: 'Pessoais', description: 'Perguntas sobre a vida e preferências' },
  { id: 'hypothetical', label: 'Hipotéticas', description: 'E se você pudesse...' },
  { id: 'wouldyourather', label: 'O que você prefere?', description: 'Escolha entre duas opções' },
]

export default function PerguntasPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [settings, setSettings] = useState({
    questionTypes: ['personal', 'hypothetical'],
    numQuestions: 10,
    timePerQuestion: 30,
  })

  function toggleType(type: string) {
    setSettings((s) => ({
      ...s,
      questionTypes: s.questionTypes.includes(type)
        ? s.questionTypes.filter((t) => t !== type)
        : [...s.questionTypes, type],
    }))
  }

  async function handleCreateGame() {
    if (settings.questionTypes.length === 0) {
      setError('Selecione pelo menos um tipo de pergunta.')
      return
    }

    setIsLoading(true)
    setError(null)

    const result = await createGameSession('questions', undefined, {
      question_types: settings.questionTypes,
      num_questions: settings.numQuestions,
      time_per_question: settings.timePerQuestion,
    })

    if (result.error) {
      setError(result.error)
      setIsLoading(false)
    } else if (result.sessionId) {
      router.push(`/app/jogos/perguntas/${result.sessionId}`)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
        <SidebarTrigger className="-ml-1" />
        <Link href="/app/jogos">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-lg font-semibold">Perguntas Pessoais</h1>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-md mx-auto">
          <Card>
            <div className="h-2 bg-chart-3" />
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-chart-3/10">
                  <MessageCircle className="h-6 w-6 text-chart-3" />
                </div>
                <div>
                  <CardTitle>Nova Partida de Perguntas</CardTitle>
                  <CardDescription>
                    Descubra mais sobre seus amigos
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Question Types */}
              <div className="space-y-3">
                <Label>Tipos de perguntas</Label>
                <div className="space-y-3">
                  {QUESTION_TYPES.map((type) => (
                    <div
                      key={type.id}
                      className="flex items-start space-x-3 p-3 rounded-lg border border-border hover:bg-muted/50 cursor-pointer"
                      onClick={() => toggleType(type.id)}
                    >
                      <Checkbox
                        id={type.id}
                        checked={settings.questionTypes.includes(type.id)}
                        onCheckedChange={() => toggleType(type.id)}
                      />
                      <div className="flex-1">
                        <label
                          htmlFor={type.id}
                          className="text-sm font-medium leading-none cursor-pointer"
                        >
                          {type.label}
                        </label>
                        <p className="text-xs text-muted-foreground mt-1">
                          {type.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Number of Questions */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Número de perguntas</Label>
                  <span className="text-sm text-muted-foreground">{settings.numQuestions}</span>
                </div>
                <Slider
                  value={[settings.numQuestions]}
                  onValueChange={([value]) => setSettings((s) => ({ ...s, numQuestions: value }))}
                  min={5}
                  max={20}
                  step={5}
                />
              </div>

              {/* Time per Question */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Tempo por pergunta</Label>
                  <span className="text-sm text-muted-foreground">{settings.timePerQuestion}s</span>
                </div>
                <Slider
                  value={[settings.timePerQuestion]}
                  onValueChange={([value]) => setSettings((s) => ({ ...s, timePerQuestion: value }))}
                  min={15}
                  max={60}
                  step={5}
                />
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                  <p className="text-sm text-destructive">{error}</p>
                </div>
              )}

              <Button
                onClick={handleCreateGame}
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Spinner className="mr-2" />
                    Criando...
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Criar Partida
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
