import React from 'react';

const COL_EMOJIS = {
  customer_id: '👤',
  date: '📅',
  revenue: '💰',
  product: '📦',
  region: '🌍',
};

const COL_LABELS = {
  customer_id: 'Customer ID',
  date: 'Date',
  revenue: 'Revenue',
  product: 'Product',
  region: 'Region',
};

export default function ColumnMapInfo({ cols, fileName, rowCount, onEditMapping }) {
  const detected = Object.entries(cols).filter(([, v]) => v);
  const missing = Object.entries(COL_LABELS)
    .filter(([k]) => !cols[k])
    .map(([k]) => k);

  return (
    <div className="rounded-3xl bg-white dark:bg-[#1e1f26] border border-slate-100 dark:border-white/5 p-6 shadow-xl dark:shadow-none fade-in-up">
      <div className="flex items-start justify-between flex-wrap gap-2 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Column Mapping Detected
          </h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
            {fileName} • {rowCount.toLocaleString()} rows loaded
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            {detected.length} / {Object.keys(COL_LABELS).length} matched
          </span>
          {onEditMapping && (
            <button
              onClick={onEditMapping}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 text-xs font-medium hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit Mapping
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {detected.map(([logical, actual]) => (
          <div key={logical} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800">
            <span className="text-base">{COL_EMOJIS[logical]}</span>
            <div>
              <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                {COL_LABELS[logical]}
              </span>
              <span className="text-xs text-indigo-400 dark:text-indigo-500 ml-1">→ {actual}</span>
            </div>
          </div>
        ))}

        {missing.map(k => (
          <div key={k} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 opacity-50">
            <span className="text-base grayscale">{COL_EMOJIS[k]}</span>
            <div>
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                {COL_LABELS[k]}
              </span>
              <span className="text-xs text-slate-300 dark:text-slate-600 ml-1">not found</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
