import Link from 'next/link'
import { SignupForm } from '@/components/AuthForms'

export const metadata = {
  title: 'Criar conta | Arcana',
  description: 'Crie sua conta Arcana com e-mail e senha.',
}

export default function CadastroPage() {
  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-art" aria-hidden="true">
          <span className="login-art-mark">✧</span>
          <span className="login-orbit login-orbit-outer" />
          <span className="login-orbit login-orbit-inner" />
          <div className="login-art-copy">
            <p className="eyebrow">ARCANA · SEU ESPAÇO</p>
            <h2>Descubra novos caminhos, no seu tempo.</h2>
            <p>Crie sua conta e guarde sua jornada de reflexão.</p>
          </div>
        </div>
        <div className="login-content">
          <p className="eyebrow">COMECE SUA JORNADA</p>
          <h1>Criar conta no Arcana</h1>
          <p className="login-description">
            Preencha seus dados para criar seu espaço pessoal.
          </p>
          <SignupForm />
          <p className="login-back-link">
            <Link href="/">Voltar ao início</Link>
          </p>
        </div>
      </section>
    </main>
  )
}
