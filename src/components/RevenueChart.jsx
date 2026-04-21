import React, { useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { toMonthKey, formatMonthLabel, formatCurrency, parseRevenue } from '../utils/formatters';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white dark:bg-[#1e1f26] border border-slate-200 dark:border-white/10 rounded-2xl shadow-xl px-4 py-3">
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{label}</p>
      <p className="text-base font-bold text-indigo-600 dark:text-indigo-400">
        {formatCurrency(payload[0].value)}
      </p>
    </div>
  );
};

export default function RevenueChart({ rows, cols }) {
  const data = useMemo(() => {
    if (!rows?.length || !cols?.date || !cols?.revenue) return [];
    const map = {};
    for (const row of rows) {
      const key = toMonthKey(row[cols.date]);
      if (!key) continue;
      const rev = parseRevenue(row[cols.revenue]);
      map[key] = (map[key] || 0) + rev;
    }
    return Object.entries(map)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([key, revenue]) => ({ key, revenue, label: formatMonthLabel(key) }));
  }, [rows, cols]);

  if (!data.length) return null;

  const avgRevenue = data.reduce((s, d) => s + d.revenue, 0) / data.length;

  return (
    <div className="rounded-3xl bg-white dark:bg-[#1e1f26] border border-slate-100 dark:border-white/5 p-6 shadow-xl dark:shadow-none">
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Revenue Over Time</h3>
        <p className="text-xs text-slate-400 dark:text-slate-500">Monthly revenue trend · {data.length} months</p>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,100,120,0.08)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={v => formatCurrency(v)}
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            width={60}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={avgRevenue} stroke="#6366f1" strokeDasharray="4 4" strokeOpacity={0.4} />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#6366f1"
            strokeWidth={2.5}
            fill="url(#revGradient)"
            activeDot={{ r: 5, fill: '#6366f1', stroke: '#fff', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
