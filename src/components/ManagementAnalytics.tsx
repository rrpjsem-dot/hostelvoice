'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  BarChart3, 
  Sparkles, 
  Search, 
  TrendingUp, 
  TrendingDown, 
  FileText, 
  Printer, 
  Download, 
  CheckCircle2, 
  AlertTriangle, 
  Building2, 
  CreditCard, 
  Utensils, 
  Clock, 
  ShieldCheck, 
  RefreshCw,
  HelpCircle
} from 'lucide-react';
import { ManagementQueryResult, ExecutiveHealthReport } from '@/types';
import { queryManagementData, generateExecutiveHealthReport } from '@/lib/aiService';

export function ManagementAnalytics() {
  const { rooms, users, complaints, fees, units, hostel } = useApp();

  const [queryInput, setQueryInput] = useState('');
  const [isQuerying, setIsQuerying] = useState(false);
  const [queryResult, setQueryResult] = useState<ManagementQueryResult | null>(null);

  // Executive Health Report State
  const [showHealthReport, setShowHealthReport] = useState(false);
  const [healthReport, setHealthReport] = useState<ExecutiveHealthReport | null>(null);
  const [isReportLoading, setIsReportLoading] = useState(false);

  const sampleQueries = [
    'Which hostel block had the highest unresolved plumbing issues this month?',
    'Show fee pending count and balance by engineering branch',
    'What was our weekly complaint resolution SLA adherence?'
  ];

  const handleRunQuery = async (q: string) => {
    if (!q.trim()) return;
    setQueryInput(q);
    setIsQuerying(true);
    setShowHealthReport(false);

    try {
      const res = await queryManagementData(q, {
        totalStudents: users.filter(u => u.role === 'student').length || 214,
        totalRooms: rooms.length || 120,
        complaints,
        fees,
        units
      });
      setQueryResult(res);
    } catch (err) {
      console.error('Error running management query:', err);
    } finally {
      setIsQuerying(false);
    }
  };

  const handleGenerateHealthReport = async () => {
    setIsReportLoading(true);
    try {
      const rep = await generateExecutiveHealthReport({
        rooms,
        users,
        complaints,
        fees
      });
      setHealthReport(rep);
      setShowHealthReport(true);
      setQueryResult(null);
    } catch (err) {
      console.error('Error generating health report:', err);
    } finally {
      setIsReportLoading(false);
    }
  };

  // Run initial query on mount
  useEffect(() => {
    handleRunQuery(sampleQueries[0]);
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 text-indigo-600 rounded-xl">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              Management Intelligence & Executive Reports
              <span className="text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" /> Ask Your Data
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Natural language analytics across occupancy, complaint SLAs, fee collection & mess sustainability.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerateHealthReport}
          disabled={isReportLoading}
          className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-xs font-semibold transition shadow-xs self-start sm:self-center"
        >
          <FileText className="w-3.5 h-3.5 text-indigo-400" />
          {isReportLoading ? 'Compiling Audit...' : '1-Click Weekly Health Report'}
        </button>
      </div>

      {/* Query Bar */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryInput}
              onChange={e => setQueryInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleRunQuery(queryInput)}
              placeholder="Ask anything in plain English (e.g. 'Which block has the most plumbing issues this month?')..."
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-24 py-2.5 text-slate-900 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
            <button
              type="button"
              onClick={() => handleRunQuery(queryInput)}
              disabled={isQuerying || !queryInput.trim()}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-3.5 py-1.5 rounded-lg transition"
            >
              {isQuerying ? 'Querying...' : 'Ask AI'}
            </button>
          </div>
        </div>

        {/* Suggested Query Chips */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-slate-400 font-medium">Quick Prompts:</span>
          {sampleQueries.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleRunQuery(prompt)}
              className="text-[11px] text-slate-600 hover:text-indigo-700 bg-slate-50 hover:bg-indigo-50/60 border border-slate-200 px-2.5 py-1 rounded-lg transition"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Query Loading State */}
      {isQuerying && (
        <div className="p-8 text-center text-xs text-slate-500 animate-pulse bg-slate-50 rounded-xl space-y-2">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin mx-auto"></div>
          <p>Analyzing campus database across maintenance logs, fees ledgers, and resident occupancy...</p>
        </div>
      )}

      {/* Natural Language Query Result View */}
      {queryResult && !isQuerying && !showHealthReport && (
        <div className="space-y-5">
          {/* Direct Answer Card */}
          <div className="p-4 bg-indigo-50/60 border border-indigo-200/80 rounded-xl flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-950">Executive Answer</h4>
              <p className="text-xs text-indigo-900 font-medium mt-0.5 leading-relaxed">
                {queryResult.directAnswer}
              </p>
            </div>
          </div>

          {/* Key Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {queryResult.keyMetrics.map((metric, i) => (
              <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-semibold text-slate-500 block truncate">{metric.label}</span>
                <p className="text-lg font-bold text-slate-900 mt-0.5">{metric.value}</p>
                {metric.change && (
                  <span className={`text-[10px] font-bold mt-1 inline-flex items-center gap-0.5 ${
                    metric.trend === 'up' ? 'text-emerald-700' :
                    metric.trend === 'down' ? 'text-rose-700' : 'text-slate-500'
                  }`}>
                    {metric.trend === 'up' && <TrendingUp className="w-3 h-3" />}
                    {metric.trend === 'down' && <TrendingDown className="w-3 h-3" />}
                    {metric.change}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Data Table */}
          {queryResult.tableData && (
            <div className="space-y-2">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Supporting Institutional Data Table
              </h5>
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      {queryResult.tableData.headers.map((h, i) => (
                        <th key={i} className="py-2.5 px-3.5">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {queryResult.tableData.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-50/60">
                        {row.map((cell, cIdx) => (
                          <td 
                            key={cIdx} 
                            className={`py-2.5 px-3.5 ${
                              cIdx === 0 ? 'font-bold text-slate-900' : 'text-slate-700'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Visual Trend Chart (Clean SVG Bars) */}
          {queryResult.chartData && (
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <h5 className="text-xs font-bold text-slate-800">{queryResult.chartData.title}</h5>
              
              <div className="space-y-2 pt-1">
                {queryResult.chartData.labels.map((label, idx) => {
                  const val = queryResult.chartData!.values[idx];
                  const maxVal = Math.max(...queryResult.chartData!.values) || 1;
                  const pct = Math.round((val / maxVal) * 100);

                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700">{label}</span>
                        <span className="font-bold text-slate-900">{val}</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                        <div 
                          className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Strategic Recommendations */}
          {queryResult.recommendations.length > 0 && (
            <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl text-xs space-y-1.5">
              <span className="font-bold text-emerald-950 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Administrative Recommendations:
              </span>
              <ul className="text-emerald-900 space-y-1 list-disc pl-5">
                {queryResult.recommendations.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* 1-Click Executive Health Report View */}
      {showHealthReport && healthReport && (
        <div className="space-y-6 pt-2 border-t border-slate-100">
          {/* Header of Audit Report */}
          <div className="p-5 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-widest bg-white/10 px-2 py-0.5 rounded text-indigo-300">
                  OFFICIAL INSTITUTIONAL AUDIT
                </span>
                <span className="text-xs text-slate-300">{healthReport.period}</span>
              </div>
              <h4 className="text-lg font-bold text-white mt-1">Sir MVIT Campus Hostel 360° Health Report</h4>
              <p className="text-xs text-slate-400 mt-0.5">Audited on {healthReport.generatedAt}</p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block uppercase">Overall Rating</span>
                <span className="text-2xl font-black text-emerald-400">{healthReport.overallHealthScore} / 100</span>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="bg-white/10 hover:bg-white/20 text-white p-2.5 rounded-xl transition"
                title="Print Audit Report"
              >
                <Printer className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 4 Pillar Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 1. Occupancy Pillar */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-blue-600" /> Occupancy
                </span>
                <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {healthReport.occupancy.percentage}%
                </span>
              </div>
              <p className="text-lg font-black text-slate-900">
                {healthReport.occupancy.occupiedBeds} / {healthReport.occupancy.totalBeds} Beds
              </p>
              <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-200">
                {healthReport.occupancy.byBlock.map((b, i) => (
                  <div key={i} className="flex justify-between">
                    <span>{b.block.split(' ')[0]}</span>
                    <strong className="text-slate-700">{b.occupied}/{b.total}</strong>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. SLA Compliance Pillar */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-indigo-600" /> SLA Adherence
                </span>
                <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                  {healthReport.complaintsSla.slaComplianceRate}%
                </span>
              </div>
              <p className="text-lg font-black text-slate-900">
                {healthReport.complaintsSla.avgResolutionHours}h Avg Close
              </p>
              <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                <span>{healthReport.complaintsSla.resolvedOnTime} of {healthReport.complaintsSla.totalLogged} tickets closed on time.</span>
              </div>
            </div>

            {/* 3. Financial Health Pillar */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-emerald-600" /> Fee Collection
                </span>
                <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {healthReport.financials.collectionEfficiency}%
                </span>
              </div>
              <p className="text-lg font-black text-slate-900">
                ₹{healthReport.financials.totalCollected.toLocaleString()}
              </p>
              <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                <span>Pending balance: ₹{healthReport.financials.pendingAmount.toLocaleString()}</span>
              </div>
            </div>

            {/* 4. Mess Sustainability Pillar */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Utensils className="w-4 h-4 text-amber-600" /> Dining Rating
                </span>
                <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  {healthReport.messEfficiency.averageRating} ★
                </span>
              </div>
              <p className="text-lg font-black text-slate-900">
                -{healthReport.messEfficiency.wasteReductionRate}% Waste
              </p>
              <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                <span>{healthReport.messEfficiency.totalMealsServed.toLocaleString()} meals served this week.</span>
              </div>
            </div>
          </div>

          {/* Strategic Directives */}
          <div className="p-4 bg-indigo-50/60 border border-indigo-200 rounded-xl space-y-2 text-xs">
            <span className="font-bold text-indigo-950 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              Institutional Directives & Action Items:
            </span>
            <ul className="text-indigo-900 space-y-1 list-disc pl-5">
              {healthReport.strategicDirectives.map((dir, i) => (
                <li key={i}>{dir}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
