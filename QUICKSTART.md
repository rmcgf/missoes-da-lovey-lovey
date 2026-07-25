# 🎯 Quickstart — Operação Débora

**Status**: ✅ Backend + Frontend + Supabase prontos. Faltam credenciais finais.

## O que já foi feito

- ✅ Next.js 15 + React 19 + Tailwind (mobile-first, tema de espionagem)
- ✅ Server Actions para login, envio de prova, validação de sequência
- ✅ Middleware de proteção de rota (bloqueia /dia/* sem sessão válida)
- ✅ Validação de janela de datas no servidor (26/07 a 01/08/2026)
- ✅ Captura de foto nativa + compressão em canvas
- ✅ Integração com Claude Vision (análise de imagem)
- ✅ Supabase schema (3 tabelas, 7 dias × 3 tarefas, seed pronto)
- ✅ Build de produção validado (Next.js compila limpo)

## Próximos passos (5 minutos)

### 1️⃣ Copia as credenciais do Supabase
1. Abra https://app.supabase.com/project/ufyxebkkbjkrihbbwjsw/settings/api
2. Copie a **service_role** key (em "Project API keys")
3. Edite [`.env.supabase-ready`](.env.supabase-ready) e preencha:
   - `SUPABASE_SERVICE_ROLE_KEY=...`
   - `ANTHROPIC_API_KEY=...` (de console.anthropic.com)
   - `MISSION_PASSCODE=...` (escolha uma senha)
   - `SESSION_SECRET=...` (gere com `openssl rand -base64 32`)
4. Renomeie para `.env.local`:
   ```bash
   mv .env.supabase-ready .env.local
   ```

### 2️⃣ Editar conteúdo das tarefas (15 minutos)
1. Abra https://app.supabase.com/project/ufyxebkkbjkrihbbwjsw/editor
2. Clique na tabela **task_config**
3. Edite os 21 registros (7 dias × 3 tarefas):
   - `title`: descrição da tarefa (ex: "Tirar foto com um café")
   - `description`: instrução dada à Débora (ex: "Faça um café de verdade e tire uma foto ao lado")
   - `ai_criteria`: o que o Claude deve procurar (ex: "foto deve mostrar uma xícara de café quente e legível")
4. Clique na tabela **day_config** e edite:
   - `reward_text`: o que ela ganha ao concluir o dia (ex: "Chocolate!")
   - `hiding_spot`: onde está escondido (ex: "Embaixo do sofá")

### 3️⃣ Testar localmente (5 minutos)
```bash
npm run dev
```
- Abra http://localhost:3000
- Entre com a senha (`MISSION_PASSCODE`)
- Veja a tela "missão ainda não começou" (porque hoje é 25/07, começa em 26/07)

### 4️⃣ Deploy no Vercel (5 minutos)
```bash
npx vercel --prod
```
- Ou conecte seu repositório GitHub em https://vercel.com/new
- Configure as mesmas 8 variáveis de ambiente (vide [DEPLOYMENT.md](DEPLOYMENT.md))
- Vercel fará o deploy automaticamente

## Cronograma

| Data | O que acontece |
|---|---|
| **25/07** (hoje) | Setup finalizado |
| **26/07** | A operação começa, Débora faz login e começa as tarefas do Dia 1 |
| **26-31/07** | Dias 2-6, uma tarefa por dia |
| **01/08** | Dia 7, missão final |

## Estrutura rápida

```
src/app/page.tsx          → tela de login
src/app/dia/[day]/page.tsx → tarefas do dia (ou celebração se completo)
src/lib/date.ts           → lógica de janela de datas
src/lib/anthropic.ts      → chamada ao Claude Vision
supabase/schema.sql       → schema (já rodado)
```

## Dúvidas frequentes

**P: E se a Débora tentar acessar um dia no futuro?**  
R: Bloqueado. A validação no servidor permite só o dia atual ou anteriores (após a operação terminar).

**P: Qual é a senha default?**  
R: Não há. Você define `MISSION_PASSCODE` — não pode ser em branco.

**P: A foto fica armazenada?**  
R: Sim, em base64 na coluna `photo_data_url` da tabela `progress`. Só o Supabase (service_role) consegue ler.

**P: Como a IA valida a foto?**  
R: Você escreve em `ai_criteria` (ex: "deve mostrar um café quente") e o Claude usa isso pra decidir.

**P: Posso rodar sem Supabase?**  
R: Não recomendado (perde persistência entre acessos). O schema está pronto — use!

## Checklist antes de lançar

- [ ] Credenciais configuradas (.env.local)
- [ ] Conteúdo das 21 tarefas editado no Supabase
- [ ] 7 recompensas + 7 esconderijos editados
- [ ] Testei uma tarefa localmente (login + foto + IA)
- [ ] Deploy no Vercel feito
- [ ] URL pública testada (ex: operacao-debora.vercel.app)
- [ ] Confirmado que mostra "missão ainda não começou" até 26/07

Pronto! 🚀
