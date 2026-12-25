'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { LibraryProvider, useLibrary } from './LibraryProvider.jsx'
import SoundCloudPlayer from './SoundCloudPlayer.jsx'
import ProfileAvatar, {
  ProfileAvatarProvider,
  useProfileAvatar,
} from './ProfileAvatar.jsx'
import Sidebar from './Layout/Sidebar.jsx'

const pageLabels = {
  home: 'BIBLIOTECA DE POSSIBILIDADES',
  explore: 'SELEÇÃO ARCANA',
  category: 'COLEÇÕES',
  service: 'DETALHE DA EXPERIÊNCIA',
  favorites: 'SUA COLEÇÃO',
  journey: 'SEU HISTÓRICO',
  persona: 'MINHA PERSONA',
  profile: 'PREFERÊNCIAS',
  credits: 'CRÉDITOS',
  privacy: 'POLÍTICA DE PRIVACIDADE',
  terms: 'TERMOS DE SERVIÇO',
  login: 'ENTRAR',
}

function getPageLabel(pathname) {
  if (pathname === '/') return pageLabels.home
  if (pathname === '/explorar') return pageLabels.explore
  if (pathname.startsWith('/categoria/')) return pageLabels.category
  if (pathname.startsWith('/servico/')) return pageLabels.service
  if (pathname === '/favoritos') return pageLabels.favorites
  if (pathname === '/minha-jornada') return pageLabels.journey
  if (pathname === '/persona') return pageLabels.persona
  if (pathname === '/perfil') return pageLabels.profile
  if (pathname === '/creditos') return pageLabels.credits
  if (pathname === '/privacidade') return pageLabels.privacy
  if (pathname === '/termos') return pageLabels.terms
  if (pathname === '/login') return pageLabels.login
  return pageLabels.home
}

function ShellContent({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const { setExploreQuery, setTheme, theme } = useLibrary()
  const { imageUrl: profileImageUrl } = useProfileAvatar()
  const [searchInput, setSearchInput] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  function submitSearch(event) {
    event.preventDefault()
    const query = searchInput.trim()
    setExploreQuery(query)
    router.push(query ? `/explorar?q=${encodeURIComponent(query)}` : '/explorar')
    setMobileMenuOpen(false)
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false)
  }

  return (
    <div className="app-shell">
      <Sidebar
        mobileMenuOpen={mobileMenuOpen}
        closeMobileMenu={closeMobileMenu}
      />

      {mobileMenuOpen && <div className="mobile-backdrop" onClick={closeMobileMenu} />}

      <main className="main-shell">
        <header className="topbar">
          <button
            className="mobile-menu-button"
            type="button"
            aria-label="Abrir menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            <span /><span />
          </button>
          <div className="breadcrumb">
            <Link className="breadcrumb-home" href="/" aria-label="Ir para a página inicial">ARCANA</Link>
            <span className="breadcrumb-separator">/</span>
            <span>{getPageLabel(pathname)}</span>
          </div>
          <form className="top-search" role="search" onSubmit={submitSearch}>
            <span aria-hidden="true">⌕</span>
            <label className="sr-only" htmlFor="top-search-input">Buscar no Arcana</label>
            <input
              id="top-search-input"
              type="search"
              placeholder="Buscar uma experiência..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
            <kbd>↵</kbd>
          </form>
          <button
            className="theme-toggle"
            type="button"
            aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
            title={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            <span aria-hidden="true">{theme === 'dark' ? '☼' : '☾'}</span>
          </button>
          <Link className="top-profile" href="/perfil" aria-label="Abrir preferências">
            <ProfileAvatar
              className="top-profile-avatar"
              imageUrl={profileImageUrl}
            />
          </Link>
        </header>

        <div className="content-scroll">
          <div className="page-fade" key={pathname}>{children}</div>
          <footer className="app-footer">
            <Link href="/">ARCANA</Link>
            <span>Um universo de experiências simbólicas.</span>
            <Link href="/perfil">Preferências</Link>
            <Link href="/privacidade">Política de Privacidade</Link>
            <Link href="/termos">Termos de Serviço</Link>
            <span className="footer-copyright">© 2026 ARCANA</span>
            <Link className="footer-about" href="/creditos">Créditos e aviso</Link>
          </footer>
        </div>
      </main>
      <SoundCloudPlayer />
    </div>
  )
}

export default function AppShell({ children }) {
  return (
    <ProfileAvatarProvider>
      <LibraryProvider>
        <ShellContent>{children}</ShellContent>
      </LibraryProvider>
    </ProfileAvatarProvider>
  )
}
