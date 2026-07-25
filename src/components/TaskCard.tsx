'use client';

import { useRef, useState, useTransition, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, CheckCircle2, Lock, Loader2, RotateCcw, AlertTriangle } from 'lucide-react';
import type { TaskView } from '@/lib/mission';
import { submitTaskProof } from '@/app/actions';
import { compressImageToDataUrl } from '@/lib/compress-image';

type Status = 'completed' | 'active' | 'locked';

export default function TaskCard({ task, status }: { task: TaskView; status: Status }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ success: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const isLocked = status === 'locked';
  const isCompleted = status === 'completed';

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setFeedback(null);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setPreview(dataUrl);
    } catch {
      setError('Não foi possível processar a foto. Tente outra.');
    }
  }

  function handleSubmit() {
    if (!preview) return;
    setError(null);
    startTransition(async () => {
      const result = await submitTaskProof({
        day: task.day,
        taskNumber: task.task_number,
        photoDataUrl: preview,
      });

      if (!result.ok) {
        setError(result.error ?? 'Algo deu errado. Tente novamente.');
        return;
      }

      setFeedback({ success: Boolean(result.success), text: result.feedback ?? '' });
      if (result.success) {
        router.refresh();
      }
    });
  }

  function retry() {
    setPreview(null);
    setFeedback(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
  }

  return (
    <div
      className={[
        'rounded-2xl border p-4 transition-all',
        isCompleted && 'border-mission-accent/40 bg-mission-accent/5',
        status === 'active' &&
          'border-mission-accent bg-mission-panel shadow-[0_0_25px_-8px_rgba(57,255,136,0.5)]',
        isLocked && 'border-mission-border bg-mission-panel/40 opacity-50',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 shrink-0">
          {isCompleted && <CheckCircle2 className="h-6 w-6 text-mission-accent" />}
          {status === 'active' && <Camera className="h-6 w-6 animate-pulse-glow text-mission-accent" />}
          {isLocked && <Lock className="h-6 w-6 text-white/30" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs uppercase tracking-widest text-white/40">Tarefa {task.task_number}</p>
          <h3 className="font-semibold text-white">{task.title}</h3>
          {!isLocked && <p className="mt-1 text-sm text-white/70">{task.description}</p>}
        </div>
      </div>

      {status === 'active' && (
        <div className="mt-4 space-y-3">
          {!preview && (
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-mission-accent/50 bg-black/20 py-6 text-sm font-medium text-mission-accent active:scale-[0.98]">
              <Camera className="h-5 w-5" />
              Tirar foto da prova
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleFile}
              />
            </label>
          )}

          {preview && !feedback && (
            <div className="space-y-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="Prova capturada" className="max-h-64 w-full rounded-xl object-cover" />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={retry}
                  disabled={isPending}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 py-2.5 text-sm text-white/70 disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4" /> Tirar outra
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isPending}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-mission-accent py-2.5 text-sm font-semibold text-black disabled:opacity-60"
                >
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                  {isPending ? 'Analisando...' : 'Enviar prova'}
                </button>
              </div>
            </div>
          )}

          {error && (
            <p className="flex items-start gap-1.5 text-sm text-mission-accent2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
            </p>
          )}

          {feedback && (
            <div
              className={[
                'rounded-xl border p-3 text-sm',
                feedback.success
                  ? 'border-mission-accent/40 bg-mission-accent/10 text-mission-accent'
                  : 'border-mission-accent2/40 bg-mission-accent2/10 text-mission-accent2',
              ].join(' ')}
            >
              <p>{feedback.text}</p>
              {!feedback.success && (
                <button
                  type="button"
                  onClick={retry}
                  className="mt-2 flex items-center gap-1.5 text-xs font-semibold underline underline-offset-2"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Tentar de novo
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {isCompleted && task.progress.ai_feedback && (
        <p className="mt-3 rounded-xl border border-mission-accent/20 bg-black/20 p-2.5 text-xs text-white/60">
          {task.progress.ai_feedback}
        </p>
      )}
    </div>
  );
}
