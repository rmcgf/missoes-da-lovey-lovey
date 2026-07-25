import { redirect } from 'next/navigation';
import { hasValidSession } from '@/lib/auth';
import { getMissionWindow } from '@/lib/date';
import LoginForm from '@/components/LoginForm';
import LockedBeforeScreen from '@/components/LockedBeforeScreen';

export default async function HomePage() {
  const authed = await hasValidSession();
  if (!authed) {
    return <LoginForm />;
  }

  const window = getMissionWindow();
  if (window.status === 'before') {
    return <LockedBeforeScreen window={window} />;
  }

  const targetDay = window.status === 'after' ? window.totalDays : window.currentDay;
  redirect(`/dia/${targetDay}`);
}
