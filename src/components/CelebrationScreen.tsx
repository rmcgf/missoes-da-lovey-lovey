'use client';

import { useState } from 'react';
import { Gift, MapPin, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import type { DayView } from '@/lib/mission';

export default function CelebrationScreen({ dayView }: { dayView: DayView }) {
  const [showTasks, setShowTasks] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 animate-pop-in flex-col items-center gap-6 px-4 pb-10 pt-8 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-mission-gold bg-mission-gold/10">
        <Sparkles className="h-10 w-10 text-mission-gold" />
      </div>

      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-mission-accent">
          Missão do dia {dayView.day} cumprida
        </p>
        <h1 className="mt-2 text-2xl font-bold text-white">Você conseguiu, agente!</h1>
      </div>

      <div className="w-full space-y-3 rounded-2xl border border-mission-gold/30 bg-mission-gold/5 p-5 text-left">
        <div className="flex items-start gap-3">
          <Gift className="mt-0.5 h-5 w-5 shrink-0 text-mission-gold" />
          <div>
            <p className="text-xs uppercase tracking-widest text-mission-gold/70">Recompensa do dia</p>
            <p className="text-white">{dayView.rewardText}</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-mission-gold" />
          <div>
            <p className="text-xs uppercase tracking-widest text-mission-gold/70">Local escondido</p>
            <p className="text-white">{dayView.hidingSpot}</p>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setShowTasks((v) => !v)}
        className="flex items-center gap-1.5 text-xs text-white/50 underline-offset-2 hover:underline"
      >
        {showTasks ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        {showTasks ? 'Esconder tarefas concluídas' : 'Ver tarefas concluídas'}
      </button>

      {showTasks && (
        <div className="w-full space-y-2 text-left">
          {dayView.tasks.map((t) => (
            <div key={t.task_number} className="rounded-xl border border-white/10 bg-black/20 p-3">
              <p className="text-xs uppercase tracking-widest text-white/40">Tarefa {t.task_number}</p>
              <p className="text-sm font-medium text-white">{t.title}</p>
              {t.progress.ai_feedback && (
                <p className="mt-1 text-xs text-white/50">{t.progress.ai_feedback}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
