'use client'

import { useEffect, useMemo, useState } from 'react'
import ServiceCard from '../components/ServiceCard.jsx'
import { useLibrary } from '../components/LibraryProvider.jsx'
import { categories, filterServices, services } from '../lib/catalog.js'

export default function ExploreView() {
  const { favorites, compactCards, exploreQuery, setExploreQuery, toggleFavorite } = useLibrary()
  const [searchQuery, setSearchQuery] = useState(exploreQuery)
  const [categoryFilter, setCategoryFilter] = useState('')
  const [availabilityFilter, setAvailabilityFilter] = useState('')

  useEffect(() => {
    const query = new URLSearchParams(window.location.search).get('q')
    if (query !== null) setExploreQuery(query)
  }, [setExploreQuery])

  useEffect(() => {
    setSearchQuery(exploreQuery)
  }, [exploreQuery])

  const exploreResults = useMemo(() => filterServices(services, {
    query: searchQuery,
    category: categoryFilter,
    availability: availabilityFilter,
  }), [availabilityFilter, categoryFilter, searchQuery])

  function clearExploreFilters() {
    setSearchQuery('')
    setExploreQuery('')
    setCategoryFilter('')
    setAvailabilityFilter('')
  }

  return (
    <div className={`page-content${compactCards ? ' compact-cards' : ''}`}>
      <div className="page-heading-row"><div><p className="eyebrow">EXPLORE O DESCONHECIDO</p><h1>Explorar experiências</h1></div></div>
      <section className="explore-intro glass-panel">
        <div><p className="eyebrow">ESCOLHA SEU PRÓXIMO CAPÍTULO</p><h2>O que desperta sua curiosidade?</h2><p>Busque por tema, símbolo ou experiência. Explore no seu próprio ritmo.</p></div>
        <span className="intro-orb" aria-hidden="true">✦</span>
      </section>
      <section className="catalog-section">
        <div className="filter-panel">
          <label className="search-field">
            <span aria-hidden="true">⌕</span>
            <span className="sr-only">Buscar experiências</span>
            <input
              type="search"
              placeholder="Buscar por tarô, ciclos, reflexão..."
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value)
                setExploreQuery(event.target.value)
              }}
            />
          </label>
          <label className="select-field">
            <span className="sr-only">Filtrar por categoria</span>
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
              <option value="">Todas as categorias</option>
              {categories.map((item) => <option key={item.slug} value={item.slug}>{item.title}</option>)}
            </select>
          </label>
          <label className="select-field">
            <span className="sr-only">Filtrar disponibilidade</span>
            <select value={availabilityFilter} onChange={(event) => setAvailabilityFilter(event.target.value)}>
              <option value="">Qualquer estado</option>
              <option value="available">Apresentação disponível</option>
              <option value="coming-soon">Em breve</option>
            </select>
          </label>
          {(searchQuery || categoryFilter || availabilityFilter) && (
            <button className="clear-filters" type="button" onClick={clearExploreFilters}>Limpar</button>
          )}
        </div>
        <p className="result-count">{exploreResults.length} {exploreResults.length === 1 ? 'experiência encontrada' : 'experiências encontradas'}</p>
        {exploreResults.length > 0 ? (
          <div className="service-grid">
            {exploreResults.map((item) => (
              <ServiceCard key={item.id} service={item} favorite={favorites.includes(item.id)} onToggleFavorite={toggleFavorite} />
            ))}
          </div>
        ) : (
          <div className="empty-state"><span aria-hidden="true">⌕</span><h2>Nenhum símbolo por aqui</h2><p>Tente outro termo ou remova alguns filtros para ver mais experiências.</p><button className="button button-primary" type="button" onClick={clearExploreFilters}>Limpar busca e filtros</button></div>
        )}
      </section>
    </div>
  )
}
