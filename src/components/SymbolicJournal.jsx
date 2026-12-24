'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  createEntry,
  focusLabels,
  pickDailyQuestion,
  primaryFocus,
  quizQuestions,
  sortEntries,
  todayString,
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

export default function SymbolicJournal() {
  const [profile, setProfile] = useState(null)
  const [entries, setEntries] = useState([])
  const [recentQuestions, setRecentQuestions] = useState([])
  const [hydrated, setHydrated] = useState(false)
  const [editingQuiz, setEditingQuiz] = useState(false)
  const [draftAnswers, setDraftAnswers] = useState({})
  const [draftEntry, setDraftEntry] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [editId, setEditId] = useState(null)
  const [editText, setEditText] = useState('')

  useEffect(() => {
    setProfile(readStored(PROFILE_KEY, null))
    setEntries(readStored(ENTRIES_KEY, []))
    setRecentQuestions(readStored(RECENT_KEY, []))
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated) persist(ENTRIES_KEY, entries)
  }, [entries, hydrated])

  const today = todayString()
  const dailyQuestion = useMemo(
    () => (profile ? pickDailyQuestion(profile, today, recentQuestions) : null),
    [profile, today, recentQuestions],
  )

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
    if (!text || !dailyQuestion) return
    setEntries((current) => [createEntry({ prompt: dailyQuestion, text }), ...current])
    setRecentQuestions((current) => [dailyQuestion, ...current].slice(0, 5))
    persist(RECENT_KEY, [dailyQuestion, ...recentQuestions].slice(0, 5))
    setDraftEntry('')
  }, [dailyQuestion, draftEntry, recentQuestions])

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

  return (
    <section className="symbolic-journal" aria-labelledby="journal-title">
      <h3 id="journal-title">Seu diário</h3>
      <p className="journal-privacy-note">
        Suas respostas e entradas ficam somente neste dispositivo (navegador) e podem ser
        apagadas ao limpar os dados de navegação. Nada é enviado para servidores.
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

      {hasProfile && dailyQuestion && (
        <>
          <div className="glass-panel detail-info journal-today">
            <p className="eyebrow">PERGUNTA-GUIA DE HOJE · FOCO EM {focusLabels[primaryFocus(profile)].toLocaleUpperCase('pt-BR')}</p>
            <h3>{dailyQuestion}</h3>
            <textarea
              className="journal-textarea"
              rows={4}
              value={draftEntry}
              onChange={(event) => setDraftEntry(event.target.value)}
              placeholder="Escreva sem buscar uma resposta perfeita."
              aria-label="Sua entrada de hoje"
            />
            <div className="journal-actions">
              <button
                className="button button-primary"
                type="button"
                disabled={draftEntry.trim().length === 0}
                onClick={submitEntry}
              >
                Salvar entrada
              </button>
              <button className="button button-quiet" type="button" onClick={() => setEditingQuiz(true)}>
                Refazer questionário
              </button>
            </div>
          </div>

          <div className="journal-entries">
            {entries.length === 0 ? (
              <p className="journal-empty">Ainda não há entradas. A primeira pode ser uma frase só.</p>
            ) : (
              sortEntries(entries).map((entry) => (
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
                      <div className="journal-actions">
                        <button className="button button-glass" type="button" onClick={() => startEdit(entry)}>
                          Editar
                        </button>
                        <button className="button button-danger-outline" type="button" onClick={() => setDeletingId(entry.id)}>
                          Excluir
                        </button>
                      </div>
                    </>
                  )}
                </article>
              ))
            )}
          </div>
        </>
      )}
    </section>
  )
}