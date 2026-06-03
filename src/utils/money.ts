// Utility functions for money handling
// Using minor units (cents) to avoid floating point precision issues

const DECIMAL_PLACES = 2; // ILS has 2 decimal places
const MINOR_UNIT_FACTOR = Math.pow(10, DECIMAL_PLACES);

/**
 * Convert major units (e.g., "100.50" ILS) to minor units (10050 cents)
 */
export function majorToMinor(amount: string): bigint {
  const parsed = parseFloat(amount);
  if (isNaN(parsed) || parsed < 0) {
    throw new Error("Invalid amount");
  }
  return BigInt(Math.round(parsed * MINOR_UNIT_FACTOR));
}

/**
 * Convert minor units (10050 cents) to major units (e.g., "100.50" ILS)
 */
export function minorToMajor(minorUnits: bigint): string {
  const majorValue = Number(minorUnits) / MINOR_UNIT_FACTOR;
  return majorValue.toFixed(DECIMAL_PLACES);
}

/**
 * Validate a currency code (3 letters, uppercase)
 */
export function validateCurrency(currency: string): boolean {
  return /^[A-Z]{3}$/.test(currency);
}

/**
 * Validate an amount string
 */
export function validateAmount(amount: string): boolean {
  const parsed = parseFloat(amount);
  if (isNaN(parsed) || parsed <= 0) {
    return false;
  }
  // Check for max 2 decimal places
  return /^\d+(\.\d{1,2})?$/.test(amount);
}

/**
 * Format minor units as a decimal string
 */
export function formatMinorUnits(minorUnits: bigint | number): string {
  return minorToMajor(BigInt(minorUnits));
}

/**
 * Safe addition of two amounts
 */
export function addAmounts(a: bigint, b: bigint): bigint {
  return a + b;
}

/**
 * Safe subtraction of two amounts
 */
export function subtractAmounts(a: bigint, b: bigint): bigint {
  return a - b;
}

/**
 * Check if amount is positive
 */
export function isPositiveAmount(minorUnits: bigint): boolean {
  return minorUnits > 0n;
}

/**
 * Check if amount is sufficient
 */
export function hasSufficientFunds(balance: bigint, required: bigint): boolean {
  return balance >= required;
}
