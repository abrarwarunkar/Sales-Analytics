import React, { useState, useCallback } from 'react';

const PRESETS = [
  { label: '7D',  days: 7 },
  { label: '30D', days: 30 },
  { label: '90D', days: 90 },
  { label: 'All', days: null },
];

function toInputDate(d) {
  if (!d) return '';
  const date = new Date(d);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

export default function DateRangeFilter({ dateRange, onDateRangeChange, rows, dateCol }) {
  const [activePreset, setActivePreset] = useState('All');

  const applyPreset = useCallback((preset) => {
    setActivePreset(preset.label);
    if (preset.days === null) {
      onDateRangeChange({ start: null, end: null });
    } else {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - preset.days);
      onDateRangeChange({ start, end });
    }
  }, [onDateRangeChange]);

  const handleStart = (e) => {
    setActivePreset(null);
    const val = e.target.value;
    onDateRangeChange(prev => ({ ...prev, start: val ? new Date(val) : null }));
  };

  const handleEnd = (e) => {
    setActivePreset(null);
    const val = e.target.value;
    onDateRangeChange(prev => ({ ...prev, end: val ? new Date(val) : null }));
  };

  const hasFilter = dateRange.start || dateRange.end;

  // Compute date bounds from data
  const bounds = React.useMemo(() => {
    if (!rows?.length || !dateCol) return { min: '', max: '' };
    const dates = rows.map(r => new Date(r[dateCol])).filter(d => !isNaN(d));
    if (!dates.length) return { min: '', max: '' };
    return {
      min: toInputDate(Math.min(...dates)),
      max: toInputDate(Math.max(...dates)),
    };
  }, [rows, dateCol]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Quick preset pills */}
      <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#1e1f26] rounded-xl p-1">
        {PRESETS.map(p => (
          <button
            key={p.label}
            onClick={() => applyPreset(p)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all duration-150 ${
              activePreset === p.label
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Date pickers */}
      <div className="flex items-center gap-2">
        <input
          type="date"
          value={toInputDate(dateRange.start)}
          min={bounds.min}
          max={bounds.max}
          onChange={handleStart}
          className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1e1f26] text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
        />
        <span className="text-slate-400 dark:text-slate-500 text-xs">→</span>
        <input
          type="date"
          value={toInputDate(dateRange.end)}
          min={bounds.min}
          max={bounds.max}
          onChange={handleEnd}
          className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1e1f26] text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
        />
      </div>

      {/* Clear button */}
      {hasFilter && (
        <button
          onClick={() => { setActivePreset('All'); onDateRangeChange({ start: null, end: null }); }}
          className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors font-medium"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
          Clear
        </button>
      )}
    </div>
  );
}
