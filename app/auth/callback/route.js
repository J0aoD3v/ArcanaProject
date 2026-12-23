import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

function safeNextPath(value) {
  if (!value?.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return '/'
  }

  const baseUrl = 'http://arcana.local'
  const destination = new URL(value, baseUrl)
  if (destination.origin !== baseUrl) {
    return '/'
  }

  return `${destination.pathname}${destination.search}${destination.hash}`
}

export async function GET(request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const destination = safeNextPath(requestUrl.searchParams.get('next'))

  if (code) {
    try {
      const supabase = await createClient()
      const { error } = await supabase.auth.exchangeCodeForSession(code)

      if (!error) {
        return NextResponse.redirect(new URL(destination, requestUrl.origin))
      }

      console.error('Google sign-in callback failed', error)
    } catch (error) {
      console.error('Google sign-in callback failed', error)
    }
  }

  return NextResponse.redirect(new URL('/login?error=auth', requestUrl.origin))
}
