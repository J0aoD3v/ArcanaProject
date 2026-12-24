'use client'

import { useLibrary } from '../components/LibraryProvider.jsx'
import AccountPanel from '../components/AccountPanel.jsx'
import ProfileAvatar from '../components/ProfileAvatar.jsx'

export default function ProfileView() {
  const {
    compactCards,
    reduceMotion,
    setCompactCards,
    setReduceMotion,
    theme,
    setTheme,
    clearLibrary,
  } = useLibrary()

  return (
    <div className={`page-content${compactCards ? ' compact-cards' : ''}`}>
      <div className="page-heading-row"><div><p className="eyebrow">EXPLORE O DESCONHECIDO</p><h1>Preferências</h1></div></div>
      <section className="profile-intro glass-panel"><ProfileAvatar className="profile-avatar" /><div><p className="eyebrow">SEU ESPAÇO</p><h2>Um ambiente do seu jeito.</h2><p>Preferências de demonstração ficam salvas localmente neste dispositivo.</p></div></section>
      <AccountPanel />
      <section className="settings-panel glass-panel">
        <div className="settings-row"><div><h3>Movimento reduzido</h3><p>Reduz transições e animações da interface.</p></div><label className="switch"><input checked={reduceMotion} type="checkbox" onChange={(event) => setReduceMotion(event.target.checked)} /><span /><span className="sr-only">Ativar movimento reduzido</span></label></div>
        <div className="settings-row"><div><h3>Cards compactos</h3><p>Mostra mais experiências por linha em telas maiores.</p></div><label className="switch"><input checked={compactCards} type="checkbox" onChange={(event) => setCompactCards(event.target.checked)} /><span /><span className="sr-only">Ativar cards compactos</span></label></div>
        <div className="settings-row"><div><h3>Modo escuro</h3><p>Altere a aparência do Arcana neste dispositivo.</p></div><label className="switch"><input checked={theme === 'dark'} type="checkbox" onChange={(event) => setTheme(event.target.checked ? 'dark' : 'light')} /><span /><span className="sr-only">Ativar modo escuro</span></label></div>
        <div className="settings-row"><div><h3>Dados deste dispositivo</h3><p>Limpe favoritos e histórico salvos localmente.</p></div><button className="button button-outline" type="button" onClick={clearLibrary}>Limpar meus dados</button></div>
      </section>
      <p className="profile-footnote">ARCANA é uma experiência de reflexão. Não oferece aconselhamento médico, jurídico ou financeiro.</p>
    </div>
  )
}
