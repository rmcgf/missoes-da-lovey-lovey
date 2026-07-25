import { Lock } from 'lucide-react';
import type { MissionWindow } from '@/lib/date';

function formatBr(dateStr: string): string {
  return dateStr.split('-').reverse().join('/');
}

export default function LockedBeforeScreen({ window }: { window: MissionWindow }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-mission-bg px-6 text-center text-white">
      <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/20 bg-white/5">
        <Lock className="h-8 w-8 text-white/40" />
      </div>
      <p className="mt-6 text-xs uppercase tracking-[0.3em] text-white/40">Missões da Lovey Lovey</p>
      <h1 className="mt-2 text-2xl font-bold">A missão ainda não começou</h1>
      <p className="mt-2 max-w-xs text-sm text-white/50">
        Volte em {formatBr(window.startStr)} para receber sua primeira tarefa, agente.
      </p>
    </main>
  );
}
