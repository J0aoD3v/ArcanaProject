'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'
import GoogleLoginButton from './GoogleLoginButton.jsx'
import ProfileAvatar from './ProfileAvatar.jsx'

function getAccountName(user) {
  const metadata = user?.user_metadata ?? {}
  const name = [metadata.full_name, metadata.name, metadata.display_name].find(
    (value) => typeof value === 'string' && value.trim(),
  )

  return name?.trim() || user?.email?.split('@')[0] || 'Sua conta'
}

function getAccountAvatar(user) {
  const metadata = user?.user_metadata ?? {}
  const imageUrl = metadata.avatar_url ?? metadata.picture
  return typeof imageUrl === 'string' && imageUrl.trim() ? imageUrl : undefined
}

export default function AccountPanel() {
  const supabase = useMemo(() => createClient(), [])
  const [user, setUser] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error('Could not read the current Supabase session', error)
      }
      if (active) {
        setUser(data.session?.user ?? null)
        setCheckingSession(false)
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setCheckingSession(false)
      setErrorMessage('')
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [supabase])

  async function submitCredentials(event) {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')
    setErrorMessage('')

    try {
      if (mode === 'signup') {
        const callback = new URL('/auth/confirm', window.location.origin)
        callback.searchParams.set('next', '/perfil')
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: name.trim() },
            emailRedirectTo: callback.toString(),
          },
        })

        if (error) throw error

        if (data.user?.identities?.length === 0) {
          setMessage(
            'Este e-mail já tem conta no Arcana. Tenta entrar com Google ou usa "Esqueci minha senha" pra criar uma senha.',
          )
          setPassword('')
          return
        }

        if (data.session) {
          setUser(data.user)
          setMessage('Conta criada e sessão iniciada.')
        } else {
          setMessage(
            'Quase lá! Se for necessária a confirmação, confira o link enviado ao seu e-mail. Se não encontrar, verifique a caixa de spam — nossos e-mails podem parar lá.',
          )
        }
        setName('')
        setPassword('')
        return
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (error) throw error
      setUser(data.user)
      setPassword('')
      setMessage('Login efetuado.')
    } catch (error) {
      console.error('Email and password authentication failed', error)
      setErrorMessage(
        mode === 'signup'
          ? 'Não foi possível criar sua conta. Confira os dados e tente novamente.'
          : 'E-mail ou senha incorretos. Confira os dados e tente novamente.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function signOut() {
    setSubmitting(true)
    setMessage('')
    setErrorMessage('')

    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      setUser(null)
      setMessage('Você saiu da sua conta.')
    } catch (error) {
      console.error('Could not sign out from Supabase', error)
      setErrorMessage(
        'Não foi possível sair da conta. Tente novamente.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  function chooseMode(nextMode) {
    setMode(nextMode)
    setMessage('')
    setErrorMessage('')
  }

  return (
    <section className="account-panel glass-panel" aria-labelledby="account-title">
      <div className="account-heading">
        <div>
          <p className="eyebrow">CONTA</p>
          <h2 id="account-title">Acesse seu espaço Arcana</h2>
          <p>Entre ou crie uma conta. O restante do site continua público.</p>
        </div>
      </div>

      {checkingSession ? (
        <p className="account-status" role="status">Verificando sua sessão…</p>
      ) : user ? (
        <div className="account-signed-in">
          <ProfileAvatar
            className="account-user-avatar"
            imageUrl={getAccountAvatar(user)}
          />
          <div className="account-identity">
            <strong>{getAccountName(user)}</strong>
            <span>{user.email}</span>
          </div>
          <button
            className="button button-outline"
            type="button"
            onClick={signOut}
            disabled={submitting}
          >
            {submitting ? 'Saindo…' : 'Sair da conta'}
          </button>
        </div>
      ) : (
        <>
          <div className="auth-tabs" role="tablist" aria-label="Tipo de acesso">
            <button
              id="login-tab"
              className={`auth-tab${mode === 'login' ? ' is-active' : ''}`}
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              aria-controls="account-form-panel"
              onClick={() => chooseMode('login')}
            >
              Entrar
            </button>
            <button
              id="signup-tab"
              className={`auth-tab${mode === 'signup' ? ' is-active' : ''}`}
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              aria-controls="account-form-panel"
              onClick={() => chooseMode('signup')}
            >
              Criar conta
            </button>
          </div>

          <div
            id="account-form-panel"
            className="auth-panel"
            role="tabpanel"
            aria-labelledby={mode === 'login' ? 'login-tab' : 'signup-tab'}
          >
            <form className="account-form" onSubmit={submitCredentials}>
              {mode === 'signup' && (
                <label className="account-field">
                  <span>Nome da conta</span>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    required
                    maxLength={80}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </label>
              )}
              <label className="account-field">
                <span>Email</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              <label className="account-field">
                <span>Senha</span>
                <input
                  type="password"
                  name="password"
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  required
                  minLength={8}
                  maxLength={72}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </label>
              <button
                className="button button-primary account-submit"
                type="submit"
                disabled={submitting}
              >
                {submitting
                  ? 'Aguarde…'
                  : mode === 'signup'
                    ? 'Criar conta com email'
                    : 'Entrar com email'}
              </button>
            </form>

            <p className="account-status">
              <Link href="/esqueci-senha">Esqueci minha senha</Link>
            </p>
            <div className="auth-divider"><span>ou</span></div>
            <GoogleLoginButton nextPath="/perfil" />
          </div>
        </>
      )}

      {message && <p className="account-status" role="status">{message}</p>}
      {errorMessage && <p className="account-error" role="alert">{errorMessage}</p>}
    </section>
  )
}
