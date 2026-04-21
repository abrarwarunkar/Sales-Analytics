import React, { useCallback, useState } from 'react';
import Papa from 'papaparse';
import { detectColumns, isValidMapping } from '../utils/detectColumns';

const UploadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
  </svg>
);

export default function UploadZone({ onDataLoaded, onLoadSample, isLoaded, compact = false }) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState(null);
  const [parsing, setParsing] = useState(false);

  const processFile = useCallback((file) => {
    if (!file || !file.name.endsWith('.csv')) {
      setError('Please upload a valid .csv file.');
      return;
    }
    setParsing(true);
    setError(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data;
        const headers = results.meta.fields || [];

        if (!headers.length || !rows.length) {
          setError('The CSV file appears to be empty or has no headers.');
          setParsing(false);
          return;
        }

        // Pass rows so detectColumns can scan actual values for fallback detection
        const cols = detectColumns(headers, rows);

        if (!isValidMapping(cols)) {
          // Soft warning — still load, just flag it
          setError('⚠️ No date/revenue columns clearly detected. Charts may be limited. Try renaming columns to: date, revenue, customer_id, product, region.');
        }

        onDataLoaded(rows, cols, file.name);
        setParsing(false);
      },
      error: (err) => {
        setError(`Error parsing CSV: ${err.message}`);
        setParsing(false);
      },
    });
  }, [onDataLoaded]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  }, [processFile]);

  const handleChange = useCallback((e) => {
    processFile(e.target.files?.[0]);
    e.target.value = '';
  }, [processFile]);

  // Compact mode: just a small upload button for the dashboard header
  if (compact) {
    return (
      <label htmlFor="csv-upload-compact" className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer transition-colors">
        <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
        </svg>
        Upload CSV
        <input id="csv-upload-compact" type="file" accept=".csv" className="hidden" onChange={handleChange} />
      </label>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-8">
      <label
        htmlFor="csv-upload"
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center w-full max-w-xl px-6 py-10 rounded-2xl border-2 border-dashed transition-all duration-300
          ${isDragging 
            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/10' 
            : 'border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#1e1f26]/50 hover:bg-slate-100 hover:dark:bg-[#1e1f26] hover:border-indigo-400'
          } ${parsing ? 'upload-pulse opacity-80 pointer-events-none' : 'cursor-pointer'}
        `}
      >
        <div className={`flex flex-col items-center gap-3 select-none transition-transform duration-200 ${isDragging ? 'scale-105' : ''}`}>
          <div className={`text-indigo-400 dark:text-indigo-500 transition-colors ${isDragging ? 'text-indigo-600' : ''}`}>
            <UploadIcon />
          </div>
          <div className="text-center">
            <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
              {parsing ? 'Parsing CSV…' : 'Drop your CSV file here'}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              or <span className="text-indigo-600 dark:text-indigo-400 font-medium underline underline-offset-2">click to browse</span>
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
              Supports .csv files with date, revenue, product, region columns
            </p>
          </div>
        </div>
        <input
          id="csv-upload"
          type="file"
          accept=".csv"
          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
          onChange={handleChange}
          disabled={parsing}
        />
        {parsing && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
            {[0,1,2].map(i => (
              <div key={i} className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        )}
      </label>

      {error && (
        <div className="flex items-center gap-2 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 rounded-xl text-sm max-w-xl w-full">
          <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      <div className="flex items-center gap-3 text-sm text-slate-400 dark:text-slate-500 max-w-xl w-full">
        <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
        <span>or</span>
        <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
      </div>

      <button
        onClick={onLoadSample}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-medium text-sm shadow-md hover:shadow-lg hover:scale-105 active:scale-100 transition-all duration-200"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1 1 .03 2.683-1.31 2.31l-9.14-2.51" />
        </svg>
        Load 600 Sample Rows
      </button>

      {isLoaded && (
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Upload a new file to replace the current dataset
        </p>
      )}
    </div>
  );
}
