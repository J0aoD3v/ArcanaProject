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
  const tokenHash = requestUrl.searchParams.get('token_hash')
  const type = requestUrl.searchParams.get('type')
  const destination = safeNextPath(requestUrl.searchParams.get('next'))

  if (tokenHash && (type === 'email' || type === 'recovery')) {
    try {
      const supabase = await createClient()
      const { error } = await supabase.auth.verifyOtp({
        type,
        token_hash: tokenHash,
      })

      if (!error) {
        return NextResponse.redirect(new URL(destination, requestUrl.origin))
      }

      console.error('Email confirmation failed', error)
    } catch (error) {
      console.error('Email confirmation failed', error)
    }
  }

  return NextResponse.redirect(new URL('/login?error=auth', requestUrl.origin))
}
