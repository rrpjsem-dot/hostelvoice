'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  UserCheck, 
  MapPin, 
  CheckSquare, 
  Calendar,
  Users
} from 'lucide-react';
import { CleaningStatus } from '@/types';
import { LocationBadge } from '@/components/LocationBadge';

export function CleaningInchargePortal() {
  const { 
    currentUser, 
    cleaningRequests, 
    complaints, 
    updateCleaningStatus, 
    updateComplaintStatus, 
    addComplaintComment 
  } = useApp();

  const [activeView, setActiveView] = useState<'home' | 'requests' | 'complaints' | 'telemetry'>('home');
  const [activeTab, setActiveTab] = useState<'requests' | 'complaints' | 'telemetry'>('requests');

  const openModule = (mod: 'requests' | 'complaints' | 'telemetry') => {
    setActiveTab(mod);
    setActiveView(mod);
  };

  const getModuleTitle = (view: string) => {
    switch (view) {
      case 'requests': return 'Room Cleaning Requests';
      case 'complaints': return 'Cleanliness Grievances & SLA';
      case 'telemetry': return 'Sanitation Fleet Telemetry & Roster';
      default: return 'Housekeeping Portal';
    }
  };

  const getModuleIcon = (view: string) => {
    switch (view) {
      case 'requests': return <Sparkles className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />;
      case 'complaints': return <AlertTriangle className="w-4 h-4 text-[#FF3B30]" strokeWidth={1.75} />;
      case 'telemetry': return <MapPin className="w-4 h-4 text-[#34C759]" strokeWidth={1.75} />;
      default: return null;
    }
  };

  const [selectedStaff, setSelectedStaff] = useState<Record<string, string>>({});
  const [resolvingCompId, setResolvingCompId] = useState<string | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [cleanerLiveLocation, setCleanerLiveLocation] = useState<string | null>(null);
  const [isDraftingAiNote, setIsDraftingAiNote] = useState(false);

  // Housekeeping complaints
  const cleaningComplaints = complaints.filter(c => c.category === 'room_cleaning' || c.assignedRole === 'cleaning_incharge');
  const openCleaningComplaints = cleaningComplaints.filter(c => c.status !== 'resolved');

  const pendingRequests = cleaningRequests.filter(cr => cr.status === 'requested' || cr.status === 'assigned');
  const inProgressRequests = cleaningRequests.filter(cr => cr.status === 'in_progress');
  const completedRequests = cleaningRequests.filter(cr => cr.status === 'completed' || cr.status === 'verified');

  const staffList = ['Cleaner Ramesh', 'Cleaner Sunita', 'Cleaner Manoj', 'Cleaner Rekha'];

  const handleAssignAndProgress = (reqId: string) => {
    const cleaner = selectedStaff[reqId] || staffList[0];
    updateCleaningStatus(reqId, 'in_progress', cleaner);
  };

  const handleMarkCompleted = (reqId: string) => {
    updateCleaningStatus(reqId, 'completed', undefined, cleanerLiveLocation || undefined);
  };

  const handleResolveComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingCompId || !resolutionNotes.trim()) return;

    updateComplaintStatus(resolvingCompId, 'resolved', resolutionNotes);
    addComplaintComment(resolvingCompId, `Resolution by Cleaning Incharge: ${resolutionNotes}`);
    setResolvingCompId(null);
    setResolutionNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Housekeeping Incharge Profile & Duty Overview Card (Apple Elevated Card) */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[rgba(0,0,0,0.06)] shadow-apple text-[#1D1D1F] relative overflow-hidden transition-all duration-300">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <img 
              src={currentUser.avatar} 
              alt={currentUser.name} 
              className="w-16 h-16 rounded-2xl object-cover border border-[rgba(0,0,0,0.08)] shadow-apple-sm shrink-0"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-[#1D1D1F]">{currentUser.name}</h1>
                <span className="font-mono bg-[#E8E8ED] text-[#1D1D1F] text-xs px-2.5 py-0.5 rounded-full font-semibold tabular-nums">
                  ID: {currentUser.loginId}
                </span>
                <span className="bg-[#007AFF]/10 text-[#007AFF] text-xs px-2.5 py-0.5 rounded-full font-semibold border border-[#007AFF]/20 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} />
                  Housekeeping & Cleanliness Incharge
                </span>
              </div>
              <p className="text-[#86868B] text-sm mt-1">
                Directly overseeing daily hostel room cleaning schedules, corridor hygiene, and student cleanliness grievances.
              </p>
              <p className="text-xs text-[#86868B] mt-0.5">
                Hostel Sanitation Office • Password (DOB): <code className="font-mono text-xs bg-[#F2F2F7] px-1.5 py-0.5 rounded text-[#1D1D1F]">{currentUser.dateOfBirth}</code>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => openModule('requests')}
              className="bg-[#007AFF] hover:bg-[#0062CC] text-white font-medium px-4 py-2 rounded-full text-xs flex items-center gap-1.5 shadow-apple-sm transition-all apple-press"
            >
              <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Dispatch Cleaner</span>
            </button>

            <button
              onClick={() => openModule('telemetry')}
              className="bg-[#F2F2F7] hover:bg-[#E8E8ED] text-[#1D1D1F] font-medium px-4 py-2 rounded-full text-xs flex items-center gap-1.5 border border-[rgba(0,0,0,0.06)] transition-all apple-press"
            >
              <MapPin className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} />
              <span>Fleet Telemetry</span>
            </button>
          </div>
        </div>

        {/* Quick Metric Tiles Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-[rgba(0,0,0,0.06)]">
          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#FF9500]" strokeWidth={1.75} /> Pending Requests
              </span>
              <span className={`w-2 h-2 rounded-full ${pendingRequests.length > 0 ? 'bg-[#FF9500] animate-ping' : 'bg-[#34C759]'}`}></span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {pendingRequests.length} Rooms
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">Awaiting cleaner dispatch</p>
          </div>

          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} /> In Progress
              </span>
              <span className="text-[10px] bg-[#007AFF]/10 text-[#007AFF] px-1.5 py-0.5 rounded-full font-medium tabular-nums">
                Active
              </span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {inProgressRequests.length} Rooms
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">Currently sweeping/mopping</p>
          </div>

          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-[#FF3B30]" strokeWidth={1.75} /> Grievances
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                openCleaningComplaints.length > 0 ? 'bg-[#FF3B30]/15 text-[#FF3B30]' : 'bg-[#34C759]/15 text-[#34C759]'
              }`}>
                {openCleaningComplaints.length > 0 ? `${openCleaningComplaints.length} Open` : 'Resolved'}
              </span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {openCleaningComplaints.length} Tickets
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">Directly assigned</p>
          </div>

          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} /> Cleaned Today
              </span>
              <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-1.5 py-0.5 rounded-full font-medium">
                Verified
              </span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {completedRequests.length} Completed
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">GPS location certified</p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HOME VIEW: Housekeeping Bento Grid (3 Modules)                            */}
      {/* ========================================================================= */}
      {activeView === 'home' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[18px] font-bold text-[#1D1D1F] tracking-tight">Housekeeping & Sanitation Modules</h2>
              <p className="text-[13px] text-[#86868B]">Tap any sanitation module below to manage room requests, staff rosters, and grievances.</p>
            </div>
            <span className="text-[11px] font-semibold text-[#007AFF] bg-[#007AFF]/10 px-2.5 py-1 rounded-full border border-[#007AFF]/20">
              3 Active Modules
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 1. Room Cleaning Requests Queue */}
            <div 
              onClick={() => openModule('requests')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
                    <Sparkles className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    pendingRequests.length > 0 ? 'bg-[#FF9500]/10 text-[#FF9500]' : 'bg-[#34C759]/10 text-[#34C759]'
                  }`}>
                    {pendingRequests.length} Pending
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#007AFF] transition-colors">
                  Room Cleaning Requests
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Inspect scheduled student time slots, assign staff cleaners, track in-progress sweeps, and verify GPS room clearance.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#E8E8ED] text-[#1D1D1F] px-2 py-0.5 rounded-full font-medium tabular-nums">
                    {cleaningRequests.length} Total Requests Logged
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#007AFF]">
                <span>Dispatch Cleaners</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 2. Cleanliness Grievances */}
            <div 
              onClick={() => openModule('complaints')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#FF3B30]/10 text-[#FF3B30] flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    openCleaningComplaints.length > 0 ? 'bg-[#FF3B30]/10 text-[#FF3B30]' : 'bg-[#34C759]/10 text-[#34C759]'
                  }`}>
                    {openCleaningComplaints.length} Open Tickets
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#FF3B30] transition-colors">
                  Cleanliness Grievances & SLA
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Urgent student hygiene tickets for unswept floors, dirty washrooms, and corridor dusting with fast SLA resolution.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#FF3B30]/10 text-[#FF3B30] px-2 py-0.5 rounded-full font-medium tabular-nums">
                    {cleaningComplaints.filter(c => c.isBreached).length} Breached SLA
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#FF3B30]">
                <span>Resolve Grievances</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 3. Sanitation Fleet Telemetry & Roster */}
            <div 
              onClick={() => openModule('telemetry')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#34C759]/10 text-[#34C759] flex items-center justify-center">
                    <MapPin className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#34C759] bg-[#34C759]/10 px-2 py-0.5 rounded-full">
                    4 Staff Active
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#34C759] transition-colors">
                  Sanitation Fleet Telemetry
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Real-time GPS geofencing telemetry across hostel blocks, daily cleaner attendance roster, and completed sanitations.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-2 py-0.5 rounded-full font-medium tabular-nums">
                    {completedRequests.length} Rooms Cleaned Today
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#34C759]">
                <span>Inspect Fleet Roster</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DRILL-DOWN VIEW: Shared Shell (activeView !== 'home')                      */}
      {/* ========================================================================= */}
      {activeView !== 'home' && (
        <div className="space-y-6">
          {/* Sticky Apple Drill-Down Navigation Header (64px) */}
          <div className="sticky top-0 z-30 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 bg-white/85 backdrop-blur-xl border-b border-[rgba(0,0,0,0.06)] h-16 flex items-center justify-between shadow-2xs">
            <button
              onClick={() => setActiveView('home')}
              className="bg-[#F2F2F7] hover:bg-[#E8E8ED] text-[#1D1D1F] rounded-full px-4 py-2 text-[13px] font-medium transition-all apple-press flex items-center gap-1.5 shadow-2xs border border-[rgba(0,0,0,0.04)]"
            >
              <span className="font-semibold text-sm">←</span>
              <span>Back to Home</span>
            </button>

            <div className="flex items-center gap-2">
              {getModuleIcon(activeTab)}
              <h1 className="text-[17px] font-semibold text-[#1D1D1F] tracking-tight">
                {getModuleTitle(activeTab)}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-[#86868B] hidden sm:inline tabular-nums">
                {currentUser.loginId}
              </span>
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-9 h-9 rounded-full object-cover border border-[rgba(0,0,0,0.08)] shadow-2xs"
              />
            </div>
          </div>

          <div className="max-w-5xl mx-auto space-y-6">
            {/* Horizontal Apple Segmented Tab Switcher for In-Drill Switching */}
            <div className="bg-[#E8E8ED]/80 backdrop-blur-md rounded-2xl sm:rounded-full p-1.5 border border-[rgba(0,0,0,0.04)] flex flex-wrap gap-1 shadow-2xs">
              <button
                onClick={() => openModule('requests')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'requests' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} />
                <span>1. Room Requests ({pendingRequests.length} Pending)</span>
              </button>

              <button
                onClick={() => openModule('complaints')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'complaints' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-[#FF3B30]" strokeWidth={1.75} />
                <span>2. Cleanliness Grievances ({openCleaningComplaints.length})</span>
              </button>

              <button
                onClick={() => openModule('telemetry')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'telemetry' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} />
                <span>3. Fleet Telemetry & Roster</span>
              </button>
            </div>

            {/* TAB 1: ROOM CLEANING REQUESTS QUEUE */}
            {activeTab === 'requests' && (
              <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-[#1D1D1F] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />
                      <span>Student Room Cleaning Requests</span>
                    </h2>
                    <p className="text-xs text-[#86868B]">
                      Students submit their preferred time slots. Assign a cleaner and update status when finished.
                    </p>
                  </div>
                  <span className="text-xs font-semibold bg-[#007AFF]/10 text-[#007AFF] px-2.5 py-1 rounded-full border border-[#007AFF]/20 tabular-nums">
                    {cleaningRequests.length} Total Requests
                  </span>
                </div>

                <div className="space-y-3">
                  {cleaningRequests.map(cr => (
                    <div 
                      key={cr.id}
                      className={`p-4 rounded-xl border transition-all ${
                        cr.status === 'completed' || cr.status === 'verified'
                          ? 'bg-[#34C759]/5 border-[#34C759]/20'
                          : cr.status === 'in_progress'
                          ? 'bg-[#007AFF]/5 border-[#007AFF]/20'
                          : 'bg-white border-[rgba(0,0,0,0.06)]'
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-bold text-[#1D1D1F] text-sm">
                              Room {cr.roomNumber} ({cr.block})
                            </span>
                            <span className="text-[#86868B]">• Student: <strong className="text-[#1D1D1F]">{cr.studentName}</strong></span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              cr.status === 'completed' || cr.status === 'verified' ? 'bg-[#34C759]/15 text-[#34C759]' :
                              cr.status === 'in_progress' ? 'bg-[#007AFF]/15 text-[#007AFF]' :
                              'bg-[#FF9500]/15 text-[#FF9500]'
                            }`}>
                              {cr.status}
                            </span>
                          </div>

                          <p className="text-xs text-[#86868B]">
                            <strong className="text-[#1D1D1F]">Slot:</strong> {cr.timeSlot} on {cr.date}
                            {cr.specialInstructions && (
                              <span className="text-[#1D1D1F] ml-2">({cr.specialInstructions})</span>
                            )}
                          </p>

                          {cr.assignedCleaner && (
                            <p className="text-xs text-[#007AFF] font-medium">
                              Assigned: {cr.assignedCleaner}
                            </p>
                          )}
                        </div>

                        {/* Dispatch / Complete Actions */}
                        <div className="flex items-center gap-2 shrink-0">
                          {cr.status === 'requested' && (
                            <>
                              <select
                                value={selectedStaff[cr.id] || staffList[0]}
                                onChange={(e) => setSelectedStaff({ ...selectedStaff, [cr.id]: e.target.value })}
                                className="border border-[rgba(0,0,0,0.12)] rounded-lg text-xs py-1.5 px-2 bg-[#F5F5F7] text-[#1D1D1F]"
                              >
                                {staffList.map(s => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                              <button
                                onClick={() => handleAssignAndProgress(cr.id)}
                                className="bg-[#007AFF] hover:bg-[#0062CC] text-white font-medium px-3.5 py-1.5 rounded-lg text-xs apple-press shadow-2xs"
                              >
                                Dispatch Cleaner
                              </button>
                            </>
                          )}

                          {cr.status === 'in_progress' && (
                            <button
                              onClick={() => handleMarkCompleted(cr.id)}
                              className="bg-[#34C759] hover:bg-[#30D158] text-white font-medium px-3.5 py-1.5 rounded-lg text-xs flex items-center gap-1 apple-press shadow-2xs"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                              <span>Mark Room Cleaned</span>
                            </button>
                          )}

                          {(cr.status === 'completed' || cr.status === 'verified') && (
                            <div className="flex flex-col items-end gap-1">
                              <span className="text-xs text-[#34C759] font-semibold flex items-center gap-1">
                                <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                                Cleaned ✓ {cr.studentRating ? `(Rated ${cr.studentRating}⭐)` : ''}
                              </span>
                              {cr.completedLocationCoords && (
                                <span className="text-[10px] text-[#34C759] font-mono bg-[#34C759]/10 px-2 py-0.5 rounded border border-[#34C759]/20 flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-[#34C759]" strokeWidth={1.75} />
                                  <span>GPS Verified in Room</span>
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: CLEANLINESS GRIEVANCES */}
            {activeTab === 'complaints' && (
              <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-[#1D1D1F] flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-[#FF3B30]" strokeWidth={1.75} />
                      <span>Room Cleaning Grievances (Directly Assigned)</span>
                    </h2>
                    <p className="text-xs text-[#86868B]">
                      Urgent student cleanliness tickets under active housekeeping SLA countdowns.
                    </p>
                  </div>
                  <span className="text-xs font-semibold bg-[#FF3B30]/10 text-[#FF3B30] px-2.5 py-1 rounded-full border border-[#FF3B30]/20 tabular-nums">
                    {openCleaningComplaints.length} Open
                  </span>
                </div>

                <div className="space-y-3">
                  {cleaningComplaints.length === 0 ? (
                    <p className="text-xs text-[#86868B] py-6 text-center">No room cleanliness complaints open.</p>
                  ) : (
                    cleaningComplaints.map(comp => (
                      <div key={comp.id} className="p-4 rounded-xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7]/60 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-[#007AFF] bg-[#007AFF]/10 px-2 py-0.5 rounded">
                              {comp.ticketNumber}
                            </span>
                            <span className="font-bold text-[#1D1D1F]">{comp.title}</span>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            comp.status === 'resolved' ? 'bg-[#34C759]/15 text-[#34C759]' : 'bg-[#FF3B30]/15 text-[#FF3B30]'
                          }`}>
                            {comp.status}
                          </span>
                        </div>
                        <p className="text-[#86868B]">{comp.description}</p>
                        <div className="flex items-center justify-between pt-1 border-t border-[rgba(0,0,0,0.04)]">
                          <span className="text-[#86868B]">Student: <strong className="text-[#1D1D1F]">{comp.studentName}</strong> (Room {comp.roomNumber})</span>
                          {comp.status !== 'resolved' && (
                            <button
                              onClick={() => setResolvingCompId(comp.id)}
                              className="bg-[#34C759] hover:bg-[#30D158] text-white font-medium px-3 py-1 rounded-lg text-xs apple-press shadow-2xs"
                            >
                              Resolve & Send Cleaner
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: FLEET TELEMETRY & ROSTER */}
            {activeTab === 'telemetry' && (
              <div className="space-y-6">
                <LocationBadge 
                  autoRequest={true}
                  watchMode={true}
                  onLocationUpdate={(loc) => setCleanerLiveLocation(loc)}
                  label="Housekeeping & Sanitation Fleet Live GPS Telemetry"
                />

                <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
                  <h3 className="font-bold text-[#1D1D1F] text-base flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#34C759]" strokeWidth={1.75} />
                    <span>Active Housekeeping Staff Roster</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {staffList.map((staff, idx) => (
                      <div key={staff} className="p-3.5 rounded-xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#34C759]/10 text-[#34C759] flex items-center justify-center font-bold text-xs">
                            {staff.charAt(8) || 'C'}
                          </div>
                          <div>
                            <p className="font-semibold text-xs text-[#1D1D1F]">{staff}</p>
                            <p className="text-[11px] text-[#86868B]">Block {idx % 2 === 0 ? 'A' : 'B'} • Sanitation Crew</p>
                          </div>
                        </div>
                        <span className="text-[10px] font-semibold bg-[#34C759]/10 text-[#34C759] px-2 py-0.5 rounded-full">
                          On Duty
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Resolution Modal */}
      {resolvingCompId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-gray-900 text-base">Resolve Cleaning Grievance</h3>
            <form onSubmit={handleResolveComplaint} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-gray-700 uppercase">
                    Action Taken:
                  </label>
                  <button
                    type="button"
                    onClick={async () => {
                      const comp = complaints.find(c => c.id === resolvingCompId);
                      const title = comp ? comp.title : 'Housekeeping Grievance';
                      setIsDraftingAiNote(true);
                      try {
                        const res = await fetch('/api/ai/generate', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            prompt: `Draft a concise cleaning and housekeeping action note for an incharge resolving this complaint: "${title}". State specific cleaning tasks completed by staff. Keep it under 2 sentences.`,
                            role: 'cleaning_incharge'
                          })
                        });
                        const data = await res.json();
                        if (data.response) setResolutionNotes(data.response);
                      } finally {
                        setIsDraftingAiNote(false);
                      }
                    }}
                    className="text-[10px] text-cyan-700 hover:text-cyan-900 bg-cyan-50 hover:bg-cyan-100 px-2 py-0.5 rounded-lg flex items-center gap-1 font-semibold border border-cyan-200 transition-colors shadow-2xs"
                  >
                    <Sparkles className="w-3 h-3 text-cyan-600 animate-pulse" />
                    <span>{isDraftingAiNote ? 'Drafting...' : '✨ AI Draft Resolution'}</span>
                  </button>
                </div>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Dispatched Cleaner Ramesh with floor phenyl and disinfectant (or click ✨ AI Draft Resolution)."
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResolvingCompId(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs"
                >
                  Mark Resolved
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
