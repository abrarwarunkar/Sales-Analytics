/**
 * RFM Customer Segmentation
 * Recency: days since last purchase
 * Frequency: number of orders
 * Monetary: total revenue
 */
import { parseRevenue } from './formatters';

export const SEGMENTS = {
  Champions: {
    label: 'Champions',
    color: '#10b981',
    bg: 'bg-emerald-100 dark:bg-emerald-900/30',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-700',
    description: 'Best customers. Buy frequently, recently, and spend a lot.',
    icon: '🏆',
  },
  Loyal: {
    label: 'Loyal',
    color: '#6366f1',
    bg: 'bg-indigo-100 dark:bg-indigo-900/30',
    text: 'text-indigo-700 dark:text-indigo-300',
    border: 'border-indigo-200 dark:border-indigo-700',
    description: 'Buy regularly. Respond well to loyalty programs.',
    icon: '⭐',
  },
  AtRisk: {
    label: 'At Risk',
    color: '#f59e0b',
    bg: 'bg-amber-100 dark:bg-amber-900/30',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-200 dark:border-amber-700',
    description: 'Were valuable customers but haven\'t purchased recently.',
    icon: '⚠️',
  },
  New: {
    label: 'New',
    color: '#8b5cf6',
    bg: 'bg-violet-100 dark:bg-violet-900/30',
    text: 'text-violet-700 dark:text-violet-300',
    border: 'border-violet-200 dark:border-violet-700',
    description: 'Recent first-time or second-time buyers.',
    icon: '✨',
  },
  Lost: {
    label: 'Lost',
    color: '#ef4444',
    bg: 'bg-red-100 dark:bg-red-900/30',
    text: 'text-red-700 dark:text-red-300',
    border: 'border-red-200 dark:border-red-700',
    description: 'Haven\'t purchased in a long time. Need re-engagement.',
    icon: '😴',
  },
};

/**
 * Calculate RFM scores and assign segments.
 * @param {object[]} rows - parsed CSV rows
 * @param {{ customer_id, date, revenue }} cols - column mapping
 * @returns {object[]} - array of customer RFM objects
 */
export function computeRFM(rows, cols) {
  if (!cols.customer_id || !cols.date || !cols.revenue) return [];

  const today = new Date();
  const customerMap = {};

  for (const row of rows) {
    const id = row[cols.customer_id];
    if (!id) continue;

    const dateStr = row[cols.date];
    const revenueRaw = parseRevenue(row[cols.revenue]);
    if (!dateStr || revenueRaw === 0) continue;

    const date = new Date(dateStr);
    if (isNaN(date.getTime())) continue;

    if (!customerMap[id]) {
      customerMap[id] = { id, orders: 0, revenue: 0, lastDate: date };
    }
    customerMap[id].orders += 1;
    customerMap[id].revenue += revenueRaw;
    if (date > customerMap[id].lastDate) {
      customerMap[id].lastDate = date;
    }
  }

  const customers = Object.values(customerMap).map(c => ({
    ...c,
    recency: Math.floor((today - c.lastDate) / (1000 * 60 * 60 * 24)),
  }));

  if (customers.length === 0) return [];

  const maxRevenue = Math.max(...customers.map(c => c.revenue));
  const maxFrequency = Math.max(...customers.map(c => c.orders));

  const segmented = customers.map(c => {
    let segment;

    // Champions: fresh, high spend, high frequency
    if (
      c.recency <= 30 &&
      c.revenue >= maxRevenue * 0.5 &&
      c.orders >= maxFrequency * 0.5
    ) {
      segment = 'Champions';
    }
    // New: very recent but very few orders
    else if (c.recency <= 30 && c.orders <= 2) {
      segment = 'New';
    }
    // Loyal: recent and frequent
    else if (c.recency <= 90 && c.orders >= maxFrequency * 0.3) {
      segment = 'Loyal';
    }
    // At Risk: medium recency, decent spend
    else if (c.recency > 90 && c.recency <= 180 && c.revenue >= maxRevenue * 0.2) {
      segment = 'AtRisk';
    }
    // Lost: everything else
    else {
      segment = 'Lost';
    }

    return { ...c, segment };
  });

  return segmented;
}

/**
 * Get segment counts
 */
export function getSegmentCounts(customers) {
  const counts = { Champions: 0, Loyal: 0, AtRisk: 0, New: 0, Lost: 0 };
  for (const c of customers) {
    if (counts[c.segment] !== undefined) counts[c.segment]++;
  }
  return counts;
}
