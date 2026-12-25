'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLibrary } from '../LibraryProvider.jsx'
import ProfileAvatar from '../ProfileAvatar.jsx'

const navigation = [
  { label: 'Início', path: '/', icon: '⌂' },
  { label: 'Explorar', path: '/explorar', icon: '⌕' },
  { label: 'Favoritos', path: '/favoritos', icon: '♡' },
  { label: 'Minha jornada', path: '/minha-jornada', icon: '◌' },
  { label: 'Minha persona', path: '/persona', icon: '✦' },
]

export default function Sidebar({ mobileMenuOpen, closeMobileMenu }) {
  const pathname = usePathname()
  const { favorites } = useLibrary()

  return (
    <aside className={`sidebar${mobileMenuOpen ? ' mobile-open' : ''}`}>
      <Link
        className="brand-lockup"
        href="/"
        aria-label="Arcana, início"
        onClick={closeMobileMenu}
      >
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
              <span className="nav-icon" aria-hidden="true">{item.icon}</span>
              {item.label}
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
          <ProfileAvatar className="profile-avatar-small" />
          <span>Seu espaço<small>Preferências locais</small></span>
          <span className="profile-arrow" aria-hidden="true">⌄</span>
        </Link>
      </div>
    </aside>
  )
}
