import { describe, expect, it } from 'vitest';
import { pickupHours, pickupProblem } from '../src/domain/pickupHours.js';

const day = (open: boolean, from = '08:00', to = '17:00') => ({ open, from, to });
const week = (open: ReturnType<typeof day>) => ({ mon: open, tue: open, wed: open, thu: open, fri: open, sat: day(false), sun: day(false) });
const tz = 'America/Santo_Domingo';

describe('horario de recogida', () => {
  it('usa el de la sucursal y, si no tiene días abiertos o no existe, el de la compañía', () => {
    const branch = week(day(true, '09:00', '12:00'));
    const company = week(day(true));
    expect(pickupHours(branch, company)?.source).toBe('branch');
    expect(pickupHours(week(day(false)), company)?.source).toBe('company');
    expect(pickupHours(null, company)?.source).toBe('company');
    expect(pickupHours(null, null)).toBeNull();
  });

  it('rechaza una hora después del cierre, antes de la apertura o en un día cerrado', () => {
    const hours = pickupHours(null, week(day(true)))!;
    // 2026-11-30 es lunes; Santo Domingo es UTC-4.
    expect(pickupProblem(new Date('2026-11-30T16:00:00Z'), tz, hours)).toBeNull(); // 12:00
    expect(pickupProblem(new Date('2026-11-30T21:00:00Z'), tz, hours)).toBeNull(); // 17:00
    expect(pickupProblem(new Date('2026-11-30T21:15:00Z'), tz, hours)).toMatch(/entre 8:00 AM y 5:00 PM/);
    expect(pickupProblem(new Date('2026-11-30T11:00:00Z'), tz, hours)).toMatch(/entre 8:00 AM y 5:00 PM/);
    expect(pickupProblem(new Date('2026-11-29T16:00:00Z'), tz, hours)).toMatch(/no abre ese día/);
  });
});
