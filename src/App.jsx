import React, { useState, useCallback, useMemo, useEffect } from 'react';
import UploadZone from './components/UploadZone';
import MetricCards from './components/MetricCards';
import RevenueChart from './components/RevenueChart';
import ProductChart from './components/ProductChart';
import RegionChart from './components/RegionChart';
import SegmentCards from './components/SegmentCards';
import SegmentChart from './components/SegmentChart';
import TopCustomersTable from './components/TopCustomersTable';
import ColumnMapInfo from './components/ColumnMapInfo';
import DateRangeFilter from './components/DateRangeFilter';
import ColumnRemapModal from './components/ColumnRemapModal';
import InsightsPanel from './components/InsightsPanel';
import { generateSampleData, SAMPLE_COLS } from './utils/sampleData';
import { computeRFM } from './utils/rfmSegmentation';
import { exportToCsv } from './utils/exportCsv';

/* ── Icons ── */
const SunIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
  </svg>
);

const MoonIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
  </svg>
);

export default function App() {
  /* ── Theme ── */
  const [darkMode, setDarkMode] = useState(() =>
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  /* ── Core data state ── */
  const [state, setState] = useState({
    rows: [],
    cols: {},
    fileName: '',
    isLoaded: false,
  });

  /* ── Date range filter ── */
  const [dateRange, setDateRange] = useState({ start: null, end: null });

  /* ── Cross-filter (click region or product) ── */
  const [activeFilter, setActiveFilter] = useState({ type: null, value: null });

  /* ── Column remap modal ── */
  const [showRemapModal, setShowRemapModal] = useState(false);

  /* ── All CSV headers (for remap dropdown) ── */
  const [csvHeaders, setCsvHeaders] = useState([]);

  /* ── Handlers ── */
  const handleDataLoaded = useCallback((rows, cols, fileName) => {
    const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
    setCsvHeaders(headers);
    setState({ rows, cols, fileName, isLoaded: true });
    setDateRange({ start: null, end: null });
    setActiveFilter({ type: null, value: null });
  }, []);

  const handleLoadSample = useCallback(() => {
    const rows = generateSampleData();
    const headers = Object.keys(rows[0]);
    setCsvHeaders(headers);
    setState({ rows, cols: SAMPLE_COLS, fileName: 'sample_data.csv', isLoaded: true });
    setDateRange({ start: null, end: null });
    setActiveFilter({ type: null, value: null });
  }, []);

  const handleReset = useCallback(() => {
    setState({ rows: [], cols: {}, fileName: '', isLoaded: false });
    setDateRange({ start: null, end: null });
    setActiveFilter({ type: null, value: null });
    setCsvHeaders([]);
  }, []);

  const handleApplyMapping = useCallback((newCols) => {
    setState(prev => ({ ...prev, cols: newCols }));
  }, []);

  const handleDateRangeChange = useCallback((val) => {
    setDateRange(prev => typeof val === 'function' ? val(prev) : val);
  }, []);

  const handleRegionClick = useCallback((region) => {
    setActiveFilter(prev =>
      region === null || (prev.type === 'region' && prev.value === region)
        ? { type: null, value: null }
        : { type: 'region', value: region }
    );
  }, []);

  const handleProductClick = useCallback((product) => {
    setActiveFilter(prev =>
      product === null || (prev.type === 'product' && prev.value === product)
        ? { type: null, value: null }
        : { type: 'product', value: product }
    );
  }, []);

  const handleExportAll = useCallback(() => {
    if (state.rows.length) exportToCsv('sales_export.csv', state.rows);
  }, [state.rows]);

  /* ── Derived: filteredRows ── */
  const filteredRows = useMemo(() => {
    let result = state.rows;

    // Date filter
    if (dateRange.start || dateRange.end) {
      const col = state.cols.date;
      if (col) {
        result = result.filter(row => {
          const d = new Date(row[col]);
          if (isNaN(d)) return true;
          if (dateRange.start && d < dateRange.start) return false;
          if (dateRange.end) {
            const endDay = new Date(dateRange.end);
            endDay.setHours(23, 59, 59, 999);
            if (d > endDay) return false;
          }
          return true;
        });
      }
    }

    // Cross-filter (region/product click)
    if (activeFilter.type === 'region' && activeFilter.value && state.cols.region) {
      result = result.filter(row => row[state.cols.region] === activeFilter.value);
    }
    if (activeFilter.type === 'product' && activeFilter.value && state.cols.product) {
      result = result.filter(row => row[state.cols.product] === activeFilter.value);
    }

    return result;
  }, [state.rows, state.cols, dateRange, activeFilter]);

  /* ── Derived: priorRows (same length prior period for trend comparison) ── */
  const priorRows = useMemo(() => {
    if (!dateRange.start || !dateRange.end || !state.cols.date) return null;
    const durationMs = dateRange.end - dateRange.start;
    const priorStart = new Date(dateRange.start.getTime() - durationMs);
    const priorEnd = new Date(dateRange.start.getTime() - 1);
    const col = state.cols.date;
    return state.rows.filter(row => {
      const d = new Date(row[col]);
      if (isNaN(d)) return false;
      return d >= priorStart && d <= priorEnd;
    });
  }, [state.rows, state.cols, dateRange]);

  /* ── Derived: RFM segmentation ── */
  const customers = useMemo(() => {
    if (!state.isLoaded || !filteredRows.length) return [];
    return computeRFM(filteredRows, state.cols);
  }, [filteredRows, state.cols, state.isLoaded]);

  const { cols, fileName, isLoaded } = state;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#111319] text-slate-800 dark:text-[#e2e2eb] transition-colors duration-300 font-sans selection:bg-indigo-500/30">
      {/* ── Header ── */}
      <header className="sticky top-0 z-40 bg-white/70 dark:bg-[#111319]/70 backdrop-blur-xl border-b border-white/20 dark:border-white/5 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-sm font-black shadow-md shadow-indigo-200 dark:shadow-indigo-900/50">
              S
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-none">
                Sales Analytics
              </h1>
              <p className="text-xs text-slate-400 dark:text-slate-500 leading-none mt-0.5">
                Real-time dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isLoaded && (
              <>
                <button
                  onClick={handleExportAll}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
                  title="Export all data as CSV"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Export
                </button>
                <button
                  onClick={handleReset}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 border border-slate-200 dark:border-white/10 rounded-lg hover:border-red-300 dark:hover:border-red-700 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
                  </svg>
                  Reset
                </button>
              </>
            )}
            <button
              onClick={() => setDarkMode(d => !d)}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
              title="Toggle dark mode"
            >
              {darkMode ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
        {!isLoaded ? (
          /* ─── Upload State ─── */
          <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white text-4xl shadow-[0_0_40px_rgba(99,102,241,0.4)] mb-6 landing-glow">
                📊
              </div>
              <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                Real-Time Sales Analytics
              </h2>
              <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-md text-sm">
                Upload your CSV file to instantly visualize revenue trends, top products,
                regional performance, and customer segments.
              </p>
            </div>
            <div className="w-full max-w-2xl bg-white dark:bg-[#1e1f26] rounded-3xl border border-slate-100 dark:border-white/5 shadow-xl p-8 relative overflow-hidden group">
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
              <UploadZone
                onDataLoaded={handleDataLoaded}
                onLoadSample={handleLoadSample}
                isLoaded={isLoaded}
              />
            </div>
            <div className="mt-8 grid grid-cols-3 gap-4 max-w-sm text-center">
              {[
                { icon: '📁', label: 'CSV Upload', desc: 'Drag & drop any CSV' },
                { icon: '🤖', label: 'Auto Detect', desc: 'Smart column mapping' },
                { icon: '📈', label: 'Instant Charts', desc: 'Live visualizations' },
              ].map(f => (
                <div key={f.label} className="flex flex-col items-center gap-1">
                  <span className="text-2xl">{f.icon}</span>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">{f.label}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* ─── Dashboard ─── */
          <div className="flex flex-col gap-6">
            {/* Dashboard title + date filter + upload */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Dashboard</h2>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                  Showing analysis for <span className="font-medium text-indigo-600 dark:text-indigo-400">{fileName}</span> · {filteredRows.length.toLocaleString()} rows
                  {filteredRows.length !== state.rows.length && (
                    <span className="text-amber-500"> (filtered from {state.rows.length.toLocaleString()})</span>
                  )}
                </p>
              </div>
              <UploadZone
                onDataLoaded={handleDataLoaded}
                onLoadSample={handleLoadSample}
                isLoaded={isLoaded}
                compact
              />
            </div>

            {/* Date Range Filter */}
            {cols.date && (
              <div className="rounded-3xl bg-white dark:bg-[#1e1f26] border border-slate-100 dark:border-white/5 px-5 py-3 shadow-sm dark:shadow-none">
                <DateRangeFilter
                  dateRange={dateRange}
                  onDateRangeChange={handleDateRangeChange}
                  rows={state.rows}
                  dateCol={cols.date}
                />
              </div>
            )}

            {/* Active filter chip */}
            {activeFilter.value && (
              <div className="flex items-center gap-2 fade-in-up">
                <span className="text-xs text-slate-400 dark:text-slate-500">Filtered by:</span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
                  {activeFilter.type === 'region' ? '📍' : '📦'} {activeFilter.value}
                  <button
                    onClick={() => setActiveFilter({ type: null, value: null })}
                    className="ml-1 text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-200"
                  >
                    ✕
                  </button>
                </span>
              </div>
            )}

            {/* Column mapping */}
            <ColumnMapInfo
              cols={cols}
              fileName={fileName}
              rowCount={filteredRows.length}
              onEditMapping={() => setShowRemapModal(true)}
            />

            {/* KPI Cards */}
            <MetricCards rows={filteredRows} cols={cols} priorRows={priorRows} />

            {/* AI Insights */}
            <InsightsPanel rows={filteredRows} cols={cols} customers={customers} priorRows={priorRows} />

            {/* Charts row 1: Revenue + Products */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RevenueChart rows={filteredRows} cols={cols} />
              <ProductChart
                rows={filteredRows}
                cols={cols}
                activeProduct={activeFilter.type === 'product' ? activeFilter.value : null}
                onProductClick={handleProductClick}
              />
            </div>

            {/* Charts row 2: Region + Segment */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <RegionChart
                  rows={filteredRows}
                  cols={cols}
                  activeRegion={activeFilter.type === 'region' ? activeFilter.value : null}
                  onRegionClick={handleRegionClick}
                />
              </div>
              <div className="lg:col-span-2">
                <SegmentChart customers={customers} />
              </div>
            </div>

            {/* RFM Segment Cards */}
            {customers.length > 0 && <SegmentCards customers={customers} />}

            {/* Top Customers Table */}
            <TopCustomersTable customers={customers} />

            {/* Footer */}
            <div className="text-center text-xs text-slate-300 dark:text-slate-600 pb-4">
              Built with React · Recharts · PapaParse · TailwindCSS
            </div>
          </div>
        )}
      </main>

      {/* Column Remap Modal */}
      {showRemapModal && (
        <ColumnRemapModal
          cols={cols}
          headers={csvHeaders}
          onApply={handleApplyMapping}
          onClose={() => setShowRemapModal(false)}
        />
      )}
    </div>
  );
}
