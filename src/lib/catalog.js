export const categories = [
  { slug: 'tarot', title: 'Tarô', symbol: '✦', tone: 'blue' },
  { slug: 'astrologia', title: 'Astrologia', symbol: '☼', tone: 'cyan' },
  { slug: 'oraculos', title: 'Oráculos', symbol: '☾', tone: 'violet' },
  { slug: 'numerologia', title: 'Numerologia', symbol: '∞', tone: 'mint' },
  { slug: 'reflexao', title: 'Reflexão', symbol: '◌', tone: 'aqua' },
]

export const services = [
  {
    id: 'tarot-three-cards',
    slug: 'tiragem-tres-cartas',
    title: 'Tiragem de três cartas',
    subtitle: 'Três perspectivas para uma pergunta',
    description:
      'Uma experiência simbólica para olhar contexto, momento atual e possibilidades com mais clareza.',
    category: 'tarot',
    symbol: '✦',
    tone: 'blue',
    tags: ['iniciante', 'reflexão', 'cartas'],
    duration: '5 a 10 min',
    status: 'available',
    featured: true,
    steps: ['Escolha um tema para refletir', 'Revele três perspectivas', 'Explore perguntas para continuar pensando'],
    needs: ['Uma pergunta ou tema, se quiser compartilhar', 'Nenhum dado pessoal é necessário'],
  },
  {
    id: 'daily-card',
    slug: 'carta-do-dia',
    title: 'Carta do dia',
    subtitle: 'Um símbolo para acompanhar seu dia',
    description:
      'Uma pausa breve para observar uma ideia, um sentimento ou uma possibilidade no seu cotidiano.',
    category: 'tarot',
    symbol: '☀',
    tone: 'cyan',
    tags: ['iniciante', 'diário', 'cartas'],
    duration: '2 min',
    status: 'available',
    steps: ['Escolha um momento de pausa', 'Revele um símbolo', 'Anote o que ele desperta em você'],
    needs: ['Somente sua curiosidade'],
  },
  {
    id: 'celtic-cross',
    slug: 'cruz-celta',
    title: 'Cruz Celta',
    subtitle: 'Uma leitura ampla por diferentes ângulos',
    description:
      'Conheça uma das estruturas clássicas do tarô e os temas que cada posição pode representar.',
    category: 'tarot',
    symbol: '✧',
    tone: 'violet',
    tags: ['tarô', 'avançado', 'cartas'],
    duration: '15 min',
    status: 'coming-soon',
    steps: ['Conheça as posições da tiragem', 'Observe a relação entre os símbolos', 'Registre sua própria interpretação'],
    needs: ['Uma questão para contemplar, opcional'],
  },
  {
    id: 'natal-chart',
    slug: 'mapa-natal',
    title: 'Mapa natal',
    subtitle: 'Um retrato simbólico do céu de nascimento',
    description:
      'Entenda os principais elementos de um mapa natal e como a astrologia os interpreta simbolicamente.',
    category: 'astrologia',
    symbol: '☼',
    tone: 'aqua',
    tags: ['astrologia', 'mapa', 'iniciante'],
    duration: '10 min',
    status: 'coming-soon',
    steps: ['Conheça Sol, Lua e Ascendente', 'Veja como os elementos se organizam', 'Use os temas como convite à reflexão'],
    needs: ['Data, horário e local de nascimento serão necessários na versão futura'],
  },
  {
    id: 'moon-cycles',
    slug: 'ciclos-da-lua',
    title: 'Ciclos da Lua',
    subtitle: 'Acompanhe os ritmos lunares',
    description:
      'Uma introdução visual às fases da Lua e às associações culturais que acompanham cada ciclo.',
    category: 'astrologia',
    symbol: '☾',
    tone: 'blue',
    tags: ['lua', 'ciclos', 'iniciante'],
    duration: '5 min',
    status: 'coming-soon',
    steps: ['Explore as fases lunares', 'Leia seus significados simbólicos', 'Escolha uma intenção para observar'],
    needs: ['Nenhum dado pessoal'],
  },
  {
    id: 'lenormand-three',
    slug: 'lenormand-tres-cartas',
    title: 'Lenormand: três cartas',
    subtitle: 'Símbolos que formam uma pequena história',
    description:
      'Uma apresentação do baralho Lenormand e de como imagens podem ganhar sentido quando combinadas.',
    category: 'oraculos',
    symbol: '◇',
    tone: 'mint',
    tags: ['lenormand', 'oráculo', 'iniciante'],
    duration: '5 min',
    status: 'coming-soon',
    steps: ['Conheça três símbolos', 'Observe as combinações possíveis', 'Construa sua leitura com curiosidade'],
    needs: ['Uma pergunta opcional'],
  },
  {
    id: 'symbolic-oracle',
    slug: 'oraculo-simbolico',
    title: 'Oráculo simbólico',
    subtitle: 'Imagens abertas à sua interpretação',
    description:
      'Uma coleção de símbolos para iniciar uma conversa consigo mesmo, sem respostas prontas.',
    category: 'oraculos',
    symbol: '❋',
    tone: 'violet',
    tags: ['símbolos', 'reflexão', 'iniciante'],
    duration: '3 min',
    status: 'available',
    steps: ['Escolha um símbolo', 'Observe suas primeiras associações', 'Registre uma pergunta que ficou'],
    needs: ['Somente sua curiosidade'],
  },
  {
    id: 'life-path',
    slug: 'caminho-de-vida',
    title: 'Caminho de vida',
    subtitle: 'Uma introdução à numerologia',
    description:
      'Descubra como a numerologia organiza números em temas para reflexão e autoconhecimento.',
    category: 'numerologia',
    symbol: '∞',
    tone: 'cyan',
    tags: ['números', 'numerologia', 'iniciante'],
    duration: '5 min',
    status: 'coming-soon',
    steps: ['Conheça os números principais', 'Veja como os cálculos são apresentados', 'Reflita sobre os temas associados'],
    needs: ['A data de nascimento será opcional na versão futura'],
  },
  {
    id: 'personal-cycles',
    slug: 'ciclos-pessoais',
    title: 'Ciclos pessoais',
    subtitle: 'Observe temas de um novo período',
    description:
      'Uma experiência educativa sobre ciclos numerológicos e suas interpretações tradicionais.',
    category: 'numerologia',
    symbol: '◉',
    tone: 'aqua',
    tags: ['ciclos', 'numerologia'],
    duration: '5 min',
    status: 'coming-soon',
    steps: ['Entenda o conceito de ciclos', 'Explore os números associados', 'Use a leitura como reflexão, não previsão'],
    needs: ['Nenhum dado pessoal nesta demonstração'],
  },
  {
    id: 'reflection-journal',
    slug: 'diario-simbolico',
    title: 'Diário simbólico',
    subtitle: 'Um espaço para suas próprias perguntas',
    description:
      'Uma proposta de diário para registrar ideias e observações sem transformar símbolos em certezas.',
    category: 'reflexao',
    symbol: '◌',
    tone: 'mint',
    tags: ['diário', 'escrita', 'autoconhecimento'],
    duration: 'Livre',
    status: 'coming-soon',
    steps: ['Escolha uma pergunta', 'Escreva sem buscar uma resposta perfeita', 'Volte às suas anotações quando quiser'],
    needs: ['Suas anotações permanecem somente neste dispositivo nesta demonstração'],
  },
]

export const featuredService = services.find((service) => service.featured)

function normalizeSearchText(value) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR')
}

export function filterServices(list, { query = '', category = '', availability = '' } = {}) {
  const normalizedQuery = normalizeSearchText(query.trim())

  return list.filter((service) => {
    const matchesCategory = !category || service.category === category
    const matchesAvailability = !availability || service.status === availability
    const searchableText = [
      service.title,
      service.subtitle,
      service.description,
      service.category,
      categories.find((item) => item.slug === service.category)?.title ?? '',
      ...service.tags,
    ]
      .join(' ')
    const normalizedText = normalizeSearchText(searchableText)

    return matchesCategory && matchesAvailability && normalizedText.includes(normalizedQuery)
  })
}
