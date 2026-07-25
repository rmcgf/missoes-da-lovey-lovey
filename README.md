# 💝 Missões da Lovey Lovey

Web app mobile-first, gamificado, para uma missão secreta de 7 dias (26/07 a 01/08/2026).
A cada dia, 3 tarefas em sequência, cada uma comprovada por foto e validada por IA (Claude Vision).
Ao concluir a 3ª tarefa do dia, revela a recompensa e o local onde o item físico está escondido.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS + lucide-react
- Server Actions para toda a lógica de backend (sem API routes)
- Supabase (Postgres) para persistir configuração das tarefas e progresso
- Anthropic API (Claude, com suporte a visão) para validar as fotos
- Deploy: Vercel

## 1. Configurar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Abra **SQL Editor** e rode o conteúdo de [`supabase/schema.sql`](supabase/schema.sql) por inteiro.
   Isso cria as tabelas `day_config`, `task_config` e `progress`, e popula 7 dias x 3 tarefas
   com textos de placeholder (`EDITAR: ...`).
3. **Edite o conteúdo antes de lançar o app**: abra a tabela `day_config` e `task_config`
   no Table Editor do Supabase e substitua os textos `EDITAR: ...` pelas tarefas reais,
   recompensas e locais de cada dia. O campo `ai_criteria` é o que o Claude usa para decidir
   se a foto comprova a tarefa — seja específico (ex: "a foto deve mostrar uma xícara de café
   feita e uma mensagem escrita à mão ao lado").
4. Em **Project Settings > API**, copie a **Project URL** e a **service_role key**
   (não a `anon key` — o app usa a service role porque toda leitura/escrita acontece
   só no servidor, dentro de Server Actions).

## 2. Configurar a Anthropic

1. Gere uma chave em [console.anthropic.com](https://console.anthropic.com).
2. Guarde como `ANTHROPIC_API_KEY`.

## 3. Variáveis de ambiente

Copie `.env.example` para `.env.local` (dev) e configure as mesmas variáveis
no painel do Vercel (Production e Preview) antes do deploy:

| Variável | Descrição |
|---|---|
| `SUPABASE_URL` | URL do projeto Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key (secreta, nunca exposta ao client) |
| `ANTHROPIC_API_KEY` | chave da API Anthropic |
| `ANTHROPIC_MODEL` | opcional, padrão `claude-sonnet-5` |
| `MISSION_PASSCODE` | senha que a Débora digita na tela inicial |
| `SESSION_SECRET` | string aleatória longa, usada para validar o cookie de sessão |
| `MISSION_START_DATE` | `2026-07-26` |
| `MISSION_END_DATE` | `2026-08-01` |

A janela de datas é sempre validada no servidor (fuso horário `America/Sao_Paulo`),
nunca confiando no relógio do celular de quem acessa. Fora da janela, ou tentando
acessar um dia futuro, o acesso é bloqueado — ver [`src/lib/date.ts`](src/lib/date.ts).

## 4. Rodar localmente

```bash
npm install
npm run dev
```

Abra `http://localhost:3000` e entre com o `MISSION_PASSCODE` configurado.

## 5. Deploy no Vercel

```bash
npx vercel
```

ou conecte o repositório pelo dashboard do Vercel. Configure as variáveis de ambiente
(seção 3) no projeto antes do primeiro deploy. Nenhuma configuração adicional é
necessária — o `next.config.mjs` já aumenta o limite de payload das Server Actions
para 4 MB (suficiente para as fotos comprimidas no navegador).

## Como funciona

- **Login**: uma única senha compartilhada (`MISSION_PASSCODE`), guardada em um
  cookie `httpOnly` de 14 dias. Não há cadastro de usuário — o app é para uma
  única jogadora.
- **Janela de datas**: calculada no servidor a cada request (`src/lib/date.ts`).
  Antes do início, mostra uma tela de "missão ainda não começou". Durante a
  operação, cada dia só é acessível quando chega a sua vez — não dá pra
  adiantar tarefas de dias futuros.
- **Tarefas sequenciais**: a Tarefa 2 só aparece depois que a Tarefa 1 for
  aprovada pela IA, e assim por diante (`src/lib/mission.ts` + `TaskCard.tsx`).
- **Prova por foto**: `<input type="file" accept="image/*" capture="environment">`
  abre a câmera traseira no celular. A imagem é redimensionada e comprimida em
  um `<canvas>` no navegador (`src/lib/compress-image.ts`) antes de ser enviada
  para a Server Action `submitTaskProof` (`src/app/actions.ts`).
- **Validação por IA**: a Server Action envia a foto + descrição da tarefa para
  o Claude (`src/lib/anthropic.ts`), que responde em JSON estrito
  `{ "success": boolean, "feedback": "string" }`. Se `success` for `true`, o
  progresso é salvo no Supabase e a próxima tarefa é liberada.
- **Celebração do dia**: quando as 3 tarefas do dia são concluídas, a tela
  revela a recompensa e o local do item físico (`CelebrationScreen.tsx`).

## Estrutura

```
supabase/schema.sql       schema SQL + seed de conteúdo (editável)
src/lib/date.ts           validação da janela de datas no servidor
src/lib/auth.ts           sessão via cookie (senha única)
src/lib/supabase.ts       client Supabase (service role, só no servidor)
src/lib/anthropic.ts      chamada de visão ao Claude
src/lib/mission.ts        leitura do progresso/tarefas de um dia
src/lib/compress-image.ts compressão de imagem no navegador
src/middleware.ts         bloqueia /dia/** sem sessão válida
src/app/actions.ts        Server Actions: login, logout, submitTaskProof
src/app/page.tsx          login / tela "antes da missão" / redireciona pro dia atual
src/app/dia/[day]/page.tsx  tela do dia (tarefas ou celebração)
src/components/           UI (câmera, cards de tarefa, celebração, header)
```

## Antes de lançar para a Débora

- [ ] Editar os 21 registros de `task_config` e os 7 de `day_config` com o
      conteúdo real (títulos, instruções, critério de validação, recompensas
      e esconderijos).
- [ ] Definir `MISSION_PASSCODE` e `SESSION_SECRET` reais (não deixe os valores
      de exemplo).
- [ ] Testar pelo menos uma tarefa de ponta a ponta com o Supabase e a
      Anthropic reais antes do dia 26/07.
