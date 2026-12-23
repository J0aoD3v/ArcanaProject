# ARCANA — rascunho do backend

Proposta para orientar uma fase futura. Não é uma especificação fechada e não existe backend nesta versão.

## Princípios

- Começar com um serviço/API e **PostgreSQL**, sem operar SQL e NoSQL em paralelo.
- Resolver busca, regras, sorteios e cálculos com código determinístico sempre que possível; não gastar tokens para tarefas que não exigem linguagem natural.
- Usar IA somente para interpretação ou conversa em que ela acrescente valor, deixando claro que a resposta é simbólica e não uma previsão.
- Coletar o mínimo de dados pessoais. Nascimento e perguntas íntimas são opcionais, protegidos e excluíveis; não reutilizar para treinamento por padrão.
- Manter o provedor de IA atrás de uma interface substituível e definir limites de custo e contexto no servidor.

## Arquitetura inicial

```text
Next.js / React App Router
  → rotas em app/
  → views em src/views/
  → componentes compartilhados em src/components/
  → catálogo em src/lib/catalog.js e estado local
  → API (autorização, validação e limites)
    → serviços de domínio (regras e algoritmos puros)
    → PostgreSQL (contas, catálogo e dados autorizados)
    → adaptador de IA opcional (somente tarefas de linguagem)
```

## Estrutura frontend atual

O frontend usa Next.js App Router com React. As URLs são definidas em `app/`, as telas ficam em `src/views/` e `src/components/AppShell.jsx` mantém o layout compartilhado. O catálogo está em `src/lib/catalog.js`; `src/components/LibraryProvider.jsx` mantém favoritos, histórico e preferências no `localStorage`.

Antes da integração do backend:

- `src/lib/catalog.js` será substituído ou complementado por uma API de catálogo.
- `src/components/LibraryProvider.jsx` mantém temporariamente dados locais no `localStorage`.
- `favorites` e `journey_entries` serão migrados para persistência autenticada somente após consentimento e definição de retenção.
- Views e componentes não devem conter chamadas de infraestrutura; manter validação e integração em módulos de serviço.

Separar responsabilidades em módulos pequenos: catálogo, biblioteca do usuário, experiências e interpretações. Começar como um monólito modular; dividir serviços apenas quando carga ou manutenção justificarem.

## Dados candidatos

| Entidade | Conteúdo inicial |
| --- | --- |
| `users` | Identidade e preferências essenciais, após existir autenticação. |
| `services` | Catálogo e estado editorial; pode continuar em arquivos enquanto mudar pouco. |
| `favorites` | Relação entre usuário e serviço. |
| `journey_entries` | Histórico ou leitura salva somente por escolha explícita. |
| `interpretation_requests` | Metadados mínimos de uma solicitação, retenção curta e política definida. |

Usar IDs estáveis, datas UTC, validação no servidor e consultas parametrizadas. Não salvar payloads sensíveis ou prompts completos por padrão. Avaliar `pgvector` no mesmo PostgreSQL apenas se busca semântica se tornar requisito mensurável. Adicionar NoSQL, cache ou filas só diante de uma necessidade comprovada.

## Agentes e custo de tokens

Não começar com uma cadeia de agentes que delega tarefas automaticamente. Uma única camada de orquestração deve chamar ferramentas explícitas e tipadas:

1. Verificar se a solicitação pode ser resolvida por regra ou algoritmo local.
2. Se precisar de linguagem natural, montar contexto mínimo: instrução curta, símbolos relevantes e uma pergunta atual.
3. Enviar somente trechos selecionados; limitar tamanho de entrada e saída, número de chamadas e orçamento por operação.
4. Não reenviar conversas completas. Usar resumos curtos aprovados pelo usuário somente quando houver benefício.
5. Cachear resultados públicos e estáveis, nunca respostas personalizadas sem uma política de privacidade clara.
6. Recusar ferramenta fora da lista permitida; modelo não escolhe nem executa SQL arbitrário.
7. Registrar custo, duração e versão do prompt sem incluir conteúdo íntimo nos logs.

Um agente especialista futuro deve ter uma tarefa delimitada, contexto mínimo e ferramentas específicas. Só introduzir múltiplos agentes se testes mostrarem uma melhoria clara sobre uma chamada simples.

## Implementação em fases

1. Definir política de dados, exclusão, consentimento e autenticação antes de persistir dados pessoais.
2. Criar uma API de catálogo e favoritos; manter cálculos puros e cobertos por testes.
3. Medir a necessidade de persistência para jornada e resultados salvos.
4. Adicionar uma integração de IA opcional, com limites de custo, proteção de dados e avaliações de qualidade.
5. Considerar armazenamento vetorial, filas ou NoSQL somente com requisitos e métricas que os justifiquem.

**Decisões em aberto:** stack da API, hospedagem, autenticação, retenção e consentimento. Escolher após definir orçamento, público e requisitos de privacidade; não instalar infraestrutura por antecipação.
