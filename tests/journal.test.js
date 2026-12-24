import assert from 'node:assert/strict'
import test from 'node:test'
import {
  createEntry,
  guideQuestions,
  pickDailyQuestion,
  primaryFocus,
  quizQuestions,
  sortEntries,
  todayString,
} from '../src/lib/journal.js'

const profile = { seeking: 'clareza', writing: 'clareza', themes: 'direcao', tone: 'clareza', rhythm: 'descanso' }

test('primaryFocus escolhe o foco mais respondido', () => {
  assert.equal(primaryFocus(profile), 'clareza')
  assert.equal(primaryFocus(null), 'aceitacao')
})

test('pergunta do dia é estável para a mesma data e perfil', () => {
  const first = pickDailyQuestion(profile, '2026-01-01')
  const second = pickDailyQuestion(profile, '2026-01-01')
  assert.equal(first, second)
  assert.ok(guideQuestions.clareza.includes(first))
})

test('pergunta do dia evita as recentes quando possível', () => {
  const pool = guideQuestions[primaryFocus(profile)]
  const recent = pool.slice(0, pool.length - 1)
  const question = pickDailyQuestion(profile, '2026-01-01', recent)
  assert.ok(!recent.includes(question))
})

test('quando todas foram recentes, reaproveita o pool inteiro', () => {
  const pool = guideQuestions[primaryFocus(profile)]
  const question = pickDailyQuestion(profile, '2026-01-01', pool)
  assert.ok(pool.includes(question))
})

test('questionário e pools de perguntas têm estrutura coerente', () => {
  assert.equal(quizQuestions.length, 5)
  for (const focus of Object.keys(guideQuestions)) {
    assert.ok(guideQuestions[focus].length > 0)
  }
})

test('entradas são ordenadas da mais recente para a mais antiga', () => {
  const entries = [
    createEntry({ text: 'antiga', now: new Date('2026-01-01T10:00:00Z') }),
    createEntry({ text: 'nova', now: new Date('2026-01-02T10:00:00Z') }),
  ]
  assert.deepEqual(sortEntries(entries).map((entry) => entry.text), ['nova', 'antiga'])
})

test('todayString usa ano-mês-dia sem fuso surpresa', () => {
  assert.match(todayString(new Date(2026, 0, 5)), /^2026-01-05$/)
})
