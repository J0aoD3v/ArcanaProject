# ARCANA — guia do frontend

## Produto

ARCANA é um catálogo de experiências simbólicas de tarô, astrologia, oráculos, numerologia e reflexão. O frontend ajuda a descobrir cada experiência antes de solicitar qualquer dado. Leituras são convites à reflexão, não previsões garantidas nem aconselhamento profissional.

## Direção visual

Uma interface Frutiger Aero contemporânea com a sensação de um menu de DVD: destaque estático, coleções navegáveis, capítulos numerados, brilho e superfícies de vidro. A referência é apenas de atmosfera; não reproduzir marcas ou telas da Disney.

Paleta fria, centralizada em `src/style.css`:

| Uso | Cor |
| --- | --- |
| Fundo gelo e céu | `#eaf5f8`, `#d7eff8` |
| Azul oceano | `#4b9fc5`, `#28769f` |
| Ciano | `#45bac8` |
| Menta | `#71cbb8` |
| Lavanda | `#9c9bda` |
| Texto principal | `#17364b` |

Usar superfícies translúcidas claras, contornos luminosos, gradientes suaves e formas orbitais. Evitar fundos escuros, dourado, excesso de partículas e animações constantes. Respeitar teclado, foco visível, telas pequenas e `prefers-reduced-motion`.

## Navegação e telas

- `/` — `HomeView.vue`: início editorial, vídeo MP4 em loop, experiência em destaque, atalhos de coleções e trilhos.
- `/explorar` — `ExploreView.vue`: busca por texto, filtro de categoria e disponibilidade, resultado vazio recuperável.
- `/categoria/:slug` — `CategoryView.vue`: coleção filtrada.
- `/servico/:slug` — `ServiceView.vue`: descrição, etapas, informações necessárias, limites, favoritos e recomendações relacionadas.
- `/favoritos` — `FavoritesView.vue`: seleção salva no dispositivo.
- `/minha-jornada` — `JourneyView.vue`: experiências visitadas recentemente.
- `/perfil` — `ProfileView.vue`: preferências locais e opção para limpar favoritos e histórico.
- `/creditos` — `CreditsView.vue`: identificação do autor e aviso do projeto.

Usar Vue 3, Vue Router e Vite. Cada página fica em um componente separado dentro de `src/views/`; `src/router.js` registra a view correspondente e `App.vue` fornece o layout compartilhado.

O catálogo fica em `src/data/catalog.js`; componentes visuais compartilhados ficam em `src/components/`; o estado privado fica em `src/stores/library.js`. Favoritos, histórico e preferências usam `localStorage` e não devem conter dados sensíveis.

## Estrutura de responsabilidades

| Responsabilidade | Arquivo ou diretório |
| --- | --- |
| Estrutura global, navegação e rodapé | `src/App.vue` |
| Definição das rotas | `src/router.js` |
| Páginas da aplicação | `src/views/` |
| Componentes reutilizáveis | `src/components/` |
| Catálogo e filtros | `src/data/catalog.js` |
| Favoritos, histórico e preferências | `src/stores/library.js` |
| Estilos globais | `src/style.css` |

Ao adicionar uma nova página, criar uma view dedicada, registrar uma rota em `src/router.js` e evitar colocar lógica específica da página no componente global `App.vue`.

## Limites funcionais

O catálogo e as telas são demonstrativos. Cálculos, sorteios, interpretações, autenticação, API, sincronização, pagamentos e banco remoto ainda não estão implementados. Ações indisponíveis devem ser identificadas como em preparação; não simular cálculos ou previsões reais.

O vídeo da página inicial é local, silencioso e repetido em loop, preservando a proporção original. O popup SoundCloud global oferece controles abaixo do embed, salva o volume neste navegador e pode ser recolhido ao ícone no canto inferior direito. Ele depende de conexão externa; o autoplay pode ser restringido pelo navegador. A lista da playlist fica oculta.

## Critérios de manutenção

- Manter conteúdo separado da apresentação e atualizar o catálogo pelos dados.
- Manter estados vazios, mensagens e controles acessíveis.
- Evitar métricas inventadas e promessas de resultados.
- Executar `npm test` e `npm run build` antes de publicar mudanças.
- Consultar [o rascunho do backend](./ARCANA-backend-rascunho.md) antes de iniciar integrações de dados ou IA.
