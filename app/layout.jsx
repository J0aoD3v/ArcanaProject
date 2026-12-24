import AppShell from '../src/components/AppShell.jsx'
import Script from 'next/script'
import './globals.css'

export const metadata = {
  title: 'ARCANA — Explore the unknown',
  description: 'Um universo de experiências simbólicas para explorar no seu tempo.',
  icons: {
    icon: '/favicon.svg',
  },
}

export const viewport = {
  themeColor: '#eaf5f8',
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  )
}
