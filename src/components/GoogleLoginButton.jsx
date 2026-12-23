'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'

export default function GoogleLoginButton({ nextPath = '/' }) {
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function signInWithGoogle() {
    setLoading(true)
    setErrorMessage('')

    try {
      const supabase = createClient()
      const callback = new URL('/auth/callback', window.location.origin)
      if (nextPath !== '/') {
        callback.searchParams.set('next', nextPath)
      }
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: callback.toString(),
        },
      })

      if (error) {
        console.error('Could not start Google sign-in', error)
        setErrorMessage('Não foi possível iniciar o login com Google.')
        setLoading(false)
      }
    } catch (error) {
      console.error('Could not start Google sign-in', error)
      setErrorMessage('Não foi possível iniciar o login com Google.')
      setLoading(false)
    }
  }

  return (
    <div>
      <button className="button button-outline" type="button" onClick={signInWithGoogle} disabled={loading}>
        {loading ? 'Redirecionando...' : 'Entrar com Google'}
      </button>
      {errorMessage && <p role="alert">{errorMessage}</p>}
    </div>
  )
}
