'use client'

import Link from 'next/link'
import ServiceCard from '../components/ServiceCard.jsx'
import { useLibrary } from '../components/LibraryProvider.jsx'
import { categories, featuredService, services } from '../lib/catalog.js'

export default function HomeView() {
  const { favorites, history, compactCards, toggleFavorite } = useLibrary()
  const historyServices = history
    .map((id) => services.find((item) => item.id === id))
    .filter(Boolean)

  function isFavorite(id) {
    return favorites.includes(id)
  }

  return (
    <div className={`page-content${compactCards ? ' compact-cards' : ''}`}>
      <div className="page-heading-row">
        <div><p className="eyebrow">EXPLORE O DESCONHECIDO</p><h1>Início</h1></div>
      </div>

      <section className="hero-panel" aria-labelledby="hero-title">
        <div className="hero-copy">
          <span className="glass-pill"><span className="status-dot" /> UMA BIBLIOTECA DE POSSIBILIDADES</span>
          <p className="eyebrow hero-eyebrow">ARCANA ORIGINAL</p>
          <h2 id="hero-title">Olhe para dentro.<br /><em>Descubra novos símbolos.</em></h2>
          <p className="hero-description">Experiências de tarô, astrologia e autoconhecimento para explorar ideias — sem respostas prontas, só novos caminhos para refletir.</p>
          <div className="hero-actions">
            <Link className="button button-primary" href={`/servico/${featuredService.slug}`}><span aria-hidden="true">✦</span> Explorar destaque</Link>
            <Link className="button button-quiet" href="/explorar">Abrir catálogo <span aria-hidden="true">→</span></Link>
          </div>
        </div>
        <div className="hero-art home-video-wrap">
          <video className="home-loop-video" autoPlay loop muted playsInline preload="metadata" aria-label="Vídeo em loop do Arcana">
            <source src="/arcana-loop.mp4" type="video/mp4" />
          </video>
        </div>
        <div className="hero-footer"><span>01 — UMA JORNADA SIMBÓLICA</span><span>DESLIZE PARA EXPLORAR ↓</span></div>
      </section>

      <section className="category-strip" aria-label="Categorias">
        {categories.map((item) => (
          <Link key={item.slug} className="category-tile" href={`/categoria/${item.slug}`}>
            <span className={`category-symbol tone-text-${item.tone}`} aria-hidden="true">{item.symbol}</span>
            <span>{item.title}</span><span className="category-arrow" aria-hidden="true">↗</span>
          </Link>
        ))}
      </section>

      {historyServices.length > 0 && (
        <section className="catalog-section">
          <div className="section-title-row">
            <div><p className="eyebrow">DE VOLTA À SUA JORNADA</p><h2>Continue explorando</h2></div>
            <Link className="text-link" href="/minha-jornada">Ver histórico <span aria-hidden="true">→</span></Link>
          </div>
          <div className="service-grid">
            {historyServices.slice(0, 4).map((item) => (
              <ServiceCard key={item.id} service={item} favorite={isFavorite(item.id)} onToggleFavorite={toggleFavorite} />
            ))}
          </div>
        </section>
      )}

      {categories.slice(0, 3).map((item) => (
        <section key={item.slug} className="catalog-section">
          <div className="section-title-row">
            <div>
              <p className="eyebrow">{item.title.toLocaleUpperCase('pt-BR')} · COLEÇÃO</p>
              <h2>{item.slug === 'tarot' ? 'Encontre uma nova perspectiva' : item.slug === 'astrologia' ? 'Conheça seu mapa' : 'Símbolos para contemplar'}</h2>
            </div>
            <Link className="text-link" href={`/categoria/${item.slug}`}>Ver coleção <span aria-hidden="true">→</span></Link>
          </div>
          <div className="service-grid">
            {services.filter((service) => service.category === item.slug).slice(0, 3).map((service) => (
              <ServiceCard key={service.id} service={service} favorite={isFavorite(service.id)} onToggleFavorite={toggleFavorite} />
            ))}
          </div>
        </section>
      ))}

      <section className="responsibility-note">
        <span className="note-symbol" aria-hidden="true">✧</span>
        <div><p className="eyebrow">UM LEMBRETE IMPORTANTE</p><h2>Símbolos abrem conversas, não determinam destinos.</h2><p>As experiências do Arcana são convites à reflexão e não substituem decisões ou orientações profissionais.</p></div>
      </section>
    </div>
  )
}
