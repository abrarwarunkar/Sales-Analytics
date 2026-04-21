import React, { useMemo } from 'react';
import { parseRevenue, formatCurrency, toMonthKey } from '../utils/formatters';
import { SEGMENTS } from '../utils/rfmSegmentation';

function Insight({ icon, text, type = 'neutral' }) {
  const colors = {
    positive: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700/40 text-emerald-700 dark:text-emerald-300',
    warning:  'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700/40 text-amber-700 dark:text-amber-300',
    negative: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700/40 text-red-700 dark:text-red-300',
    info:     'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-700/40 text-indigo-700 dark:text-indigo-300',
    neutral:  'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300',
  };
  return (
    <div className={`flex items-start gap-3 px-4 py-3 rounded-2xl border text-sm fade-in-up ${colors[type]}`}>
      <span className="text-base leading-snug flex-shrink-0">{icon}</span>
      <span dangerouslySetInnerHTML={{ __html: text }} />
    </div>
  );
}

export default function InsightsPanel({ rows, cols, customers, priorRows }) {
  const insights = useMemo(() => {
    if (!rows?.length || !cols?.revenue) return [];
    const result = [];

    // 1. Revenue vs prior period
    if (priorRows?.length) {
      const curRev  = rows.reduce((s, r) => s + parseRevenue(r[cols.revenue]), 0);
      const prevRev = priorRows.reduce((s, r) => s + parseRevenue(r[cols.revenue]), 0);
      if (prevRev > 0) {
        const pct = ((curRev - prevRev) / prevRev * 100).toFixed(1);
        const up = curRev >= prevRev;
        result.push({
          icon: up ? '📈' : '📉',
          text: `Revenue is <strong>${up ? '+' : ''}${pct}%</strong> (${formatCurrency(curRev)}) vs the prior period (${formatCurrency(prevRev)})`,
          type: up ? 'positive' : 'negative',
        });
      }
    }

    // 2. Champion segment revenue share
    if (customers?.length) {
      const champions = customers.filter(c => c.segment === 'Champions');
      const totalRev = customers.reduce((s, c) => s + c.revenue, 0);
      const champRev = champions.reduce((s, c) => s + c.revenue, 0);
      if (champions.length && totalRev > 0) {
        const custPct = ((champions.length / customers.length) * 100).toFixed(0);
        const revPct  = ((champRev / totalRev) * 100).toFixed(0);
        result.push({
          icon: '🏆',
          text: `<strong>Champions</strong> are only <strong>${custPct}%</strong> of customers but drive <strong>${revPct}%</strong> of total revenue`,
          type: 'positive',
        });
      }

      // 3. At Risk warning
      const atRisk = customers.filter(c => c.segment === 'AtRisk');
      if (atRisk.length) {
        const avgRecency = Math.round(atRisk.reduce((s, c) => s + c.recency, 0) / atRisk.length);
        result.push({
          icon: '⚠️',
          text: `<strong>${atRisk.length} At Risk</strong> customers last purchased an average of <strong>${avgRecency} days</strong> ago — time to re-engage`,
          type: 'warning',
        });
      }

      // 4. Lost customers
      const lost = customers.filter(c => c.segment === 'Lost');
      if (lost.length) {
        const lostRev = lost.reduce((s, c) => s + c.revenue, 0);
        result.push({
          icon: '😴',
          text: `<strong>${lost.length} Lost</strong> customers represent <strong>${formatCurrency(lostRev)}</strong> in potential recoverable revenue`,
          type: 'negative',
        });
      }
    }

    // 5. Top product
    if (cols.product) {
      const prodMap = {};
      let total = 0;
      for (const row of rows) {
        const p = row[cols.product];
        const rev = parseRevenue(row[cols.revenue]);
        if (p) { prodMap[p] = (prodMap[p] || 0) + rev; total += rev; }
      }
      const top = Object.entries(prodMap).sort((a, b) => b[1] - a[1])[0];
      if (top && total > 0) {
        const pct = ((top[1] / total) * 100).toFixed(0);
        result.push({
          icon: '📦',
          text: `Top category <strong>${top[0]}</strong> accounts for <strong>${pct}%</strong> of total revenue (${formatCurrency(top[1])})`,
          type: 'info',
        });
      }
    }

    // 6. Fastest growing region (MoM)
    if (cols.region && cols.date) {
      const monthMap = {};
      for (const row of rows) {
        const region = row[cols.region];
        const month  = toMonthKey(row[cols.date]);
        const rev    = parseRevenue(row[cols.revenue]);
        if (!region || !month) continue;
        if (!monthMap[region]) monthMap[region] = {};
        monthMap[region][month] = (monthMap[region][month] || 0) + rev;
      }
      const regionGrowth = [];
      for (const [region, months] of Object.entries(monthMap)) {
        const sortedMonths = Object.entries(months).sort((a, b) => a[0].localeCompare(b[0]));
        if (sortedMonths.length >= 2) {
          const last  = sortedMonths[sortedMonths.length - 1][1];
          const prev  = sortedMonths[sortedMonths.length - 2][1];
          if (prev > 0) regionGrowth.push({ region, growth: ((last - prev) / prev) * 100 });
        }
      }
      if (regionGrowth.length) {
        const best = regionGrowth.sort((a, b) => b.growth - a.growth)[0];
        if (best.growth > 0) {
          result.push({
            icon: '📍',
            text: `Fastest growing region: <strong>${best.region}</strong> with <strong>+${best.growth.toFixed(0)}%</strong> month-over-month growth`,
            type: 'positive',
          });
        }
      }
    }

    // 7. AOV insight
    if (rows.length) {
      const totalRev = rows.reduce((s, r) => s + parseRevenue(r[cols.revenue]), 0);
      const aov = totalRev / rows.length;
      result.push({
        icon: '🛒',
        text: `Average order value is <strong>${formatCurrency(aov)}</strong> across <strong>${rows.length.toLocaleString()}</strong> transactions`,
        type: 'neutral',
      });
    }

    return result.slice(0, 6);
  }, [rows, cols, customers, priorRows]);

  if (!insights.length) return null;

  return (
    <div className="rounded-3xl bg-white dark:bg-[#1e1f26] border border-slate-100 dark:border-white/5 p-6 shadow-xl dark:shadow-none">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
          <span className="w-5 h-5 rounded-md bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-xs">✦</span>
          AI-Powered Insights
        </h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Automatically computed from your data</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {insights.map((ins, i) => (
          <Insight key={i} {...ins} />
        ))}
      </div>
    </div>
  );
}
