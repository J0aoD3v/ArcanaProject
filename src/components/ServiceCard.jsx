'use client'

import Link from 'next/link'

export default function ServiceCard({ service, favorite, onToggleFavorite }) {
  return (
    <article className={`service-card tone-${service.tone}${favorite ? ' is-favorite' : ''}`}>
      <Link className="service-cover" href={`/servico/${service.slug}`} aria-label={`Ver ${service.title}`}>
        <span className="cover-orbit orbit-one" />
        <span className="cover-orbit orbit-two" />
        <span className="cover-symbol" aria-hidden="true">{service.symbol}</span>
        <span className="cover-caption">{service.duration}</span>
      </Link>
      <div className="service-card-info">
        <div>
          <p className="eyebrow">{service.category}</p>
          <Link className="service-title" href={`/servico/${service.slug}`}>{service.title}</Link>
          <p className="service-subtitle">{service.subtitle}</p>
        </div>
        <button
          className="favorite-button"
          type="button"
          aria-label={favorite ? `Remover ${service.title} dos favoritos` : `Adicionar ${service.title} aos favoritos`}
          aria-pressed={favorite}
          onClick={() => onToggleFavorite(service.id)}
        >
          {favorite ? '♥' : '♡'}
        </button>
      </div>
      {service.status === 'coming-soon' && <span className="service-status">EM BREVE</span>}
    </article>
  )
}
