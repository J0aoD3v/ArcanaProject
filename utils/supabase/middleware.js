import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import { getSupabaseConfig } from './config.js'

export async function updateSession(request) {
  let supabaseResponse = NextResponse.next({ request })
  let config

  try {
    config = getSupabaseConfig()
  } catch (error) {
    console.error('Supabase session refresh is unavailable', error)
    return supabaseResponse
  }

  const supabase = createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value)
        }

        supabaseResponse = NextResponse.next({ request })
        for (const { name, value, options } of cookiesToSet) {
          supabaseResponse.cookies.set(name, value, options)
        }
      },
    },
  })

  try {
    const { error } = await supabase.auth.getUser()
    if (error && error.name !== 'AuthSessionMissingError') {
      console.error('Supabase session refresh failed', error)
    }
  } catch (error) {
    console.error('Supabase session refresh request failed', error)
  }

  return supabaseResponse
}
