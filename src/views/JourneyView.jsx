'use client'

import Link from 'next/link'
import { useLibrary } from '../components/LibraryProvider.jsx'
import ServiceCard from '../components/ServiceCard.jsx'
import { services } from '../lib/catalog.js'

export default function JourneyView() {
  const { favorites, history, compactCards, toggleFavorite } = useLibrary()
  const historyServices = history.map((id) => services.find((item) => item.id === id)).filter(Boolean)

  return (
    <div className={`page-content${compactCards ? ' compact-cards' : ''}`}>
      <div className="page-heading-row"><div><p className="eyebrow">EXPLORE O DESCONHECIDO</p><h1>Minha jornada</h1></div><Link className="text-link" href="/explorar">Ver catálogo <span aria-hidden="true">↗</span></Link></div>
      <section className="collection-intro"><p className="eyebrow">SEU CAMINHO, NO SEU TEMPO</p><h2>Pequenos passos também contam.</h2><p>As experiências que você abriu recentemente aparecem aqui, salvas localmente.</p></section>
      {historyServices.length > 0 ? (
        <div className="service-grid">{historyServices.map((item) => <ServiceCard key={item.id} service={item} favorite={favorites.includes(item.id)} onToggleFavorite={toggleFavorite} />)}</div>
      ) : (
        <div className="empty-state"><span aria-hidden="true">◌</span><h2>Sua jornada começa com curiosidade</h2><p>Quando visitar uma experiência, ela ficará registrada aqui neste dispositivo.</p><Link className="button button-primary" href="/explorar">Encontrar uma experiência</Link></div>
      )}
    </div>
  )
}
