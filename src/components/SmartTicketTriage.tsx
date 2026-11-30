'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Wrench, 
  Sparkles, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  ShieldAlert, 
  UserCheck, 
  Phone, 
  Zap, 
  Droplets, 
  Wifi, 
  Home, 
  ChevronRight, 
  FileText, 
  RefreshCw,
  Send,
  AlertCircle
} from 'lucide-react';
import { 
  TicketTriageResult, 
  SystemicFaultReport, 
  WardenDailyBriefing 
} from '@/types';
import { 
  triageMaintenanceTicket, 
  detectSystemicFaults, 
  generateWardenDailyBriefing 
} from '@/lib/aiService';

export function SmartTicketTriage() {
  const { complaints, rooms, users, hostel } = useApp();

  const [briefing, setBriefing] = useState<WardenDailyBriefing | null>(null);
  const [systemicFaults, setSystemicFaults] = useState<SystemicFaultReport[]>([]);
  const [selectedComplaintId, setSelectedComplaintId] = useState<string>('');
  const [triageResult, setTriageResult] = useState<TicketTriageResult | null>(null);
  const [isTriaging, setIsTriaging] = useState(false);
  const [dispatchToast, setDispatchToast] = useState<string | null>(null);

  // Load briefing & systemic faults
  useEffect(() => {
    const initData = async () => {
      try {
        const sys = await detectSystemicFaults(complaints);
        setSystemicFaults(sys);

        const brf = await generateWardenDailyBriefing(
          complaints,
          { totalRooms: rooms.length || 120, totalStudents: users.filter(u => u.role === 'student').length || 214 },
          { totalPending: 164750 }
        );
        setBriefing(brf);
      } catch (err) {
        console.error('Error initializing maintenance triage:', err);
      }
    };
    initData();
  }, [complaints.length]);

  // Handle complaint triage
  const handleTriageComplaint = async (complaintId: string) => {
    setSelectedComplaintId(complaintId);
    const comp = complaints.find(c => c.id === complaintId);
    if (!comp) return;

    setIsTriaging(true);
    try {
      const res = await triageMaintenanceTicket({
        title: comp.title,
        description: comp.description,
        roomNumber: comp.roomNumber,
        block: comp.block
      });
      setTriageResult(res);
    } catch (err) {
      console.error('Error triaging ticket:', err);
    } finally {
      setIsTriaging(false);
    }
  };

  const handleDispatch = (technician: string, contact: string) => {
    setDispatchToast(`Dispatched work order to ${technician} (${contact}) via Campus SMS Gateway!`);
    setTimeout(() => setDispatchToast(null), 4000);
  };

  const pendingComplaints = complaints.filter(c => c.status !== 'resolved');

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-500/10 text-blue-600 rounded-xl">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              Smart Maintenance Triage & Auto-Escalation
              <span className="text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" /> AI Dispatcher
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Automated categorization, severity scoring, technician assignment & systemic fault pattern analysis.
            </p>
          </div>
        </div>
      </div>

      {/* 1. Daily Warden Briefing Summary Card */}
      {briefing && (
        <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-700" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Warden Daily AI Executive Briefing ({briefing.briefingDate})
              </h4>
            </div>
            <span className="text-[11px] font-medium text-slate-500">
              Occupancy: {briefing.occupancyOverview.occupancyRate}% ({briefing.occupancyOverview.occupiedBeds} Beds)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <span className="text-[11px] text-slate-500 font-medium">Active Maintenance Tickets</span>
              <p className="text-lg font-bold text-slate-900">{briefing.totalActiveTickets}</p>
            </div>
            <div className="p-3 bg-white rounded-lg border border-rose-200">
              <span className="text-[11px] text-rose-600 font-medium">SLA Risk / Overdue</span>
              <p className="text-lg font-bold text-rose-700">{briefing.slaBreachedCount} Pending</p>
            </div>
            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <span className="text-[11px] text-slate-500 font-medium">Dining Hall Headcount</span>
              <p className="text-xs font-semibold text-slate-800 mt-1">{briefing.messStatusSnippet}</p>
            </div>
          </div>

          {/* Action Items */}
          <div className="pt-2 border-t border-slate-200/80">
            <span className="text-xs font-semibold text-slate-700 block mb-1">Recommended Priority Actions:</span>
            <ul className="text-xs text-slate-600 space-y-1 list-disc pl-4">
              {briefing.suggestedActionItems.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 2. Systemic Faults & Recurring Pattern Detector */}
      {systemicFaults.length > 0 && (
        <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-3">
          <div className="flex items-center gap-2 text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <h4 className="text-xs font-bold uppercase tracking-wider">
              Systemic Faults Detected ({systemicFaults.length} Cross-Room Patterns)
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {systemicFaults.map(fault => (
              <div key={fault.faultId} className="p-3 bg-white rounded-lg border border-amber-200/80 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{fault.location}</span>
                  <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                    {fault.occurrences} Recurring Incidents
                  </span>
                </div>
                <p className="text-slate-600 text-[11px]">
                  <span className="font-semibold text-slate-700">Root Cause Hypothesis:</span> {fault.rootCauseHypothesis}
                </p>
                <p className="text-indigo-700 text-[11px] font-medium">
                  <span className="font-semibold text-indigo-900">Recommended Action:</span> {fault.recommendedIntervention}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Ticket Triage & Auto-Routing Station */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Select Incoming Ticket for AI Triage & Routing
          </h4>
          <span className="text-xs text-slate-500 font-medium">
            {pendingComplaints.length} tickets waiting
          </span>
        </div>

        {/* Dispatch Notification */}
        {dispatchToast && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{dispatchToast}</span>
          </div>
        )}

        {/* Ticket Selector Chips */}
        <div className="flex items-center gap-2 flex-wrap">
          {pendingComplaints.map(comp => (
            <button
              key={comp.id}
              type="button"
              onClick={() => handleTriageComplaint(comp.id)}
              className={`text-xs px-3 py-1.5 rounded-xl border transition text-left flex items-center gap-2 ${
                selectedComplaintId === comp.id
                  ? 'bg-blue-50 border-blue-400 text-blue-900 font-semibold shadow-2xs'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <span>{comp.title}</span>
              <span className="text-[10px] text-slate-400 font-normal">Room {comp.roomNumber}</span>
            </button>
          ))}
        </div>

        {/* Loading state */}
        {isTriaging && (
          <div className="p-6 text-center text-xs text-slate-500 animate-pulse bg-slate-50 rounded-xl">
            AI analyzing complaint severity, assigning technician, and estimating SLA resolution window...
          </div>
        )}

        {/* Triage Result Card */}
        {triageResult && !isTriaging && (
          <div className="p-5 rounded-xl border border-blue-200 bg-blue-50/30 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-xl text-white font-bold text-xs ${
                  triageResult.urgencyScore >= 8 ? 'bg-rose-600' :
                  triageResult.urgencyScore >= 6 ? 'bg-amber-600' : 'bg-blue-600'
                }`}>
                  Urgency {triageResult.urgencyScore}/10
                </div>
                <div>
                  <h5 className="text-sm font-bold text-slate-900 capitalize">
                    {triageResult.category.replace('_', ' ')} Work Order
                  </h5>
                  <span className="text-xs text-slate-500">
                    SLA Window: <span className="font-bold text-slate-700">{triageResult.slaTargetHours} Hours</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDispatch(triageResult.assignedTechnicianRole, triageResult.assignedStaffContact)}
                  className="text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shadow-2xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  Dispatch {triageResult.assignedTechnicianRole.split(' ')[0]}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-1">
                <span className="text-slate-500 font-semibold block text-[11px]">Technical Diagnosis:</span>
                <p className="text-slate-800 font-medium">{triageResult.technicalSummary}</p>
              </div>

              <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-1">
                <span className="text-slate-500 font-semibold block text-[11px]">Recommended Repair SOP:</span>
                <p className="text-slate-800 font-medium">{triageResult.recommendedAction}</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-blue-100">
              <div className="flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                <span>Routed Technician: <strong className="text-slate-800">{triageResult.assignedTechnicianRole}</strong> ({triageResult.assignedStaffContact})</span>
              </div>
              {triageResult.requiresWardenImmediateAttention && (
                <span className="text-[11px] font-bold text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> Critical Escalation Notice Sent
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
