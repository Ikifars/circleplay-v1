import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Gamepad2, Users, MessageCircle, Trophy, ArrowRight } from 'lucide-react'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/app')
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10">
              <Gamepad2 className="h-6 w-6 text-primary" />
            </div>
            <span className="text-xl font-bold text-foreground">CirclePlay</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost">Entrar</Button>
            </Link>
            <Link href="/auth/cadastro">
              <Button>Criar conta</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main>
        <section className="py-20 md:py-32">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 text-balance">
              Jogos e diversão com seus amigos
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 text-pretty">
              Uma rede social privada para jogar com amigos. 
              Crie grupos, converse em tempo real e desafie seus amigos em jogos como Quiz, Stop e mais!
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/auth/cadastro">
                <Button size="lg" className="text-lg px-8">
                  Começar agora
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/auth/login">
                <Button size="lg" variant="outline" className="text-lg px-8">
                  Já tenho conta
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20 border-t border-border">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center text-foreground mb-12">
              Tudo que você precisa para se divertir
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              <FeatureCard
                icon={Users}
                title="Grupos Privados"
                description="Crie grupos exclusivos para seus amigos e mantenha tudo organizado."
              />
              <FeatureCard
                icon={MessageCircle}
                title="Chat em Tempo Real"
                description="Converse com amigos individualmente ou em grupos com mensagens instantâneas."
              />
              <FeatureCard
                icon={Gamepad2}
                title="Jogos Divertidos"
                description="Quiz, Stop, Perguntas pessoais e muito mais para animar qualquer encontro."
              />
              <FeatureCard
                icon={Trophy}
                title="Rankings e Pontos"
                description="Acompanhe sua pontuação e dispute o primeiro lugar no ranking."
              />
            </div>
          </div>
        </section>

        {/* Games Preview */}
        <section className="py-20 border-t border-border bg-card/50">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center text-foreground mb-12">
              Jogos disponíveis
            </h2>
            <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <GameCard
                title="Quiz"
                description="Teste seus conhecimentos em diversas categorias e desafie seus amigos."
                color="bg-chart-1"
              />
              <GameCard
                title="Stop / Adedonha"
                description="O clássico jogo de palavras com letra sorteada. Quem preenche primeiro?"
                color="bg-chart-2"
              />
              <GameCard
                title="Perguntas Pessoais"
                description="Descubra coisas novas sobre seus amigos com perguntas divertidas."
                color="bg-chart-3"
              />
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 border-t border-border">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold text-foreground mb-6">
              Pronto para começar?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Cadastre-se gratuitamente e comece a jogar com seus amigos agora mesmo.
            </p>
            <Link href="/auth/cadastro">
              <Button size="lg" className="text-lg px-8">
                Criar conta gratuita
              </Button>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>CirclePlay - Feito com carinho para você e seus amigos</p>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({ icon: Icon, title, description }: { icon: React.ElementType; title: string; description: string }) {
  return (
    <div className="p-6 rounded-xl border border-border bg-card">
      <div className="p-3 rounded-lg bg-primary/10 w-fit mb-4">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <h3 className="text-lg font-semibold text-card-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  )
}

function GameCard({ title, description, color }: { title: string; description: string; color: string }) {
  return (
    <div className="p-6 rounded-xl border border-border bg-card overflow-hidden relative">
      <div className={`absolute top-0 left-0 right-0 h-1 ${color}`} />
      <h3 className="text-xl font-semibold text-card-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  )
}
