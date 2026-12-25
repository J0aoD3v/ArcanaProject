import assert from 'node:assert/strict'
import test from 'node:test'
import {
  JOURNAL_CHALLENGE_KEY,
  JOURNAL_PERSONA_INSIGHT_KEY,
  JOURNAL_PERSONA_KEY,
  addDaysToDateString,
  challengeDayForDate,
  challengeProgress,
  cleanPersona,
  createChallenge,
  createEntry,
  emptyPersona,
  entryDateString,
  findEntryForDate,
  guideQuestions,
  normalizeChallengeQuestions,
  normalizeJournalChallenge,
  normalizeJournalEntries,
  normalizeJournalEntry,
  normalizeJournalProfile,
  normalizeJournalReflection,
  normalizePersonaInsight,
  normalizeRecentQuestions,
  pickDailyQuestion,
  primaryFocus,
  quizQuestions,
  sortEntries,
  todayString,
  updateEntryReflection,
} from '../src/lib/journal.js'

const profile = { seeking: 'clareza', writing: 'clareza', themes: 'direcao', tone: 'clareza', rhythm: 'descanso' }
const challengeQuestions = Array.from({ length: 30 }, (_, index) => `Pergunta ${index + 1}?`)

test('chaves locais da persona, do resumo e do desafio permanecem estáveis', () => {
  assert.equal(JOURNAL_PERSONA_KEY, 'arcana:journal-persona')
  assert.equal(JOURNAL_PERSONA_INSIGHT_KEY, 'arcana:journal-persona-insight')
  assert.equal(JOURNAL_CHALLENGE_KEY, 'arcana:journal-challenge')
})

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

test('a pergunta salva no próprio dia não muda a pergunta do dia', () => {
  const question = pickDailyQuestion(profile, '2026-01-01')
  const recent = [{ date: '2026-01-01', question }]
  assert.equal(pickDailyQuestion(profile, '2026-01-01', recent), question)
})

test('quando o foco esgota, busca em outro foco antes de repetir', () => {
  const pool = guideQuestions[primaryFocus(profile)]
  const question = pickDailyQuestion(profile, '2026-01-01', pool)
  assert.ok(question)
  assert.ok(!pool.includes(question))
})

test('quando todas as perguntas-guia foram usadas, retorna null', () => {
  const allQuestions = Object.values(guideQuestions).flat()
  assert.equal(pickDailyQuestion(profile, '2026-01-01', allQuestions), null)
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

test('entrada guarda a reflexão da IA e pode ser atualizada pelo id', () => {
  const entry = createEntry({ prompt: 'Pergunta?', text: 'Resposta', now: new Date('2026-01-01T10:00:00Z') })
  assert.equal(entry.reflection, null)

  const reflection = { title: 'Título', reflection: 'Texto', question: 'E agora?' }
  const updated = updateEntryReflection([entry], entry.id, reflection)
  assert.deepEqual(updated[0].reflection, reflection)

  const other = createEntry({ text: 'Outra', now: new Date('2026-01-02T10:00:00Z') })
  const unchanged = updateEntryReflection([entry, other], entry.id, reflection)
  assert.equal(unchanged[1].reflection, null)
})

test('todayString usa ano-mês-dia sem fuso surpresa', () => {
  assert.match(todayString(new Date(2026, 0, 5)), /^2026-01-05$/)
})

test('entryDateString e findEntryForDate identificam a entrada do dia', () => {
  const entry = createEntry({ text: 'Hoje', now: new Date(2026, 4, 10, 12, 0, 0) })
  const dateString = todayString(new Date(2026, 4, 10))
  assert.equal(entryDateString(entry), dateString)
  assert.equal(findEntryForDate([entry], dateString), entry)
  assert.equal(findEntryForDate([entry], '2026-05-11'), null)
  assert.equal(findEntryForDate([], dateString), null)
})

test('emptyPersona e cleanPersona normalizam os campos completos', () => {
  const empty = emptyPersona()
  assert.deepEqual(Object.keys(empty), [
    'name',
    'gender',
    'genderExpression',
    'age',
    'mbti',
    'religionPhysical',
    'religionMental',
    'belief',
    'values',
    'personality',
    'lifeMoment',
    'interests',
    'skills',
    'neuroNotes',
    'sexualOrientation',
    'romanticOrientation',
    'neurotype',
  ])
  assert.deepEqual(empty.sexualOrientation, [])
  assert.deepEqual(empty.neurotype, [])
  assert.equal(cleanPersona(empty), null)

  const cleaned = cleanPersona({
    name: '  Ana  ',
    gender: 'Mulher trans',
    genderExpression: 'Andrógina',
    age: '28 anos',
    mbti: 'INFJ',
    religionPhysical: 'Estou fora de qualquer religião ou organização',
    religionMental: 'Só acredito no meu coração, sem organização',
    belief: 'Espírita',
    values: 'Liberdade',
    personality: 'Introspectiva',
    lifeMoment: 'Transição',
    interests: 'Jogos e música',
    skills: 'Escutar pessoas',
    neuroNotes: 'TDAH',
    sexualOrientation: ['Demissexual', 'Demissexual', '  Pansexual  ', '', 42],
    romanticOrientation: ['Demirromântico(a)', 'Arromântico(a)'],
    neurotype: ['Neurodivergente', 'TDAH'],
    extra: 'ignorado',
  })
  assert.equal(cleaned.name, 'Ana')
  assert.equal(cleaned.age, '28')
  assert.equal(cleaned.gender, 'Mulher trans')
  assert.equal(cleaned.genderExpression, 'Andrógina')
  assert.equal(cleaned.religionMental, 'Só acredito no meu coração, sem organização')
  assert.equal(cleaned.extra, undefined)
  assert.deepEqual(cleaned.sexualOrientation, ['Demissexual', 'Pansexual'])
  assert.deepEqual(cleaned.romanticOrientation, ['Demirromântico(a)', 'Arromântico(a)'])
  assert.deepEqual(cleaned.neurotype, ['Neurodivergente', 'TDAH'])
  assert.equal(cleanPersona({ name: 'x'.repeat(200) }).name.length, 80)
  assert.equal(cleanPersona({ neurotype: ['TDAH'] })?.neurotype[0], 'TDAH')
  assert.equal(cleanPersona({ neurotype: [] }), null)
})

test('normalizePersonaInsight valida o resumo da persona', () => {
  const insight = normalizePersonaInsight({
    title: '  Um olhar  ',
    summary: 'Você parece valorizar liberdade.',
    highlights: ['Curiosidade', 'Curiosidade', '', 'Cuidado com pessoas'],
    sections: [
      { label: ' Fé, crenças e valores ', text: ' Você acredita no seu coração, sem organização. ' },
      { label: 'Fé, crenças e valores', text: 'Duplicado' },
      { label: '', text: 'Sem label' },
      { label: 'Identidade e atrações', text: 'Mulher trans, pansexual.' },
    ],
    gentleNote: 'Sem pressa.',
    question: 'O que te move agora?',
  })
  assert.deepEqual(insight, {
    title: 'Um olhar',
    summary: 'Você parece valorizar liberdade.',
    highlights: ['Curiosidade', 'Cuidado com pessoas'],
    sections: [
      { label: 'Fé, crenças e valores', text: 'Você acredita no seu coração, sem organização.' },
      { label: 'Identidade e atrações', text: 'Mulher trans, pansexual.' },
    ],
    gentleNote: 'Sem pressa.',
    question: 'O que te move agora?',
  })
  assert.equal(normalizePersonaInsight(null), null)
  assert.equal(normalizePersonaInsight({ title: 'só título' }), null)
  assert.ok(normalizePersonaInsight({ highlights: ['Um ponto'] }))
  assert.equal(normalizePersonaInsight({ sections: [{ label: 'Fé', text: 'Detalhe' }] })?.sections.length, 1)
  assert.equal(normalizePersonaInsight({ summary: 'x'.repeat(5000) })?.summary.length, 4000)
})

test('normalizeChallengeQuestions exige 30 perguntas únicas e ordena por dia', () => {
  const reversed = challengeQuestions
    .map((question, index) => ({ day: index + 1, question }))
    .reverse()
  const normalized = normalizeChallengeQuestions(reversed)
  assert.equal(normalized.length, 30)
  assert.equal(normalized[0], 'Pergunta 1?')
  assert.equal(normalized[29], 'Pergunta 30?')

  const withDuplicate = [...challengeQuestions.slice(0, 29), 'Pergunta 1?']
  assert.equal(normalizeChallengeQuestions(withDuplicate), null)
  assert.equal(normalizeChallengeQuestions(challengeQuestions.slice(0, 29)), null)
  assert.equal(normalizeChallengeQuestions('não é lista'), null)
})

test('createChallenge respeita data inicial e rejeita perguntas incompletas', () => {
  const now = new Date(2026, 0, 1, 12, 0, 0)
  const challenge = createChallenge({
    title: '  Meu ciclo  ',
    questions: challengeQuestions,
    now,
  })
  assert.equal(challenge.title, 'Meu ciclo')
  assert.equal(challenge.startDate, '2026-01-01')
  assert.equal(challenge.questions.length, 30)

  const tomorrow = createChallenge({
    questions: challengeQuestions,
    startDate: '2026-01-02',
    now,
  })
  assert.equal(tomorrow.startDate, '2026-01-02')

  assert.equal(createChallenge({ questions: challengeQuestions.slice(0, 10), now }), null)
})

test('normalizeJournalProfile valida o perfil simbólico', () => {
  assert.equal(normalizeJournalProfile(null), null)
  assert.equal(normalizeJournalProfile([]), null)
  assert.deepEqual(
    normalizeJournalProfile({
      seeking: ' clareza ',
      writing: 42,
      ' themes ': 'direcao',
      '': 'ignorado',
    }),
    { seeking: 'clareza', themes: 'direcao' },
  )
  assert.equal(normalizeJournalProfile({ seeking: 'x'.repeat(100) }).seeking.length, 40)
})

test('normalizeRecentQuestions normaliza itens e evita duplicatas', () => {
  assert.deepEqual(normalizeRecentQuestions(null), [])
  assert.deepEqual(
    normalizeRecentQuestions([
      '  Pergunta   antiga?  ',
      { date: '2026-01-02', question: 'Pergunta   recente?' },
      { date: '2026-01-02', question: 'pergunta recente?' },
      { date: '2026-01-03', question: '' },
      { question: 'x'.repeat(300) },
    ]),
    [
      { date: '', question: 'Pergunta antiga?' },
      { date: '2026-01-02', question: 'Pergunta recente?' },
      { date: '', question: 'x'.repeat(240) },
    ],
  )
})

test('normalizeJournalEntry e normalizeJournalEntries validam entradas e reflexões', () => {
  const reflection = normalizeJournalReflection({
    title: '  Título  ',
    reflection: '  Texto  ',
    question: '  E agora?  ',
    symbol: { name: 'Lua', meaning: 'Ciclo' },
    tags: ['  ciclo ', '', 'ciclo'],
  })
  assert.equal(reflection.title, 'Título')
  assert.equal(reflection.reflection, 'Texto')
  assert.deepEqual(reflection.symbol, { name: 'Lua', meaning: 'Ciclo' })
  assert.deepEqual(reflection.tags, ['ciclo', 'ciclo'])
  assert.equal(normalizeJournalReflection({ title: 'Sem texto' }), null)

  const valid = normalizeJournalEntry({
    id: ' entry-1 ',
    date: '2026-01-01T10:00:00.000Z',
    prompt: '  Pergunta?  ',
    text: '  Resposta  ',
    reflection,
  })
  assert.equal(valid.id, 'entry-1')
  assert.equal(valid.prompt, 'Pergunta?')
  assert.equal(valid.text, '  Resposta  ')
  assert.equal(valid.reflection.title, 'Título')

  assert.equal(normalizeJournalEntry({ id: 'x', date: 'inválida', text: 'oi' }), null)
  assert.equal(normalizeJournalEntry({ id: 'x', date: '2026-01-01', text: '   ' }), null)
  assert.deepEqual(normalizeJournalEntries('não é lista'), [])
  assert.equal(
    normalizeJournalEntries([
      valid,
      { ...valid, text: 'duplicada' },
      { id: 'entry-2', date: '2026-01-02', text: 'Outra' },
    ]).length,
    2,
  )
})

test('normalizeJournalChallenge exige data inicial e 30 perguntas', () => {
  const challenge = normalizeJournalChallenge({
    id: ' challenge-1 ',
    title: '  Ciclo  ',
    startDate: '2026-01-01',
    createdAt: '2026-01-01T10:00:00.000Z',
    questions: challengeQuestions,
  })
  assert.equal(challenge.id, 'challenge-1')
  assert.equal(challenge.title, 'Ciclo')
  assert.equal(challenge.questions.length, 30)

  assert.equal(
    normalizeJournalChallenge({ startDate: '01/01/2026', questions: challengeQuestions }),
    null,
  )
  assert.equal(
    normalizeJournalChallenge({ startDate: '2026-01-01', questions: challengeQuestions.slice(0, 29) }),
    null,
  )
  assert.equal(normalizeJournalChallenge(null), null)
})

test('addDaysToDateString atravessa mês e ano', () => {
  assert.equal(addDaysToDateString('2026-12-31', 1), '2027-01-01')
  assert.equal(addDaysToDateString('2026-03-01', -1), '2026-02-28')
  assert.equal(addDaysToDateString('inválida', 1), null)
})

test('challengeProgress acompanha início, dias e conclusão do desafio', () => {
  const challenge = createChallenge({
    questions: challengeQuestions,
    startDate: '2026-01-01',
    now: new Date(2026, 0, 1, 12, 0, 0),
  })

  assert.deepEqual(challengeProgress(challenge, '2025-12-31'), {
    day: 0,
    total: 30,
    completed: false,
  })
  assert.equal(challengeDayForDate(challenge, '2025-12-31'), null)

  assert.deepEqual(challengeProgress(challenge, '2026-01-01'), {
    day: 1,
    total: 30,
    completed: false,
  })
  assert.deepEqual(challengeDayForDate(challenge, '2026-01-01'), {
    day: 1,
    question: 'Pergunta 1?',
  })

  assert.deepEqual(challengeProgress(challenge, '2026-01-30'), {
    day: 30,
    total: 30,
    completed: false,
  })
  assert.deepEqual(challengeDayForDate(challenge, '2026-01-30'), {
    day: 30,
    question: 'Pergunta 30?',
  })

  assert.deepEqual(challengeProgress(challenge, '2026-01-31'), {
    day: 30,
    total: 30,
    completed: true,
  })
  assert.equal(challengeDayForDate(challenge, '2026-01-31'), null)
  assert.equal(challengeProgress(null, '2026-01-01'), null)
})
