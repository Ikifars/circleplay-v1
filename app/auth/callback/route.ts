import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// Only allow relative, single-slash paths to prevent open redirects
// (e.g. blocks "//evil.com", "https://evil.com", "/\evil.com").
function sanitizeNext(next: string | null): string {
  if (!next) return '/app'
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) {
    return '/app'
  }
  return next
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get('code')
  const next = sanitizeNext(searchParams.get('next'))

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/auth/error`)
}
