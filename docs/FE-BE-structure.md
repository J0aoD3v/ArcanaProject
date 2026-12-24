# FE/BE — estrutura do Arcana (Clean Code)

Este documento descreve **onde colocar cada tipo de código** para manter o projeto legível, separando responsabilidades (Clean Code).

> Convenção geral: quando houver dúvida, escolha o lado **mais restrito**.

---

## Frontend (FE)

### 1) Rotas/páginas
- `app/**` (Next.js App Router)
  - páginas ficam em `app/<rota>/page.jsx`
  - layout raiz em `app/layout.jsx`

### 2) Componentes React
- Componentes “deste navegador”/interativos:
  - `src/components/**`
  - devem iniciar com **`'use client'`** se usarem hooks (`useState`, `useEffect`, contexto etc.)

### 3) Views por tela
- Conteúdo/páginas específicas (renderização de tela):
  - `src/views/**`

---

## Backend (BE)

### 1) API / Route Handlers
- `app/api/**` (Next.js)
  - no seu projeto, v1 está em `app/api/v1/**/route.js`

### 2) Libs server-only (domínio + validação + erros)
- Coloque código que roda no servidor (Supabase server client, validações, regras determinísticas, helpers de HTTP) em:
  - `src/server/**`

**Sugestão de subpastas em `src/server`:**
- `src/server/api.js` → HTTP helpers (erros, parseJson, paginação)
- `src/server/domain.js` → regras/algoritmos determinísticos
- `src/server/validation/backend.js` → schemas Zod
- `src/server/supabase/server.js` → Supabase client server-side (cookies)

### 3) Observação sobre `src/lib/**`
- `src/lib/**` pode existir com re-exports legados para compatibilidade.
- Para mudanças novas: **prefira sempre `src/server/**`**.

---

## Checklist ao criar um novo arquivo

### Pergunta 1: “Isso depende de browser/DOM/hooks?”
- Sim → `src/components/**` ou `src/views/**` e adicione `'use client'` no topo se necessário.
- Não → vá para a pergunta 2.

### Pergunta 2: “Isso chama Supabase server / valida payload / cria erros HTTP / algoritmos determinísticos?”
- Sim → `src/server/**`.
- Não → verifique onde isso deve ser usado (página/rota/cliente).

### Pergunta 3: “Isso é uma endpoint?”
- Sim → `app/api/**` (Route Handler).

---

## Como testar e verificar
- Rodar `npm test` antes de publicar.
- Se for afetar frontend visual/SSR/hidratação, rode `npm run dev` e valide em janela anônima (extensões do navegador podem causar warnings de hydration).
