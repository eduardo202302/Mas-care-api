import { z } from 'zod';

export const weekDays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Usa el formato HH:mm.');

const daySchedule = z
  .object({ open: z.boolean(), from: time, to: time })
  .strict()
  .refine((day) => !day.open || day.from < day.to, {
    message: 'La hora de cierre debe ser posterior a la de apertura.',
  });

export const weeklySchedule = z
  .object({
    mon: daySchedule,
    tue: daySchedule,
    wed: daySchedule,
    thu: daySchedule,
    fri: daySchedule,
    sat: daySchedule,
    sun: daySchedule,
  })
  .strict();

export const hasOpenDay = (schedule: z.infer<typeof weeklySchedule>) => weekDays.some((day) => schedule[day].open);
