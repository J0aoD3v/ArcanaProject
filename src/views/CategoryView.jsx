'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useLibrary } from '../components/LibraryProvider.jsx'
import ServiceCard from '../components/ServiceCard.jsx'
import { categories, services } from '../lib/catalog.js'

export default function CategoryView() {
  const { slug } = useParams()
  const { favorites, compactCards, toggleFavorite } = useLibrary()
  const category = categories.find((item) => item.slug === slug)
  const categoryServices = services.filter((item) => item.category === category?.slug)

  return (
    <div className={`page-content${compactCards ? ' compact-cards' : ''}`}>
      <div className="page-heading-row">
        <div><p className="eyebrow">EXPLORE O DESCONHECIDO</p><h1>{category?.title ?? 'Categoria'}</h1></div>
        <Link className="text-link" href="/explorar">Ver catálogo <span aria-hidden="true">↗</span></Link>
      </div>
      {category && (
        <section className="category-hero glass-panel">
          <div className={`category-hero-symbol tone-${category.tone}`} aria-hidden="true">{category.symbol}</div>
          <div><p className="eyebrow">COLEÇÃO ARCANA</p><h2>{category.title}</h2><p>Uma seleção de experiências simbólicas para conhecer essa linguagem e encontrar novas perguntas.</p></div>
        </section>
      )}
      {categoryServices.length > 0 ? (
        <div className="service-grid">
          {categoryServices.map((item) => (
            <ServiceCard key={item.id} service={item} favorite={favorites.includes(item.id)} onToggleFavorite={toggleFavorite} />
          ))}
        </div>
      ) : (
        <div className="empty-state"><h2>Esta coleção ainda não chegou</h2><p>Explore outras categorias enquanto preparamos novas experiências.</p><Link className="button button-primary" href="/explorar">Explorar catálogo</Link></div>
      )}
    </div>
  )
}
