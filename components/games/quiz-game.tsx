'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { submitQuizScore, finishGameSession } from '@/app/app/jogos/actions'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Brain, Clock, Trophy, CheckCircle, XCircle } from 'lucide-react'

// Sample questions (in a real app, these would come from an API or database)
const SAMPLE_QUESTIONS = [
  {
    id: '1',
    question: 'Qual é a capital do Brasil?',
    options: ['São Paulo', 'Rio de Janeiro', 'Brasília', 'Salvador'],
    correct_answer: 2,
    category: 'Geografia',
    difficulty: 'easy',
  },
  {
    id: '2',
    question: 'Quem pintou a Mona Lisa?',
    options: ['Van Gogh', 'Picasso', 'Leonardo da Vinci', 'Michelangelo'],
    correct_answer: 2,
    category: 'Arte',
    difficulty: 'easy',
  },
  {
    id: '3',
    question: 'Qual é o maior planeta do Sistema Solar?',
    options: ['Saturno', 'Júpiter', 'Netuno', 'Urano'],
    correct_answer: 1,
    category: 'Ciência',
    difficulty: 'easy',
  },
  {
    id: '4',
    question: 'Em que ano o homem pisou na Lua pela primeira vez?',
    options: ['1965', '1969', '1972', '1975'],
    correct_answer: 1,
    category: 'História',
    difficulty: 'medium',
  },
  {
    id: '5',
    question: 'Qual é o elemento químico representado pelo símbolo Au?',
    options: ['Prata', 'Ouro', 'Alumínio', 'Argônio'],
    correct_answer: 1,
    category: 'Química',
    difficulty: 'medium',
  },
]

interface Player {
  id: string
  user_id: string
  score: number
  is_ready: boolean
  user: {
    id: string
    username: string
    display_name: string | null
    avatar_url: string | null
  }
}

interface QuizGameProps {
  session: {
    id: string
    host_id: string
    status: string
    settings: Record<string, unknown>
    current_round: number
    max_rounds: number
  }
  players: Player[]
  currentUserId: string
  isHost: boolean
}

export function QuizGame({ session, players: initialPlayers, currentUserId, isHost }: QuizGameProps) {
  const router = useRouter()
  const [players, setPlayers] = useState(initialPlayers)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [timeLeft, setTimeLeft] = useState(20)
  const [score, setScore] = useState(0)
  const [gameFinished, setGameFinished] = useState(false)

  const currentQuestion = SAMPLE_QUESTIONS[currentQuestionIndex]
  const totalQuestions = Math.min(SAMPLE_QUESTIONS.length, session.max_rounds)

  // Timer
  useEffect(() => {
    if (showResult || gameFinished) return

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimeUp()
          return 20
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [currentQuestionIndex, showResult, gameFinished])

  function handleTimeUp() {
    if (selectedAnswer === null) {
      setSelectedAnswer(-1) // No answer
    }
    setShowResult(true)
    
    setTimeout(() => {
      nextQuestion()
    }, 2000)
  }

  function handleAnswer(index: number) {
    if (selectedAnswer !== null) return

    setSelectedAnswer(index)
    
    if (index === currentQuestion.correct_answer) {
      const points = Math.max(10, Math.round(timeLeft * 5))
      const newScore = score + points
      setScore(newScore)

      // Persist the score through a server action that validates the value
      void submitQuizScore(session.id, newScore)
    }

    setShowResult(true)
    
    setTimeout(() => {
      nextQuestion()
    }, 2000)
  }

  function nextQuestion() {
    if (currentQuestionIndex + 1 >= totalQuestions) {
      setGameFinished(true)
      // Only the host finalizes the session, via a validated server action
      if (isHost) {
        void finishGameSession(session.id)
      }
    } else {
      setCurrentQuestionIndex((prev) => prev + 1)
      setSelectedAnswer(null)
      setShowResult(false)
      setTimeLeft(20)
    }
  }

  const getInitials = (name: string | null) => {
    if (!name) return '?'
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
  }

  if (gameFinished) {
    const sortedPlayers = [...players].sort((a, b) => {
      if (a.user_id === currentUserId) return -1
      if (b.user_id === currentUserId) return 1
      return b.score - a.score
    })

    const currentPlayerRank = sortedPlayers.findIndex((p) => p.user_id === currentUserId) + 1

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 p-4 rounded-full bg-primary/10">
              <Trophy className="h-12 w-12 text-primary" />
            </div>
            <CardTitle className="text-2xl">Jogo Finalizado!</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-4xl font-bold text-primary mb-2">{score} pontos</p>
            <p className="text-muted-foreground">
              Você ficou em {currentPlayerRank}° lugar
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ranking Final</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {sortedPlayers.map((player, idx) => (
                <div
                  key={player.id}
                  className={`flex items-center gap-3 p-3 rounded-lg ${
                    player.user_id === currentUserId ? 'bg-primary/10' : 'bg-muted/50'
                  }`}
                >
                  <span className="text-lg font-bold text-muted-foreground w-6">
                    {idx + 1}.
                  </span>
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={player.user.avatar_url || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">
                      {getInitials(player.user.display_name || player.user.username)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="flex-1 font-medium truncate">
                    {player.user.display_name || player.user.username}
                    {player.user_id === currentUserId && ' (você)'}
                  </span>
                  <span className="font-bold text-primary">{player.user_id === currentUserId ? score : player.score}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Button onClick={() => router.push('/app/jogos')} className="w-full">
          Voltar aos Jogos
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          Pergunta {currentQuestionIndex + 1} de {totalQuestions}
        </span>
        <Badge variant="outline" className="gap-1">
          <Trophy className="h-3 w-3" />
          {score} pts
        </Badge>
      </div>
      <Progress value={((currentQuestionIndex + 1) / totalQuestions) * 100} />

      {/* Timer */}
      <Card className={timeLeft <= 5 ? 'border-destructive' : ''}>
        <CardContent className="p-4">
          <div className="flex items-center justify-center gap-2">
            <Clock className={`h-5 w-5 ${timeLeft <= 5 ? 'text-destructive' : 'text-muted-foreground'}`} />
            <span className={`text-2xl font-bold ${timeLeft <= 5 ? 'text-destructive' : ''}`}>
              {timeLeft}s
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Question */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline">{currentQuestion.category}</Badge>
            <Badge variant="outline">{currentQuestion.difficulty}</Badge>
          </div>
          <CardTitle className="text-xl leading-relaxed">
            {currentQuestion.question}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3">
            {currentQuestion.options.map((option, idx) => {
              let variant: 'default' | 'outline' | 'destructive' = 'outline'
              let icon = null

              if (showResult) {
                if (idx === currentQuestion.correct_answer) {
                  variant = 'default'
                  icon = <CheckCircle className="h-5 w-5" />
                } else if (idx === selectedAnswer && idx !== currentQuestion.correct_answer) {
                  variant = 'destructive'
                  icon = <XCircle className="h-5 w-5" />
                }
              } else if (selectedAnswer === idx) {
                variant = 'default'
              }

              return (
                <Button
                  key={idx}
                  variant={variant}
                  className="h-auto py-4 px-6 justify-start text-left"
                  onClick={() => handleAnswer(idx)}
                  disabled={selectedAnswer !== null}
                >
                  <span className="mr-3 font-bold">{String.fromCharCode(65 + idx)}.</span>
                  <span className="flex-1">{option}</span>
                  {icon}
                </Button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Players Scores */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {players.map((player) => (
          <div
            key={player.id}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg shrink-0 ${
              player.user_id === currentUserId ? 'bg-primary/10' : 'bg-muted/50'
            }`}
          >
            <Avatar className="h-6 w-6">
              <AvatarImage src={player.user.avatar_url || undefined} />
              <AvatarFallback className="text-xs">
                {getInitials(player.user.display_name || player.user.username)}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium">
              {player.user_id === currentUserId ? score : player.score}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
