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
        <p className="eyebrow">SEU ESPAÇO ARCANA</p>
        <h1>Criar conta</h1>
        <p>Cadastre-se com seu e-mail e uma senha de pelo menos 8 caracteres.</p>
        <SignupForm />
        <Link href="/">Voltar ao início</Link>
      </section>
    </main>
  )
}
