'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  JOURNAL_CHALLENGE_KEY,
  JOURNAL_PERSONA_KEY,
  addDaysToDateString,
  challengeDayForDate,
  challengeProgress,
  cleanPersona,
  createChallenge,
  createEntry,
  findEntryForDate,
  focusLabels,
  pickDailyQuestion,
  primaryFocus,
  quizQuestions,
  sortEntries,
  todayString,
  updateEntryReflection,
} from '../lib/journal.js'

const PROFILE_KEY = 'arcana:journal-profile'
const ENTRIES_KEY = 'arcana:journal-entries'
const RECENT_KEY = 'arcana:journal-recent-questions'

function readStored(key, fallback) {
  try {
    const stored = window.localStorage.getItem(key)
    return stored === null ? fallback : JSON.parse(stored)
  } catch (error) {
    console.error(`Não foi possível ler o diário local "${key}".`, error)
    return fallback
  }
}

function persist(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`Não foi possível salvar o diário local "${key}".`, error)
  }
}

function splitParagraphs(text) {
  if (typeof text !== 'string') return []
  return text
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

function normalizeRecentQuestions(value) {
  if (!Array.isArray(value)) return []
  return value
    .map((item) => {
      if (typeof item === 'string') return { date: '', question: item }
      if (!item || typeof item.question !== 'string') return null
      return {
        date: typeof item.date === 'string' ? item.date : '',
        question: item.question,
      }
    })
    .filter((item) => item && item.question)
}

function ReflectionContent({ reflection }) {
  return (
    <div className="ai-reflection-card">
      <p className="ai-header">
        <span className="ai-header-mark" aria-hidden="true">✦</span>
        <span>Reflexão assistida por IA</span>
      </p>
      {reflection.title && <h4 className="ai-title">{reflection.title}</h4>}
      {reflection.opening && <blockquote className="ai-opening">{reflection.opening}</blockquote>}
      {(reflection.symbol?.name || reflection.symbol?.meaning) && (
        <div className="ai-symbol">
          <span className="ai-symbol-eyebrow">Símbolo</span>
          {reflection.symbol?.name && <strong>{reflection.symbol.name}</strong>}
          {reflection.symbol?.meaning && <small>{reflection.symbol.meaning}</small>}
        </div>
      )}
      <div className="ai-reflection">
        {splitParagraphs(reflection.reflection).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      {reflection.question && (
        <div className="ai-question-block">
          <span className="ai-block-label">Para continuar</span>
          <p className="ai-question">{reflection.question}</p>
        </div>
      )}
      {reflection.smallAction && (
        <div className="ai-action-block">
          <span className="ai-block-label">Pequeno gesto para hoje</span>
          <p className="ai-action">{reflection.smallAction}</p>
        </div>
      )}
      {reflection.closing && <p className="ai-closing">{reflection.closing}</p>}
      {reflection.tags?.length > 0 && (
        <div className="ai-tags">
          {reflection.tags.map((tag) => (
            <span key={tag} className="tag-chip">{tag}</span>
          ))}
        </div>
      )}
    </div>
  )
}

export default function SymbolicJournal() {
  const [profile, setProfile] = useState(null)
  const [persona, setPersona] = useState(null)
  const [entries, setEntries] = useState([])
  const [recentQuestions, setRecentQuestions] = useState([])
  const [challenge, setChallenge] = useState(null)
  const [hydrated, setHydrated] = useState(false)
  const [editingQuiz, setEditingQuiz] = useState(false)
  const [draftAnswers, setDraftAnswers] = useState({})
  const [draftEntry, setDraftEntry] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [editId, setEditId] = useState(null)
  const [editText, setEditText] = useState('')
  const [aiState, setAiState] = useState('idle')
  const [aiEntryId, setAiEntryId] = useState(null)
  const [errorMessage, setErrorMessage] = useState(null)
  const [challengeState, setChallengeState] = useState('idle')
  const [challengeError, setChallengeError] = useState(null)
  const [confirmResetChallenge, setConfirmResetChallenge] = useState(false)
  const inFlightRef = useRef(false)
  const abortRef = useRef(null)
  const requestIdRef = useRef(0)
  const challengeInFlightRef = useRef(false)
  const challengeAbortRef = useRef(null)
  const challengeRequestIdRef = useRef(0)

  useEffect(() => {
    const storedProfile = readStored(PROFILE_KEY, null)
    const storedEntries = readStored(ENTRIES_KEY, [])
    const storedChallenge = readStored(JOURNAL_CHALLENGE_KEY, null)

    setProfile(storedProfile && typeof storedProfile === 'object' ? storedProfile : null)
    setPersona(cleanPersona(readStored(JOURNAL_PERSONA_KEY, null)))
    setEntries(Array.isArray(storedEntries) ? storedEntries : [])
    setRecentQuestions(normalizeRecentQuestions(readStored(RECENT_KEY, [])))
    setChallenge(storedChallenge && Array.isArray(storedChallenge.questions) ? storedChallenge : null)
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated) persist(ENTRIES_KEY, entries)
  }, [entries, hydrated])

  useEffect(() => {
    if (hydrated) persist(RECENT_KEY, recentQuestions)
  }, [recentQuestions, hydrated])

  useEffect(() => {
    if (!hydrated) return
    if (challenge) {
      persist(JOURNAL_CHALLENGE_KEY, challenge)
      return
    }
    try {
      window.localStorage.removeItem(JOURNAL_CHALLENGE_KEY)
    } catch (error) {
      console.error('Não foi possível limpar o desafio local.', error)
    }
  }, [challenge, hydrated])

  const today = todayString()
  const todayEntry = useMemo(() => findEntryForDate(entries, today), [entries, today])
  const challengeToday = useMemo(
    () => challengeDayForDate(challenge, today),
    [challenge, today],
  )
  const progress = useMemo(
    () => challengeProgress(challenge, today),
    [challenge, today],
  )
  const dailyQuestion = useMemo(() => {
    if (!profile) return null
    if (todayEntry) return todayEntry.prompt
    if (challengeToday) return challengeToday.question
    // Perguntas do desafio não podem voltar nas perguntas livres.
    const challengeQuestions = (challenge?.questions ?? []).map((question) => ({
      date: '',
      question,
    }))
    return pickDailyQuestion(profile, today, [...recentQuestions, ...challengeQuestions])
  }, [profile, todayEntry, challengeToday, challenge, today, recentQuestions])

  const busy = aiState === 'loading' || challengeState === 'loading'

  const recordQuestionUsed = useCallback((question) => {
    if (!question) return
    setRecentQuestions((current) => [
      { date: today, question },
      ...current.filter((item) => !(item.question === question && item.date === today)),
    ].slice(0, 365))
  }, [today])

  const saveProfile = useCallback((answers) => {
    setProfile(answers)
    persist(PROFILE_KEY, answers)
    // Perfil novo => limpa histórico de perguntas recentes.
    setRecentQuestions([])
    persist(RECENT_KEY, [])
  }, [])

  const answerQuiz = useCallback((questionId, focus) => {
    setDraftAnswers((current) => ({ ...current, [questionId]: focus }))
  }, [])

  const finishQuiz = useCallback(() => {
    saveProfile(draftAnswers)
    setEditingQuiz(false)
    setDraftAnswers({})
  }, [draftAnswers, saveProfile])

  const submitEntry = useCallback(() => {
    const text = draftEntry.trim()
    if (!text || !dailyQuestion || todayEntry) return
    const entry = createEntry({ prompt: dailyQuestion, text })
    setEntries((current) => [entry, ...current])
    recordQuestionUsed(dailyQuestion)
    setDraftEntry('')
  }, [dailyQuestion, draftEntry, recordQuestionUsed, todayEntry])

  const gerarReflexaoParaEntrada = useCallback(async (entry) => {
    if (!profile || !entry || inFlightRef.current || challengeInFlightRef.current) return

    const requestId = ++requestIdRef.current
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 50_000)
    inFlightRef.current = true
    abortRef.current = controller
    setAiEntryId(entry.id)
    setAiState('loading')
    setErrorMessage(null)

    try {
      const cleanedPersona = cleanPersona(persona)
      const response = await fetch('/api/diario/reflexao', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consent: true,
          profile: {
            focus: profile.focus,
            tone: profile.tone || 'acolhedor e direto',
            symbols: ['lua', 'caminho', 'chave'],
            rhythm: profile.rhythm || 'reflexões curtas',
          },
          persona: cleanedPersona,
          entry: {
            question: entry.prompt,
            mood: 'refletindo',
            text: entry.text,
          },
          recentThemes: [],
        }),
        signal: controller.signal,
      })

      let data = null
      try {
        data = await response.json()
      } catch {
        data = null
      }

      if (requestId !== requestIdRef.current) return

      if (!response.ok) {
        setErrorMessage(data?.error || 'Não foi possível gerar a reflexão.')
        setAiState('error')
        return
      }

      if (data?.error) {
        setErrorMessage(data.error)
        setAiState('error')
        return
      }

      if (!data?.reflection || typeof data.reflection !== 'object') {
        setErrorMessage('A IA respondeu num formato inesperado. Tenta gerar novamente.')
        setAiState('error')
        return
      }

      setEntries((current) => updateEntryReflection(current, entry.id, data.reflection))
      setAiState('idle')
      setAiEntryId(null)
    } catch (err) {
      if (requestId !== requestIdRef.current) return

      const timedOut = err?.name === 'AbortError'
      console.error('Erro ao gerar reflexão:', err?.name || 'desconhecido')
      setErrorMessage(
        timedOut
          ? 'A IA demorou demais para responder. Tenta novamente.'
          : 'A IA está indisponível agora. Tuas anotações continuam salvas neste dispositivo.',
      )
      setAiState('error')
    } finally {
      clearTimeout(timeoutId)
      if (requestId === requestIdRef.current) {
        abortRef.current = null
        inFlightRef.current = false
      }
    }
  }, [persona, profile])

  const gerarReflexao = useCallback(() => {
    const text = draftEntry.trim()
    if (!profile || !dailyQuestion || !text || todayEntry || inFlightRef.current || challengeInFlightRef.current) return
    const entry = createEntry({ prompt: dailyQuestion, text })
    setEntries((current) => [entry, ...current])
    recordQuestionUsed(dailyQuestion)
    setDraftEntry('')
    gerarReflexaoParaEntrada(entry)
  }, [dailyQuestion, draftEntry, gerarReflexaoParaEntrada, profile, recordQuestionUsed, todayEntry])

  const cancelarReflexao = useCallback(() => {
    requestIdRef.current += 1
    abortRef.current?.abort()
    abortRef.current = null
    inFlightRef.current = false
    setAiState('idle')
    setAiEntryId(null)
    setErrorMessage(null)
  }, [])

  const gerarDesafio = useCallback(async () => {
    const cleanedPersona = cleanPersona(persona)
    if (
      !cleanedPersona ||
      !profile ||
      challengeInFlightRef.current ||
      inFlightRef.current
    ) return

    const requestId = ++challengeRequestIdRef.current
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 50_000)
    challengeInFlightRef.current = true
    challengeAbortRef.current = controller
    setChallengeState('loading')
    setChallengeError(null)

    try {
      const usedQuestions = [
        ...(challenge?.questions ?? []),
        ...entries.map((entry) => entry.prompt),
        ...recentQuestions.map((item) => item?.question),
      ]
        .map((question) => (typeof question === 'string' ? question.trim() : ''))
        .filter(Boolean)
        .filter((question, index, list) => list.indexOf(question) === index)
        .slice(0, 80)

      const response = await fetch('/api/diario/desafio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consent: true,
          persona: cleanedPersona,
          profile: {
            focus: profile.focus,
            tone: profile.tone || 'acolhedor e direto',
            rhythm: profile.rhythm || 'reflexões curtas',
          },
          usedQuestions,
        }),
        signal: controller.signal,
      })

      let data = null
      try {
        data = await response.json()
      } catch {
        data = null
      }

      if (requestId !== challengeRequestIdRef.current) return

      if (!response.ok) {
        setChallengeError(data?.error || 'Não foi possível gerar o desafio de 30 dias.')
        setChallengeState('error')
        return
      }

      if (data?.error) {
        setChallengeError(data.error)
        setChallengeState('error')
        return
      }

      const created = createChallenge({
        title: data?.challenge?.title,
        questions: data?.challenge?.questions,
        startDate: todayEntry ? addDaysToDateString(today, 1) : today,
      })

      if (!created) {
        setChallengeError('A IA não gerou as 30 perguntas completas. Tenta gerar novamente.')
        setChallengeState('error')
        return
      }

      setChallenge(created)
      setChallengeState('idle')
    } catch (err) {
      if (requestId !== challengeRequestIdRef.current) return

      const timedOut = err?.name === 'AbortError'
      console.error('Erro ao gerar desafio:', err?.name || 'desconhecido')
      setChallengeError(
        timedOut
          ? 'A IA demorou demais para montar o desafio. Tenta novamente.'
          : 'A IA está indisponível agora. Tenta novamente em instantes.',
      )
      setChallengeState('error')
    } finally {
      clearTimeout(timeoutId)
      if (requestId === challengeRequestIdRef.current) {
        challengeAbortRef.current = null
        challengeInFlightRef.current = false
      }
    }
  }, [challenge, entries, persona, profile, recentQuestions, today, todayEntry])

  const cancelarDesafio = useCallback(() => {
    challengeRequestIdRef.current += 1
    challengeAbortRef.current?.abort()
    challengeAbortRef.current = null
    challengeInFlightRef.current = false
    setChallengeState('idle')
    setChallengeError(null)
  }, [])

  const resetChallenge = useCallback(() => {
    cancelarDesafio()
    setChallenge(null)
    setConfirmResetChallenge(false)
  }, [cancelarDesafio])

  const confirmDelete = useCallback(() => {
    if (!deletingId) return
    setEntries((current) => current.filter((entry) => entry.id !== deletingId))
    setDeletingId(null)
  }, [deletingId])

  const saveEdit = useCallback(() => {
    const text = editText.trim()
    if (!editId || !text) return
    setEntries((current) =>
      current.map((entry) => (entry.id === editId ? { ...entry, text } : entry)),
    )
    setEditId(null)
    setEditText('')
  }, [editId, editText])

  const startEdit = useCallback((entry) => {
    setEditId(entry.id)
    setEditText(entry.text)
  }, [])

  const hasProfile = hydrated && profile !== null && !editingQuiz
  const challengeCompleted = Boolean(progress?.completed)
  const startsTomorrow = Boolean(progress && progress.day === 0 && !challengeCompleted)
  const canGenerateChallenge = !challenge || challengeCompleted
  const progressPercent = progress ? Math.min(100, Math.round((progress.day / 30) * 100)) : 0

  return (
    <section className="symbolic-journal" aria-labelledby="journal-title">
      <div className="journal-heading">
        <h3 id="journal-title">Seu diário</h3>
        <Link className="text-link" href="/persona">
          {persona ? 'Editar persona' : 'Criar persona'} <span aria-hidden="true">↗</span>
        </Link>
      </div>
      <p className="journal-privacy-note">
        Suas respostas, sua persona e as reflexões ficam salvas somente neste dispositivo
        (navegador) e podem ser apagadas ao limpar os dados de navegação. Ao clicar em
        &quot;Gerar reflexão com IA&quot; ou &quot;Gerar desafio de 30 dias&quot;, a anotação,
        o perfil simbólico e a persona são enviados para processamento por IA, conforme nossa
        política de privacidade.
      </p>

      {(!hasProfile || editingQuiz) && (
        <div className="glass-panel detail-info journal-quiz">
          <p className="eyebrow">ANTES DE COMEÇAR</p>
          <h3>{editingQuiz ? 'Refazer o questionário' : 'Um questionário rápido'}</h3>
          <p className="journal-quiz-intro">
            Cinco perguntas curtas para escolher perguntas-guia com o seu tom. Não há resposta
            certa; depois você pode refazer quando quiser.
          </p>
          <ol className="step-list journal-question-list">
            {quizQuestions.map((question) => (
              <li key={question.id}>
                <span>{`0${quizQuestions.indexOf(question) + 1}`}</span>
                <div className="journal-question-body">
                  <p className="journal-question-prompt">{question.prompt}</p>
                  <div className="journal-options">
                    {question.options.map((option) => (
                      <button
                        key={option.label}
                        type="button"
                        className={`button button-glass journal-option${draftAnswers[question.id] === option.focus ? ' is-selected' : ''}`}
                        aria-pressed={draftAnswers[question.id] === option.focus}
                        onClick={() => answerQuiz(question.id, option.focus)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <div className="journal-quiz-actions">
            {editingQuiz && (
              <button className="button button-quiet" type="button" onClick={() => { setEditingQuiz(false); setDraftAnswers({}) }}>
                Cancelar
              </button>
            )}
            <button
              className="button button-primary"
              type="button"
              disabled={Object.keys(draftAnswers).length < quizQuestions.length}
              onClick={finishQuiz}
            >
              Salvar meu perfil simbólico
            </button>
          </div>
        </div>
      )}

      {hasProfile && (
        <>
          <div className="glass-panel detail-info journal-challenge">
            <p className="eyebrow">DESAFIO DE 30 DIAS</p>
            {!challenge ? (
              <>
                <h3>Uma pergunta por dia, feita para você</h3>
                <p className="journal-challenge-copy">
                  {persona
                    ? 'Sua persona está salva. A IA usa suas características como base para criar 30 perguntas únicas, uma para cada dia.'
                    : 'Crie sua persona com suas características. A IA usa essa persona como base para criar 30 perguntas únicas, uma para cada dia.'}
                </p>
              </>
            ) : (
              <>
                <div className="journal-challenge-top">
                  <div>
                    <h3>{challenge.title || 'Seu desafio de 30 dias'}</h3>
                    <p className="journal-challenge-copy">
                      {challengeCompleted
                        ? 'Você concluiu os 30 dias. Pode começar um novo ciclo com 30 perguntas novas.'
                        : startsTomorrow
                          ? 'Seu desafio começa amanhã. Uma pergunta nova por dia, sem repetir.'
                          : `Dia ${progress?.day ?? 1} de 30 · uma pergunta nova por dia, sem repetir.`}
                    </p>
                  </div>
                  <span className="journal-challenge-count">
                    {challengeCompleted ? '30/30' : startsTomorrow ? '0/30' : `${progress?.day ?? 1}/30`}
                  </span>
                </div>
                <div
                  className="journal-progress"
                  role="progressbar"
                  aria-label="Progresso do desafio de 30 dias"
                  aria-valuemin={0}
                  aria-valuemax={30}
                  aria-valuenow={progress?.day ?? 0}
                >
                  <span style={{ width: `${progressPercent}%` }} />
                </div>
                {!challengeCompleted && (
                  <p className="journal-hint">
                    {startsTomorrow
                      ? 'A primeira pergunta do desafio aparece amanhã.'
                      : 'A próxima pergunta aparece automaticamente amanhã.'}
                  </p>
                )}
              </>
            )}

            {!challengeCompleted && challenge && !confirmResetChallenge && (
              <div className="journal-actions">
                <button
                  className="button button-danger-outline"
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmResetChallenge(true)}
                >
                  Recomeçar desafio
                </button>
              </div>
            )}

            {!challengeCompleted && challenge && confirmResetChallenge && (
              <div className="journal-confirm">
                <p>
                  Recomeçar o desafio? As 30 perguntas atuais e o progresso serão apagados deste
                  dispositivo. Suas entradas do diário e sua persona continuam salvas; depois
                  você pode gerar um novo desafio com a persona atualizada.
                </p>
                <div className="journal-actions">
                  <button className="button button-danger" type="button" onClick={resetChallenge}>
                    Sim, recomeçar
                  </button>
                  <button
                    className="button button-quiet"
                    type="button"
                    onClick={() => setConfirmResetChallenge(false)}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            {challengeState === 'loading' && (
              <div className="ai-loading-card ai-loading-card--compact" role="status">
                <p className="eyebrow">Processando com IA</p>
                <p className="ai-loading-text">
                  <span className="ai-loading-spark" aria-hidden="true">✦</span>
                  Montando 30 perguntas para você...
                </p>
                <button className="button button-quiet ai-loading-cancel" type="button" onClick={cancelarDesafio}>
                  Cancelar
                </button>
              </div>
            )}

            {challengeState === 'error' && (
              <div className="ai-error-card ai-error-card--compact" role="alert">
                <p>{challengeError || 'Não foi possível gerar o desafio de 30 dias.'}</p>
              </div>
            )}

            {canGenerateChallenge && challengeState !== 'loading' && (
              <div className="journal-actions">
                {persona ? (
                  <>
                    <button
                      className="button button-primary"
                      type="button"
                      disabled={busy || draftEntry.trim().length > 0}
                      onClick={gerarDesafio}
                    >
                      {challengeState === 'error'
                        ? 'Tentar novamente'
                        : challengeCompleted
                          ? 'Gerar novo desafio de 30 dias'
                          : 'Gerar desafio de 30 dias'}
                    </button>
                    <Link className="button button-glass" href="/persona">Editar persona</Link>
                  </>
                ) : (
                  <Link className="button button-primary" href="/persona">Criar minha persona</Link>
                )}
              </div>
            )}

            {persona && canGenerateChallenge && draftEntry.trim().length > 0 && (
              <p className="journal-hint">
                Salve ou limpe sua anotação acima antes de gerar o desafio.
              </p>
            )}
            {persona && canGenerateChallenge && todayEntry && challengeState !== 'loading' && (
              <p className="journal-hint">
                Como sua entrada de hoje já foi salva, o desafio começa amanhã.
              </p>
            )}
          </div>

          {todayEntry ? (
            <div className="glass-panel detail-info journal-today journal-today--done">
              <p className="eyebrow">ENTRADA DE HOJE</p>
              <h3>{todayEntry.prompt}</h3>
              <p className="journal-challenge-copy">
                Você já registrou sua entrada de hoje. Pode editá-la ou excluí-la na lista
                abaixo; uma nova entrada aparece amanhã.
              </p>
            </div>
          ) : dailyQuestion ? (
            <div className="glass-panel detail-info journal-today">
              <p className="eyebrow">
                {challengeToday
                  ? `DESAFIO · DIA ${challengeToday.day} DE 30`
                  : `PERGUNTA-GUIA DE HOJE · FOCO EM ${focusLabels[primaryFocus(profile)].toLocaleUpperCase('pt-BR')}`}
              </p>
              <h3>{dailyQuestion}</h3>
              <textarea
                className="journal-textarea"
                rows={4}
                value={draftEntry}
                onChange={(event) => setDraftEntry(event.target.value)}
                placeholder="Escreva sem buscar uma resposta perfeita."
                aria-label="Sua entrada de hoje"
                disabled={aiState === 'loading'}
              />
              <div className="journal-actions">
                <button
                  className="button button-primary"
                  type="button"
                  disabled={draftEntry.trim().length === 0 || aiState === 'loading'}
                  onClick={submitEntry}
                >
                  Salvar entrada
                </button>
                <button
                  className="button button-secondary"
                  type="button"
                  disabled={!draftEntry.trim() || busy}
                  onClick={gerarReflexao}
                >
                  Gerar reflexão com IA
                </button>
              </div>
              <p className="journal-hint">
                Uma entrada por dia. A resposta e a reflexão gerada por IA ficam salvas juntas no
                seu diário.
              </p>
            </div>
          ) : (
            <div className="glass-panel detail-info journal-today journal-exhausted">
              <p className="eyebrow">PERGUNTAS DO DIA</p>
              <h3>Você já respondeu todas as perguntas livres deste perfil.</h3>
              <p className="journal-challenge-copy">
                Gere um desafio de 30 dias com IA para receber 30 perguntas novas, uma por dia.
              </p>
            </div>
          )}

          <div className="journal-entries">
            {entries.length === 0 ? (
              <p className="journal-empty">Ainda não há entradas. A primeira pode ser uma frase só.</p>
            ) : (
              sortEntries(entries).map((entry) => {
                const entryBusy = aiState === 'loading' && aiEntryId === entry.id
                const entryError = aiState === 'error' && aiEntryId === entry.id
                return (
                  <article key={entry.id} className="glass-panel detail-info journal-entry">
                    <p className="eyebrow">{new Date(entry.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                    {editId === entry.id ? (
                      <>
                        <p className="journal-entry-prompt">{entry.prompt}</p>
                        <textarea
                          className="journal-textarea"
                          rows={4}
                          value={editText}
                          onChange={(event) => setEditText(event.target.value)}
                          aria-label="Editar entrada"
                        />
                        <div className="journal-actions">
                          <button className="button button-primary" type="button" disabled={editText.trim().length === 0} onClick={saveEdit}>
                            Salvar alterações
                          </button>
                          <button className="button button-quiet" type="button" onClick={() => setEditId(null)}>
                            Cancelar
                          </button>
                        </div>
                      </>
                    ) : deletingId === entry.id ? (
                      <>
                        <p>Excluir esta entrada? Ela sairá deste dispositivo e não poderá ser recuperada.</p>
                        <div className="journal-actions">
                          <button className="button button-danger" type="button" onClick={confirmDelete}>
                            Sim, excluir
                          </button>
                          <button className="button button-quiet" type="button" onClick={() => setDeletingId(null)}>
                            Cancelar
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="journal-entry-prompt">{entry.prompt}</p>
                        <p className="journal-entry-text">{entry.text}</p>
                        {entry.reflection && <ReflectionContent reflection={entry.reflection} />}
                        {!entry.reflection && entryBusy && (
                          <div className="ai-loading-card ai-loading-card--compact" role="status">
                            <p className="eyebrow">Processando com IA</p>
                            <p className="ai-loading-text">
                              <span className="ai-loading-spark" aria-hidden="true">✦</span>
                              Lendo teus símbolos...
                            </p>
                            <button className="button button-quiet ai-loading-cancel" type="button" onClick={cancelarReflexao}>
                              Cancelar
                            </button>
                          </div>
                        )}
                        {!entry.reflection && entryError && (
                          <div className="ai-error-card ai-error-card--compact" role="alert">
                            <p>{errorMessage || 'Não foi possível gerar a reflexão.'}</p>
                            <button
                              className="button button-secondary"
                              type="button"
                              onClick={() => gerarReflexaoParaEntrada(entry)}
                            >
                              Tentar novamente
                            </button>
                          </div>
                        )}
                        <div className="journal-actions">
                          <button
                            className="button button-glass"
                            type="button"
                            disabled={entryBusy}
                            onClick={() => startEdit(entry)}
                          >
                            Editar
                          </button>
                          <button
                            className="button button-danger-outline"
                            type="button"
                            disabled={entryBusy}
                            onClick={() => setDeletingId(entry.id)}
                          >
                            Excluir
                          </button>
                          {!entry.reflection && (
                            <button
                              className="button button-secondary"
                              type="button"
                              disabled={busy}
                              onClick={() => gerarReflexaoParaEntrada(entry)}
                            >
                              Gerar reflexão com IA
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </article>
                )
              })
            )}
          </div>
        </>
      )}
    </section>
  )
}
