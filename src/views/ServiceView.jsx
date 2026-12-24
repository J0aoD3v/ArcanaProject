'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useLibrary } from '../components/LibraryProvider.jsx'
import ServiceCard from '../components/ServiceCard.jsx'
import SymbolicJournal from '../components/SymbolicJournal.jsx'
import { categories, services } from '../lib/catalog.js'
import { JOURNAL_SERVICE_ID } from '../lib/journal.js'

export default function ServiceView() {
  const { slug } = useParams()
  const { favorites, compactCards, toggleFavorite, addToHistory } = useLibrary()
  const service = services.find((item) => item.slug === slug)

  useEffect(() => {
    if (service) addToHistory(service.id)
  }, [addToHistory, service])

  return (
    <div className={`page-content${compactCards ? ' compact-cards' : ''}`}>
      <div className="page-heading-row"><div><p className="eyebrow">EXPLORE O DESCONHECIDO</p><h1>{service?.title ?? 'Experiência'}</h1></div></div>
      {service ? (
        <>
          <section className={`service-detail-hero tone-${service.tone}`}>
            <div className="detail-symbol" aria-hidden="true">{service.symbol}</div>
            <div className="detail-copy">
              <Link className="back-link" href={`/categoria/${service.category}`}>← {categories.find((item) => item.slug === service.category)?.title}</Link>
              <p className="eyebrow">EXPERIÊNCIA ARCANA · {service.duration}</p>
              <h2>{service.title}</h2>
              <p>{service.description}</p>
              <div className="detail-actions">
                {service.id === JOURNAL_SERVICE_ID ? (
                  <a className="button button-primary" href="#journal">Começar meu diário</a>
                ) : (
                  <button className="button button-primary" type="button" disabled>Experiência em preparação</button>
                )}
                <button
                  className="button button-glass"
                  type="button"
                  aria-pressed={favorites.includes(service.id)}
                  onClick={() => toggleFavorite(service.id)}
                >
                  {favorites.includes(service.id) ? '♥ Salvo nos favoritos' : '♡ Adicionar aos favoritos'}
                </button>
              </div>
            </div>
            <span className="detail-index">ARCANA · 0{services.indexOf(service) + 1}</span>
          </section>
          <div className="detail-columns">
            <section className="glass-panel detail-info"><p className="eyebrow">O PERCURSO</p><h3>Como funciona</h3><ol className="step-list">{service.steps.map((step, index) => <li key={step}><span>0{index + 1}</span>{step}</li>)}</ol></section>
            <section className="glass-panel detail-info"><p className="eyebrow">ANTES DE COMEÇAR</p><h3>O que você precisa</h3><ul className="needs-list">{service.needs.map((need) => <li key={need}>{need}</li>)}</ul><p className="privacy-note">Nenhuma informação será enviada ou salva nesta demonstração. Leituras são interpretações simbólicas, nunca previsões garantidas.</p></section>
          </div>
          {service.id === JOURNAL_SERVICE_ID && (
            <div id="journal">
              <SymbolicJournal />
            </div>
          )}
          <section className="catalog-section related-section">
            <div className="section-title-row"><div><p className="eyebrow">SEU PRÓXIMO CAPÍTULO</p><h2>Talvez você também goste</h2></div></div>
            <div className="service-grid">
              {services.filter((item) => item.category === service.category && item.id !== service.id).slice(0, 3).map((item) => (
                <ServiceCard key={item.id} service={item} favorite={favorites.includes(item.id)} onToggleFavorite={toggleFavorite} />
              ))}
            </div>
          </section>
        </>
      ) : (
        <div className="empty-state"><span aria-hidden="true">✧</span><h2>Não encontramos essa experiência</h2><p>Talvez ela tenha seguido outro caminho.</p><Link className="button button-primary" href="/explorar">Voltar ao catálogo</Link></div>
      )}
    </div>
  )
}
