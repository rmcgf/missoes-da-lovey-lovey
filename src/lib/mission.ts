import { getSupabaseAdmin, type ProgressRow, type TaskConfigRow } from './supabase';

export interface TaskView extends TaskConfigRow {
  progress: ProgressRow;
}

export interface DayView {
  day: number;
  theme: string;
  rewardText: string;
  hidingSpot: string;
  tasks: TaskView[];
  allCompleted: boolean;
}

function emptyProgress(day: number, taskNumber: number): ProgressRow {
  return {
    day,
    task_number: taskNumber,
    completed: false,
    photo_data_url: null,
    ai_feedback: null,
    attempts: 0,
    completed_at: null,
    updated_at: new Date().toISOString(),
  };
}

export async function getDayView(day: number): Promise<DayView> {
  const supabase = getSupabaseAdmin();

  const [dayConfigRes, taskConfigRes, progressRes] = await Promise.all([
    supabase.from('day_config').select('*').eq('day', day).single(),
    supabase.from('task_config').select('*').eq('day', day).order('task_number'),
    supabase.from('progress').select('*').eq('day', day).order('task_number'),
  ]);

  if (dayConfigRes.error || !dayConfigRes.data) {
    throw new Error(`Configuração do dia ${day} não encontrada. Rode o supabase/schema.sql.`);
  }
  if (taskConfigRes.error || !taskConfigRes.data) {
    throw new Error(`Tarefas do dia ${day} não encontradas.`);
  }

  const progressRows = progressRes.data ?? [];
  const progressByTask = new Map(progressRows.map((p) => [p.task_number, p]));

  const tasks: TaskView[] = taskConfigRes.data.map((t) => ({
    ...t,
    progress: progressByTask.get(t.task_number) ?? emptyProgress(day, t.task_number),
  }));

  return {
    day,
    theme: dayConfigRes.data.theme,
    rewardText: dayConfigRes.data.reward_text,
    hidingSpot: dayConfigRes.data.hiding_spot,
    tasks,
    allCompleted: tasks.length > 0 && tasks.every((t) => t.progress.completed),
  };
}

/** Número da próxima tarefa a ser feita (1-3), ou 4 se o dia está completo. */
export function unlockedTaskNumber(tasks: TaskView[]): number {
  const firstIncomplete = tasks.find((t) => !t.progress.completed);
  return firstIncomplete ? firstIncomplete.task_number : tasks.length + 1;
}
