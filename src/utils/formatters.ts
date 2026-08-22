/**
 * Format number to Indonesian Rupiah currency string
 */
export function formatRupiah(amount: number, hideSymbol = false): string {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return hideSymbol ? '0' : 'Rp 0';
  }

  const formatted = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(Math.abs(amount));

  const sign = amount < 0 ? '-' : '';
  return hideSymbol ? `${sign}${formatted}` : `${sign}Rp ${formatted}`;
}

/**
 * Compact currency for dense charts & badges (e.g., Rp 1.5 Jt, Rp 250 Rb)
 */
export function formatCompactRupiah(amount: number): string {
  if (Math.abs(amount) >= 1_000_000_000) {
    return `Rp ${(amount / 1_000_000_000).toFixed(1).replace(/\.0$/, '')} M`;
  }
  if (Math.abs(amount) >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(1).replace(/\.0$/, '')} Jt`;
  }
  if (Math.abs(amount) >= 1_000) {
    return `Rp ${(amount / 1_000).toFixed(0)} Rb`;
  }
  return formatRupiah(amount);
}

/**
 * Safely evaluates basic math expression string from input (e.g., "25000+5000*2")
 * Returns evaluated number or null if invalid
 */
export function evaluateMathInput(input: string): number | null {
  if (!input || typeof input !== 'string') return null;

  // Clean input: remove spaces, remove 'Rp', remove thousand dots
  let sanitized = input
    .replace(/[rR][pP]/g, '')
    .replace(/\s+/g, '')
    .replace(/\.(?=\d{3})/g, '') // remove dot thousand separators
    .replace(/,/g, '.'); // replace comma decimal with dot

  // Only allow digits and basic arithmetic operators (+, -, *, /)
  if (!/^[0-9+\-*/.()]+$/.test(sanitized)) {
    return null;
  }

  try {
    // eslint-disable-next-line no-new-func
    const result = Function(`'use strict'; return (${sanitized})`)();
    if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
      return Math.round(result);
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Format date string into Indonesian readable format
 */
export function formatDateIndo(dateStr: string, includeTime = false): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;

  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  const timeStr = date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (isToday) {
    return includeTime ? `Hari ini, ${timeStr}` : 'Hari ini';
  }
  if (isYesterday) {
    return includeTime ? `Kemarin, ${timeStr}` : 'Kemarin';
  }

  const dateFormatted = date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });

  return includeTime ? `${dateFormatted}, ${timeStr}` : dateFormatted;
}

/**
 * Format group header for date (e.g. "2026-08-23" -> "Hari Ini (23 Agt 2026)", "Kemarin (22 Agt 2026)", "20 Agt 2026")
 */
export function formatDateGroupHeader(dateKey: string): string {
  if (!dateKey || dateKey === 'Unknown') return 'Tanggal Lainnya';
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;

  const targetDate = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  const now = new Date();
  
  const isToday =
    targetDate.getDate() === now.getDate() &&
    targetDate.getMonth() === now.getMonth() &&
    targetDate.getFullYear() === now.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    targetDate.getDate() === yesterday.getDate() &&
    targetDate.getMonth() === yesterday.getMonth() &&
    targetDate.getFullYear() === yesterday.getFullYear();

  const dateFormatted = targetDate.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  if (isToday) return `Hari ini • ${dateFormatted}`;
  if (isYesterday) return `Kemarin • ${dateFormatted}`;
  return dateFormatted;
}

/**
 * Get current ISO date string formatted for datetime-local input (YYYY-MM-DDTHH:mm)
 */
export function getCurrentDateTimeInputString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
