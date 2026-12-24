# Arcana — Backend v1 (planejamento)

## 1) Visão geral (v1)

### Stack escolhida
- **Backend**: Next.js (App Router) com **Route Handlers** em `app/api/v1/...` (TypeScript)
- **Banco/Auth**: **Supabase**
  - **PostgreSQL** como banco
  - **Supabase Auth** (email/senha + Google OAuth)
  - Sessão com **cookie HTTP-only** via `@supabase/ssr` no Next.js
- **Segurança**: **RLS (Row Level Security)** no Postgres
- **Escopo v1**: **API REST CRUD** para
  - `profiles`
  - `readings`
  - `tarot_draws`
  - `birth_charts`
  - `daily_reflections`

### Convenções v1
- Todos os endpoints em **`/api/v1/...`**
- Regra de acesso no v1: **“Dono”** (cada registro acessível apenas pelo criador)
- Paginação em listagens: **limit/offset**
- `tarot_draws` aninhados em `readings`
- `daily_reflections`: **1 por dia (upsert)** via `PUT /api/v1/daily_reflections/:date`
- “virada do dia” baseada em **timezone IANA salva no profile**

---

## 2) Modelo de dados (tabelas) — proposta prática

> Observação: ajustar nomes/colunas finais conforme o que você já tem (ou quer ter) no Supabase.

### 2.1 `profiles`
- `id` (uuid, PK) → vínculo com `auth.users.id`
- `nome` (text)
- `data_nascimento` (date)
- `hora_nascimento` (time, opcional)
- `local_nascimento` (text)
- `latitude` (double precision)
- `longitude` (double precision)
- `timezone_iana` (text) — ex: `America/Sao_Paulo`
- `avatar_url` (text, opcional)
- `created_at`, `updated_at`

**Regra v1**: user lê/edita **somente o próprio** profile.

---

### 2.2 `readings`
- `id` (uuid, PK)
- `user_id` (uuid) (FK/relacionamento lógico com `profiles`)
- `tipo` (string/enum: `taro`, `astrologia`, `numerologia`, `oraculo`)
- `pergunta` (text)
- `resultado` (jsonb)
- `criado_em` (timestamptz)

**Regra v1**: user acessa somente registros com `user_id = auth.uid()`.

---

### 2.3 `tarot_draws` (múltiplos por `reading`)
- `id` (uuid, PK)
- `reading_id` (uuid, FK → `readings.id`)
- `tipo_tiragem` (string/enum, se fizer sentido)
- `cartas` (jsonb) — array de `{posicao, carta, invertida}`
- `criado_em` (timestamptz)

**Cardinalidade v1**: *um reading pode ter múltiplas tarot_draws*.

---

### 2.4 `birth_charts` (múltiplos por usuário)
- `id` (uuid, PK)
- `user_id` (uuid)
- `dados_nascimento` (jsonb)
- `posicoes_calculadas` (jsonb) — calculado no backend a partir de `dados_nascimento` e persistido.
- `criado_em` (timestamptz)

**Cardinalidade v1**: *podem existir múltiplos mapas para o mesmo usuário*.

---

### 2.5 `daily_reflections` (1 por dia, upsert)
- `id` (uuid, PK)
- `user_id` (uuid)
- `data_local` (date) ✅ (data “de calendário” no timezone do usuário)
- `carta_do_dia` (text ou jsonb) — calculada no backend (determinística por `user_id + data_local`, usando seed/hash).
- `anotacao` (text)
- `criado_em`, `atualizado_em`

**Constraint recomendada** (para upsert idempotente):
- `unique(user_id, data_local)`

---

## 3) RLS — regras de segurança por tabela

### 3.1 `profiles`
- `USING (id = auth.uid())`
- permitir `SELECT/UPDATE` somente no próprio id

### 3.2 `readings`
- `USING (user_id = auth.uid())`
- permitir `SELECT/INSERT/UPDATE/DELETE` somente se `user_id = auth.uid()`

### 3.3 `birth_charts`
- `USING (user_id = auth.uid())`
- permitir `SELECT/INSERT/UPDATE/DELETE` somente se `user_id = auth.uid()`

### 3.4 `tarot_draws`
Como `tarot_draws` não possui `user_id` diretamente, usar join lógico via `reading_id`:
- `USING EXISTS (SELECT 1 FROM readings r WHERE r.id = tarot_draws.reading_id AND r.user_id = auth.uid())`
- aplicar regra equivalente para `UPDATE/DELETE`.

### 3.5 `daily_reflections`
- `USING (user_id = auth.uid())`
- garantir que o upsert respeita `unique(user_id, data_local)`

---

## 4) API REST v1 — endpoints

### 4.1 Profiles
- `GET  /api/v1/profiles/me`
- `PATCH /api/v1/profiles/me`

---

### 4.2 Readings (CRUD)
- `POST   /api/v1/readings`
- `GET    /api/v1/readings?limit=20&offset=0`
- `GET    /api/v1/readings/:readingId`
- `PATCH  /api/v1/readings/:readingId`
- `DELETE /api/v1/readings/:readingId`

---

### 4.3 Tarot draws (aninhado em readings)
- `POST   /api/v1/readings/:readingId/tarot_draws`
- `GET    /api/v1/readings/:readingId/tarot_draws?limit=20&offset=0`
- `GET    /api/v1/readings/:readingId/tarot_draws/:drawId`
- `PATCH  /api/v1/readings/:readingId/tarot_draws/:drawId`
- `DELETE /api/v1/readings/:readingId/tarot_draws/:drawId`

---

### 4.4 Birth charts (CRUD múltiplos)
- `POST   /api/v1/birth_charts`
- `GET    /api/v1/birth_charts?limit=20&offset=0`
- `GET    /api/v1/birth_charts/:chartId`
- `PATCH  /api/v1/birth_charts/:chartId`
- `DELETE /api/v1/birth_charts/:chartId`

---

### 4.5 Daily reflections (1 por dia + upsert)
- `GET /api/v1/daily_reflections?limit=20&offset=0`
- `PUT /api/v1/daily_reflections/:date`
  - `:date` formato **YYYY-MM-DD**
  - backend interpreta `date` no timezone salvo em `profiles.timezone_iana`
  - body com campos da reflexão (ex: `anotacao`; `carta_do_dia` é calculada no backend)

---

## 5) Estrutura recomendada no Next.js

Exemplo de organização de pastas:
- `src/app/api/v1/profiles/me/route.ts`
- `src/app/api/v1/readings/route.ts` (GET/POST)
- `src/app/api/v1/readings/[readingId]/route.ts` (GET/PATCH/DELETE)
- `src/app/api/v1/readings/[readingId]/tarot_draws/route.ts` (GET/POST)
- `src/app/api/v1/readings/[readingId]/tarot_draws/[drawId]/route.ts` (GET/PATCH/DELETE)
- `src/app/api/v1/birth_charts/route.ts` (GET/POST)
- `src/app/api/v1/birth_charts/[chartId]/route.ts` (GET/PATCH/DELETE)
- `src/app/api/v1/daily_reflections/route.ts` (listar)
- `src/app/api/v1/daily_reflections/[date]/route.ts` (PUT/GET opcional)

Módulos auxiliares (sugestão, server-only):
- `src/server/api.js` (erros HTTP, `authenticatedClient`, `parseJson`, paginação)
- `src/server/domain.js` (algoritmos determinísticos e cálculo/persistência de domínio)
- `src/server/validation/backend.js` (Zod schemas)
- `src/server/supabase/server.js` (Supabase server client com cookies)

> Observação: `src/lib/*` pode conter re-exports “legados” para manter compatibilidade; para mudanças novas, prefira sempre `src/server/*`.

---

## 6) Decisões confirmadas
1) `tarot_draws.cartas` → **JSONB array** de objetos `{posicao, carta, invertida}` (sem tabela separada no v1).
2) `birth_charts.posicoes_calculadas` → **calculado no backend** a partir de `dados_nascimento` e persistido.
3) `daily_reflections.carta_do_dia` → **calculada no backend** de forma determinística por `(user_id + data_local)` (mesma carta para o dia todo em qualquer dispositivo). Seed simples: `hash(user_id + data_local) % 78`.
4) `profiles` → campos:
   - `nome`
   - `data_nascimento` (date)
   - `hora_nascimento` (time, opcional)
   - `local_nascimento` (text)
   - `latitude` e `longitude`
   - `timezone_iana`
   - `avatar_url` (opcional)
   - `created_at`, `updated_at`
