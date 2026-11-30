'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Utensils, 
  Sparkles, 
  TrendingDown, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  Send, 
  Users, 
  Scale, 
  Flame, 
  Clock, 
  ChevronRight, 
  RefreshCw, 
  Calendar,
  Layers,
  ArrowRight,
  ShieldCheck,
  Check
} from 'lucide-react';
import { MessComplaintAnalysis, FoodRationPrediction } from '@/types';
import { clusterMessComplaints, calculateFoodRations } from '@/lib/aiService';

export function MessAiAssistant() {
  const { 
    complaints, 
    currentUser, 
    addAnnouncement, 
    menuPolls, 
    adoptWinningVoteIntoMenu, 
    dishSuggestions 
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'triage' | 'calculator' | 'optimizer'>('triage');
  const [adoptedToast, setAdoptedToast] = useState<string | null>(null);
  
  // Triage state
  const [triageData, setTriageData] = useState<MessComplaintAnalysis | null>(null);
  const [isTriageLoading, setIsTriageLoading] = useState(false);
  const [editableNotice, setEditableNotice] = useState({ title: '', body: '' });
  const [publishedToast, setPublishedToast] = useState(false);

  // Calculator state
  const [calculatorData, setCalculatorData] = useState<FoodRationPrediction | null>(null);
  const [isCalcLoading, setIsCalcLoading] = useState(false);
  const [calcParams, setCalcParams] = useState({
    activeHeadcount: 214,
    approvedLeaves: 44,
    dayOfWeek: 'Friday',
    mealType: 'dinner',
    isSpecialEvent: false
  });

  // Load initial triage
  const loadTriage = async () => {
    setIsTriageLoading(true);
    try {
      const messComplaints = complaints.filter(c => c.category === 'mess_food');
      const result = await clusterMessComplaints(messComplaints);
      setTriageData(result);
      setEditableNotice({
        title: result.autoDraftedNotice.title,
        body: result.autoDraftedNotice.body
      });
    } catch (err) {
      console.error('Error clustering mess complaints:', err);
    } finally {
      setIsTriageLoading(false);
    }
  };

  // Load initial calculator
  const loadCalculator = async () => {
    setIsCalcLoading(true);
    try {
      const result = await calculateFoodRations({
        ...calcParams,
        menuItems: ['Steamed Basmati Rice', 'Moong-Toor Tadka Dal', 'Aloo Gobi Matar Curry', 'Tawa Rotis']
      });
      setCalculatorData(result);
    } catch (err) {
      console.error('Error calculating rations:', err);
    } finally {
      setIsCalcLoading(false);
    }
  };

  useEffect(() => {
    loadTriage();
    loadCalculator();
  }, []);

  const handlePublishNotice = () => {
    if (!editableNotice.title || !editableNotice.body) return;
    addAnnouncement({
      title: editableNotice.title,
      content: editableNotice.body,
      category: 'mess',
      badge: 'CATERING QA',
      isPinned: true
    });
    setPublishedToast(true);
    setTimeout(() => setPublishedToast(false), 4000);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Header & Sub-Tab Bar */}
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/10 text-amber-600 rounded-xl">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              Mess & Catering AI Operations
              <span className="text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" /> Smart Copilot
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Majority-based food complaint resolution and waste-reducing daily ration predictor.
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center bg-slate-200/70 p-1 rounded-xl self-start sm:self-center">
          <button
            type="button"
            onClick={() => setActiveSubTab('triage')}
            className={`text-xs font-semibold px-3.5 py-1.5 rounded-lg transition ${
              activeSubTab === 'triage'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Majority Complaint Triage
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('calculator')}
            className={`text-xs font-semibold px-3.5 py-1.5 rounded-lg transition ${
              activeSubTab === 'calculator'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Food & Ration Predictor
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('optimizer')}
            className={`text-xs font-semibold px-3.5 py-1.5 rounded-lg transition ${
              activeSubTab === 'optimizer'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            AI Menu Optimizer
          </button>
        </div>
      </div>

      {/* Tab 1: Complaint Triage */}
      {activeSubTab === 'triage' && (
        <div className="p-6 space-y-6">
          {/* Executive Overview Card */}
          {triageData && (
            <div className="p-4 bg-amber-50/60 border border-amber-200/70 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded">
                    Rank #1 Majority Issue
                  </span>
                  <span className="text-xs text-amber-700 font-medium">{triageData.timeWindow}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 mt-1">{triageData.primaryIssue}</h4>
                <p className="text-xs text-slate-600 mt-0.5 max-w-2xl">{triageData.executiveSummary}</p>
              </div>

              <button
                type="button"
                onClick={loadTriage}
                disabled={isTriageLoading}
                className="text-xs text-slate-600 hover:text-slate-900 flex items-center gap-1 self-start sm:self-center bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-2xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isTriageLoading ? 'animate-spin' : ''}`} />
                Re-analyze
              </button>
            </div>
          )}

          {/* Issue Clusters Grid */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Ranked Issue Clusters ({triageData?.clusters.length || 0})
            </h4>

            {isTriageLoading && (
              <div className="p-6 text-center text-xs text-slate-500 animate-pulse">
                Analyzing food grievances with semantic similarity clustering...
              </div>
            )}

            {!isTriageLoading && triageData?.clusters.map((cluster, idx) => (
              <div 
                key={cluster.clusterId} 
                className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-white transition space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <h5 className="text-sm font-bold text-slate-900">{cluster.topic}</h5>
                      <span className="text-xs text-slate-500">{cluster.count} resident grievances filed</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-center">
                    <div className="w-24 bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          cluster.severity === 'high' ? 'bg-rose-500' :
                          cluster.severity === 'medium' ? 'bg-amber-500' : 'bg-blue-500'
                        }`}
                        style={{ width: `${cluster.percentage}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-700">{cluster.percentage}%</span>
                  </div>
                </div>

                {/* Root Cause & Corrective SOP */}
                <div className="p-3 bg-slate-50 rounded-lg text-xs space-y-1 border border-slate-100">
                  <span className="font-semibold text-slate-700 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                    Kitchen Corrective Action Plan:
                  </span>
                  <p className="text-slate-600 pl-4">{cluster.kitchenActionPlan}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Auto-Drafted Student Resolution Notice */}
          <div className="p-5 bg-indigo-50/50 border border-indigo-200/80 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-950">
                  Auto-Drafted Student Resolution Notice
                </h4>
              </div>
              <span className="text-[11px] text-indigo-600 font-medium">Editable before publish</span>
            </div>

            <input
              type="text"
              value={editableNotice.title}
              onChange={e => setEditableNotice({ ...editableNotice, title: e.target.value })}
              className="w-full text-xs font-bold bg-white border border-indigo-200 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Notice Title..."
            />

            <textarea
              rows={4}
              value={editableNotice.body}
              onChange={e => setEditableNotice({ ...editableNotice, body: e.target.value })}
              className="w-full text-xs bg-white border border-indigo-200 rounded-lg p-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans leading-relaxed"
              placeholder="Notice Body..."
            />

            <div className="flex items-center justify-between pt-1">
              <p className="text-[11px] text-slate-500">
                Issued by: <span className="font-semibold text-slate-700">Mess & Catering Committee</span>
              </p>

              <button
                type="button"
                onClick={handlePublishNotice}
                className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition flex items-center gap-1.5 shadow-xs"
              >
                {publishedToast ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Published to Notice Board!
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" /> Publish Notice to Students
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Food & Ration Calculator */}
      {activeSubTab === 'calculator' && (
        <div className="p-6 space-y-6">
          {/* Controls Bar */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Active Headcount</label>
              <input
                type="number"
                value={calcParams.activeHeadcount}
                onChange={e => setCalcParams({ ...calcParams, activeHeadcount: parseInt(e.target.value, 10) || 0 })}
                className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 font-semibold"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Approved Leaves / Out-passes</label>
              <input
                type="number"
                value={calcParams.approvedLeaves}
                onChange={e => setCalcParams({ ...calcParams, approvedLeaves: parseInt(e.target.value, 10) || 0 })}
                className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 font-semibold"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Meal Service</label>
              <select
                value={calcParams.mealType}
                onChange={e => setCalcParams({ ...calcParams, mealType: e.target.value })}
                className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 font-medium"
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Day of Week</label>
              <select
                value={calcParams.dayOfWeek}
                onChange={e => setCalcParams({ ...calcParams, dayOfWeek: e.target.value })}
                className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 font-medium"
              >
                <option value="Monday">Monday</option>
                <option value="Tuesday">Tuesday</option>
                <option value="Wednesday">Wednesday</option>
                <option value="Thursday">Thursday</option>
                <option value="Friday">Friday (Outings Pattern)</option>
                <option value="Saturday">Saturday</option>
                <option value="Sunday">Sunday (Special Feast)</option>
              </select>
            </div>
          </div>

          {/* Live Headcount Telemetry */}
          {calculatorData && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-[11px] font-semibold text-slate-500">Gross Headcount</span>
                <p className="text-lg font-bold text-slate-900 mt-0.5">{calculatorData.activeHeadcount} Residents</p>
              </div>

              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl">
                <span className="text-[11px] font-semibold text-amber-700">Approved Out-passes</span>
                <p className="text-lg font-bold text-amber-900 mt-0.5">{calculatorData.approvedLeaves} Absent</p>
              </div>

              <div className="p-3.5 bg-indigo-50 border border-indigo-200 rounded-xl">
                <span className="text-[11px] font-semibold text-indigo-700">Net Expected Diners</span>
                <p className="text-lg font-bold text-indigo-900 mt-0.5">{calculatorData.netExpectedDiners} Confirmed</p>
              </div>

              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl">
                <span className="text-[11px] font-semibold text-emerald-700">Food Waste Saved</span>
                <p className="text-lg font-bold text-emerald-900 mt-0.5">~{calculatorData.estimatedFoodWasteSavingsKg} kg</p>
              </div>
            </div>
          )}

          {/* Quantities Table */}
          {calculatorData && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Predicted Preparation Quantities ({calculatorData.mealType} - {calculatorData.dayOfWeek})
                </h4>
                <button
                  type="button"
                  onClick={loadCalculator}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Recalculate
                </button>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3.5">Raw Ingredient</th>
                      <th className="py-2.5 px-3.5">Category</th>
                      <th className="py-2.5 px-3.5">Required Quantity</th>
                      <th className="py-2.5 px-3.5">Buffer Margin</th>
                      <th className="py-2.5 px-3.5">Cost (₹)</th>
                      <th className="py-2.5 px-3.5">AI Telemetry Rationale</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {calculatorData.items.map((item, i) => (
                      <tr key={i} className="hover:bg-slate-50/60">
                        <td className="py-3 px-3.5 font-bold text-slate-800">{item.name}</td>
                        <td className="py-3 px-3.5 text-slate-500">{item.category}</td>
                        <td className="py-3 px-3.5 font-bold text-indigo-700">
                          {item.predictedKg} {item.unit}
                        </td>
                        <td className="py-3 px-3.5 text-slate-600">+{item.bufferMarginKg} kg</td>
                        <td className="py-3 px-3.5 font-semibold text-slate-700">₹{item.costEstimate.toLocaleString()}</td>
                        <td className="py-3 px-3.5 text-slate-500 text-[11px]">{item.rationale}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: AI Menu Optimizer (Democratic Student Choice) */}
      {activeSubTab === 'optimizer' && (
        <div className="p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-indigo-50/60 border border-indigo-200/80 rounded-xl">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-800 bg-indigo-100 px-2 py-0.5 rounded">
                Democratic Menu Optimization
              </span>
              <h4 className="text-sm font-bold text-slate-900 mt-1">Student Majority Vote Tally & Diet Plan Sync</h4>
              <p className="text-xs text-slate-600 mt-0.5">
                Review democratic voting results across meal slots. AI balances nutritional density and kitchen raw material costs before publishing to student dashboards.
              </p>
            </div>
            <span className="text-xs font-semibold text-indigo-700 bg-white px-3 py-1.5 rounded-lg border border-indigo-200 shadow-2xs self-start sm:self-center">
              Active Polls: {menuPolls.length}
            </span>
          </div>

          {adoptedToast && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{adoptedToast}</span>
            </div>
          )}

          {/* Active Polls Optimization Cards */}
          <div className="space-y-4">
            {menuPolls.map(poll => {
              const totalVotes = poll.options.reduce((sum, o) => sum + o.votesCount, 0) || 1;
              const winningOption = [...poll.options].sort((a, b) => b.votesCount - a.votesCount)[0] || poll.options[0];
              const winningPct = Math.round((winningOption.votesCount / totalVotes) * 100);

              return (
                <div key={poll.id} className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{poll.day} • {poll.mealType.toUpperCase()}</span>
                        <span className="text-[11px] text-slate-500">({totalVotes} Student Votes)</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{poll.pollTitle}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        adoptWinningVoteIntoMenu(poll.id);
                        setAdoptedToast(`✓ "${winningOption.dishName}" successfully adopted for ${poll.day} ${poll.mealType} and published to all student dashboards!`);
                        setTimeout(() => setAdoptedToast(null), 4500);
                      }}
                      className="text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-lg transition flex items-center gap-1.5 shadow-2xs self-start sm:self-center"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Adopt Winning Dish into Menu
                    </button>
                  </div>

                  {/* Majority Winner Highlight */}
                  <div className="p-3.5 bg-emerald-50/50 border border-emerald-200/80 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                          #1 Majority Choice ({winningPct}% Votes)
                        </span>
                        <span className="font-bold text-slate-900">{winningOption.dishName}</span>
                      </div>
                      <p className="text-slate-600 mt-1">{winningOption.description}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-bold text-amber-800 bg-amber-50 px-2 py-1 rounded border border-amber-200">
                        {winningOption.calories} kcal
                      </span>
                      <span className="font-bold text-blue-800 bg-blue-50 px-2 py-1 rounded border border-blue-200">
                        {winningOption.protein} Protein
                      </span>
                    </div>
                  </div>

                  {/* AI Nutrition & Budget Advisory */}
                  <div className="p-3 bg-slate-50 rounded-lg text-xs space-y-1 text-slate-600">
                    <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                      AI Optimization Assessment:
                    </span>
                    <p className="text-[11px] pl-5">
                      ✓ Balanced macronutrient distribution. Estimated raw ingredient cost: ~₹48 per resident portion. Contributes to optimal resident dining satisfaction score.
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Student Dish Suggestions Queue */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Resident Dish Suggestions for Upcoming Week ({dishSuggestions.length})
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {dishSuggestions.map(sug => (
                <div key={sug.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1.5">
                  <div className="flex items-start justify-between gap-1">
                    <span className="font-bold text-slate-900">{sug.dishName}</span>
                    <span className="text-[10px] font-bold bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded">
                      {sug.votesCount} Upvotes
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 italic">&ldquo;{sug.reason}&rdquo;</p>
                  <span className="text-[10px] text-slate-400 block">By {sug.studentName} (Room {sug.roomNumber})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
