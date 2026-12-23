# ARCANA

Catálogo digital de experiências simbólicas — tarô, astrologia, oráculos, numerologia e reflexão. O projeto está na fase de frontend: navegação, conteúdo demonstrativo e dados locais, sem backend conectado.

## Estrutura atual

```text
src/
├── App.vue                 # Layout global, menu, cabeçalho, rodapé e player
├── main.js                 # Inicialização da aplicação Vue
├── router.js               # Rotas e associação com cada view
├── style.css               # Estilos globais e responsividade
├── components/
│   ├── ServiceCard.vue     # Card reutilizável de experiência
│   └── SoundCloudPlayer.vue
├── data/
│   └── catalog.js          # Categorias, serviços e busca
├── stores/
│   └── library.js          # Favoritos, histórico e preferências locais
└── views/
    ├── HomeView.vue
    ├── ExploreView.vue
    ├── CategoryView.vue
    ├── ServiceView.vue
    ├── FavoritesView.vue
    ├── JourneyView.vue
    ├── ProfileView.vue
    └── CreditsView.vue
```

Cada página agora possui seu próprio componente em `src/views/`. O componente [App.vue](./src/App.vue) mantém apenas a estrutura compartilhada da aplicação. O catálogo foi centralizado em [catalog.js](./src/data/catalog.js), enquanto estado privado persistente foi separado em [library.js](./src/stores/library.js).

## Executar

Requer Node.js compatível com Vite.

```sh
npm install
npm run dev
```

Validar antes de publicar:

```sh
npm test
npm run build
```

## Telas

| Rota | Conteúdo |
| --- | --- |
| `/` | [HomeView.vue](./src/views/HomeView.vue): início, vídeo, coleções e destaques |
| `/explorar` | [ExploreView.vue](./src/views/ExploreView.vue): busca e filtros locais |
| `/categoria/:slug` | [CategoryView.vue](./src/views/CategoryView.vue): catálogo de uma categoria |
| `/servico/:slug` | [ServiceView.vue](./src/views/ServiceView.vue): detalhes e experiências relacionadas |
| `/favoritos` | [FavoritesView.vue](./src/views/FavoritesView.vue): favoritos deste dispositivo |
| `/minha-jornada` | [JourneyView.vue](./src/views/JourneyView.vue): histórico local de navegação |
| `/perfil` | [ProfileView.vue](./src/views/ProfileView.vue): preferências e limpeza de dados locais |
| `/creditos` | [CreditsView.vue](./src/views/CreditsView.vue): créditos e aviso sobre o caráter humorístico |

A interface usa Vue 3, Vue Router e Vite. [router.js](./src/router.js) associa cada rota à sua view, e [App.vue](./src/App.vue) renderiza a view ativa por `RouterView`.

Favoritos, histórico e preferências ficam no `localStorage` deste navegador. Leituras, cálculos, contas, API e persistência remota não estão implementados.

A página inicial inclui um vídeo MP4 local em loop. O player compacto do SoundCloud fica disponível em todas as rotas e requer conexão com a internet. Use a tecla Espaço para pausar ou retomar a música (fora de campos e controles) ou o botão de reprodução do player.

O rodapé oferece um link para a página de créditos, que identifica o autor e apresenta o aviso sobre o caráter humorístico do projeto.

## Documentação

- [Guia do frontend](./ARCANA-guia-frontend.md) — direção visual, rotas, limites e critérios de manutenção.
- [Rascunho do backend](./ARCANA-backend-rascunho.md) — proposta de dados, algoritmos e uso econômico de IA.

## Organização e manutenção

- Alterações globais de layout ficam em `App.vue` e `style.css`.
- Cada página deve ser implementada em seu próprio arquivo dentro de `src/views/`.
- Dados e regras do catálogo ficam em `src/data/catalog.js`.
- Componentes reutilizáveis ficam em `src/components/`.
- Estado privado e persistência local ficam em `src/stores/library.js`.
- Ao criar uma página, registrar sua rota em `src/router.js` e seu rótulo em `App.vue`, quando necessário.

## Ideia para o backend

Começar com uma API pequena e PostgreSQL como única base de dados. Priorizar código determinístico para cálculos e regras simbólicas; chamar um modelo de IA somente para tarefas de linguagem que realmente precisem dele. Não executar SQL gerado pelo modelo nem enviar o histórico completo do usuário como contexto. Detalhes e etapas estão no [rascunho técnico](./ARCANA-backend-rascunho.md); nada disso foi construído ainda.
