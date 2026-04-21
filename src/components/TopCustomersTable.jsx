import React, { useMemo, useState } from 'react';
import { formatCurrency, formatDate } from '../utils/formatters';
import { SEGMENTS } from '../utils/rfmSegmentation';
import { exportCustomersCsv } from '../utils/exportCsv';

export default function TopCustomersTable({ customers }) {
  const [search, setSearch] = useState('');

  const topCustomers = useMemo(() => {
    return [...customers]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8);
  }, [customers]);

  const filtered = useMemo(() => {
    if (!search.trim()) return topCustomers;
    return topCustomers.filter(c =>
      c.id.toLowerCase().includes(search.toLowerCase())
    );
  }, [topCustomers, search]);

  if (!customers.length) return null;

  const SegmentBadge = ({ segment }) => {
    const seg = SEGMENTS[segment];
    if (!seg) return null;
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${seg.bg} ${seg.text}`}>
        <span>{seg.icon}</span>
        {seg.label}
      </span>
    );
  };

  return (
    <div className="rounded-3xl bg-white dark:bg-[#1e1f26] border border-slate-100 dark:border-white/5 shadow-xl dark:shadow-none overflow-hidden">
      <div className="flex items-center justify-between p-5 pb-3 gap-3 flex-wrap">
        <div>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Top Customers</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500">Top 8 by total revenue</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search customer…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111319] text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-indigo-400 dark:focus:border-indigo-500 transition-colors w-40"
            />
          </div>
          <button
            onClick={() => exportCustomersCsv(customers)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
            title="Export all customers as CSV"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export CSV
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-t border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-[#111319]/50">
              <th className="text-left px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Customer ID</th>
              <th className="text-right px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Orders</th>
              <th className="text-right px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Revenue</th>
              <th className="text-left px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Last Purchase</th>
              <th className="text-left px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Segment</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c, i) => (
              <tr
                key={c.id}
                className={`border-t border-slate-100 dark:border-white/5 hover:bg-indigo-50/40 dark:hover:bg-indigo-900/10 transition-colors ${i === 0 ? 'bg-amber-50/30 dark:bg-amber-900/10' : ''}`}
              >
                <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                  {i === 0 && <span className="mr-1.5">🥇</span>}
                  {i === 1 && <span className="mr-1.5">🥈</span>}
                  {i === 2 && <span className="mr-1.5">🥉</span>}
                  {c.id}
                </td>
                <td className="px-5 py-3 text-right text-slate-600 dark:text-slate-300 tabular-nums">{c.orders}</td>
                <td className="px-5 py-3 text-right font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                  {formatCurrency(c.revenue)}
                </td>
                <td className="px-5 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap text-xs">
                  {formatDate(c.lastDate)}
                </td>
                <td className="px-5 py-3">
                  <SegmentBadge segment={c.segment} />
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-8 text-slate-400 dark:text-slate-500 text-sm">
                  No customers match your search
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
