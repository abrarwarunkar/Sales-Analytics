import React, { useState } from 'react';
import { SEGMENTS } from '../utils/rfmSegmentation';

const ALL_LOGICAL = ['customer_id', 'date', 'revenue', 'product', 'region'];
const LABELS = {
  customer_id: 'Customer ID',
  date: 'Date',
  revenue: 'Revenue / Amount',
  product: 'Product / Category',
  region: 'Region / Location',
};
const DESCRIPTIONS = {
  customer_id: 'Unique identifier per customer',
  date: 'Transaction or order date',
  revenue: 'Numeric value for revenue/amount',
  product: 'Product name or category',
  region: 'Geographic region or location',
};
const ICONS = {
  customer_id: '👤',
  date: '📅',
  revenue: '💰',
  product: '📦',
  region: '📍',
};

export default function ColumnRemapModal({ cols, headers, onApply, onClose }) {
  const [mapping, setMapping] = useState({ ...cols });

  const handleChange = (logical, header) => {
    setMapping(prev => ({ ...prev, [logical]: header || undefined }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative w-full max-w-lg bg-white dark:bg-[#1e1f26] rounded-3xl border border-slate-100 dark:border-white/5 shadow-2xl p-0 overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative px-8 pt-8 pb-5">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">Column Mapping</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Manually assign CSV columns to logical fields
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-white/5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Fields */}
        <div className="px-8 pb-6 space-y-3 max-h-[55vh] overflow-y-auto">
          {ALL_LOGICAL.map(logical => (
            <div key={logical} className="group">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                <span>{ICONS[logical]}</span>
                <span>{LABELS[logical]}</span>
                <span className="text-slate-400 dark:text-slate-500 font-normal">— {DESCRIPTIONS[logical]}</span>
              </label>
              <select
                value={mapping[logical] || ''}
                onChange={e => handleChange(logical, e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111319] text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none"
              >
                <option value="">— Not mapped (skip)</option>
                {headers.map(h => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-8 py-5 border-t border-slate-100 dark:border-white/5 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => { onApply(mapping); onClose(); }}
            className="px-5 py-2 text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl shadow hover:shadow-lg hover:scale-[1.02] active:scale-100 transition-all duration-200"
          >
            Apply Mapping
          </button>
        </div>
      </div>
    </div>
  );
}
