import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Usa a service_role key — só deve ser importado a partir de Server Actions
// ou de outro código que roda exclusivamente no servidor. Nunca importe este
// módulo em um componente "use client".
let adminClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (adminClient) return adminClient;

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY não configuradas');
  }

  adminClient = createClient(url, key, {
    auth: { persistSession: false },
  });
  return adminClient;
}

export interface DayConfigRow {
  day: number;
  theme: string;
  reward_text: string;
  hiding_spot: string;
}

export interface TaskConfigRow {
  day: number;
  task_number: number;
  title: string;
  description: string;
  ai_criteria: string;
}

export interface ProgressRow {
  day: number;
  task_number: number;
  completed: boolean;
  photo_data_url: string | null;
  ai_feedback: string | null;
  attempts: number;
  completed_at: string | null;
  updated_at: string;
}
