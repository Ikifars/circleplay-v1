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
import { ArrowLeft, Clock, Play } from 'lucide-react'

const DEFAULT_CATEGORIES = [
  'Nome',
  'Animal',
  'Cidade',
  'Objeto',
  'Comida',
  'Profissão',
  'Filme/Série',
  'Marca',
]

export default function StopPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [settings, setSettings] = useState({
    categories: ['Nome', 'Animal', 'Cidade', 'Objeto', 'Comida'],
    numRounds: 5,
    timeLimit: 60,
  })

  function toggleCategory(category: string) {
    setSettings((s) => ({
      ...s,
      categories: s.categories.includes(category)
        ? s.categories.filter((c) => c !== category)
        : [...s.categories, category],
    }))
  }

  async function handleCreateGame() {
    if (settings.categories.length < 3) {
      setError('Selecione pelo menos 3 categorias.')
      return
    }

    setIsLoading(true)
    setError(null)

    const result = await createGameSession('stop', undefined, {
      categories: settings.categories,
      num_rounds: settings.numRounds,
      time_limit: settings.timeLimit,
    })

    if (result.error) {
      setError(result.error)
      setIsLoading(false)
    } else if (result.sessionId) {
      router.push(`/app/jogos/stop/${result.sessionId}`)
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
          <h1 className="text-lg font-semibold">Stop / Adedonha</h1>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-md mx-auto">
          <Card>
            <div className="h-2 bg-chart-2" />
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-chart-2/10">
                  <Clock className="h-6 w-6 text-chart-2" />
                </div>
                <div>
                  <CardTitle>Nova Partida de Stop</CardTitle>
                  <CardDescription>
                    Configure as categorias e convide seus amigos
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Categories */}
              <div className="space-y-3">
                <Label>Categorias (mínimo 3)</Label>
                <div className="grid grid-cols-2 gap-2">
                  {DEFAULT_CATEGORIES.map((category) => (
                    <div key={category} className="flex items-center space-x-2">
                      <Checkbox
                        id={category}
                        checked={settings.categories.includes(category)}
                        onCheckedChange={() => toggleCategory(category)}
                      />
                      <label
                        htmlFor={category}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {category}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Number of Rounds */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Número de rodadas</Label>
                  <span className="text-sm text-muted-foreground">{settings.numRounds}</span>
                </div>
                <Slider
                  value={[settings.numRounds]}
                  onValueChange={([value]) => setSettings((s) => ({ ...s, numRounds: value }))}
                  min={3}
                  max={10}
                  step={1}
                />
              </div>

              {/* Time Limit */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Tempo por rodada</Label>
                  <span className="text-sm text-muted-foreground">{settings.timeLimit}s</span>
                </div>
                <Slider
                  value={[settings.timeLimit]}
                  onValueChange={([value]) => setSettings((s) => ({ ...s, timeLimit: value }))}
                  min={30}
                  max={120}
                  step={10}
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
