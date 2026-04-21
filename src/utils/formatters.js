/**
 * Parse a revenue string that may contain currency symbols, commas, spaces
 * e.g. "$1,234.56" → 1234.56, "£500" → 500, "1.234,56" (EU) → handled
 */
export function parseRevenue(val) {
  if (val === null || val === undefined || val === '') return 0;
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  let s = String(val).trim();
  // Remove currency symbols and spaces
  s = s.replace(/[$£€¥₹\s]/g, '');
  // Handle European format: 1.234,56 → 1234.56
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else {
    // Remove thousand separators (commas) — but keep decimal dot
    s = s.replace(/,/g, '');
  }
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

/**
 * Format a currency value: >=1M → $1.2M, >=1K → $450K, else → $320
 */
export function formatCurrency(value) {
  if (value === null || value === undefined || isNaN(value)) return '$0';
  const v = Number(value);
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `$${(v / 1_000).toFixed(1)}K`;
  return `$${Math.round(v)}`;
}

/**
 * Format a number with commas
 */
export function formatNumber(value) {
  if (value === null || value === undefined || isNaN(value)) return '0';
  return Number(value).toLocaleString('en-US');
}

/**
 * Intelligently parse a date string from various formats (Excel, DD/MM/YYYY, 2-digit years)
 */
export function parseDateStr(val) {
  if (!val) return null;
  if (val instanceof Date) return isNaN(val.getTime()) ? null : val;
  
  let s = String(val).trim();
  
  // Excel numeric format (e.g. 43831)
  if (/^\d{4,5}$/.test(s)) {
    const num = parseInt(s, 10);
    if (num > 10000 && num < 99999) {
      // Excel epoch: Math.round((date - Jan 1 1900) / 864e5) + 2
      const excelEpoch = new Date(1899, 11, 30);
      return new Date(excelEpoch.getTime() + num * 86400000);
    }
  }

  // Handle DD/MM/YYYY or MM/DD/YYYY with 2 or 4 digit years
  const match = s.match(/^(\d{1,2})[\/\.-](\d{1,2})[\/\.-](\d{2,4})/);
  if (match) {
    let p1 = parseInt(match[1], 10);
    let p2 = parseInt(match[2], 10);
    let yr = parseInt(match[3], 10);
    
    // Fix 2-digit years
    if (yr < 100) {
      // e.g. 24 -> 2024, 99 -> 1999
      yr += (yr < 50) ? 2000 : 1900;
    }

    // Attempt to guess if it's DD/MM or MM/DD
    if (p1 > 12) {
      // Must be DD/MM
      return new Date(yr, p2 - 1, p1);
    } else if (p2 > 12) {
      // Must be MM/DD
      return new Date(yr, p1 - 1, p2);
    }
    // If ambiguous (like 05/06/23), fallback to native JS parsing which prefers MM/DD/YYYY
    // Native Date parsing with fixed 4-digit year:
    const d = new Date(`${match[1]}/${match[2]}/${yr}`);
    if (!isNaN(d.getTime())) return d;
  }

  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Format a date string to DD/MM/YYYY
 */
export function formatDate(dateStr) {
  const d = parseDateStr(dateStr);
  if (!d) return dateStr || '—';
  
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Parse a date string to month key YYYY-MM
 */
export function toMonthKey(dateStr) {
  const d = parseDateStr(dateStr);
  if (!d) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * Format a month key to readable label: Jan 24
 */
export function formatMonthLabel(key) {
  if (!key) return '';
  const [year, month] = key.split('-');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${months[parseInt(month, 10) - 1]} ${String(year).slice(2)}`;
}

/**
 * Days between two dates
 */
export function daysBetween(dateA, dateB) {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.floor((dateB - dateA) / msPerDay);
}
