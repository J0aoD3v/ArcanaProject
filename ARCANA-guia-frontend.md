# ARCANA — guia do frontend

## Produto

ARCANA é um catálogo de experiências simbólicas de tarô, astrologia, oráculos, numerologia e reflexão. A interface ajuda a conhecer cada experiência antes de solicitar qualquer dado. Leituras são convites à reflexão, não previsões garantidas nem aconselhamento profissional.

## Stack e direção visual

O frontend usa Next.js App Router, React e JavaScript. As páginas vivem em `app/`; componentes reutilizáveis e views ficam em `src/`. O deploy da aplicação Next é feito pela Vercel a partir da raiz do repositório.

A direção visual é uma interface Frutiger Aero contemporânea com a sensação de um menu de DVD: destaque editorial, coleções navegáveis, capítulos numerados, brilho e superfícies de vidro. A referência é apenas de atmosfera; não reproduzir marcas ou telas da Disney.

Paleta fria, centralizada em `src/styles-globals.css`:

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

- `/` — início editorial, vídeo MP4 em loop, experiência em destaque, coleções e trilhos.
- `/explorar` — busca por texto, filtro de categoria e disponibilidade, resultado vazio recuperável.
- `/categoria/:slug` — coleção filtrada.
- `/servico/:slug` — descrição, etapas, informações necessárias, favoritos e recomendações relacionadas.
- `/favoritos` — seleção salva no dispositivo.
- `/minha-jornada` — experiências visitadas recentemente.
- `/perfil` — preferências locais e opção para limpar favoritos e histórico.
- `/creditos` — identificação do autor e aviso do projeto.
- Caminhos não reconhecidos redirecionam para `/`.

Cada URL tem um `page.jsx` em `app/`. As rotas dinâmicas usam `[slug]`; `app/[...slug]/page.jsx` implementa o fallback para caminhos desconhecidos. `app/layout.jsx` contém o layout raiz, metadados e o shell compartilhado.

## Responsabilidades

| Responsabilidade | Arquivo ou diretório |
| --- | --- |
| Rotas e layout raiz | `app/` |
| Navegação, shell e contexto local | `src/components/AppShell.jsx`, `src/components/LibraryProvider.jsx` |
| Cards e player | `src/components/` |
| Páginas e conteúdo de cada tela | `src/views/` |
| Catálogo e filtros | `src/lib/catalog.js` |
| Estilos globais | `app/globals.css`, `src/styles-globals.css` |
| Assets públicos | `public/` |
| Testes do catálogo | `tests/` |

Manter componentes de página específicos em `src/views/` e compartilhar navegação, estado e elementos visuais por `src/components/`. Usar os `Link` e hooks de navegação do Next para rotas; não recriar um roteador client-side.

## Dados locais e limites funcionais

O catálogo e as telas são demonstrativos. Favoritos, histórico, preferências e volume do player ficam apenas no `localStorage` do navegador. Não persistir dados pessoais sensíveis nem tratar dados locais como autenticação ou armazenamento compartilhado.

O catálogo usa lógica determinística para busca, categorias e disponibilidade. Cálculos, sorteios, interpretações, autenticação, API, sincronização, pagamentos e banco remoto ainda não estão implementados. Ações indisponíveis devem ser identificadas como em preparação; não simular cálculos ou previsões reais.

O vídeo da página inicial é local, silencioso e repetido em loop. O popup SoundCloud global oferece controles abaixo do embed, salva o volume neste navegador e pode ser recolhido ao ícone no canto inferior direito. Ele depende de conexão externa; o autoplay pode ser restringido pelo navegador.

## Critérios de manutenção

- Manter conteúdo separado da apresentação e atualizar o catálogo pelos dados.
- Manter estados vazios, mensagens e controles acessíveis.
- Evitar métricas inventadas e promessas de resultados.
- Executar `npm test` e `npm run build` antes de publicar.
- Consultar [o planejamento do backend v1](./ARCANA-backend-v1-planejamento.md) antes de iniciar integrações de dados ou IA.
