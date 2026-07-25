'use client';

import type { DayView } from '@/lib/mission';
import TaskCard from './TaskCard';
import CelebrationScreen from './CelebrationScreen';

export default function DayScreen({
  dayView,
  isActiveDay,
}: {
  dayView: DayView;
  isActiveDay: boolean;
}) {
  if (dayView.allCompleted) {
    return <CelebrationScreen dayView={dayView} />;
  }

  const unlocked = dayView.tasks.find((t) => !t.progress.completed)?.task_number ?? dayView.tasks.length + 1;

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 pb-10 pt-4">
      {dayView.tasks.map((task) => {
        const status =
          task.progress.completed ? 'completed' : task.task_number === unlocked && isActiveDay ? 'active' : 'locked';
        return <TaskCard key={task.task_number} task={task} status={status} />;
      })}
      {!isActiveDay && (
        <p className="mt-2 text-center text-xs text-white/40">
          Este dia já passou. As tarefas não concluídas ficaram para trás, agente.
        </p>
      )}
    </div>
  );
}
