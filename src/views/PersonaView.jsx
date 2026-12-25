'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import JournalDataStatus from '../components/JournalDataStatus.jsx'
import { useJournalAccount } from '../lib/useJournalAccount.js'
import {
  cleanPersona,
  emptyPersona,
  normalizePersonaInsight,
} from '../lib/journal.js'

const LEGACY_GENDER_MAP = {
  Feminino: 'Mulher cis',
  Masculino: 'Homem cis',
  'Não-binário': 'Pessoa não-binária',
  Outro: 'Outra identidade',
}

const GENDER_IDENTITY_OPTIONS = [
  'Mulher cis',
  'Homem cis',
  'Mulher trans',
  'Homem trans',
  'Pessoa não-binária',
  'Gênero fluido',
  'Agênero',
  'Demigênero',
  'Bigênero',
  'Outra identidade',
  'Prefiro não dizer',
]

const GENDER_EXPRESSION_OPTIONS = [
  'Feminina',
  'Masculina',
  'Andrógina',
  'Neutra',
  'Fluida',
  'Outra',
  'Prefiro não dizer',
]

const SEXUAL_ORIENTATION_OPTIONS = [
  'Heterossexual',
  'Lésbica',
  'Gay',
  'Bissexual',
  'Pansexual',
  'Assexual',
  'Demissexual',
  'Graissexual',
  'Questionando',
  'Prefiro não dizer',
]

const ROMANTIC_ORIENTATION_OPTIONS = [
  'Heterorromântico(a)',
  'Homorromântico(a)',
  'Birromântico(a)',
  'Panromântico(a)',
  'Arromântico(a)',
  'Demirromântico(a)',
  'Questionando',
  'Prefiro não dizer',
]

const NEUROTYPE_OPTIONS = [
  'Neurotípico(a)',
  'Neurodivergente',
  'TDAH',
  'Autismo (TEA)',
  'Dislexia',
  'Discalculia',
  'Disgrafia',
  'Altas habilidades/superdotação',
  'TOC',
  'Síndrome de Tourette',
  'Outro',
  'Prefiro não dizer',
]

const RELIGION_PHYSICAL_OPTIONS = [
  'Participo fisicamente de uma religião ou organização',
  'Participo às vezes de encontros ou rituais',
  'Não participo de organização, mas tenho prática espiritual',
  'Estou fora de qualquer religião ou organização',
  'Prefiro não dizer',
]

const RELIGION_MENTAL_OPTIONS = [
  'Sigo uma religião por dentro e por fora',
  'Acredito em algo, mas de forma pessoal',
  'Só acredito no meu coração, sem organização',
  'Espiritualizado(a), mas sem religião',
  'Agnóstico(a)',
  'Ateu/ateia',
  'Em dúvida ou questionando',
  'Prefiro não dizer',
]

const MBTI_TYPES = [
  'ISTJ', 'ISFJ', 'INFJ', 'INTJ',
  'ISTP', 'ISFP', 'INFP', 'INTP',
  'ESTP', 'ESFP', 'ENFP', 'ENTP',
  'ESTJ', 'ESFJ', 'ENFJ', 'ENTJ',
]

const GENDER_EXPLANATIONS = [
  { term: 'Mulher cis / Homem cis', text: 'identidade que coincide com o sexo designado ao nascer.' },
  { term: 'Mulher trans / Homem trans', text: 'identidade diferente do sexo designado ao nascer.' },
  { term: 'Pessoa não-binária', text: 'identidade fora do binário mulher/homem.' },
  { term: 'Gênero fluido', text: 'identidade que muda com o tempo ou em contextos diferentes.' },
  { term: 'Agênero', text: 'não se identifica com nenhum gênero.' },
  { term: 'Demigênero', text: 'identifica-se parcialmente com um gênero.' },
  { term: 'Bigênero', text: 'identifica-se com dois gêneros.' },
  { term: 'Expressão de gênero', text: 'é como você se apresenta no mundo (roupa, cabelo, postura, jeito). Pode ser igual ou diferente da identidade.' },
]

const ORIENTATION_EXPLANATIONS = [
  { term: 'Heterossexual', text: 'atração por gênero diferente do seu.' },
  { term: 'Lésbica / Gay', text: 'atração por pessoas do mesmo gênero (mulheres/homens, respectivamente).' },
  { term: 'Bissexual', text: 'atração por mais de um gênero.' },
  { term: 'Pansexual', text: 'atração por pessoas independentemente do gênero.' },
  { term: 'Assexual', text: 'pouca ou nenhuma atração sexual; a pessoa pode ou não sentir atração romântica.' },
  { term: 'Demissexual', text: 'atração sexual que só aparece depois de um vínculo emocional forte.' },
  { term: 'Graissexual', text: 'atração sexual rara, fraca ou que aparece só em condições específicas.' },
  { term: 'Arromântico(a)', text: 'pouca ou nenhuma atração romântica.' },
  { term: 'Demirromântico(a)', text: 'atração romântica que só aparece depois de um vínculo emocional forte.' },
  { term: 'Atração sexual x romântica', text: 'são independentes: dá para sentir uma sem a outra, ou nenhuma das duas.' },
]

const RELIGION_EXPLANATIONS = [
  { term: 'Fisicamente', text: 'diz respeito ao coletivo: participar ou não de cultos, rituais, encontros e comunidade de uma religião ou organização.' },
  { term: 'Mentalmente / por dentro', text: 'diz respeito ao que você acredita ou sente no seu coração, mesmo sem seguir uma organização.' },
  { term: 'Fé pessoal sem organização', text: 'você pode acreditar em algo só para você, sem pertencer a nenhum grupo ou instituição.' },
  { term: 'Dentro e fora ao mesmo tempo', text: 'dá para participar fisicamente de uma religião e ter dúvidas por dentro, ou estar fora de qualquer organização e ainda ter fé.' },
]

const NEURO_EXPLANATIONS = [
  { term: 'Neurotípico(a)', text: 'segue o padrão de funcionamento mais comum.' },
  { term: 'Neurodivergente', text: 'termo guarda-chuva para formas diferentes de o cérebro funcionar, aprender e processar o mundo. Não é doença nem defeito.' },
  { term: 'TDAH', text: 'relacionado a atenção, impulsividade e/ou hiperatividade.' },
  { term: 'Autismo (TEA)', text: 'relacionado a comunicação, interação social e processamento sensorial.' },
  { term: 'Dislexia / Discalculia / Disgrafia', text: 'dificuldades específicas com leitura, números e escrita manual, respectivamente, sem relação com inteligência.' },
  { term: 'Altas habilidades/superdotação', text: 'aprendizagem rápida e intensa em uma ou mais áreas.' },
  { term: 'TOC', text: 'pensamentos repetitivos e rituais que a pessoa sente necessidade de fazer.' },
  { term: 'Síndrome de Tourette', text: 'tiques motores e/ou vocais involuntários.' },
]

function splitParagraphs(text) {
  if (typeof text !== 'string') return []
  return text
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

function personaForForm(value) {
  const parsed = cleanPersona(value)
  if (!parsed) return emptyPersona()
  const loaded = { ...emptyPersona(), ...parsed }
  if (LEGACY_GENDER_MAP[loaded.gender]) {
    loaded.gender = LEGACY_GENDER_MAP[loaded.gender]
  }
  return loaded
}

function OptionChips({ label, options, selected, onToggle }) {
  return (
    <div className="journal-options persona-chips" role="group" aria-label={label}>
      {options.map((option) => {
        const active = selected.includes(option)
        return (
          <button
            key={option}
            type="button"
            className={`button button-glass journal-option${active ? ' is-selected' : ''}`}
            aria-pressed={active}
            onClick={() => onToggle(option)}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}

function TermDetails({ title, items }) {
  return (
    <details className="persona-details">
      <summary>{title}</summary>
      <div className="persona-details-body">
        {items.map((item) => (
          <p key={item.term} className="persona-term">
            <strong>{item.term}:</strong> {item.text}
          </p>
        ))}
      </div>
    </details>
  )
}

export default function PersonaView() {
  const {
    data,
    ready,
    mode,
    user,
    loadError,
    syncError,
    saving,
    legacyAvailable,
    importingLegacy,
    legacyError,
    reload,
    updateSections,
    retrySync,
    dismissLegacy,
    importLegacy,
  } = useJournalAccount()
  const { persona: storedPersona, personaInsight: insight } = data
  const userId = user?.id ?? ''
  const identityKey = `${mode}:${userId}`

  const [form, setForm] = useState(emptyPersona)
  const [savedPersona, setSavedPersona] = useState(null)
  const [hydratedKey, setHydratedKey] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [confirmClear, setConfirmClear] = useState(false)
  const [insightState, setInsightState] = useState('idle')
  const [insightError, setInsightError] = useState(null)
  const insightAbortRef = useRef(null)
  const insightInFlightRef = useRef(false)
  const insightRequestIdRef = useRef(0)
  const identityRef = useRef(identityKey)

  const hasSavedPersona = Boolean(storedPersona)

  useEffect(() => {
    if (!ready) return
    const loaded = personaForForm(storedPersona)
    setForm(loaded)
    setSavedPersona(cleanPersona(loaded))
    setHydratedKey(identityKey)
  }, [ready, identityKey, storedPersona])

  useEffect(() => {
    if (identityRef.current === identityKey) return
    identityRef.current = identityKey
    insightRequestIdRef.current += 1
    insightAbortRef.current?.abort()
    insightAbortRef.current = null
    insightInFlightRef.current = false
    setInsightState('idle')
    setInsightError(null)
    setFeedback(null)
    setConfirmClear(false)
  }, [identityKey])

  useEffect(() => {
    return () => {
      insightRequestIdRef.current += 1
      insightAbortRef.current?.abort()
    }
  }, [])

  const updateField = useCallback((field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
    setFeedback(null)
    setConfirmClear(false)
  }, [])

  const toggleOption = useCallback((field, option) => {
    setForm((current) => {
      const selected = Array.isArray(current[field]) ? current[field] : []
      return {
        ...current,
        [field]: selected.includes(option)
          ? selected.filter((item) => item !== option)
          : [...selected, option],
      }
    })
    setFeedback(null)
    setConfirmClear(false)
  }, [])

  const cancelInsight = useCallback(() => {
    insightRequestIdRef.current += 1
    insightAbortRef.current?.abort()
    insightAbortRef.current = null
    insightInFlightRef.current = false
    setInsightState('idle')
    setInsightError(null)
  }, [])

  const showForm = ready && hydratedKey === identityKey
  const cleanedForm = cleanPersona(form)
  const canSave = showForm && Boolean(cleanedForm)
  const isDirty = canSave && JSON.stringify(cleanedForm) !== JSON.stringify(savedPersona)

  const handleSubmit = useCallback(async (event) => {
    event.preventDefault()
    if (!ready) {
      setFeedback({
        text: 'Os dados da persona ainda estão carregando. Tente novamente em instantes.',
        tone: 'info',
      })
      return
    }
    const persona = cleanPersona(form)
    if (!persona) {
      setFeedback({ text: 'Preencha ao menos um campo para salvar sua persona.', tone: 'info' })
      return
    }
    const changed = JSON.stringify(savedPersona) !== JSON.stringify(persona)
    const patch = { persona }
    if (changed) {
      cancelInsight()
      patch.personaInsight = null
    }
    const result = await updateSections(patch)
    if (!result.ok) {
      setFeedback({
        text:
          result.error ||
          (mode === 'account'
            ? 'Não foi possível salvar a persona na sua conta.'
            : 'Não foi possível salvar a persona neste navegador.'),
        tone: 'info',
      })
      return
    }
    setForm({ ...emptyPersona(), ...persona })
    setSavedPersona(persona)
    setConfirmClear(false)
    const where = mode === 'account' ? 'na sua conta' : 'neste navegador'
    setFeedback({
      text: changed
        ? `Persona salva ${where}. Se quiser, gere um novo resumo com IA.`
        : `Persona salva ${where}.`,
      tone: 'success',
    })
  }, [cancelInsight, form, mode, ready, savedPersona, updateSections])

  const clearPersona = useCallback(async () => {
    cancelInsight()
    const result = await updateSections({ persona: null, personaInsight: null })
    if (!result.ok) {
      setFeedback({
        text: result.error || 'Não foi possível apagar a persona agora.',
        tone: 'info',
      })
      return
    }
    setForm(emptyPersona())
    setSavedPersona(null)
    setConfirmClear(false)
    setInsightState('idle')
    setInsightError(null)
    setFeedback({
      text:
        mode === 'account'
          ? 'Persona e resumo apagados da sua conta.'
          : 'Persona e resumo apagados deste navegador.',
      tone: 'info',
    })
  }, [cancelInsight, mode, updateSections])

  const handleGenerateInsight = useCallback(async () => {
    const persona = cleanPersona(form)
    if (!persona) {
      setFeedback({ text: 'Preencha ao menos um campo para gerar o resumo.', tone: 'info' })
      return
    }
    if (!ready) {
      setFeedback({
        text: 'Os dados da persona ainda estão carregando. Tente novamente em instantes.',
        tone: 'info',
      })
      return
    }
    if (insightInFlightRef.current) return

    if (JSON.stringify(savedPersona) !== JSON.stringify(persona)) {
      const saveResult = await updateSections({ persona, personaInsight: null })
      if (!saveResult.ok) {
        setFeedback({
          text:
            saveResult.error ||
            'Não foi possível salvar a persona antes de gerar o resumo.',
          tone: 'info',
        })
        return
      }
      setSavedPersona(persona)
      setForm({ ...emptyPersona(), ...persona })
      setConfirmClear(false)
    }

    const requestId = ++insightRequestIdRef.current
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 50_000)
    insightInFlightRef.current = true
    insightAbortRef.current = controller
    setInsightState('loading')
    setInsightError(null)
    setFeedback(null)

    try {
      const response = await fetch('/api/diario/persona', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ consent: true, persona }),
        signal: controller.signal,
      })

      let data = null
      try {
        data = await response.json()
      } catch {
        data = null
      }

      if (requestId !== insightRequestIdRef.current) return

      if (!response.ok) {
        setInsightError(data?.error || 'Não foi possível gerar o resumo da persona.')
        setInsightState('error')
        return
      }

      const normalized = normalizePersonaInsight(data?.insight)
      if (!normalized) {
        setInsightError('A IA respondeu num formato inesperado. Tenta gerar novamente.')
        setInsightState('error')
        return
      }

      const saveResult = await updateSections({ personaInsight: normalized })
      if (requestId !== insightRequestIdRef.current) return
      if (!saveResult.ok) {
        setFeedback({
          text:
            saveResult.error ||
            'O resumo foi gerado, mas não foi possível salvar na sua conta agora.',
          tone: 'info',
        })
      }
      setInsightState('idle')
    } catch (err) {
      if (requestId !== insightRequestIdRef.current) return
      const timedOut = err?.name === 'AbortError'
      console.error('Erro ao gerar resumo da persona:', err?.name || 'desconhecido')
      setInsightError(
        timedOut
          ? 'A IA demorou demais para responder. Tenta novamente.'
          : mode === 'account'
            ? 'A IA está indisponível agora. Sua persona continua salva na sua conta.'
            : 'A IA está indisponível agora. Sua persona continua salva neste navegador.',
      )
      setInsightState('error')
    } finally {
      clearTimeout(timeoutId)
      if (requestId === insightRequestIdRef.current) {
        insightAbortRef.current = null
        insightInFlightRef.current = false
      }
    }
  }, [form, mode, ready, savedPersona, updateSections])

  return (
    <div className="page-content">
      <div className="page-heading-row">
        <div>
          <p className="eyebrow">EXPLORE O DESCONHECIDO</p>
          <h1>Minha persona</h1>
        </div>
        <Link className="text-link" href="/servico/diario-simbolico">
          Ir para o diário <span aria-hidden="true">↗</span>
        </Link>
      </div>

      <section className="collection-intro">
        <p className="eyebrow">SUA PERSONA, SEU ESPELHO</p>
        <h2>Conte quem você é para a IA te escutar melhor.</h2>
        <p>
          Identidade e expressão de gênero, atrações, fé, neurotipo, gostos e habilidades viram
          contexto para o resumo com IA, o desafio de 30 dias e as reflexões do diário. Preencha
          só o que fizer sentido para você; nada aqui é diagnóstico ou obrigação.
        </p>
      </section>

      {!showForm && !loadError && (
        <div className="glass-panel detail-info journal-account-state" role="status">
          <p className="eyebrow">CARREGANDO</p>
          <p className="journal-challenge-copy">Buscando os dados da sua persona...</p>
        </div>
      )}

      {loadError && (
        <div className="glass-panel detail-info journal-account-state">
          <p className="eyebrow">PERSONA INDISPONÍVEL</p>
          <p className="journal-challenge-copy">{loadError}</p>
          <div className="journal-actions">
            <button className="button button-secondary" type="button" onClick={() => void reload()}>
              Tentar novamente
            </button>
          </div>
        </div>
      )}

      {showForm && (
        <>
          <JournalDataStatus
            mode={mode}
            saving={saving}
            syncError={syncError}
            onRetrySync={retrySync}
            legacyAvailable={legacyAvailable}
            importingLegacy={importingLegacy}
            legacyError={legacyError}
            onImportLegacy={importLegacy}
            onDismissLegacy={dismissLegacy}
          />

      <form className="glass-panel detail-info persona-panel" onSubmit={handleSubmit}>
        <fieldset className="persona-section">
          <legend className="persona-legend">Quem é você</legend>
          <div className="persona-grid">
            <label className="persona-field">
              <span>Como quer ser chamado(a)</span>
              <input
                type="text"
                value={form.name}
                maxLength={80}
                placeholder="Nome ou apelido"
                autoComplete="nickname"
                onChange={(event) => updateField('name', event.target.value)}
              />
            </label>

            <label className="persona-field">
              <span>Idade</span>
              <input
                type="number"
                inputMode="numeric"
                min="10"
                max="120"
                value={form.age}
                placeholder="Ex.: 28"
                onChange={(event) => updateField('age', event.target.value)}
              />
            </label>

            <label className="persona-field">
              <span>Identidade de gênero</span>
              <select
                value={form.gender}
                onChange={(event) => updateField('gender', event.target.value)}
              >
                <option value="">Prefiro não informar</option>
                {GENDER_IDENTITY_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
              <small className="persona-field-help">Como você se reconhece por dentro.</small>
            </label>

            <label className="persona-field">
              <span>Expressão de gênero</span>
              <select
                value={form.genderExpression}
                onChange={(event) => updateField('genderExpression', event.target.value)}
              >
                <option value="">Prefiro não informar</option>
                {GENDER_EXPRESSION_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
              <small className="persona-field-help">Como você se apresenta no mundo.</small>
            </label>

            <label className="persona-field persona-field--full">
              <span>Personalidade (MBTI)</span>
              <select
                value={form.mbti}
                onChange={(event) => updateField('mbti', event.target.value)}
              >
                <option value="">Não sei / prefiro não dizer</option>
                {MBTI_TYPES.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </label>
          </div>
          <TermDetails title="Entenda identidade e expressão de gênero" items={GENDER_EXPLANATIONS} />
        </fieldset>

        <fieldset className="persona-section">
          <legend className="persona-legend">Atrações e afetos</legend>
          <p className="persona-help">
            Atração sexual e atração romântica são coisas diferentes: dá para sentir uma sem a
            outra, ou nenhuma das duas. Marque quantas opções fizerem sentido para você.
          </p>

          <div className="persona-field persona-field--full">
            <span>Atração sexual</span>
            <OptionChips
              label="Atração sexual"
              options={SEXUAL_ORIENTATION_OPTIONS}
              selected={Array.isArray(form.sexualOrientation) ? form.sexualOrientation : []}
              onToggle={(option) => toggleOption('sexualOrientation', option)}
            />
            <small className="persona-field-help">
              Por quem você sente atração sexual. Inclui assexual, demissexual e graissexual.
            </small>
          </div>

          <div className="persona-field persona-field--full">
            <span>Atração romântica</span>
            <OptionChips
              label="Atração romântica"
              options={ROMANTIC_ORIENTATION_OPTIONS}
              selected={Array.isArray(form.romanticOrientation) ? form.romanticOrientation : []}
              onToggle={(option) => toggleOption('romanticOrientation', option)}
            />
            <small className="persona-field-help">
              Por quem você sente atração romântica ou afetiva, independente de atração sexual.
            </small>
          </div>

          <TermDetails
            title="Entenda as orientações e o espectro assexual/demi"
            items={ORIENTATION_EXPLANATIONS}
          />
        </fieldset>

        <fieldset className="persona-section">
          <legend className="persona-legend">Fé, crenças e valores</legend>
          <p className="persona-help">
            Dá para estar fora de uma religião ou organização e ainda ter fé por dentro — ou
            participar fisicamente e ter dúvidas por dentro. Aqui você conta as duas coisas
            separadamente.
          </p>

          <div className="persona-grid">
            <label className="persona-field">
              <span>Na prática física / coletiva</span>
              <select
                value={form.religionPhysical}
                onChange={(event) => updateField('religionPhysical', event.target.value)}
              >
                <option value="">Prefiro não informar</option>
                {RELIGION_PHYSICAL_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
              <small className="persona-field-help">
                Sua participação em cultos, rituais, comunidade ou organização.
              </small>
            </label>

            <label className="persona-field">
              <span>Por dentro / no seu coração</span>
              <select
                value={form.religionMental}
                onChange={(event) => updateField('religionMental', event.target.value)}
              >
                <option value="">Prefiro não informar</option>
                {RELIGION_MENTAL_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
              <small className="persona-field-help">
                O que você acredita por dentro, mesmo sem organização.
              </small>
            </label>

            <label className="persona-field persona-field--full">
              <span>Religião, espiritualidade ou o que você acredita</span>
              <textarea
                rows={2}
                value={form.belief}
                maxLength={400}
                placeholder="Ex.: católica, espírita, agnóstica, ateia, conectada com a natureza, fé pessoal..."
                onChange={(event) => updateField('belief', event.target.value)}
              />
            </label>

            <label className="persona-field persona-field--full">
              <span>O que você mais valoriza na vida</span>
              <textarea
                rows={3}
                value={form.values}
                maxLength={600}
                placeholder="Ex.: liberdade, família, honestidade, aprender, cuidar das pessoas..."
                onChange={(event) => updateField('values', event.target.value)}
              />
            </label>
          </div>
          <TermDetails
            title="Entenda fé física e fé por dentro"
            items={RELIGION_EXPLANATIONS}
          />
        </fieldset>

        <fieldset className="persona-section">
          <legend className="persona-legend">Neurotipo e jeito de funcionar</legend>
          <p className="persona-help">
            Neurodivergência não é defeito nem diagnóstico automático: é uma forma diferente de o
            cérebro funcionar, aprender e processar o mundo. Marque o que fizer sentido para você.
          </p>

          <div className="persona-field persona-field--full">
            <span>Neurotipo / neurodivergência</span>
            <OptionChips
              label="Neurotipo"
              options={NEUROTYPE_OPTIONS}
              selected={Array.isArray(form.neurotype) ? form.neurotype : []}
              onToggle={(option) => toggleOption('neurotype', option)}
            />
          </div>

          <label className="persona-field persona-field--full">
            <span>Quer detalhar seu neurotipo? (opcional)</span>
            <input
              type="text"
              value={form.neuroNotes}
              maxLength={300}
              placeholder="Ex.: TDAH combinado, diagnóstico em 2024, apoio com rotina..."
              onChange={(event) => updateField('neuroNotes', event.target.value)}
            />
          </label>

          <TermDetails
            title="Entenda os termos de neurodivergência"
            items={NEURO_EXPLANATIONS}
          />
        </fieldset>

        <fieldset className="persona-section">
          <legend className="persona-legend">Personalidade, gostos e habilidades</legend>
          <div className="persona-grid">
            <label className="persona-field persona-field--full">
              <span>Sua personalidade e seu jeito</span>
              <textarea
                rows={3}
                value={form.personality}
                maxLength={800}
                placeholder="Como você lida com emoções, relações, mudanças e escolhas..."
                onChange={(event) => updateField('personality', event.target.value)}
              />
            </label>

            <label className="persona-field persona-field--full">
              <span>Gostos pessoais e entretenimento</span>
              <textarea
                rows={3}
                value={form.interests}
                maxLength={500}
                placeholder="Ex.: jogos (RPG, coop), música (MPB, rock), séries, filmes, leitura, arte, esportes, natureza, animais, cozinhar..."
                onChange={(event) => updateField('interests', event.target.value)}
              />
              <small className="persona-field-help">
                O que você curte fazer para se divertir ou relaxar.
              </small>
            </label>

            <label className="persona-field persona-field--full">
              <span>Habilidades e coisas que você faz bem</span>
              <textarea
                rows={2}
                value={form.skills}
                maxLength={400}
                placeholder="Ex.: escutar pessoas, escrever, desenhar, resolver problemas, ensinar, cozinhar, organizar..."
                onChange={(event) => updateField('skills', event.target.value)}
              />
            </label>

            <label className="persona-field persona-field--full">
              <span>Momento de vida e desafios atuais</span>
              <textarea
                rows={3}
                value={form.lifeMoment}
                maxLength={600}
                placeholder="O que está em jogo agora, o que te move ou o que te pesa..."
                onChange={(event) => updateField('lifeMoment', event.target.value)}
              />
            </label>
          </div>
        </fieldset>

        <p className="persona-privacy">
          Quando você está logado, sua persona e o resumo ficam salvos na sua conta e sincronizam
          entre dispositivos. Sem login, ficam somente neste navegador. Ao gerar o resumo, uma
          reflexão ou o desafio de 30 dias com IA, esses dados são enviados para processamento por
          IA, conforme a <Link href="/privacidade">Política de Privacidade</Link>.
        </p>

        {feedback && (
          <p
            className={`persona-message${feedback.tone === 'success' ? ' is-success' : ''}`}
            role="status"
          >
            {feedback.text}
          </p>
        )}

        {isDirty && (
          <p className="journal-hint">
            Há alterações não salvas. Salve para atualizar a persona ou gere o resumo para salvar
            e analisar.
          </p>
        )}

        <div className="journal-actions persona-actions">
          <button className="button button-primary" type="submit" disabled={!canSave}>
            Salvar persona
          </button>
          <button
            className="button button-secondary"
            type="button"
            disabled={!canSave || insightState === 'loading'}
            onClick={handleGenerateInsight}
          >
            {insight ? 'Gerar novo resumo com IA' : 'Gerar resumo com IA'}
          </button>
          {hasSavedPersona && (
            <>
              <Link className="button button-glass" href="/servico/diario-simbolico#journal">
                Ir para o diário
              </Link>
              {!confirmClear && (
                <button className="button button-quiet" type="button" onClick={() => setConfirmClear(true)}>
                  Apagar persona
                </button>
              )}
            </>
          )}
        </div>

        <p className="journal-hint">
          O resumo com IA usa a persona do formulário; se houver alterações não salvas, elas são
          salvas antes do envio. Ao alterar e salvar a persona, o resumo antigo é apagado.
        </p>

        {confirmClear && (
          <div className="persona-confirm">
            <p>
              Apagar sua persona e o resumo {mode === 'account' ? 'da sua conta' : 'deste navegador'}?
              As perguntas do desafio já salvas continuam no diário.
            </p>
            <div className="journal-actions">
              <button className="button button-danger" type="button" onClick={clearPersona}>
                Sim, apagar
              </button>
              <button className="button button-quiet" type="button" onClick={() => setConfirmClear(false)}>
                Cancelar
              </button>
            </div>
          </div>
        )}
      </form>

      {insightState === 'loading' && (
        <div className="ai-loading-card ai-loading-card--compact" role="status">
          <p className="eyebrow">PROCESSANDO COM IA</p>
          <p className="ai-loading-text">
            <span className="ai-loading-spark" aria-hidden="true">✦</span>
            Lendo sua persona com cuidado...
          </p>
          <button className="button button-quiet ai-loading-cancel" type="button" onClick={cancelInsight}>
            Cancelar
          </button>
        </div>
      )}

      {insightState === 'error' && (
        <div className="ai-error-card ai-error-card--compact" role="alert">
          <p>{insightError || 'Não foi possível gerar o resumo da persona.'}</p>
          {canSave && (
            <button className="button button-secondary" type="button" onClick={handleGenerateInsight}>
              Tentar novamente
            </button>
          )}
        </div>
      )}

      {insight && insightState === 'idle' && (
        <section className="ai-reflection-card persona-insight" aria-labelledby="persona-insight-title">
          <p className="ai-header">
            <span className="ai-header-mark" aria-hidden="true">✦</span>
            <span>Resumo da sua persona por IA</span>
          </p>
          {insight.title && (
            <h2 id="persona-insight-title" className="ai-title">{insight.title}</h2>
          )}
          {insight.summary && (
            <div className="ai-reflection">
              {splitParagraphs(insight.summary).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          )}
          {insight.sections?.length > 0 && (
            <div className="persona-insight-sections">
              {insight.sections.map((section, index) => (
                <div key={`${section.label}-${index}`} className="ai-symbol persona-insight-section">
                  <span className="ai-symbol-eyebrow">{section.label}</span>
                  <p>{section.text}</p>
                </div>
              ))}
            </div>
          )}
          {insight.highlights?.length > 0 && (
            <div className="ai-action-block persona-insight-block">
              <span className="ai-block-label">O que a IA percebeu</span>
              <ul className="persona-insight-list">
                {insight.highlights.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          )}
          {insight.gentleNote && <p className="ai-opening">{insight.gentleNote}</p>}
          {insight.question && (
            <div className="ai-question-block">
              <span className="ai-block-label">Para continuar se conhecendo</span>
              <p className="ai-question">{insight.question}</p>
            </div>
          )}
        </section>
      )}
        </>
      )}

      <p className="profile-footnote">
        A IA usa sua persona como contexto para personalizar perguntas e reflexões; o resumo é uma
        leitura acolhedora, não diagnóstico nem definição de quem você é.
      </p>
    </div>
  )
}
