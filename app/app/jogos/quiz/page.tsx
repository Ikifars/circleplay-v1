'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Spinner } from '@/components/ui/spinner'
import { createGameSession } from '../actions'
import { ArrowLeft, Brain, Play } from 'lucide-react'

export default function QuizPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [settings, setSettings] = useState({
    difficulty: 'mixed',
    numQuestions: 10,
    timePerQuestion: 20,
  })

  async function handleCreateGame() {
    setIsLoading(true)
    setError(null)

    const result = await createGameSession('quiz', undefined, {
      difficulty: settings.difficulty,
      num_questions: settings.numQuestions,
      time_per_question: settings.timePerQuestion,
    })

    if (result.error) {
      setError(result.error)
      setIsLoading(false)
    } else if (result.sessionId) {
      router.push(`/app/jogos/quiz/${result.sessionId}`)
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
          <h1 className="text-lg font-semibold">Quiz</h1>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-md mx-auto">
          <Card>
            <div className="h-2 bg-chart-1" />
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-chart-1/10">
                  <Brain className="h-6 w-6 text-chart-1" />
                </div>
                <div>
                  <CardTitle>Nova Partida de Quiz</CardTitle>
                  <CardDescription>
                    Configure as opções e convide seus amigos
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Difficulty */}
              <div className="space-y-2">
                <Label>Dificuldade</Label>
                <Select
                  value={settings.difficulty}
                  onValueChange={(value) => setSettings((s) => ({ ...s, difficulty: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Fácil</SelectItem>
                    <SelectItem value="medium">Médio</SelectItem>
                    <SelectItem value="hard">Difícil</SelectItem>
                    <SelectItem value="mixed">Misto</SelectItem>
                  </SelectContent>
                </Select>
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
                  min={10}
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
