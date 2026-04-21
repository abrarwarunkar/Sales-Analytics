import React, { useMemo } from 'react';
import { formatCurrency, formatNumber, parseRevenue } from '../utils/formatters';

const icons = {
  revenue: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33" />
    </svg>
  ),
  orders: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  ),
  customers: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  aov: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  ),
};

const gradients = [
  'from-indigo-500 to-violet-500',
  'from-cyan-500 to-blue-500',
  'from-emerald-500 to-teal-500',
  'from-orange-500 to-pink-500',
];

/** Tiny sparkline built from 8 data points */
function Sparkline({ values, color }) {
  if (!values || values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const H = 28, W = 64;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * W;
    const y = H - ((v - min) / range) * H;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="opacity-70">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/** Delta badge: △/▽ with % */
function Delta({ pct }) {
  if (pct === null || isNaN(pct)) return null;
  const up = pct >= 0;
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-lg ${
      up
        ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30'
        : 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30'
    }`}>
      {up ? '▲' : '▼'} {Math.abs(pct).toFixed(1)}%
    </span>
  );
}

function computeDelta(cur, prev) {
  if (!prev || prev === 0) return null;
  return ((cur - prev) / prev) * 100;
}

/** Build 8-week sparkline values from rows */
function buildSparkline(rows, revenueCol, weeks = 8) {
  if (!rows?.length || !revenueCol) return [];
  const now = new Date();
  const buckets = Array(weeks).fill(0);
  for (const row of rows) {
    const rev = parseRevenue(row[revenueCol]);
    const date = new Date(row['date'] || row['order_date'] || row['created_at'] || '');
    if (isNaN(date)) continue;
    const daysAgo = Math.floor((now - date) / 86400000);
    const bucket = Math.floor(daysAgo / 7);
    if (bucket >= 0 && bucket < weeks) buckets[weeks - 1 - bucket] += rev;
  }
  return buckets;
}

export default function MetricCards({ rows, cols, priorRows }) {
  if (!rows?.length || !cols?.revenue) return null;

  const totalRevenue     = rows.reduce((s, r)      => s + parseRevenue(r[cols.revenue]), 0);
  const priorRevenue     = priorRows?.reduce((s, r) => s + parseRevenue(r[cols.revenue]), 0) ?? null;
  const totalOrders      = rows.length;
  const priorOrders      = priorRows?.length ?? null;
  const uniqueCustomers  = cols.customer_id
    ? new Set(rows.map(r => r[cols.customer_id]).filter(Boolean)).size
    : null;
  const aov              = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  const priorAov         = priorOrders > 0 ? priorRevenue / priorOrders : null;

  const sparkData = useMemo(() => buildSparkline(rows, cols.revenue), [rows, cols.revenue]);

  const cards = [
    {
      title: 'Total Revenue',
      value: formatCurrency(totalRevenue),
      subtitle: `${formatNumber(totalOrders)} transactions`,
      icon: icons.revenue,
      key: 'revenue',
      delta: computeDelta(totalRevenue, priorRevenue),
      sparkColor: '#6366f1',
    },
    {
      title: 'Total Orders',
      value: formatNumber(totalOrders),
      subtitle: 'CSV rows processed',
      icon: icons.orders,
      key: 'orders',
      delta: computeDelta(totalOrders, priorOrders),
      sparkColor: '#06b6d4',
    },
    {
      title: 'Unique Customers',
      value: uniqueCustomers !== null ? formatNumber(uniqueCustomers) : '—',
      subtitle: uniqueCustomers !== null ? 'Distinct IDs found' : 'No customer ID column',
      icon: icons.customers,
      key: 'customers',
      delta: null,
      sparkColor: '#10b981',
    },
    {
      title: 'Avg. Order Value',
      value: formatCurrency(aov),
      subtitle: 'Revenue ÷ orders',
      icon: icons.aov,
      key: 'aov',
      delta: computeDelta(aov, priorAov),
      sparkColor: '#f59e0b',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <div
          key={card.key}
          className={`relative overflow-hidden rounded-3xl bg-white dark:bg-[#1e1f26] border border-slate-100 dark:border-white/5 p-6 shadow-sm hover:shadow-xl dark:shadow-none transition-all duration-300 fade-in-up fade-in-up-delay-${i + 1} group`}
        >
          {/* Gradient top bar */}
          <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${gradients[i]}`} />

          {/* Icon + Delta */}
          <div className="flex items-center justify-between mb-4">
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br ${gradients[i]} text-white shadow-lg`}>
              {card.icon}
            </div>
            <Delta pct={card.delta} />
          </div>

          {/* Value */}
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-1">
            {card.title}
          </p>
          <p className="text-2xl font-black text-slate-800 dark:text-[#e2e2eb] leading-none tabular-nums">
            {card.value}
          </p>

          {/* Subtitle + Sparkline */}
          <div className="flex items-end justify-between mt-3 min-h-[28px]">
            <p className="text-xs text-slate-400 dark:text-slate-500">{card.subtitle}</p>
            <Sparkline values={sparkData} color={card.sparkColor} />
          </div>
        </div>
      ))}
    </div>
  );
}
