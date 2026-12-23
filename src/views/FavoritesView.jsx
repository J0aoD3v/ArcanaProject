'use client'

import Link from 'next/link'
import { useLibrary } from '../components/LibraryProvider.jsx'
import ServiceCard from '../components/ServiceCard.jsx'
import { services } from '../lib/catalog.js'

export default function FavoritesView() {
  const { favorites, compactCards, toggleFavorite } = useLibrary()
  const favoriteServices = services.filter((item) => favorites.includes(item.id))

  return (
    <div className={`page-content${compactCards ? ' compact-cards' : ''}`}>
      <div className="page-heading-row"><div><p className="eyebrow">EXPLORE O DESCONHECIDO</p><h1>Seus favoritos</h1></div><Link className="text-link" href="/explorar">Ver catálogo <span aria-hidden="true">↗</span></Link></div>
      <section className="collection-intro"><p className="eyebrow">SUA COLEÇÃO PARTICULAR</p><h2>O que vale revisitar?</h2><p>Seus favoritos ficam salvos apenas neste dispositivo.</p></section>
      {favoriteServices.length > 0 ? (
        <div className="service-grid">{favoriteServices.map((item) => <ServiceCard key={item.id} service={item} favorite onToggleFavorite={toggleFavorite} />)}</div>
      ) : (
        <div className="empty-state"><span aria-hidden="true">♡</span><h2>Seu espaço está esperando por um símbolo</h2><p>Salve experiências que despertam sua curiosidade e elas aparecerão aqui.</p><Link className="button button-primary" href="/explorar">Explorar experiências</Link></div>
      )}
    </div>
  )
}
