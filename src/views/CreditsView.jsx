'use client'

import { useLibrary } from '../components/LibraryProvider.jsx'

export default function CreditsView() {
  const { compactCards } = useLibrary()

  return (
    <div className={`page-content${compactCards ? ' compact-cards' : ''}`}>
      <div className="page-heading-row"><div><p className="eyebrow">EXPLORE O DESCONHECIDO</p><h1>Créditos e aviso</h1></div></div>
      <section className="credits-panel glass-panel">
        <p className="eyebrow">QUEM FEZ ESTE PROJETO</p>
        <h2>João Cláudio</h2>
        <p>Estudante de Ciência da Computação.</p>
        <a className="text-link" href="https://github.com/J0aoD3v" target="_blank" rel="noopener noreferrer">github.com/J0aoD3v <span aria-hidden="true">↗</span></a>
      </section>
      <section className="credits-note">
        <p className="eyebrow">SOBRE O ARCANA</p>
        <h2>Uma paródia feita para divertir.</h2>
        <p>Este projeto é uma paródia de humor. Não é uma sátira nem algo sério; o conteúdo é apenas uma brincadeira.</p>
        <p>Se você procura esse tipo de atendimento, recomendo os serviços presenciais mencionados na apresentação. O Arcana é um projeto independente e não possui vínculo ou parceria com profissionais ou serviços da área.</p>
      </section>
    </div>
  )
}
