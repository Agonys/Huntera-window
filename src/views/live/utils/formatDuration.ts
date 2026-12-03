const MINUTES_PER_HOUR = 60;

function split(totalMinutes: number): { hours: number; minutes: string } {
  return {
    hours: Math.floor(totalMinutes / MINUTES_PER_HOUR),
    minutes: String(totalMinutes % MINUTES_PER_HOUR).padStart(2, '0'),
  };
}

/** 125 → "2:05" */
export function formatClock(totalMinutes: number): string {
  const { hours, minutes } = split(totalMinutes);

  return `${hours}:${minutes}`;
}

/** 125 → "2h 05m", 45 → "45m" */
export function formatDuration(totalMinutes: number): string {
  if (totalMinutes < MINUTES_PER_HOUR) return `${totalMinutes}m`;

  const { hours, minutes } = split(totalMinutes);

  return `${hours}h ${minutes}m`;
}
