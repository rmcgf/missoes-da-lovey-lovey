'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createSession, destroySession, hasValidSession } from '@/lib/auth';
import { getMissionWindow, isDayAccessible } from '@/lib/date';
import { getSupabaseAdmin } from '@/lib/supabase';
import { verifyTaskPhoto } from '@/lib/anthropic';

export interface LoginState {
  error?: string;
}

export async function login(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const passcode = String(formData.get('passcode') ?? '').trim();
  const expected = process.env.MISSION_PASSCODE;

  if (!expected) {
    return { error: 'Servidor mal configurado (MISSION_PASSCODE ausente).' };
  }
  if (!passcode || passcode !== expected) {
    return { error: 'Senha incorreta, agente. Tente novamente.' };
  }

  await createSession();

  const window = getMissionWindow();
  if (window.status === 'before') {
    redirect('/');
  }
  const targetDay = window.status === 'after' ? window.totalDays : window.currentDay;
  redirect(`/dia/${targetDay}`);
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect('/');
}

export interface SubmitProofResult {
  ok: boolean;
  success?: boolean;
  feedback?: string;
  error?: string;
}

export async function submitTaskProof(input: {
  day: number;
  taskNumber: number;
  photoDataUrl: string;
}): Promise<SubmitProofResult> {
  const { day, taskNumber, photoDataUrl } = input;

  if (!(await hasValidSession())) {
    return { ok: false, error: 'Sessão expirada. Faça login novamente.' };
  }

  if (!Number.isInteger(day) || !Number.isInteger(taskNumber) || taskNumber < 1 || taskNumber > 3) {
    return { ok: false, error: 'Requisição inválida.' };
  }

  const window = getMissionWindow();
  if (window.status !== 'active' || day !== window.currentDay) {
    return { ok: false, error: 'Essa tarefa não está disponível hoje.' };
  }
  if (!isDayAccessible(day, window)) {
    return { ok: false, error: 'Esse dia ainda não foi liberado.' };
  }
  if (!photoDataUrl || !photoDataUrl.startsWith('data:image/')) {
    return { ok: false, error: 'Foto inválida. Tire a foto novamente.' };
  }

  const supabase = getSupabaseAdmin();

  const { data: progressRows, error: progErr } = await supabase
    .from('progress')
    .select('*')
    .eq('day', day)
    .order('task_number');
  if (progErr || !progressRows) {
    return { ok: false, error: 'Não foi possível carregar o progresso.' };
  }

  if (taskNumber > 1) {
    const prev = progressRows.find((p) => p.task_number === taskNumber - 1);
    if (!prev?.completed) {
      return { ok: false, error: 'Complete a tarefa anterior primeiro.' };
    }
  }

  const current = progressRows.find((p) => p.task_number === taskNumber);
  if (current?.completed) {
    return { ok: false, error: 'Essa tarefa já foi concluída.' };
  }

  const { data: taskConfig, error: taskErr } = await supabase
    .from('task_config')
    .select('*')
    .eq('day', day)
    .eq('task_number', taskNumber)
    .single();
  if (taskErr || !taskConfig) {
    return { ok: false, error: 'Tarefa não encontrada.' };
  }

  let verdict;
  if (process.env.TEST_MODE === 'true') {
    verdict = { success: true, feedback: '✅ Modo teste: tarefa aprovada automaticamente!' };
  } else {
    try {
      verdict = await verifyTaskPhoto({
        taskTitle: taskConfig.title,
        taskDescription: taskConfig.description,
        aiCriteria: taskConfig.ai_criteria,
        photoDataUrl,
      });
    } catch (err) {
      console.error('Falha ao chamar a IA de visão:', err);
      return { ok: false, error: 'Falha ao analisar a foto. Tente novamente em instantes.' };
    }
  }

  const attempts = (current?.attempts ?? 0) + 1;

  const { error: upsertErr } = await supabase.from('progress').upsert(
    {
      day,
      task_number: taskNumber,
      completed: verdict.success,
      photo_data_url: photoDataUrl,
      ai_feedback: verdict.feedback,
      attempts,
      completed_at: verdict.success ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'day,task_number' }
  );

  if (upsertErr) {
    console.error('Falha ao salvar progresso:', upsertErr);
    return { ok: false, error: 'Falha ao salvar o progresso. Tente novamente.' };
  }

  revalidatePath(`/dia/${day}`);

  return { ok: true, success: verdict.success, feedback: verdict.feedback };
}
