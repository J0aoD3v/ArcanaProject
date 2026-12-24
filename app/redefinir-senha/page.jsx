import Link from 'next/link'
import { ResetPasswordForm } from '@/components/AuthForms'

export const metadata = {
  title: 'Definir nova senha | Arcana',
  description: 'Escolha uma nova senha para sua conta Arcana.',
}

export default function RedefinirSenhaPage() {
  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-art" aria-hidden="true">
          <span className="login-art-mark">✦</span>
          <span className="login-orbit login-orbit-outer" />
          <span className="login-orbit login-orbit-inner" />
          <div className="login-art-copy">
            <p className="eyebrow">ARCANA · SEU ESPAÇO</p>
            <h2>Um novo ciclo começa com você.</h2>
            <p>Escolha uma senha segura e retome sua jornada.</p>
          </div>
        </div>
        <div className="login-content">
          <p className="eyebrow">PROTEJA SUA CONTA</p>
          <h1>Defina uma nova senha</h1>
          <p className="login-description">
            Crie uma senha com pelo menos 8 caracteres para voltar ao seu espaço
            Arcana.
          </p>
          <ResetPasswordForm />
          <p className="login-back-link">
            <Link href="/login">Voltar ao login</Link>
          </p>
        </div>
      </section>
    </main>
  )
}
