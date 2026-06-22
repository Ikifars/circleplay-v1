import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 1. OTIMIZAÇÃO: Se for uma rota de arquivos públicos, assets ou api interna, passa direto sem gastar processamento
  if (
    pathname.startsWith('/_next') || 
    pathname.includes('.') || 
    pathname.startsWith('/api')
  ) {
    return NextResponse.next()
  }

  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          )
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    }
  )

  // 2. CORREÇÃO CRÍTICA: Se o usuário está na página de cadastro ou login, não precisamos
  // validar ou renovar a sessão dele no banco de dados ainda. Deixe a Action trabalhar livremente.
  if (pathname === '/auth/login' || pathname === '/auth/cadastro') {
    return supabaseResponse
  }

  // Executa o getUser() apenas para as demais rotas (especialmente as protegidas)
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Protect all authenticated app routes. Without a session, redirect to login.
  if (pathname.startsWith('/app') && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/auth/login'
    return NextResponse.redirect(url)
  }

  // Se o usuário logado de alguma forma caiu na raiz ou fora do app, joga ele para o painel
  if (user && pathname === '/') {
    const url = request.nextUrl.clone()
    url.pathname = '/app'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}