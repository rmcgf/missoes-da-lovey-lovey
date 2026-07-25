const TIMEZONE = 'America/Sao_Paulo';

export type WindowStatus = 'before' | 'active' | 'after';

export interface MissionWindow {
  status: WindowStatus;
  todayStr: string;
  startStr: string;
  endStr: string;
  /** 0 antes de começar, 1..totalDays durante/depois da operação */
  currentDay: number;
  totalDays: number;
}

function getEnv(name: string, fallback: string): string {
  return process.env[name] ?? fallback;
}

function parseDateStr(dateStr: string): [number, number, number] {
  const [y, m, d] = dateStr.split('-').map(Number);
  return [y, m - 1, d];
}

function toUtcMs(dateStr: string): number {
  const [y, m, d] = parseDateStr(dateStr);
  return Date.UTC(y, m, d);
}

function daysBetween(fromStr: string, toStr: string): number {
  return Math.round((toUtcMs(toStr) - toUtcMs(fromStr)) / 86_400_000);
}

/** Data de "hoje" no fuso horário da operação, formato YYYY-MM-DD. */
function todayInTimezone(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/**
 * Calcula, sempre a partir do relógio do servidor (nunca do cliente), se a
 * operação está ativa e qual é o dia corrente da missão.
 */
export function getMissionWindow(): MissionWindow {
  const startStr = getEnv('MISSION_START_DATE', '2026-07-26');
  const endStr = getEnv('MISSION_END_DATE', '2026-08-01');
  const todayStr = todayInTimezone();

  const totalDays = daysBetween(startStr, endStr) + 1;

  if (todayStr < startStr) {
    return { status: 'before', todayStr, startStr, endStr, currentDay: 0, totalDays };
  }
  if (todayStr > endStr) {
    return { status: 'after', todayStr, startStr, endStr, currentDay: totalDays, totalDays };
  }
  return {
    status: 'active',
    todayStr,
    startStr,
    endStr,
    currentDay: daysBetween(startStr, todayStr) + 1,
    totalDays,
  };
}

/** Um dia só pode ser acessado se a operação já começou e o dia já chegou. */
export function isDayAccessible(day: number, window: MissionWindow): boolean {
  if (window.status === 'before') return false;
  if (window.status === 'after') return day <= window.totalDays;
  return day <= window.currentDay;
}
