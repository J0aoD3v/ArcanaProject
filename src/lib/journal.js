// Lógica do Diário simbólico: questionário de perfil, seleção da pergunta do dia, entradas e
// normalização dos dados salvos na conta (Supabase) ou no modo visitante (localStorage).

export const JOURNAL_SERVICE_ID = 'reflection-journal'
export const JOURNAL_PERSONA_KEY = 'arcana:journal-persona'
export const JOURNAL_PERSONA_INSIGHT_KEY = 'arcana:journal-persona-insight'
export const JOURNAL_PROFILE_KEY = 'arcana:journal-profile'
export const JOURNAL_ENTRIES_KEY = 'arcana:journal-entries'
export const JOURNAL_CHALLENGE_KEY = 'arcana:journal-challenge'
export const JOURNAL_RECENT_QUESTIONS_KEY = 'arcana:journal-recent-questions'
export const JOURNAL_ANONYMOUS_PREFIX = 'arcana:journal-anon:'

// Cada resposta soma um foco; o foco mais escolhido define o tom das perguntas-guia.
export const quizQuestions = [
  {
    id: 'seeking',
    prompt: 'Quando você se sente mais perdido, o que costuma buscar primeiro?',
    options: [
      { label: 'Entender o que está acontecendo', focus: 'clareza' },
      { label: 'Um jeito de desacelerar', focus: 'descanso' },
      { label: 'Um próximo passo possível', focus: 'direcao' },
      { label: 'Aceitar o que não posso mudar', focus: 'aceitacao' },
    ],
  },
  {
    id: 'writing',
    prompt: 'Como você prefere escrever?',
    options: [
      { label: 'Deixa a mão levar, sem planejar', focus: 'aceitacao' },
      { label: 'Listando ideias até clarear', focus: 'clareza' },
      { label: 'Contando o que aconteceu', focus: 'direcao' },
      { label: 'Sem pressa, poucas linhas', focus: 'descanso' },
    ],
  },
  {
    id: 'themes',
    prompt: 'Que tema aparece mais nas suas reflexões?',
    options: [
      { label: 'Relações e encontros', focus: 'clareza' },
      { label: 'Trabalho e propósito', focus: 'direcao' },
      { label: 'Cansaço e pausas', focus: 'descanso' },
      { label: 'Mudanças e ciclos', focus: 'aceitacao' },
    ],
  },
  {
    id: 'tone',
    prompt: 'Que tipo de pergunta te ajuda a pensar?',
    options: [
      { label: 'Perguntas diretas e objetivas', focus: 'clareza' },
      { label: 'Perguntas que acolhem', focus: 'descanso' },
      { label: 'Perguntas que provocam ação', focus: 'direcao' },
      { label: 'Perguntas amplas, sem resposta certa', focus: 'aceitacao' },
    ],
  },
  {
    id: 'rhythm',
    prompt: 'Quanto você pretende escrever por entrada?',
    options: [
      { label: 'Uma ou duas frases', focus: 'descanso' },
      { label: 'Um parágrafo', focus: 'clareza' },
      { label: 'O que vier, até organizar a ideia', focus: 'direcao' },
      { label: 'Depende do dia', focus: 'aceitacao' },
    ],
  },
]

export const focusLabels = {
  clareza: 'clareza',
  descanso: 'descanso',
  direcao: 'direção',
  aceitacao: 'aceitação',
}

export const guideQuestions = {
  clareza: [
    'Se você explicasse sua situação a alguém de fora, por onde começaria?',
    'O que está claro para você hoje, mesmo que o resto não esteja?',
    'Que pergunta você está evitando fazer a si mesmo?',
    'O que mudaria se você tivesse certeza de que está tudo bem escolher errado?',
    'Qual parte dessa história você conta de um jeito e outra pessoa contaria de outro?',
    'O que você já sabe sobre este tema, mas prefere não saber que sabe?',
  ],
  descanso: [
    'O que merece descansar hoje, mesmo sem estar resolvido?',
    'Que cuidado pequeno você pode se dar antes de dormir?',
    'Se não fosse preciso produzir nada hoje, o que você faria por 10 minutos?',
    'O que pesa menos quando você escreve sobre ele?',
    'Qual cansaço é do corpo e qual é da cabeça?',
    'O que seria suficiente para hoje?',
  ],
  direcao: [
    'Qual é o menor passo real que você pode dar amanhã?',
    'Se nada mudasse por um mês, o que você gostaria de ter começado?',
    'O que você está esperando para decidir?',
    'Qual opção você já escolheu, mas ainda não admitiu?',
    'O que te impede de pedir ajuda com isso?',
    'Se o próximo passo fosse fácil, qual seria?',
  ],
  aceitacao: [
    'O que você está tentando controlar que não depende de você?',
    'O que essa mudança está te ensinando, mesmo que não tenha pedido a aula?',
    'O que seria possível se você parasse de lutar contra isso hoje?',
    'Qual despedida você ainda não conseguiu escrever?',
    'O que você diria a quem está passando pela mesma coisa?',
    'O que já é diferente de um ano atrás, e você quase não notou?',
  ],
}

// Determinístico: mesma data + foco => mesma pergunta, sem aleatoriedade.
function dateSeed(dateString) {
  let hash = 0
  for (const char of dateString) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash
}

function recentUsedQuestions(recentQuestions, dateString) {
  const used = new Set()
  for (const item of Array.isArray(recentQuestions) ? recentQuestions : []) {
    if (typeof item === 'string') {
      used.add(item)
      continue
    }
    if (!item || typeof item.question !== 'string' || !item.question) continue
    // A pergunta de hoje já registrada não pode mudar a pergunta do próprio dia.
    if (dateString && item.date === dateString) continue
    used.add(item.question)
  }
  return used
}

export function pickDailyQuestion(profile, dateString, recentQuestions = []) {
  const focus = primaryFocus(profile)
  const used = recentUsedQuestions(recentQuestions, dateString)
  const primaryFresh = guideQuestions[focus].filter((question) => !used.has(question))
  let source = primaryFresh
  if (source.length === 0) {
    source = Object.keys(guideQuestions)
      .filter((key) => key !== focus)
      .flatMap((key) => guideQuestions[key])
      .filter((question) => !used.has(question))
  }
  // Sem repetição: quando todas as perguntas já foram usadas, o diário pede um desafio novo.
  if (source.length === 0) return null
  const seed = dateSeed(`${dateString}:${focus}`)
  return source[seed % source.length]
}

export function primaryFocus(profile) {
  const counts = {}
  for (const focus of Object.values(profile ?? {})) {
    counts[focus] = (counts[focus] ?? 0) + 1
  }
  let top = 'aceitacao'
  let topCount = -1
  for (const [focus, count] of Object.entries(counts)) {
    if (count > topCount) {
      top = focus
      topCount = count
    }
  }
  return top
}

export function createEntry({ prompt, text, reflection = null, now = new Date() } = {}) {
  return {
    id: `entry-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    date: now.toISOString(),
    prompt: prompt ?? '',
    text: text ?? '',
    reflection: reflection ?? null,
  }
}

export function updateEntryReflection(entries, entryId, reflection) {
  return entries.map((entry) => (
    entry.id === entryId ? { ...entry, reflection } : entry
  ))
}

export function sortEntries(entries) {
  return [...entries].sort((a, b) => b.date.localeCompare(a.date))
}

export function todayString(now = new Date()) {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function entryDateString(entry) {
  if (!entry || typeof entry.date !== 'string') return null
  const date = new Date(entry.date)
  if (Number.isNaN(date.getTime())) return null
  return todayString(date)
}

export function findEntryForDate(entries, dateString) {
  if (!Array.isArray(entries)) return null
  return entries.find((entry) => entryDateString(entry) === dateString) ?? null
}

export function addDaysToDateString(dateString, days) {
  const timestamp = parseDateString(dateString)
  if (timestamp === null || !Number.isInteger(days)) return null
  const next = new Date(timestamp + days * 86_400_000)
  const year = next.getUTCFullYear()
  const month = String(next.getUTCMonth() + 1).padStart(2, '0')
  const day = String(next.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const PERSONA_TEXT_FIELDS = {
  name: 80,
  gender: 40,
  genderExpression: 40,
  age: 3,
  mbti: 8,
  religionPhysical: 80,
  religionMental: 80,
  belief: 400,
  values: 600,
  personality: 800,
  lifeMoment: 600,
  interests: 500,
  skills: 400,
  neuroNotes: 300,
}

const PERSONA_LIST_FIELDS = {
  sexualOrientation: { maxItems: 8, maxText: 40 },
  romanticOrientation: { maxItems: 8, maxText: 40 },
  neurotype: { maxItems: 10, maxText: 50 },
}

export function emptyPersona() {
  const persona = Object.fromEntries(
    Object.keys(PERSONA_TEXT_FIELDS).map((key) => [key, '']),
  )
  for (const key of Object.keys(PERSONA_LIST_FIELDS)) {
    persona[key] = []
  }
  return persona
}

function cleanListField(raw, { maxItems, maxText }) {
  if (!Array.isArray(raw)) return []
  const seen = new Set()
  const items = []
  for (const item of raw) {
    if (typeof item !== 'string') continue
    const text = item.trim().slice(0, maxText)
    if (!text) continue
    const key = text.toLocaleLowerCase('pt-BR')
    if (seen.has(key)) continue
    seen.add(key)
    items.push(text)
    if (items.length >= maxItems) break
  }
  return items
}

export function cleanPersona(value) {
  if (!value || typeof value !== 'object') return null
  const persona = {}
  for (const [key, max] of Object.entries(PERSONA_TEXT_FIELDS)) {
    const raw = value[key]
    const text = typeof raw === 'string' ? raw : typeof raw === 'number' ? String(raw) : ''
    persona[key] = text.trim().slice(0, max)
  }
  persona.age = persona.age.replace(/\D/g, '').slice(0, 3)
  for (const [key, limits] of Object.entries(PERSONA_LIST_FIELDS)) {
    persona[key] = cleanListField(value[key], limits)
  }
  const hasText = Object.keys(PERSONA_TEXT_FIELDS).some((key) => persona[key])
  const hasList = Object.keys(PERSONA_LIST_FIELDS).some((key) => persona[key].length > 0)
  return hasText || hasList ? persona : null
}

export function normalizePersonaInsight(value) {
  if (!value || typeof value !== 'object') return null

  const title = typeof value.title === 'string' ? value.title.trim().slice(0, 90) : ''
  const summary = typeof value.summary === 'string' ? value.summary.trim().slice(0, 4000) : ''

  const rawHighlights = Array.isArray(value.highlights) ? value.highlights : []
  const seen = new Set()
  const highlights = []
  for (const item of rawHighlights) {
    if (typeof item !== 'string') continue
    const text = item.trim().slice(0, 220)
    if (!text) continue
    const key = text.toLocaleLowerCase('pt-BR')
    if (seen.has(key)) continue
    seen.add(key)
    highlights.push(text)
    if (highlights.length >= 8) break
  }

  const rawSections = Array.isArray(value.sections) ? value.sections : []
  const seenLabels = new Set()
  const sections = []
  for (const item of rawSections) {
    if (!item || typeof item !== 'object') continue
    const label = typeof item.label === 'string' ? item.label.trim().slice(0, 70) : ''
    const text = typeof item.text === 'string' ? item.text.trim().slice(0, 1200) : ''
    if (!label || !text) continue
    const key = label.toLocaleLowerCase('pt-BR')
    if (seenLabels.has(key)) continue
    seenLabels.add(key)
    sections.push({ label, text })
    if (sections.length >= 6) break
  }

  const rawGentleNote = value.gentleNote ?? value.carefulNote
  const gentleNote =
    typeof rawGentleNote === 'string' ? rawGentleNote.trim().slice(0, 500) : ''
  const rawQuestion = value.question ?? value.reflectionQuestion
  const question = typeof rawQuestion === 'string' ? rawQuestion.trim().slice(0, 300) : ''

  if (!summary && highlights.length === 0 && sections.length === 0) return null
  return { title, summary, highlights, sections, gentleNote, question }
}

function parseDateString(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? ''))
  if (!match) return null
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

export function daysBetween(startDate, endDate) {
  const start = parseDateString(startDate)
  const end = parseDateString(endDate)
  if (start === null || end === null) return null
  return Math.round((end - start) / 86_400_000)
}

function cleanJournalText(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

export function normalizeJournalProfile(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const profile = {}
  for (const [rawKey, rawFocus] of Object.entries(value).slice(0, 20)) {
    const key = rawKey.trim().slice(0, 60)
    const focus = typeof rawFocus === 'string' ? rawFocus.trim().slice(0, 40) : ''
    if (key && focus) profile[key] = focus
  }
  return Object.keys(profile).length ? profile : null
}

export function normalizeRecentQuestions(value) {
  if (!Array.isArray(value)) return []
  const seen = new Set()
  const questions = []
  for (const item of value) {
    const date = typeof item?.date === 'string' ? item.date.trim().slice(0, 10) : ''
    const rawQuestion = typeof item === 'string' ? item : item?.question
    const question =
      typeof rawQuestion === 'string'
        ? rawQuestion.replace(/\s+/g, ' ').trim().slice(0, 240)
        : ''
    if (!question) continue
    const key = `${date}|${question.toLocaleLowerCase('pt-BR')}`
    if (seen.has(key)) continue
    seen.add(key)
    questions.push({ date, question })
    if (questions.length >= 365) break
  }
  return questions
}

export function normalizeJournalReflection(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const reflection = {
    title: cleanJournalText(value.title, 90),
    opening: cleanJournalText(value.opening, 500),
    symbol: {
      name: cleanJournalText(value.symbol?.name, 60),
      meaning: cleanJournalText(value.symbol?.meaning, 500),
    },
    reflection: cleanJournalText(value.reflection, 1600),
    question: cleanJournalText(value.question, 300),
    smallAction: cleanJournalText(value.smallAction, 400),
    closing: cleanJournalText(value.closing, 400),
    tags: Array.isArray(value.tags)
      ? value.tags.map((tag) => cleanJournalText(tag, 40)).filter(Boolean).slice(0, 6)
      : [],
  }
  if (!reflection.title || !reflection.reflection || !reflection.question) return null
  return reflection
}

export function normalizeJournalEntry(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const id = cleanJournalText(value.id, 120)
  const date = cleanJournalText(value.date, 60)
  if (!id || !date || Number.isNaN(new Date(date).getTime())) return null
  const text = typeof value.text === 'string' ? value.text.slice(0, 10000) : ''
  if (!text.trim()) return null
  return {
    id,
    date,
    prompt: cleanJournalText(value.prompt, 2000),
    text,
    reflection: normalizeJournalReflection(value.reflection),
  }
}

export function normalizeJournalEntries(value) {
  if (!Array.isArray(value)) return []
  const seen = new Set()
  const entries = []
  for (const item of value) {
    const entry = normalizeJournalEntry(item)
    if (!entry || seen.has(entry.id)) continue
    seen.add(entry.id)
    entries.push(entry)
    if (entries.length >= 2000) break
  }
  return entries
}

export function normalizeJournalChallenge(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const questions = normalizeChallengeQuestions(value.questions)
  if (!questions) return null
  const startDate = typeof value.startDate === 'string' ? value.startDate.trim() : ''
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return null
  const id = cleanJournalText(value.id, 120)
  return {
    id: id || `challenge-${startDate}`,
    title: cleanJournalText(value.title, 90),
    startDate,
    createdAt: cleanJournalText(value.createdAt, 60),
    questions,
  }
}

export function normalizeChallengeQuestions(value) {
  const items = Array.isArray(value) ? value : []
  const prepared = items.map((item, index) => ({
    day: item && Number.isInteger(item.day) ? item.day : index + 1,
    order: index,
    question:
      typeof item === 'string'
        ? item
        : item && typeof item.question === 'string'
          ? item.question
          : '',
  }))
  prepared.sort((a, b) => a.day - b.day || a.order - b.order)

  const seen = new Set()
  const questions = []
  for (const item of prepared) {
    const text = item.question.replace(/\s+/g, ' ').trim().slice(0, 240)
    if (!text) continue
    const key = text.toLocaleLowerCase('pt-BR')
    if (seen.has(key)) continue
    seen.add(key)
    questions.push(text)
  }
  return questions.length === 30 ? questions : null
}

export function createChallenge({ title, questions, startDate, now = new Date() } = {}) {
  const cleanQuestions = normalizeChallengeQuestions(questions)
  if (!cleanQuestions) return null
  const cleanStartDate =
    typeof startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(startDate)
      ? startDate
      : todayString(now)
  return {
    id: `challenge-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    title: typeof title === 'string' ? title.trim().slice(0, 90) : '',
    startDate: cleanStartDate,
    createdAt: now.toISOString(),
    questions: cleanQuestions,
  }
}

export function challengeProgress(challenge, dateString) {
  if (!challenge || !Array.isArray(challenge.questions) || challenge.questions.length !== 30) {
    return null
  }
  const diff = daysBetween(challenge.startDate, dateString)
  if (diff === null) return null
  if (diff < 0) return { day: 0, total: 30, completed: false }
  if (diff > 29) return { day: 30, total: 30, completed: true }
  return { day: diff + 1, total: 30, completed: false }
}

export function challengeDayForDate(challenge, dateString) {
  const progress = challengeProgress(challenge, dateString)
  if (!progress || progress.completed || progress.day < 1) return null
  const question = challenge.questions[progress.day - 1]
  if (typeof question !== 'string' || !question) return null
  return { day: progress.day, question }
}
