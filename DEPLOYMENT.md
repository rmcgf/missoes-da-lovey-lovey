# Deploy no Vercel — Operação Débora

## Supabase (✅ Já provisionado)

Projeto criado: **operacao-debora**
- **Project URL**: `https://ufyxebkkbjkrihbbwjsw.supabase.co`
- **Project ID**: `ufyxebkkbjkrihbbwjsw`
- **Region**: `sa-east-1` (São Paulo)
- **Schema**: Aplicado com sucesso (3 tabelas + 7 dias × 3 tarefas)

**Para obter a service_role key:**
1. Abra https://app.supabase.com/project/ufyxebkkbjkrihbbwjsw/settings/api
2. Em "Project API keys", copie a chave rotulada **service_role** (começa com `eyJ...`)
3. Guarde como `SUPABASE_SERVICE_ROLE_KEY`

## Variáveis de Ambiente para o Vercel

Configure estas no painel do Vercel (Project Settings > Environment Variables):

| Chave | Valor | Origem |
|---|---|---|
| `SUPABASE_URL` | `https://ufyxebkkbjkrihbbwjsw.supabase.co` | Dashboard Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | (copie do dashboard Supabase) | Dashboard Supabase |
| `ANTHROPIC_API_KEY` | (gere em console.anthropic.com) | Anthropic |
| `ANTHROPIC_MODEL` | `claude-sonnet-5` | Padrão recomendado |
| `MISSION_PASSCODE` | (escolha uma senha) | Você define |
| `SESSION_SECRET` | (gere uma string aleatória longa) | Você define |
| `MISSION_START_DATE` | `2026-07-26` | Fixo |
| `MISSION_END_DATE` | `2026-08-01` | Fixo |

**Dica:** Para gerar uma SESSION_SECRET aleatória, use:
```bash
openssl rand -base64 32
```

## Passo a passo para Deploy

### 1. Push do repositório (se não estiver lá)

```bash
cd C:\Users\rmcgf\.claude\projects\RECOMPENSA
git init
git add .
git commit -m "Initial commit: Operação Débora"
git remote add origin <seu-repo-github>
git push -u origin main
```

### 2. Conectar Vercel ao repositório

1. Abra https://vercel.com/new
2. Selecione "Import Git Repository"
3. Cole a URL do seu repositório GitHub
4. Vercel detectará Next.js automaticamente

### 3. Configurar variáveis de ambiente

1. Na tela de importação do Vercel, clique em "Environment Variables"
2. Adicione as 8 variáveis da tabela acima
3. Deixe todos os ambientes (Production, Preview, Development) com os mesmos valores

### 4. Deploy

1. Clique em "Deploy"
2. Aguarde ~3-5 minutos
3. Vercel fornecerá uma URL pública (ex: `operacao-debora.vercel.app`)

## Antes de lançar para a Débora

- [ ] **Editar conteúdo das tarefas** (21 registros em `task_config` no Supabase)
  - Títulos, descrições, critérios de validação IA
  - Recompensas e esconderijos (7 registros em `day_config`)
- [ ] **Testar 1 tarefa de ponta a ponta** com o Supabase e Anthropic reais
  - Login com `MISSION_PASSCODE`
  - Tirar uma foto de teste
  - Confirmar feedback da IA
- [ ] **Conferir a data** (hoje: 25/07/2026, operação inicia em 26/07/2026)
  - Se for outro dia, editar `MISSION_START_DATE` / `MISSION_END_DATE`

## Troubleshooting

**"Sessão expirada"**
- Verificar se `SESSION_SECRET` é igual em todas as instâncias (Vercel, local dev)

**"Erro ao analisar a foto"**
- Confirmar `ANTHROPIC_API_KEY` está correto
- Confirmar que a imagem está em formato JPEG/PNG válido

**"Supabase not configured"**
- Rever se `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` estão corretos
- Lembrar que é `SUPABASE_SERVICE_ROLE_KEY`, não a anon key

**"Missão ainda não começou" (mesmo após 26/07)**
- A validação usa fuso horário `America/Sao_Paulo`
- Se for outro timezone, editar `MISSION_START_DATE` para a data local equivalente
