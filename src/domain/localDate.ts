/** Calendar date (YYYY-MM-DD) of an instant in an IANA time zone, e.g. the organization's. */
export function localDateString(instant: Date, timezone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(instant);
}

/**
 * First local day (as UTC midnight) whose doses consume the patient's stock:
 * the day after the last delivery, so the delivery day itself never discounts.
 * Without a delivery (stock added some other way) it counts from the start date.
 */
export function consumptionStartDate(treatment: { lastDeliveryOn: Date | null; startDate: Date }, timezone: string): Date {
  if (treatment.lastDeliveryOn) return new Date(treatment.lastDeliveryOn.getTime() + 86_400_000);
  return new Date(`${localDateString(treatment.startDate, timezone)}T00:00:00.000Z`);
}
