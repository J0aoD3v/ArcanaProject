'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'
import GoogleLoginButton from './GoogleLoginButton.jsx'
import ProfileAvatar, { useProfileAvatar } from './ProfileAvatar.jsx'

const avatarExtensions = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

function getOwnedAvatarPath(imageUrl, userId) {
  if (typeof imageUrl !== 'string') return null

  try {
    const path = decodeURIComponent(new URL(imageUrl).pathname)
    const prefix = '/storage/v1/object/public/arcana-avatars/'
    const avatarPath = path.startsWith(prefix)
      ? path.slice(prefix.length)
      : ''

    return avatarPath.startsWith(`${userId}/`) ? avatarPath : null
  } catch {
    return null
  }
}

function getAccountNames(user) {
  const metadata = user?.user_metadata ?? {}
  const firstName = [metadata.given_name, metadata.first_name].find(
    (value) => typeof value === 'string' && value.trim(),
  )
  const lastName = [metadata.family_name, metadata.last_name].find(
    (value) => typeof value === 'string' && value.trim(),
  )
  const fullName = [metadata.full_name, metadata.name, metadata.display_name].find(
    (value) => typeof value === 'string' && value.trim(),
  )
  const [fullFirstName = '', ...fullLastNames] = fullName?.trim().split(/\s+/) ?? []

  return {
    firstName: firstName?.trim() || fullFirstName || user?.email?.split('@')[0] || '',
    lastName: lastName?.trim() || fullLastNames.join(' '),
  }
}

export default function AccountPanel() {
  const supabase = useMemo(() => createClient(), [])
  const signupNoticeDialog = useRef(null)
  const deleteAccountDialog = useRef(null)
  const {
    imageUrl: profileImageUrl,
    customAvatarUrl,
    setCustomAvatarUrl,
    useDefaultAvatar,
    setUseDefaultAvatar,
  } = useProfileAvatar()
  const [user, setUser] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [mode, setMode] = useState('login')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [changingAvatarPreference, setChangingAvatarPreference] = useState(false)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [showSignupNotice, setShowSignupNotice] = useState(false)
  const [showDeleteAccountDialog, setShowDeleteAccountDialog] = useState(false)
  const [deleteConfirmation, setDeleteConfirmation] = useState('')

  useEffect(() => {
    const dialog = signupNoticeDialog.current
    if (!dialog) return

    const hasFeedback = Boolean(showSignupNotice || message || errorMessage)
    if (hasFeedback && !dialog.open) dialog.showModal()
    if (!hasFeedback && dialog.open) dialog.close()
  }, [errorMessage, message, showSignupNotice])

  useEffect(() => {
    const dialog = deleteAccountDialog.current
    if (!dialog) return

    if (showDeleteAccountDialog && !dialog.open) dialog.showModal()
    if (!showDeleteAccountDialog && dialog.open) dialog.close()
  }, [showDeleteAccountDialog])

  useEffect(() => {
    const accountNames = getAccountNames(user)
    setFirstName(accountNames.firstName)
    setLastName(accountNames.lastName)
  }, [user])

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
            data: {
              given_name: firstName.trim(),
              family_name: lastName.trim(),
              full_name: `${firstName.trim()} ${lastName.trim()}`,
            },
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
          setShowSignupNotice(true)
        }
        setFirstName('')
        setLastName('')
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

  async function saveAccountName(event) {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')
    setErrorMessage('')

    try {
      const trimmedFirstName = firstName.trim()
      const trimmedLastName = lastName.trim()
      const { data, error } = await supabase.auth.updateUser({
        data: {
          given_name: trimmedFirstName,
          family_name: trimmedLastName,
          full_name: `${trimmedFirstName} ${trimmedLastName}`,
        },
      })

      if (error) throw error
      setUser(data.user)
      setMessage('Nome atualizado.')
    } catch (error) {
      console.error('Could not update account name', error)
      setErrorMessage('Não foi possível salvar seu nome. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  async function uploadAvatar(event) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file || !user) return

    const extension = avatarExtensions[file.type]
    if (!extension) {
      setErrorMessage('Escolha uma imagem JPG, PNG ou WEBP.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('A imagem deve ter no máximo 5 MB.')
      return
    }

    setSubmitting(true)
    setUploadingAvatar(true)
    setMessage('')
    setErrorMessage('')

    const storage = supabase.storage.from('arcana-avatars')
    const previousPath = getOwnedAvatarPath(customAvatarUrl, user.id)
    const avatarPath = `${user.id}/${crypto.randomUUID()}.${extension}`

    try {
      const { error: uploadError } = await storage.upload(avatarPath, file, {
        cacheControl: '3600',
        contentType: file.type,
        upsert: false,
      })
      if (uploadError) throw uploadError

      const { data } = storage.getPublicUrl(avatarPath)
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert(
          {
            id: user.id,
            avatar_url: data.publicUrl,
            use_default_avatar: false,
          },
          { onConflict: 'id' },
        )
        .select('id')
        .single()
      if (profileError) throw profileError

      setCustomAvatarUrl(data.publicUrl)
      setUseDefaultAvatar(false)
      setMessage('Foto de perfil atualizada.')

      if (previousPath && previousPath !== avatarPath) {
        const { error: removeError } = await storage.remove([previousPath])
        if (removeError) {
          console.error('Could not remove the previous profile photo', removeError)
          setMessage(
            'Foto atualizada. Não foi possível remover a foto anterior.',
          )
        }
      }
    } catch (error) {
      console.error('Could not update the profile photo', error)
      setErrorMessage('Não foi possível atualizar sua foto. Tente novamente.')
    } finally {
      setSubmitting(false)
      setUploadingAvatar(false)
    }
  }

  async function toggleAvatarPreference() {
    if (!user) return
    if (!customAvatarUrl) return
    const nextUseDefaultAvatar = !useDefaultAvatar

    setSubmitting(true)
    setChangingAvatarPreference(true)
    setMessage('')
    setErrorMessage('')

    try {
      const { error } = await supabase
        .from('profiles')
        .upsert(
          { id: user.id, use_default_avatar: nextUseDefaultAvatar },
          { onConflict: 'id' },
        )
        .select('id')
        .single()
      if (error) throw error

      setUseDefaultAvatar(nextUseDefaultAvatar)
      setMessage(
        nextUseDefaultAvatar
          ? 'Foto padrão da conta ativada. Sua foto personalizada continua salva.'
          : 'Sua foto personalizada foi reativada.',
      )
    } catch (error) {
      console.error('Could not change the profile photo preference', error)
      setErrorMessage('Não foi possível alterar a foto de perfil. Tente novamente.')
    } finally {
      setSubmitting(false)
      setChangingAvatarPreference(false)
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

  async function deleteAccount() {
    if (!user || deleteConfirmation.trim() !== 'EXCLUIR') return

    setSubmitting(true)
    setMessage('')
    setErrorMessage('')

    try {
      const response = await fetch('/api/v1/profiles/me', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmation: 'EXCLUIR' }),
      })
      const result = await response.json().catch(() => null)

      if (!response.ok) {
        const errorMessage = response.status === 503
          ? result?.error?.message
          : response.status === 401
            ? 'Sua sessão expirou. Entre novamente antes de excluir a conta.'
            : 'Não foi possível excluir sua conta. Tente novamente.'
        throw new Error(errorMessage)
      }

      deleteAccountDialog.current?.close()
      setUser(null)
      setDeleteConfirmation('')

      const { error: signOutError } = await supabase.auth.signOut({
        scope: 'local',
      })
      if (signOutError) {
        console.error('Could not clear the local session after account deletion', signOutError)
        setMessage(
          'Conta excluída. Recarregue a página para encerrar a sessão neste dispositivo.',
        )
      } else {
        setMessage('Sua conta e os dados associados foram excluídos.')
      }
    } catch (error) {
      console.error('Could not delete the account', error)
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Não foi possível excluir sua conta. Tente novamente.',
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
    <section
      className="account-panel glass-panel"
      aria-labelledby="account-title"
      aria-busy={checkingSession}
    >
      <dialog
        ref={signupNoticeDialog}
        className={`account-notice-dialog${errorMessage && !showSignupNotice ? ' is-error' : ''}`}
        aria-labelledby="account-notice-title"
        aria-describedby="account-notice-description"
        onClose={() => {
          setShowSignupNotice(false)
          setMessage('')
          setErrorMessage('')
        }}
      >
        <div className="account-notice-content">
          {showSignupNotice ? (
            <>
              <span className="account-notice-symbol" aria-hidden="true">✉</span>
              <p className="eyebrow">SÓ MAIS UM PASSO</p>
              <h2 id="account-notice-title">Confira seu e-mail</h2>
              <p id="account-notice-description">
                Sua conta está quase pronta. Abra o link de confirmação que enviamos
                para concluir o cadastro.
              </p>
              <div className="account-spam-reminder">
                <strong>Não encontrou?</strong>
                <span>Confira também as pastas de spam ou lixo eletrônico.</span>
              </div>
            </>
          ) : (
            <>
              <span className="account-notice-symbol" aria-hidden="true">
                {errorMessage ? '!' : '✓'}
              </span>
              <p className="eyebrow">
                {errorMessage ? 'ATENÇÃO' : 'CONTA'}
              </p>
              <h2 id="account-notice-title">
                {errorMessage ? 'Não foi possível concluir' : 'Tudo certo'}
              </h2>
              <p id="account-notice-description">{errorMessage || message}</p>
            </>
          )}
          <button
            className="button button-primary account-notice-close"
            type="button"
            onClick={() => signupNoticeDialog.current?.close()}
          >
            Fechar
          </button>
        </div>
      </dialog>
      <dialog
        ref={deleteAccountDialog}
        className="account-notice-dialog is-danger"
        aria-labelledby="delete-account-title"
        aria-describedby="delete-account-description"
        onCancel={(event) => {
          if (submitting) event.preventDefault()
        }}
        onClose={() => {
          setShowDeleteAccountDialog(false)
          setDeleteConfirmation('')
        }}
      >
        <form
          className="account-notice-content account-delete-content"
          onSubmit={(event) => {
            event.preventDefault()
            void deleteAccount()
          }}
        >
          <span className="account-notice-symbol" aria-hidden="true">!</span>
          <p className="eyebrow">AÇÃO PERMANENTE</p>
          <h2 id="delete-account-title">Excluir sua conta?</h2>
          <p id="delete-account-description">
            Seu perfil, leituras e outros dados associados à conta serão
            apagados permanentemente. Esta ação não pode ser desfeita.
          </p>
          <p className="account-delete-local-note">
            Favoritos e histórico salvos apenas neste navegador não serão apagados.
          </p>
          <label className="account-field account-delete-confirm-field">
            <span>Digite EXCLUIR para confirmar</span>
            <input
              autoComplete="off"
              autoCapitalize="characters"
              value={deleteConfirmation}
              onChange={(event) => setDeleteConfirmation(event.target.value)}
              disabled={submitting}
            />
          </label>
          <div className="account-delete-actions">
            <button
              className="button button-outline"
              type="button"
              onClick={() => deleteAccountDialog.current?.close()}
              disabled={submitting}
            >
              Cancelar
            </button>
            <button
              className="button button-danger"
              type="submit"
              disabled={submitting || deleteConfirmation.trim() !== 'EXCLUIR'}
            >
              {submitting ? 'Excluindo…' : 'Excluir conta'}
            </button>
          </div>
        </form>
      </dialog>
      <div className="account-heading">
        <div>
          <p className="eyebrow">CONTA</p>
          <h2 id="account-title">Acesse seu espaço Arcana</h2>
          <p>Entre ou crie uma conta. O restante do site continua público.</p>
        </div>
      </div>

      {checkingSession ? (
        <div className="account-loading" role="status">
          <span className="sr-only">Carregando dados da conta…</span>
          <span className="account-loading-avatar skeleton-block" />
          <div className="account-loading-copy">
            <span className="account-loading-name skeleton-block" />
            <span className="account-loading-detail skeleton-block" />
            <span className="account-loading-action skeleton-block" />
          </div>
        </div>
      ) : user ? (
        <>
          <div className="account-signed-in">
            <ProfileAvatar
              className="account-user-avatar"
              imageUrl={profileImageUrl}
            />
            <div className="account-identity">
              <strong>
                {[firstName, lastName].filter(Boolean).join(' ') || 'Sua conta'}
              </strong>
              <span>{user.email}</span>
            </div>
            <button
              className="button button-outline"
              type="button"
              onClick={signOut}
              disabled={submitting || uploadingAvatar}
            >
              {submitting && !uploadingAvatar && !changingAvatarPreference
                ? 'Saindo…'
                : 'Sair da conta'}
            </button>
          </div>
          <div className="account-avatar-settings">
            <div className="account-avatar-description">
              <strong>Foto de perfil</strong>
              <span>
                {customAvatarUrl
                  ? useDefaultAvatar
                    ? 'A foto personalizada está salva e pode ser reativada.'
                    : 'Sua foto personalizada está ativa.'
                  : 'Você está usando a foto padrão da conta.'}
              </span>
              <small>JPG, PNG ou WEBP; até 5 MB.</small>
            </div>
            <div className="account-avatar-actions">
              <label className="button button-outline account-avatar-picker">
                {uploadingAvatar ? 'Enviando foto…' : 'Escolher foto'}
                <input
                  className="sr-only"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  aria-label="Escolher nova foto de perfil"
                  disabled={submitting}
                  onChange={uploadAvatar}
                />
              </label>
              {customAvatarUrl ? (
                <button
                  className="button button-quiet account-avatar-toggle"
                  type="button"
                  onClick={toggleAvatarPreference}
                  disabled={submitting}
                >
                  {changingAvatarPreference
                    ? 'Atualizando…'
                    : useDefaultAvatar
                      ? 'Usar foto personalizada'
                      : 'Usar foto padrão'}
                </button>
              ) : null}
            </div>
          </div>
          <form
            className="account-form account-name-form"
            onSubmit={saveAccountName}
          >
            <p className="account-status">
              Edite o nome e o sobrenome exibidos na sua conta.
            </p>
            <div className="account-name-fields">
              <label className="account-field">
                <span>Nome</span>
                <input
                  type="text"
                  name="firstName"
                  autoComplete="given-name"
                  required
                  maxLength={80}
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                />
              </label>
              <label className="account-field">
                <span>Sobrenome</span>
                <input
                  type="text"
                  name="lastName"
                  autoComplete="family-name"
                  required
                  maxLength={80}
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                />
              </label>
            </div>
            <button
              className="button button-primary account-submit"
              type="submit"
              disabled={submitting}
            >
              {submitting ? 'Salvando…' : 'Salvar nome'}
            </button>
          </form>
          <section className="account-danger-zone" aria-labelledby="account-danger-title">
            <div>
              <h3 id="account-danger-title">Zona de perigo</h3>
              <p>Exclua permanentemente sua conta e os dados associados.</p>
            </div>
            <button
              className="button button-danger-outline"
              type="button"
              onClick={() => {
                setDeleteConfirmation('')
                setShowDeleteAccountDialog(true)
              }}
              disabled={submitting}
            >
              Excluir conta
            </button>
          </section>
        </>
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
                <>
                  <label className="account-field">
                    <span>Nome</span>
                    <input
                      type="text"
                      name="firstName"
                      autoComplete="given-name"
                      required
                      maxLength={80}
                      value={firstName}
                      onChange={(event) => setFirstName(event.target.value)}
                    />
                  </label>
                  <label className="account-field">
                    <span>Sobrenome</span>
                    <input
                      type="text"
                      name="lastName"
                      autoComplete="family-name"
                      required
                      maxLength={80}
                      value={lastName}
                      onChange={(event) => setLastName(event.target.value)}
                    />
                  </label>
                </>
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

    </section>
  )
}
