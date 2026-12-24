'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'

function useAuthFormState() {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  return { loading, setLoading, message, setMessage, error, setError }
}

function authErrorMessage(error, fallback, context) {
  console.error(context, error)
  return fallback
}

export function LoginForm() {
  const router = useRouter()
  const { loading, setLoading, error, setError } = useAuthFormState()

  async function onSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const form = new FormData(event.currentTarget)
      const supabase = createClient()
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: String(form.get('email') ?? '').trim(),
        password: String(form.get('password') ?? ''),
      })

      if (authError) throw authError

      router.replace('/')
      router.refresh()
    } catch (authError) {
      setError(
        authErrorMessage(
          authError,
          'Não foi possível entrar. Tente novamente.',
          'Email sign-in failed',
        ),
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="account-form" onSubmit={onSubmit}>
      <label className="account-field">
        <span>E-mail</span>
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label className="account-field">
        <span>Senha</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      <button className="button button-primary" type="submit" disabled={loading}>
        {loading ? 'Entrando...' : 'Entrar'}
      </button>
      {error && <p role="alert">{error}</p>}
      <p>
        Ainda não tem conta? <Link href="/cadastro">Cadastre-se</Link>
      </p>
      <p>
        <Link href="/esqueci-senha">Esqueci minha senha</Link>
      </p>
    </form>
  )
}

export function SignupForm() {
  const router = useRouter()
  const { loading, setLoading, message, setMessage, error, setError } =
    useAuthFormState()

  async function onSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const form = new FormData(event.currentTarget)
      const password = String(form.get('password') ?? '')
      const confirmPassword = String(form.get('confirmPassword') ?? '')

      if (password.length < 8) {
        setError('Use uma senha com pelo menos 8 caracteres.')
        return
      }

      if (password !== confirmPassword) {
        setError('As senhas não conferem.')
        return
      }

      const callback = new URL('/auth/confirm', window.location.origin)
      callback.searchParams.set('next', '/')
      const supabase = createClient()
      const firstName = String(form.get('firstName') ?? '').trim()
      const lastName = String(form.get('lastName') ?? '').trim()
      const { data, error: authError } = await supabase.auth.signUp({
        email: String(form.get('email') ?? '').trim(),
        password,
        options: {
          data: {
            given_name: firstName,
            family_name: lastName,
            full_name: `${firstName} ${lastName}`,
          },
          emailRedirectTo: callback.toString(),
        },
      })

      if (authError) throw authError

      if (data.user?.identities?.length === 0) {
        setMessage(
          'Este e-mail já tem conta no Arcana. Tenta entrar com Google ou usa "Esqueci minha senha" pra criar uma senha.',
        )
        return
      }

      if (data.session) {
        router.replace('/')
        router.refresh()
        return
      }

      setMessage(
        'Quase lá! Se for necessária a confirmação, confira o link enviado ao seu e-mail. Se não encontrar, verifique a caixa de spam — nossos e-mails podem parar lá.',
      )
    } catch (authError) {
      setError(
        authErrorMessage(
          authError,
          'Não foi possível concluir o cadastro. Tente novamente.',
          'Email sign-up failed',
        ),
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="account-form" onSubmit={onSubmit}>
      <label className="account-field">
        <span>Nome</span>
        <input
          name="firstName"
          type="text"
          autoComplete="given-name"
          maxLength={80}
          required
        />
      </label>
      <label className="account-field">
        <span>Sobrenome</span>
        <input
          name="lastName"
          type="text"
          autoComplete="family-name"
          maxLength={80}
          required
        />
      </label>
      <label className="account-field">
        <span>E-mail</span>
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label className="account-field">
        <span>Senha</span>
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </label>
      <label className="account-field">
        <span>Confirmar senha</span>
        <input
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </label>
      <button className="button button-primary" type="submit" disabled={loading}>
        {loading ? 'Cadastrando...' : 'Criar conta'}
      </button>
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <p>
        Já tem conta? <Link href="/login">Entrar</Link>
      </p>
    </form>
  )
}

export function ForgotPasswordForm() {
  const { loading, setLoading, message, setMessage, error, setError } =
    useAuthFormState()

  async function onSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const form = new FormData(event.currentTarget)
      const callback = new URL('/auth/confirm', window.location.origin)
      callback.searchParams.set('next', '/redefinir-senha')
      const supabase = createClient()
      const { error: authError } = await supabase.auth.resetPasswordForEmail(
        String(form.get('email') ?? '').trim(),
        { redirectTo: callback.toString() },
      )

      if (authError) throw authError

      setMessage(
        'Se houver uma conta com esse e-mail, enviaremos um link para redefinir a senha. Confira também o spam. Se você criou sua conta com Google, pode entrar usando Google — não precisa definir uma senha.',
      )
    } catch (authError) {
      setError(
        authErrorMessage(
          authError,
          'Não foi possível solicitar a recuperação agora. Tente novamente.',
          'Password recovery request failed',
        ),
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="account-form" onSubmit={onSubmit}>
      <label className="account-field">
        <span>E-mail</span>
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <button className="button button-primary" type="submit" disabled={loading}>
        {loading ? 'Enviando...' : 'Enviar link de recuperação'}
      </button>
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <p>
        <Link href="/login">Voltar para o login</Link>
      </p>
    </form>
  )
}

export function ResetPasswordForm() {
  const router = useRouter()
  const { loading, setLoading, error, setError } = useAuthFormState()

  async function onSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const form = new FormData(event.currentTarget)
      const password = String(form.get('password') ?? '')
      const confirmPassword = String(form.get('confirmPassword') ?? '')

      if (password.length < 8) {
        setError('Use uma senha com pelo menos 8 caracteres.')
        return
      }

      if (password !== confirmPassword) {
        setError('As senhas não conferem.')
        return
      }

      const supabase = createClient()
      const { error: authError } = await supabase.auth.updateUser({ password })

      if (authError) throw authError

      router.replace('/login?password=updated')
      router.refresh()
    } catch (authError) {
      setError(
        authErrorMessage(
          authError,
          'Não foi possível redefinir a senha. Peça um novo link.',
          'Password reset failed',
        ),
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="account-form" onSubmit={onSubmit}>
      <label className="account-field">
        <span>Nova senha</span>
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </label>
      <label className="account-field">
        <span>Confirmar nova senha</span>
        <input
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </label>
      <button className="button button-primary" type="submit" disabled={loading}>
        {loading ? 'Salvando...' : 'Salvar nova senha'}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}
