import { Shield, LogOut } from 'lucide-react';
import { logout } from '@/app/actions';

export default function MissionHeader({
  day,
  totalDays,
  theme,
}: {
  day: number;
  totalDays: number;
  theme: string;
}) {
  return (
    <header className="sticky top-0 z-10 border-b border-mission-border bg-mission-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-mission-accent" />
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-white/40">Missões da Lovey Lovey</p>
            <p className="text-sm font-semibold text-white">
              Dia {day}/{totalDays} · {theme}
            </p>
          </div>
        </div>
        <form action={logout}>
          <button type="submit" className="rounded-lg p-2 text-white/40 hover:text-white/70" aria-label="Sair">
            <LogOut className="h-4 w-4" />
          </button>
        </form>
      </div>
      <div className="h-1 w-full bg-mission-border">
        <div
          className="h-full bg-mission-accent transition-all"
          style={{ width: `${Math.min(100, (day / totalDays) * 100)}%` }}
        />
      </div>
    </header>
  );
}
