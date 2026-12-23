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
        <p className="eyebrow">SEU ESPAÇO ARCANA</p>
        <h1>Recuperar senha</h1>
        <p>Informe seu e-mail para receber um link de recuperação.</p>
        <ForgotPasswordForm />
        <Link href="/">Voltar ao início</Link>
      </section>
    </main>
  )
}
