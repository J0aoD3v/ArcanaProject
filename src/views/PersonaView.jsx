'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import {
  JOURNAL_PERSONA_KEY,
  cleanPersona,
  emptyPersona,
} from '../lib/journal.js'

const GENDER_OPTIONS = [
  'Feminino',
  'Masculino',
  'Não-binário',
  'Outro',
  'Prefiro não dizer',
]

const MBTI_TYPES = [
  'ISTJ', 'ISFJ', 'INFJ', 'INTJ',
  'ISTP', 'ISFP', 'INFP', 'INTP',
  'ESTP', 'ESFP', 'ENFP', 'ENTP',
  'ESTJ', 'ESFJ', 'ENFJ', 'ENTJ',
]

export default function PersonaView() {
  const [form, setForm] = useState(emptyPersona)
  const [hasSavedPersona, setHasSavedPersona] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [confirmClear, setConfirmClear] = useState(false)

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(JOURNAL_PERSONA_KEY)
      const parsed = stored ? cleanPersona(JSON.parse(stored)) : null
      if (parsed) {
        setForm({ ...emptyPersona(), ...parsed })
        setHasSavedPersona(true)
      }
    } catch (error) {
      console.error('Não foi possível ler a persona local.', error)
    }
  }, [])

  const updateField = useCallback((field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
    setFeedback(null)
    setConfirmClear(false)
  }, [])

  const canSave = Boolean(cleanPersona(form))

  const handleSubmit = useCallback((event) => {
    event.preventDefault()
    const persona = cleanPersona(form)
    if (!persona) {
      setFeedback({ text: 'Preencha ao menos um campo para salvar sua persona.', tone: 'info' })
      return
    }
    try {
      window.localStorage.setItem(JOURNAL_PERSONA_KEY, JSON.stringify(persona))
      setForm(persona)
      setHasSavedPersona(true)
      setConfirmClear(false)
      setFeedback({
        text: 'Persona salva neste dispositivo. Agora você pode gerar o desafio de 30 dias no diário.',
        tone: 'success',
      })
    } catch (error) {
      console.error('Não foi possível salvar a persona local.', error)
      setFeedback({ text: 'Não foi possível salvar a persona neste navegador.', tone: 'info' })
    }
  }, [form])

  const clearPersona = useCallback(() => {
    try {
      window.localStorage.removeItem(JOURNAL_PERSONA_KEY)
      setForm(emptyPersona())
      setHasSavedPersona(false)
      setConfirmClear(false)
      setFeedback({ text: 'Persona apagada deste dispositivo.', tone: 'info' })
    } catch (error) {
      console.error('Não foi possível apagar a persona local.', error)
    }
  }, [])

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
          Estes traços viram a base das 30 perguntas do desafio do diário e das reflexões com IA.
          Preencha só o que fizer sentido para você.
        </p>
      </section>

      <form className="glass-panel detail-info persona-panel" onSubmit={handleSubmit}>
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
            <span>Sexo / gênero</span>
            <select
              value={form.gender}
              onChange={(event) => updateField('gender', event.target.value)}
            >
              <option value="">Prefiro não informar</option>
              {GENDER_OPTIONS.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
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

          <label className="persona-field persona-field--full">
            <span>Religião, espiritualidade ou o que você acredita</span>
            <textarea
              rows={2}
              value={form.belief}
              maxLength={400}
              placeholder="Ex.: católica, espírita, agnóstica, ateia, conectada com a natureza..."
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

        <p className="persona-privacy">
          Sua persona fica salva somente neste dispositivo. Ao gerar uma reflexão ou o desafio
          de 30 dias com IA, esses dados são enviados para processamento por IA, conforme a{' '}
          <Link href="/privacidade">Política de Privacidade</Link>.
        </p>

        {feedback && (
          <p
            className={`persona-message${feedback.tone === 'success' ? ' is-success' : ''}`}
            role="status"
          >
            {feedback.text}
          </p>
        )}

        <div className="journal-actions persona-actions">
          <button className="button button-primary" type="submit" disabled={!canSave}>
            Salvar persona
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

        {confirmClear && (
          <div className="persona-confirm">
            <p>Apagar sua persona deste dispositivo? As perguntas do desafio já salvas continuam no diário.</p>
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

      <p className="profile-footnote">
        A IA usa sua persona como contexto, não como diagnóstico nem como definição de quem você é.
      </p>
    </div>
  )
}
