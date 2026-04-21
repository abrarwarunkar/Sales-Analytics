import React, { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { formatCurrency, parseRevenue } from '../utils/formatters';

const COLORS = ['#6366f1','#8b5cf6','#a78bfa','#c4b5fd','#818cf8','#4f46e5','#7c3aed'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-[#1e1f26] border border-slate-200 dark:border-white/10 rounded-2xl shadow-xl px-4 py-3">
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">{label}</p>
      <p className="text-base font-bold text-indigo-600 dark:text-indigo-400">
        {formatCurrency(payload[0].value)}
      </p>
    </div>
  );
};

export default function ProductChart({ rows, cols, activeProduct, onProductClick }) {
  const data = useMemo(() => {
    if (!rows?.length || !cols?.product || !cols?.revenue) return [];
    const map = {};
    for (const row of rows) {
      const p = row[cols.product];
      if (!p) continue;
      const rev = parseRevenue(row[cols.revenue]);
      map[p] = (map[p] || 0) + rev;
    }
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([name, revenue]) => ({ name, revenue }));
  }, [rows, cols]);

  if (!data.length) return null;

  return (
    <div className="rounded-3xl bg-white dark:bg-[#1e1f26] border border-slate-100 dark:border-white/5 p-6 shadow-xl dark:shadow-none">
      <div className="mb-5 flex items-start justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Top Products / Categories</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500">Top 7 by total revenue · click to filter</p>
        </div>
        {activeProduct && (
          <button
            onClick={() => onProductClick?.(null)}
            className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
          >
            Clear filter
          </button>
        )}
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,100,120,0.08)" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 10, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            interval={0}
            angle={-15}
            textAnchor="end"
            height={40}
          />
          <YAxis
            tickFormatter={v => formatCurrency(v)}
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            width={60}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.06)' }} />
          <Bar
            dataKey="revenue"
            radius={[6, 6, 0, 0]}
            cursor="pointer"
            onClick={(entry) => onProductClick?.(entry.name === activeProduct ? null : entry.name)}
          >
            {data.map((entry, i) => (
              <Cell
                key={entry.name}
                fill={COLORS[i % COLORS.length]}
                opacity={!activeProduct || activeProduct === entry.name ? 1 : 0.3}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
