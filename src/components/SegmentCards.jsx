import React from 'react';
import { SEGMENTS } from '../utils/rfmSegmentation';
import { formatNumber } from '../utils/formatters';

export default function SegmentCards({ customers }) {
  if (!customers.length) return null;

  const counts = {};
  for (const c of customers) {
    counts[c.segment] = (counts[c.segment] || 0) + 1;
  }
  const total = customers.length;

  return (
    <div>
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">RFM Customer Segments</h3>
        <p className="text-xs text-slate-400 dark:text-slate-500">
          {total} customers segmented by Recency · Frequency · Monetary value
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {Object.entries(SEGMENTS).map(([key, seg]) => {
          const count = counts[key] || 0;
          const pct = total > 0 ? ((count / total) * 100).toFixed(1) : '0.0';
          return (
            <div
              key={key}
              className={`rounded-2xl border p-4 ${seg.bg} ${seg.border} transition-transform duration-200 hover:scale-[1.02]`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xl">{seg.icon}</span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full bg-white/50 dark:bg-black/20 ${seg.text}`}>
                  {pct}%
                </span>
              </div>
              <p className={`text-base font-bold ${seg.text}`}>{seg.label}</p>
              <p className="text-2xl font-black text-slate-800 dark:text-slate-100 my-0.5">
                {formatNumber(count)}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {seg.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
