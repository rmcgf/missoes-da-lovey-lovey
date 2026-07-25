import { notFound, redirect } from 'next/navigation';
import { hasValidSession } from '@/lib/auth';
import { getMissionWindow, isDayAccessible } from '@/lib/date';
import { getDayView } from '@/lib/mission';
import MissionHeader from '@/components/MissionHeader';
import DayScreen from '@/components/DayScreen';

export default async function DayPage({ params }: { params: Promise<{ day: string }> }) {
  const { day: dayParam } = await params;
  const day = Number(dayParam);

  if (!(await hasValidSession())) {
    redirect('/');
  }

  const window = getMissionWindow();
  if (window.status === 'before') {
    redirect('/');
  }
  if (!Number.isInteger(day) || day < 1 || day > window.totalDays) {
    notFound();
  }
  if (!isDayAccessible(day, window)) {
    const fallback = window.status === 'after' ? window.totalDays : window.currentDay;
    redirect(`/dia/${fallback}`);
  }

  const dayView = await getDayView(day);
  const isActiveDay = window.status === 'active' && day === window.currentDay;

  return (
    <main className="flex min-h-screen flex-col bg-mission-bg text-white">
      <MissionHeader day={day} totalDays={window.totalDays} theme={dayView.theme} />
      <DayScreen dayView={dayView} isActiveDay={isActiveDay} />
    </main>
  );
}
