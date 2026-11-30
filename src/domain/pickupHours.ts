import { hasOpenDay, weekDays, weeklySchedule } from '../schemas/schedule.js';
import type { z } from 'zod';

export type WeeklySchedule = z.infer<typeof weeklySchedule>;
export type PickupHours = { schedule: WeeklySchedule; source: 'branch' | 'company' };

/** Horario guardado válido y con al menos un día abierto; cualquier otro valor cuenta como "sin horario". */
function usableSchedule(value: unknown): WeeklySchedule | null {
  const parsed = weeklySchedule.safeParse(value);
  return parsed.success && hasOpenDay(parsed.data) ? parsed.data : null;
}

/** Horario que limita la recogida: el de la sucursal y, si no tiene, el de la compañía. */
export function pickupHours(branchHours: unknown, companyHours: unknown): PickupHours | null {
  const branch = usableSchedule(branchHours);
  if (branch) return { schedule: branch, source: 'branch' };
  const company = usableSchedule(companyHours);
  return company ? { schedule: company, source: 'company' } : null;
}

const WEEKDAY_KEYS: Record<string, (typeof weekDays)[number]> = { Mon: 'mon', Tue: 'tue', Wed: 'wed', Thu: 'thu', Fri: 'fri', Sat: 'sat', Sun: 'sun' };

const clock12 = (time: string) => {
  const [hour = 0, minute = 0] = time.split(':').map(Number);
  return `${hour % 12 === 0 ? 12 : hour % 12}:${String(minute).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`;
};

/** Motivo por el que la recogida cae fuera del horario, o null si está dentro. */
export function pickupProblem(instant: Date, timezone: string, hours: PickupHours): string | null {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: timezone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(instant);
  const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  const day = hours.schedule[WEEKDAY_KEYS[pick('weekday')] ?? 'mon'];
  const place = hours.source === 'branch' ? 'La sucursal' : 'La compañía';
  if (!day.open) return `${place} no abre ese día.`;
  const time = `${pick('hour')}:${pick('minute')}`;
  if (time < day.from || time > day.to) {
    return `La recogida debe ser entre ${clock12(day.from)} y ${clock12(day.to)}.`;
  }
  return null;
}
