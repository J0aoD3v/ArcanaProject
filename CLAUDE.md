# Arcana

- Stack: Next.js 16, JavaScript/JSX, React, Supabase PostgreSQL/Auth em sa-east-1, Vercel e Mailjet SMTP.
- Não reintroduza Vue ou Vite.
- Nunca exponha service role key nem segredos no client.
- Dados do usuário devem respeitar RLS owner-only.
- Mudanças de auth precisam testar cadastro, confirmação, login, logout, recuperação de senha e exclusão de conta.
- Preserve o visual e os padrões existentes antes de criar componente novo.
- Auth já implementada: e-mail/senha (`src/components/AuthForms.jsx`) e Google OAuth (`src/components/GoogleLoginButton.jsx`), callback em `app/auth/callback/route.js`. Não recrie nem remova.
- Comandos (package.json): dev = `npm run dev` (`next dev`), build = `npm run build` (`next build`), start = `npm run start` (`next start`), test = `npm test` (`node --test tests`). Não há script de lint no package.json.
