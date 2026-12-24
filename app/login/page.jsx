import Link from 'next/link'
import { LoginForm } from '@/components/AuthForms'
import GoogleLoginButton from '@/components/GoogleLoginButton'

export const metadata = {
  title: 'Entrar | Arcana',
  description: 'Entre no Arcana com e-mail e senha ou com sua conta Google.',
}

export default async function LoginPage({ searchParams }) {
  const params = await searchParams
  const hasAuthError = params?.error === 'auth'
  const passwordUpdated = params?.password === 'updated'

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-art" aria-hidden="true">
          <span className="login-art-mark">✦</span>
          <span className="login-orbit login-orbit-outer" />
          <span className="login-orbit login-orbit-inner" />
          <div className="login-art-copy">
            <p className="eyebrow">ARCANA · SEU ESPAÇO</p>
            <h2>Um momento para se reconectar.</h2>
            <p>Retome sua jornada de descoberta, no seu tempo.</p>
          </div>
        </div>
        <div className="login-content">
          <p className="eyebrow">BEM-VINDO DE VOLTA</p>
          <h1>Entrar no Arcana</h1>
          <p className="login-description">
            Acesse sua conta para continuar sua jornada.
          </p>
          {hasAuthError && (
            <p className="login-notice login-notice-error" role="alert">
              Não foi possível concluir o login. Confira seus dados e tente novamente.
            </p>
          )}
          {passwordUpdated && (
            <p className="login-notice" role="status">
              Senha atualizada. Entre com sua nova senha.
            </p>
          )}
          <LoginForm />
          <div className="auth-divider"><span>ou</span></div>
          <GoogleLoginButton />
          <p className="login-back-link"><Link href="/">Voltar ao início</Link></p>
        </div>
      </section>
    </main>
  )
}
