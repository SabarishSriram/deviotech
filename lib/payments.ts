/** UPI reference IDs are letters and digits (usually 12 digits), shown in your bank or UPI app. */
export const UPI_REFERENCE_PATTERN = /^[A-Z0-9-]{4,60}$/

/** Accepts what people copy out of a UPI app: extra spaces and lower case are fine. */
export function normalizeUpiReference(value: string) {
  return value.trim().toUpperCase()
}

/** Postgres code for "column does not exist", i.e. migrations/005_payments.sql hasn't been run. */
export const MISSING_COLUMN_CODE = "42703"
