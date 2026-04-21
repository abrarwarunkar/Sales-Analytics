import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatCurrency, parseRevenue } from '../utils/formatters';

const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { name, value, payload: p } = payload[0];
  return (
    <div className="bg-white dark:bg-[#1e1f26] border border-slate-200 dark:border-white/10 rounded-2xl shadow-xl px-4 py-3 min-w-[140px]">
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">{name}</p>
      <p className="text-base font-bold text-indigo-600 dark:text-indigo-400">{formatCurrency(value)}</p>
      <p className="text-xs text-slate-400 dark:text-slate-500">{p.percent?.toFixed(1)}% of total</p>
    </div>
  );
};

export default function RegionChart({ rows, cols, activeRegion, onRegionClick }) {
  const data = useMemo(() => {
    if (!rows?.length || !cols?.region || !cols?.revenue) return [];
    
    // Aggregate revenue by region
    const map = {};
    let totalRev = 0;
    
    for (const row of rows) {
      let reg = row[cols.region];
      if (!reg || typeof reg !== 'string') reg = 'Unknown';
      reg = reg.trim();
      if (!reg) continue;
      
      const rev = parseRevenue(row[cols.revenue]);
      map[reg] = (map[reg] || 0) + rev;
      totalRev += rev;
    }
    
    if (totalRev === 0) return [];

    // Sort and take top 6
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, revenue]) => ({ 
        name, 
        revenue,
        percent: (revenue / totalRev) * 100 
      }));
  }, [rows, cols]);

  if (!data.length) return null;

  return (
    <div className="rounded-3xl bg-white dark:bg-[#1e1f26] border border-slate-100 dark:border-white/5 p-6 shadow-xl dark:shadow-none flex flex-col h-full">
      <div className="mb-2 flex items-start justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Revenue by Region</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500">Top 6 regions · click to filter</p>
        </div>
        {activeRegion && (
          <button
            onClick={() => onRegionClick?.(null)}
            className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
          >
            Clear filter
          </button>
        )}
      </div>
      <div className="flex-1 min-h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={5}
              dataKey="revenue"
              stroke="none"
              cursor="pointer"
              onClick={(entry) => onRegionClick?.(entry.name === activeRegion ? null : entry.name)}
            >
              {data.map((entry, i) => (
                <Cell 
                  key={entry.name} 
                  fill={COLORS[i % COLORS.length]} 
                  opacity={!activeRegion || activeRegion === entry.name ? 1 : 0.3}
                  className={`transition-opacity duration-300 ${!activeRegion || activeRegion === entry.name ? 'hover:opacity-80' : ''}`}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              verticalAlign="bottom" 
              height={36} 
              iconType="circle"
              formatter={(value, entry) => (
                <span className={`text-xs ${!activeRegion || activeRegion === value ? 'text-slate-700 dark:text-slate-300 font-medium' : 'text-slate-400 dark:text-slate-500'}`}>
                  {value}
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
