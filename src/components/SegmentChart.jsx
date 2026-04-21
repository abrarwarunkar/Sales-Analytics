import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { SEGMENTS } from '../utils/rfmSegmentation';

export default function SegmentChart({ customers }) {
  if (!customers.length) return null;

  const counts = {};
  for (const c of customers) {
    counts[c.segment] = (counts[c.segment] || 0) + 1;
  }

  const data = Object.entries(SEGMENTS).map(([key, seg]) => ({
    name: seg.label,
    value: counts[key] || 0,
    color: seg.color,
    icon: seg.icon,
  })).filter(d => d.value > 0);

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-white dark:bg-[#1e1f26] border border-slate-200 dark:border-white/10 rounded-2xl shadow-xl px-4 py-3">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{payload[0].payload.icon} {payload[0].payload.name}</p>
        <p className="text-base font-bold" style={{ color: payload[0].payload.color }}>{payload[0].value} customers</p>
      </div>
    );
  };

  return (
    <div className="rounded-3xl bg-white dark:bg-[#1e1f26] border border-slate-100 dark:border-white/5 p-6 shadow-xl dark:shadow-none">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Segment Distribution</h3>
        <p className="text-xs text-slate-400 dark:text-slate-500">Customer count per segment</p>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }} barCategoryGap="25%">
          <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fontSize: 12, fill: '#64748b' }}
            axisLine={false}
            tickLine={false}
            width={70}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.05)' }} />
          <Bar dataKey="value" radius={[0, 6, 6, 0]}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
