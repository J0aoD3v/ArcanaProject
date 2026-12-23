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
        <p className="eyebrow">SEU ESPAÇO ARCANA</p>
        <h1>Definir nova senha</h1>
        <p>Escolha uma nova senha para sua conta.</p>
        <ResetPasswordForm />
        <Link href="/login">Voltar ao login</Link>
      </section>
    </main>
  )
}
