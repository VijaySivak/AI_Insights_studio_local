/**
 * Australian formatting utilities
 * Currency: A$12,345.67
 * Date: DD/MM/YYYY
 * Timezone: Australia/Sydney
 */

import { format, parse } from 'date-fns';

/**
 * Format number as Australian currency
 * @param amount - Amount in AUD
 * @returns Formatted string like "A$12,345.67"
 */
export function formatAUD(amount: number): string {
  return `A$${amount.toLocaleString('en-AU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format date as DD/MM/YYYY
 * @param date - Date object or ISO string
 * @returns Formatted string like "18/10/2025"
 */
export function formatAUDate(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'dd/MM/yyyy');
}

/**
 * Parse DD/MM/YYYY string to Date
 * @param dateStr - Date string in DD/MM/YYYY format
 * @returns Date object
 */
export function parseAUDate(dateStr: string): Date {
  return parse(dateStr, 'dd/MM/yyyy', new Date());
}

/**
 * Get current date in DD/MM/YYYY format
 * @returns Today's date formatted as DD/MM/YYYY
 */
export function getTodayAU(): string {
  return formatAUDate(new Date('2025-10-18')); // Fixed demo date
}

/**
 * Calculate age from DOB string (DD/MM/YYYY)
 * @param dob - Date of birth in DD/MM/YYYY format
 * @returns Age in years
 */
export function calculateAge(dob: string): number {
  const birthDate = parseAUDate(dob);
  const today = new Date('2025-10-18'); // Fixed demo date
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
}

/**
 * Format basis points as percentage
 * @param bps - Basis points
 * @returns Formatted percentage like "0.75%"
 */
export function formatBps(bps: number): string {
  return `${(bps / 100).toFixed(2)}%`;
}

/**
 * Format return as percentage
 * @param returnValue - Return as decimal (e.g., 0.0567 for 5.67%)
 * @returns Formatted percentage like "5.67%"
 */
export function formatReturn(returnValue: number): string {
  return `${(returnValue * 100).toFixed(2)}%`;
}
