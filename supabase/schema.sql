-- ============================================================================
-- Operação Débora — schema Supabase
-- Rode este arquivo inteiro no SQL Editor do seu projeto Supabase.
-- Seguro para rodar de novo (usa IF NOT EXISTS / ON CONFLICT).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Configuração de cada dia: tema, recompensa e local onde o item físico
-- está escondido. Só é exibido depois que as 3 tarefas do dia são concluídas.
-- ----------------------------------------------------------------------------
create table if not exists day_config (
  day integer primary key check (day between 1 and 7),
  theme text not null,
  reward_text text not null,
  hiding_spot text not null
);

-- ----------------------------------------------------------------------------
-- As 3 tarefas de cada dia.
-- `ai_criteria` é o critério passado para o Claude avaliar a foto enviada.
-- ----------------------------------------------------------------------------
create table if not exists task_config (
  day integer not null references day_config(day) on delete cascade,
  task_number integer not null check (task_number between 1 and 3),
  title text not null,
  description text not null,
  ai_criteria text not null,
  primary key (day, task_number)
);

-- ----------------------------------------------------------------------------
-- Progresso real da jogadora. Uma linha por tarefa (7 dias x 3 = 21 linhas).
-- Sem coluna de usuário porque o app é de jogador único (a Débora).
-- ----------------------------------------------------------------------------
create table if not exists progress (
  day integer not null references day_config(day) on delete cascade,
  task_number integer not null check (task_number between 1 and 3),
  completed boolean not null default false,
  photo_data_url text,
  ai_feedback text,
  attempts integer not null default 0,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (day, task_number)
);

-- RLS ligado, sem policies: só a service_role key (usada exclusivamente em
-- Server Actions, nunca no client) consegue ler/escrever essas tabelas.
alter table day_config enable row level security;
alter table task_config enable row level security;
alter table progress enable row level security;

-- ============================================================================
-- SEED — conteúdo de exemplo. EDITE os textos abaixo com as tarefas,
-- recompensas e esconderijos reais antes de lançar o app para a Débora.
-- ============================================================================

insert into day_config (day, theme, reward_text, hiding_spot) values
  (1, 'Início da Operação',          'EDITAR: recompensa do dia 1', 'EDITAR: onde está escondido o item do dia 1'),
  (2, 'Reconhecimento',              'EDITAR: recompensa do dia 2', 'EDITAR: onde está escondido o item do dia 2'),
  (3, 'Infiltração',                 'EDITAR: recompensa do dia 3', 'EDITAR: onde está escondido o item do dia 3'),
  (4, 'Ponto Médio',                 'EDITAR: recompensa do dia 4', 'EDITAR: onde está escondido o item do dia 4'),
  (5, 'Contra-Ataque',               'EDITAR: recompensa do dia 5', 'EDITAR: onde está escondido o item do dia 5'),
  (6, 'Reta Final',                  'EDITAR: recompensa do dia 6', 'EDITAR: onde está escondido o item do dia 6'),
  (7, 'Missão Cumprida',             'EDITAR: recompensa final',    'EDITAR: onde está escondido o item final')
on conflict (day) do nothing;

insert into task_config (day, task_number, title, description, ai_criteria) values
  (1, 1, 'EDITAR: título da tarefa 1.1', 'EDITAR: instrução da tarefa 1.1', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),
  (1, 2, 'EDITAR: título da tarefa 1.2', 'EDITAR: instrução da tarefa 1.2', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),
  (1, 3, 'EDITAR: título da tarefa 1.3', 'EDITAR: instrução da tarefa 1.3', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),

  (2, 1, 'EDITAR: título da tarefa 2.1', 'EDITAR: instrução da tarefa 2.1', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),
  (2, 2, 'EDITAR: título da tarefa 2.2', 'EDITAR: instrução da tarefa 2.2', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),
  (2, 3, 'EDITAR: título da tarefa 2.3', 'EDITAR: instrução da tarefa 2.3', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),

  (3, 1, 'EDITAR: título da tarefa 3.1', 'EDITAR: instrução da tarefa 3.1', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),
  (3, 2, 'EDITAR: título da tarefa 3.2', 'EDITAR: instrução da tarefa 3.2', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),
  (3, 3, 'EDITAR: título da tarefa 3.3', 'EDITAR: instrução da tarefa 3.3', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),

  (4, 1, 'EDITAR: título da tarefa 4.1', 'EDITAR: instrução da tarefa 4.1', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),
  (4, 2, 'EDITAR: título da tarefa 4.2', 'EDITAR: instrução da tarefa 4.2', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),
  (4, 3, 'EDITAR: título da tarefa 4.3', 'EDITAR: instrução da tarefa 4.3', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),

  (5, 1, 'EDITAR: título da tarefa 5.1', 'EDITAR: instrução da tarefa 5.1', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),
  (5, 2, 'EDITAR: título da tarefa 5.2', 'EDITAR: instrução da tarefa 5.2', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),
  (5, 3, 'EDITAR: título da tarefa 5.3', 'EDITAR: instrução da tarefa 5.3', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),

  (6, 1, 'EDITAR: título da tarefa 6.1', 'EDITAR: instrução da tarefa 6.1', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),
  (6, 2, 'EDITAR: título da tarefa 6.2', 'EDITAR: instrução da tarefa 6.2', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),
  (6, 3, 'EDITAR: título da tarefa 6.3', 'EDITAR: instrução da tarefa 6.3', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),

  (7, 1, 'EDITAR: título da tarefa 7.1', 'EDITAR: instrução da tarefa 7.1', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),
  (7, 2, 'EDITAR: título da tarefa 7.2', 'EDITAR: instrução da tarefa 7.2', 'EDITAR: o que a foto precisa mostrar para ser aprovada'),
  (7, 3, 'EDITAR: título da tarefa 7.3', 'EDITAR: instrução da tarefa 7.3', 'EDITAR: o que a foto precisa mostrar para ser aprovada')
on conflict (day, task_number) do nothing;

insert into progress (day, task_number, completed)
select day, task_number, false
from task_config
on conflict (day, task_number) do nothing;
