/**
 * Pure coverage calculations for treatments.
 *
 * This module intentionally has no Express, Prisma or database imports so the
 * medication coverage rules can be tested without infrastructure.
 */

export const derivedStatuses = [
  'vencido',
  'vence_pronto',
  'retiro_pendiente',
  'proxima_reposicion',
  'al_dia',
] as const;
export type DerivedStatus = (typeof derivedStatuses)[number];

export const treatmentStatuses = ['active', 'paused', 'finished'] as const;
export type TreatmentStatus = (typeof treatmentStatuses)[number];

export const refillCycleStatuses = [
  'to_notify',
  'notified',
  'confirmed',
  'prepared',
  'delivered',
  'not_picked_up',
  'cancelled',
] as const;
export type RefillCycleStatus = (typeof refillCycleStatuses)[number];

export type DecimalLike = number | string;

export type CoverageSettings = {
  dueSoonDays: number;
  upcomingDays: number;
  prescriptionWarningDays: number;
};

export type CoverageTreatment = {
  status: TreatmentStatus;
  startDate: Date;
  quantityPerCycle: DecimalLike;
  dosePerIntake: DecimalLike;
  intakesPerDay: DecimalLike;
  coverageEndOn: Date | null;
  coverageManuallyAdjusted: boolean;
  prescriptionExpiresOn: Date | null;
  /** Última entrega registrada; sirve para silenciar el aviso de receta. */
  lastDeliveryOn?: Date | string | null;
};

export type CoverageCycle = {
  status: RefillCycleStatus;
  hasDelivery: boolean;
} | null;

export type DerivedCoverage = {
  status: DerivedStatus | null;
  daysRemaining: number | null;
  prescriptionFlag: boolean;
};

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export class CoverageInputError extends RangeError {
  constructor(message: string) {
    super(message);
    this.name = 'CoverageInputError';
  }
}

export function toNumber(value: DecimalLike): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed)) throw new CoverageInputError('El valor debe ser un número finito');
  return parsed;
}

function assertPositive(value: DecimalLike, label: string): number {
  const parsed = toNumber(value);
  if (parsed <= 0) throw new CoverageInputError(`${label} debe ser mayor que cero`);
  return parsed;
}

/** Converts any date-like value to a UTC midnight Date so day math is stable. */
export function toDateOnly(value: Date | string): Date {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) throw new CoverageInputError('Fecha inválida');
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function addDays(date: Date, days: number): Date {
  return new Date(toDateOnly(date).getTime() + days * MILLISECONDS_PER_DAY);
}

export function subtractDays(date: Date, days: number): Date {
  return addDays(date, -days);
}

/** Whole calendar days from one UTC date-only value to another. */
export function daysBetween(from: Date, to: Date): number {
  return Math.round((toDateOnly(to).getTime() - toDateOnly(from).getTime()) / MILLISECONDS_PER_DAY);
}

/**
 * units_per_day = dose_per_intake × intakes_per_day.
 * Fractional doses (0.5 tablet) and weekly intakes (1/7) are supported.
 */
export function unitsPerDay(dosePerIntake: DecimalLike, intakesPerDay: DecimalLike): number {
  const dose = assertPositive(dosePerIntake, 'La dosis por toma');
  const intakes = assertPositive(intakesPerDay, 'Las tomas por día');
  return dose * intakes;
}

/**
 * Days from the first dose to the last dose the quantity covers:
 * floor((doses - 1) ÷ intakes_per_day), with doses = floor(quantity ÷ dose).
 *
 * Coverage ends ON the day of the last dose, not the day after it: 30 units
 * taken once a day from the 1st are taken through the 30th (offset 29), and
 * 30 units taken every 15 days (intakes_per_day = 1/15) end on day 435.
 * Partial doses do not count, and a tiny epsilon compensates for binary
 * floating-point representations of decimal inputs (0.3 / 0.1 must be 3).
 */
export function lastDoseOffsetDays(quantity: DecimalLike, dosePerIntake: DecimalLike, intakesPerDay: DecimalLike): number {
  const amount = assertPositive(quantity, 'La cantidad');
  const dose = assertPositive(dosePerIntake, 'La dosis por toma');
  const intakes = assertPositive(intakesPerDay, 'Las tomas por día');
  const doses = Math.floor(amount / dose + 1e-9);
  return doses < 1 ? 0 : Math.floor((doses - 1) / intakes + 1e-9);
}

/** El tratamiento ya tiene cobertura hasta su fecha de fin: no necesita más reposiciones. */
export function coverageReachesEndDate(endDate?: Date | null, coverageEndOn?: Date | null): boolean {
  if (!endDate || !coverageEndOn) return false;
  return toDateOnly(coverageEndOn).getTime() >= toDateOnly(endDate).getTime();
}

/**
 * First day the delivered quantity starts to be consumed. A delivery that
 * arrives before the previous coverage ends first uses up what is left, so the
 * new quantity starts the day after the previous end; otherwise it starts on
 * the delivery day.
 */
export function supplyStartDate(deliveredOn: Date, previousCoverageEndOn?: Date | null): Date {
  const delivered = toDateOnly(deliveredOn);
  if (!previousCoverageEndOn) return delivered;
  const afterPrevious = addDays(toDateOnly(previousCoverageEndOn), 1);
  return afterPrevious.getTime() > delivered.getTime() ? afterPrevious : delivered;
}

/** Coverage end after chaining deliveries oldest-first, carrying over the leftover of each early refill. */
export function coverageEndFromDeliveries(
  deliveries: { deliveredOn: Date; quantity: DecimalLike }[],
  dosePerIntake: DecimalLike,
  intakesPerDay: DecimalLike,
): Date | null {
  let end: Date | null = null;
  for (const delivery of [...deliveries].sort((a, b) => a.deliveredOn.getTime() - b.deliveredOn.getTime())) {
    end = addDays(
      supplyStartDate(delivery.deliveredOn, end),
      lastDoseOffsetDays(delivery.quantity, dosePerIntake, intakesPerDay),
    );
  }
  return end;
}

/**
 * Calculates the stored coverage end date: the day of the last dose the
 * quantity covers.
 *
 * With deliveries, the last delivery date and its quantity are the basis.
 * Without deliveries, the treatment start date and its initial cycle quantity
 * are used. A manual adjustment wins until the next delivery (callers should
 * pass coverageManuallyAdjusted: false when registering a delivery).
 */
export function calculateCoverageEndOn(input: {
  startDate: Date;
  quantityPerCycle: DecimalLike;
  dosePerIntake: DecimalLike;
  intakesPerDay: DecimalLike;
  lastDeliveryOn?: Date | null;
  lastDeliveryQuantity?: DecimalLike | null;
  /** Fin de cobertura vigente antes de esta entrega: si aún no termina, lo que sobra se suma. */
  previousCoverageEndOn?: Date | null;
  coverageEndOn?: Date | null;
  coverageManuallyAdjusted?: boolean;
}): Date {
  if (input.coverageManuallyAdjusted && input.coverageEndOn) {
    return toDateOnly(input.coverageEndOn);
  }
  const hasDelivery = input.lastDeliveryOn != null;
  const baseDate = hasDelivery
    ? supplyStartDate(input.lastDeliveryOn!, input.previousCoverageEndOn)
    : input.startDate;
  const quantity = hasDelivery && input.lastDeliveryQuantity != null
    ? input.lastDeliveryQuantity
    : input.quantityPerCycle;
  return addDays(baseDate, lastDoseOffsetDays(quantity, input.dosePerIntake, input.intakesPerDay));
}

/** Days left from today through coverage_end_on. Zero means coverage ends today. */
export function daysRemaining(treatment: CoverageTreatment, today: Date): number | null {
  if (!treatment.coverageEndOn) return null;
  return daysBetween(today, treatment.coverageEndOn);
}

/**
 * Aviso independiente de receta. Un tratamiento finalizado no renueva receta y
 * una entrega reciente ya resolvió la reposición: el aviso se calla mientras
 * quede cobertura por encima de la ventana de aviso y reaparece cuando se
 * acerca la próxima reposición.
 */
export function prescriptionFlag(
  treatment: CoverageTreatment,
  today: Date,
  settings: CoverageSettings,
): boolean {
  if (treatment.status === 'finished' || !treatment.prescriptionExpiresOn) return false;
  const warningLimit = addDays(today, settings.prescriptionWarningDays);
  if (toDateOnly(treatment.prescriptionExpiresOn).getTime() > warningLimit.getTime()) return false;
  if (treatment.lastDeliveryOn) {
    const remaining = daysRemaining(treatment, today);
    if (remaining !== null && remaining > settings.prescriptionWarningDays) return false;
  }
  return true;
}

/**
 * A prescription authorises deliveries through its own expiry day: it is only
 * expired once that calendar day has already passed. Treatments without an
 * expiry date are never blocked (the date is optional).
 */
export function isPrescriptionExpired(
  treatment: { prescriptionExpiresOn: Date | string | null },
  today: Date,
): boolean {
  if (!treatment.prescriptionExpiresOn) return false;
  return toDateOnly(treatment.prescriptionExpiresOn).getTime() < toDateOnly(today).getTime();
}

/**
 * Derived status precedence (first match wins):
 * 1. vencido           coverage_end_on < today
 * 2. vence_pronto      days remaining <= due_soon_days
 * 3. retiro_pendiente  open cycle prepared and without deliveries
 * 4. proxima_reposicion days remaining <= upcoming_days
 * 5. al_dia            everything else
 *
 * Paused and finished treatments have no derived status. All comparisons use
 * UTC calendar days.
 */
export function deriveStatus(
  treatment: CoverageTreatment,
  cycle: CoverageCycle,
  today: Date,
  settings: CoverageSettings,
): DerivedStatus | null {
  if (treatment.status !== 'active') return null;

  const remaining = daysRemaining(treatment, today);
  if (remaining !== null && remaining < 0) return 'vencido';
  if (remaining !== null && remaining <= settings.dueSoonDays) return 'vence_pronto';
  if (cycle?.status === 'prepared' && !cycle.hasDelivery) return 'retiro_pendiente';
  if (remaining !== null && remaining <= settings.upcomingDays) return 'proxima_reposicion';
  return 'al_dia';
}

export function deriveCoverage(
  treatment: CoverageTreatment,
  cycle: CoverageCycle,
  today: Date,
  settings: CoverageSettings,
): DerivedCoverage {
  const status = deriveStatus(treatment, cycle, today, settings);
  return {
    status,
    daysRemaining: status === null ? null : daysRemaining(treatment, today),
    prescriptionFlag: prescriptionFlag(treatment, today, settings),
  };
}
