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

const navigation = [
  { label: 'Início', path: '/', icon: '⌂' },
  { label: 'Explorar', path: '/explorar', icon: '⌕' },
  { label: 'Favoritos', path: '/favoritos', icon: '♡' },
  { label: 'Minha jornada', path: '/minha-jornada', icon: '◌' },
]

const pageLabels = {
  home: 'BIBLIOTECA DE POSSIBILIDADES',
  explore: 'SELEÇÃO ARCANA',
  category: 'COLEÇÕES',
  service: 'DETALHE DA EXPERIÊNCIA',
  favorites: 'SUA COLEÇÃO',
  journey: 'SEU HISTÓRICO',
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
  const { favorites, setExploreQuery } = useLibrary()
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
    <div className="app-shell" suppressHydrationWarning>
      <aside className={`sidebar${mobileMenuOpen ? ' mobile-open' : ''}`} suppressHydrationWarning>
        <Link className="brand-lockup" href="/" aria-label="Arcana, início" onClick={closeMobileMenu}>
          <span className="brand-mark" aria-hidden="true"><span>✦</span></span>
          <span className="brand-name">ARCANA<small>EXPLORE THE UNKNOWN</small></span>
        </Link>

        <div className="side-section">
          <p className="side-label">MENU PRINCIPAL</p>
          <nav className="primary-nav" aria-label="Navegação principal">
            {navigation.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className={`nav-link${pathname === item.path ? ' is-active' : ''}`}
                onClick={closeMobileMenu}
              >
                <span className="nav-icon" aria-hidden="true">{item.icon}</span>{item.label}
                {item.path === '/favoritos' && favorites.length > 0 && (
                  <span className="nav-count">{favorites.length}</span>
                )}
              </Link>
            ))}
          </nav>
        </div>

        <div className="side-section category-nav">
          <p className="side-label">COLEÇÕES</p>
          <Link className="nav-link category-nav-link" href="/categoria/tarot" onClick={closeMobileMenu}><span className="nav-dot dot-blue" />Tarô</Link>
          <Link className="nav-link category-nav-link" href="/categoria/astrologia" onClick={closeMobileMenu}><span className="nav-dot dot-cyan" />Astrologia</Link>
          <Link className="nav-link category-nav-link" href="/categoria/oraculos" onClick={closeMobileMenu}><span className="nav-dot dot-violet" />Oráculos</Link>
          <Link className="nav-link category-nav-link" href="/categoria/numerologia" onClick={closeMobileMenu}><span className="nav-dot dot-mint" />Numerologia</Link>
          <Link className="nav-link category-nav-link" href="/categoria/reflexao" onClick={closeMobileMenu}><span className="nav-dot dot-aqua" />Reflexão</Link>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-promo">
            <span aria-hidden="true">✧</span>
            <p>O universo é vasto.<br /><strong>Explore no seu tempo.</strong></p>
            <Link href="/explorar" onClick={closeMobileMenu}>Descobrir <span aria-hidden="true">↗</span></Link>
          </div>
          <Link className="profile-link" href="/perfil" onClick={closeMobileMenu}>
            <ProfileAvatar
              className="profile-avatar-small"
              imageUrl={profileImageUrl}
            />
            <span>Seu espaço<small>Preferências locais</small></span>
            <span className="profile-arrow" aria-hidden="true">⌄</span>
          </Link>
        </div>
      </aside>

      {mobileMenuOpen && <div className="mobile-backdrop" onClick={closeMobileMenu} />}

      <main className="main-shell" suppressHydrationWarning>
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
          <div className="breadcrumb" suppressHydrationWarning>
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
          <Link className="top-profile" href="/perfil" aria-label="Abrir preferências">
            <ProfileAvatar
              className="top-profile-avatar"
              imageUrl={profileImageUrl}
            />
          </Link>
        </header>

        <div className="content-scroll" suppressHydrationWarning>
          <div className="page-fade" key={pathname} suppressHydrationWarning>{children}</div>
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
