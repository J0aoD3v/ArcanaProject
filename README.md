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

O deploy na Vercel usa o projeto Next.js na raiz do repositório. As preferências, favoritos e o histórico continuam salvos somente no `localStorage` do navegador. A API backend v1 pode ser habilitada com o Supabase.

## Configurar backend v1

1. Configure `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` em `.env.local` e nas variáveis do projeto Vercel (Production, Preview e Development). Não use uma Secret key em variável `NEXT_PUBLIC_*`.
2. Para permitir a exclusão permanente de contas, configure `SUPABASE_SERVICE_ROLE_KEY` em `.env.local` e como variável de servidor na Vercel. Essa chave privilegiada deve permanecer fora do navegador: nunca use o prefixo `NEXT_PUBLIC_` nem a inclua no Git.
   A recuperação de senha também usa essa chave para não enviar links a contas Google sem senha. A resposta continua igual para todos os endereços, para não revelar quais contas existem.
3. O cliente de navegador fica em `utils/supabase/client.js`; o de servidor, em `utils/supabase/server.js`.
4. `proxy.js` renova cookies de sessão quando necessário sem exigir login nem redirecionar as páginas públicas.
5. Execute as migrações em `supabase/migrations/` no SQL Editor do projeto Supabase, em ordem. Elas criam as tabelas (incluindo `journal_states` para o diário por conta), o bucket das fotos e os campos de preferência de avatar necessários.
6. As rotas REST ficam disponíveis em `/api/v1/`; `DELETE /api/v1/profiles/me` apaga a conta autenticada e seus dados vinculados.

## Configurar IA do Diário

As rotas `POST /api/diario/reflexao`, `POST /api/diario/desafio` e `POST /api/diario/persona` usam variáveis de servidor. Configure em `.env.local` e nas variáveis do projeto Vercel (Production, Preview e Development):

- `AI_DIARY_ENABLED=true`
- `OMNIROUTE_BASE_URL`: localmente `http://127.0.0.1:20128/v1`; na Vercel use a URL pública do Tailscale Funnel, por exemplo `https://SEU-HOST.SEU-TAILNET.ts.net/v1`. Não use `127.0.0.1` na Vercel, pois aponta para a própria função.
- `OMNIROUTE_API_KEY`: chave de API do OmniRoute (somente servidor, nunca `NEXT_PUBLIC_*`).
- `OMNIROUTE_MODEL=static-best-free`

Depois de cadastrar ou alterar variáveis na Vercel, faça um novo deploy (Redeploy); deployments existentes não leem as variáveis novas. O Tailscale Funnel e o OmniRoute precisam continuar ligados para a produção responder.

Quando a pessoa está logada, o perfil simbólico, a persona, as entradas, as reflexões, o resumo da persona e o desafio de 30 dias ficam salvos na conta no Supabase (tabela `journal_states`, com RLS owner-only), lidos e gravados por `GET/PATCH /api/diario/dados`, e sincronizam entre dispositivos. Sem login, ficam somente no `localStorage` deste navegador em chaves separadas do modo visitante. Dados antigos das chaves globais não são importados automaticamente para nenhuma conta: a interface mostra um aviso e só importa (ou usa no modo visitante) com confirmação explícita. A IA só é chamada quando a pessoa clica em gerar reflexão, resumo da persona ou desafio; nesse momento, a anotação/perfil/persona são enviados pela rota interna do servidor, sem expor a chave no cliente. O botão "Recomeçar desafio" apaga somente as 30 perguntas atuais e o progresso, mantendo persona e entradas, para permitir gerar um novo desafio com a persona atualizada.

> Organização de código (Clean Code):
> - libs “server-only” vivem em `src/server/**`
> - rotas/backend vivem em `app/api/**`
> - frontend/páginas vivem em `app/**` e componentes client em `src/components/**`.

## Rotas

| Rota | Conteúdo |
| --- | --- |
| `/` | Início, coleções e experiências em destaque |
| `/explorar` | Busca e filtros do catálogo |
| `/categoria/:slug` | Catálogo de uma categoria |
| `/servico/:slug` | Detalhes de uma experiência |
| `/favoritos` | Favoritos deste navegador |
| `/minha-jornada` | Histórico local de navegação |
| `/persona` | Persona (identidade/expressão de gênero, atrações, fé, neurotipo, gostos, habilidades) e resumo gerado por IA; salva na conta logada ou neste navegador no modo visitante |
| `/perfil` | Preferências locais e login/cadastro opcional por email ou Google |
| `/creditos` | Créditos e aviso sobre o caráter humorístico |
| `/privacidade` | Política de Privacidade |
| `/termos` | Termos de Serviço |
| `/login` | Entrada opcional com email/senha ou Google |
| `/cadastro` | Cadastro opcional com email e senha |
| `/esqueci-senha` | Solicitação de recuperação de senha por email |
| `/redefinir-senha` | Definição de uma nova senha após validar o link |

O planejamento do backend v1 está em [ARCANA-backend-v1-planejamento.md](./ARCANA-backend-v1-planejamento.md).

Para habilitar o login Google, configure o provedor Google em Supabase Auth e
adicione a URL `http://localhost:3000/auth/callback` às URLs de redirecionamento
permitidas do Supabase. Configure também as URLs equivalentes dos ambientes
Preview e Production.

Para habilitar cadastro por email e recuperação de senha:

1. Em **Authentication > Sign In / Providers > Email**, habilite o provedor e mantenha a confirmação de email ativa. O formulário exige senha com pelo menos 8 caracteres.
2. Em **Authentication > URL Configuration**, permita os endereços de callback `/auth/confirm` para localhost e para os domínios Preview/Production.
3. Em **Authentication > Emails > Templates**, atualize **Confirm signup** para enviar o token ao callback:

   ```html
   <h2>Confirme seu cadastro no Arcana</h2>
   <p>Clique no link abaixo para confirmar seu e-mail e ativar sua conta.</p>
   <p><a href="{{ if .RedirectTo }}{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=email{{ else }}{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/{{ end }}">Confirmar e-mail</a></p>
   ```

4. Atualize o template **Reset password** para enviar o token de recuperação:

   ```html
   <h2>Redefina sua senha do Arcana</h2>
   <p>Clique no link abaixo para escolher uma nova senha.</p>
   <p><a href="{{ if .RedirectTo }}{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=recovery{{ else }}{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/redefinir-senha{{ end }}">Redefinir senha</a></p>
   ```

5. O SMTP padrão do Supabase só envia para endereços autorizados da equipe e tem limite baixo. Para receber mensagens em outros endereços, configure um SMTP próprio em **Authentication > Emails > SMTP Settings**. A alternativa indicada para este projeto é o Mailjet:
   - Crie uma conta Mailjet e adicione/valide um remetente em **Account Settings > Senders & Domains > Add a domain or sender address > Add a sender address**.
   - Em **Account Settings > SMTP and SEND API settings** (ou **API Key Management**), copie a **API Key** e gere a **Secret Key**. Guarde a Secret Key em local seguro; não a cole no chat nem no Git.
   - No Supabase, ative **Enable custom SMTP** e configure o remetente validado, nome `Arcana`, host `in-v3.mailjet.com`, porta `587`, username com a API Key do Mailjet e password com a Secret Key do Mailjet. Não use a Secret key do Supabase.
   - Salve e confira **Authentication > Rate Limits**. Os limites do serviço/plano podem mudar; confira os valores atuais no painel Mailjet e no Supabase.

   Como alternativa temporária, o Gmail aceita SMTP em `smtp.gmail.com`, porta `587`, com o endereço Gmail completo como username e uma senha de app como password (requer verificação em duas etapas). Não use a senha normal da conta. Para produção, prefira um domínio próprio autenticado com SPF/DKIM/DMARC.

Consulte [ARCANA-guia-frontend.md](./ARCANA-guia-frontend.md) para a estrutura, navegação e convenções do frontend.
