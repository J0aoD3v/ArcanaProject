// Lógica do Diário simbólico: questionário de perfil, seleção da pergunta do dia e entradas.
// Tudo local: perfil e entradas vivem no localStorage deste dispositivo.

export const JOURNAL_SERVICE_ID = 'reflection-journal'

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

export function pickDailyQuestion(profile, dateString, recentQuestionIds = []) {
  const focus = primaryFocus(profile)
  const pool = guideQuestions[focus]
  // Evita repetir as usadas recentemente; se todas foram usadas, recomeça do pool inteiro.
  const fresh = pool.filter((question) => !recentQuestionIds.includes(question))
  const source = fresh.length > 0 ? fresh : pool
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

export function createEntry({ prompt, text, now = new Date() } = {}) {
  return {
    id: `entry-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    date: now.toISOString(),
    prompt: prompt ?? '',
    text: text ?? '',
  }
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
