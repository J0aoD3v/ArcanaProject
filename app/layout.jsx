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
    <html lang="pt-BR" suppressHydrationWarning>
      <body suppressHydrationWarning suppressContentEditableWarning>
        <Script id="filter-extension-hydration-noise" strategy="beforeInteractive">
          {`
            (() => {
              const originalError = console.error.bind(console)
              console.error = (...args) => {
                const message = args
                  .filter((value) => typeof value === 'string')
                  .join('\\n')
                const extensionAttribute =
                  /data-bry-content-script|bis_skin_checked|bis_register|__processed_/i

                if (
                  message.includes('A tree hydrated but some attributes') &&
                  extensionAttribute.test(message)
                ) {
                  return
                }

                originalError(...args)
              }
            })()
          `}
        </Script>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  )
}
