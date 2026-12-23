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
        <p className="eyebrow">SEU ESPAÇO ARCANA</p>
        <h1>Entrar no Arcana</h1>
        <p>Entre com e-mail e senha ou com sua conta Google.</p>
        {hasAuthError && (
          <p role="alert">Não foi possível concluir o login. Tente novamente.</p>
        )}
        {passwordUpdated && (
          <p role="status">Senha atualizada. Entre com sua nova senha.</p>
        )}
        <LoginForm />
        <div className="auth-divider"><span>ou</span></div>
        <GoogleLoginButton />
        <Link href="/">Voltar ao início</Link>
      </section>
    </main>
  )
}
