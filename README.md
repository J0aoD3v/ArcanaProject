# ARCANA

Catálogo digital de experiências simbólicas feito com Next.js e React. O aplicativo inclui navegação por coleções, busca, favoritos, histórico local, preferências e uma integração opcional com o player do SoundCloud.

## Executar

Requer Node.js compatível com Next.js.

```sh
npm ci
npm run dev
```

Abra `http://localhost:3000`.

Validar antes de publicar:

```sh
npm test
npm run build
npm run preview
```

O deploy na Vercel usa o projeto Next.js na raiz do repositório. As preferências, favoritos e o histórico continuam salvos somente no `localStorage` do navegador; não há API, conta ou backend conectado.

## Rotas

| Rota | Conteúdo |
| --- | --- |
| `/` | Início, coleções e experiências em destaque |
| `/explorar` | Busca e filtros do catálogo |
| `/categoria/:slug` | Catálogo de uma categoria |
| `/servico/:slug` | Detalhes de uma experiência |
| `/favoritos` | Favoritos deste navegador |
| `/minha-jornada` | Histórico local de navegação |
| `/perfil` | Preferências e limpeza de dados locais |
| `/creditos` | Créditos e aviso sobre o caráter humorístico |

O rascunho de decisões de backend está em [ARCANA-backend-rascunho.md](./ARCANA-backend-rascunho.md).

Consulte [ARCANA-guia-frontend.md](./ARCANA-guia-frontend.md) para a estrutura, navegação e convenções do frontend.
