import Link from 'next/link'
import { ForgotPasswordForm } from '@/components/AuthForms'

export const metadata = {
  title: 'Recuperar senha | Arcana',
  description: 'Solicite um link para redefinir sua senha do Arcana.',
}

export default function EsqueciSenhaPage() {
  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-art" aria-hidden="true">
          <span className="login-art-mark">✧</span>
          <span className="login-orbit login-orbit-outer" />
          <span className="login-orbit login-orbit-inner" />
          <div className="login-art-copy">
            <p className="eyebrow">ARCANA · SEU ESPAÇO</p>
            <h2>Um novo começo está a um passo.</h2>
            <p>Recupere o acesso com segurança e continue sua jornada.</p>
          </div>
        </div>
        <div className="login-content">
          <p className="eyebrow">RECUPERAÇÃO DE ACESSO</p>
          <h1>Redefina sua senha</h1>
          <p className="login-description">
            Informe o e-mail da sua conta. Vamos enviar um link para você criar
            uma nova senha.
          </p>
          <ForgotPasswordForm />
          <p className="login-back-link">
            <Link href="/">Voltar ao início</Link>
          </p>
        </div>
      </section>
    </main>
  )
}
