'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Wrench, 
  Flame, 
  Droplets, 
  Zap, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Plus, 
  Sliders,
  MapPin,
  Sparkles
} from 'lucide-react';
import { HotWaterStatus } from '@/types';
import { LocationBadge } from '@/components/LocationBadge';

export function MaintenanceInchargePortal() {
  const { 
    currentUser, 
    complaints, 
    hotWaterStatus, 
    updateGeyserStatus, 
    updateComplaintStatus, 
    addComplaintComment,
    addAnnouncement 
  } = useApp();

  const [activeView, setActiveView] = useState<'home' | 'geysers' | 'complaints' | 'telemetry'>('home');
  const [activeTab, setActiveTab] = useState<'geysers' | 'complaints' | 'telemetry'>('geysers');

  const openModule = (mod: 'geysers' | 'complaints' | 'telemetry') => {
    setActiveTab(mod);
    setActiveView(mod);
  };

  const getModuleTitle = (view: string) => {
    switch (view) {
      case 'geysers': return 'Geysers & Hot Water Grid';
      case 'complaints': return 'Maintenance Grievances & SLA';
      case 'telemetry': return 'Substation & Pump Telemetry';
      default: return 'Maintenance Portal';
    }
  };

  const getModuleIcon = (view: string) => {
    switch (view) {
      case 'geysers': return <Flame className="w-4 h-4 text-[#FF9500]" strokeWidth={1.75} />;
      case 'complaints': return <AlertTriangle className="w-4 h-4 text-[#FF3B30]" strokeWidth={1.75} />;
      case 'telemetry': return <Zap className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />;
      default: return null;
    }
  };

  const [resolvingCompId, setResolvingCompId] = useState<string | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [maintLiveLocation, setMaintLiveLocation] = useState<string | null>(null);
  const [isDraftingAiNote, setIsDraftingAiNote] = useState(false);

  // Maintenance tickets
  const maintComplaints = complaints.filter(c => 
    c.category === 'hot_water' || 
    c.category === 'plumbing' || 
    c.category === 'electrical' || 
    c.assignedRole === 'maintenance_incharge'
  );
  const openComplaints = maintComplaints.filter(c => c.status !== 'resolved');

  const handleResolveComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingCompId || !resolutionNotes.trim()) return;

    const finalNote = maintLiveLocation 
      ? `${resolutionNotes} [📍 On-Site Repair Verified: ${maintLiveLocation}]`
      : resolutionNotes;

    updateComplaintStatus(resolvingCompId, 'resolved', finalNote);
    addComplaintComment(resolvingCompId, `Resolution by Maintenance Incharge: ${finalNote}`);

    // If resolving the 3rd floor geyser complaint, auto-restore the geyser to operational!
    const targetComp = complaints.find(c => c.id === resolvingCompId);
    if (targetComp && targetComp.category === 'hot_water') {
      const b3Geyser = hotWaterStatus.find(h => h.block === 'Block-B' && h.floor === 3);
      if (b3Geyser) {
        updateGeyserStatus(b3Geyser.id, 'operational', 46);
      }
    }

    setResolvingCompId(null);
    setResolutionNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Facilities Incharge Profile & Grid Overview Card (Apple Elevated Card) */}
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
                <span className="bg-[#FF9500]/10 text-[#FF9500] text-xs px-2.5 py-0.5 rounded-full font-semibold border border-[#FF9500]/20 flex items-center gap-1">
                  <Wrench className="w-3.5 h-3.5" strokeWidth={1.75} />
                  Hot Water & Facilities Incharge
                </span>
              </div>
              <p className="text-[#86868B] text-sm mt-1">
                Directly responsible for hot water geysers, plumbing water flow, electricity, and fast repair turnarounds.
              </p>
              <p className="text-xs text-[#86868B] mt-0.5">
                Central Plant Room • Password (DOB): <code className="font-mono text-xs bg-[#F2F2F7] px-1.5 py-0.5 rounded text-[#1D1D1F]">{currentUser.dateOfBirth}</code>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => openModule('geysers')}
              className="bg-[#007AFF] hover:bg-[#0062CC] text-white font-medium px-4 py-2 rounded-full text-xs flex items-center gap-1.5 shadow-apple-sm transition-all apple-press"
            >
              <Flame className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Control Geysers</span>
            </button>

            <button
              onClick={() => openModule('telemetry')}
              className="bg-[#F2F2F7] hover:bg-[#E8E8ED] text-[#1D1D1F] font-medium px-4 py-2 rounded-full text-xs flex items-center gap-1.5 border border-[rgba(0,0,0,0.06)] transition-all apple-press"
            >
              <Zap className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} />
              <span>Pump Telemetry</span>
            </button>
          </div>
        </div>

        {/* Quick Metric Tiles Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-[rgba(0,0,0,0.06)]">
          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#FF9500]" strokeWidth={1.75} /> Geyser Grid
              </span>
              <span className={`w-2 h-2 rounded-full ${hotWaterStatus.filter(h => h.status !== 'operational').length > 0 ? 'bg-[#FF3B30] animate-ping' : 'bg-[#34C759]'}`}></span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {hotWaterStatus.filter(h => h.status === 'operational').length} / {hotWaterStatus.length} Hot
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">MCB Circuit Active</p>
          </div>

          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-[#FF3B30]" strokeWidth={1.75} /> Open Tickets
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                openComplaints.length > 0 ? 'bg-[#FF3B30]/15 text-[#FF3B30]' : 'bg-[#34C759]/15 text-[#34C759]'
              }`}>
                {openComplaints.length > 0 ? `${openComplaints.length} Open` : 'Resolved'}
              </span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {openComplaints.length} Repairs
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">Plumbing & Electricity</p>
          </div>

          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} /> Schedule
              </span>
              <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-1.5 py-0.5 rounded-full font-medium">
                Active
              </span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              06:00 - 09:30 AM
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">Evening: 06:00 - 08:30 PM</p>
          </div>

          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} /> SLA Breaches
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                maintComplaints.filter(c => c.isBreached).length > 0 ? 'bg-[#FF3B30]/15 text-[#FF3B30]' : 'bg-[#34C759]/15 text-[#34C759]'
              }`}>
                {maintComplaints.filter(c => c.isBreached).length > 0 ? `${maintComplaints.filter(c => c.isBreached).length} Breached` : 'Optimal'}
              </span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {maintComplaints.filter(c => c.isBreached).length} Escalations
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">Reported to Warden</p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HOME VIEW: Maintenance Bento Grid (3 Modules)                             */}
      {/* ========================================================================= */}
      {activeView === 'home' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[18px] font-bold text-[#1D1D1F] tracking-tight">Facilities & Power Grid Modules</h2>
              <p className="text-[13px] text-[#86868B]">Tap any facilities module below to control water heating, electrical circuits, and repair tickets.</p>
            </div>
            <span className="text-[11px] font-semibold text-[#FF9500] bg-[#FF9500]/10 px-2.5 py-1 rounded-full border border-[#FF9500]/20">
              3 Active Modules
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 1. Geysers & Hot Water Grid */}
            <div 
              onClick={() => openModule('geysers')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#FF9500]/10 text-[#FF9500] flex items-center justify-center">
                    <Flame className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    hotWaterStatus.filter(h => h.status !== 'operational').length > 0 ? 'bg-[#FF3B30]/10 text-[#FF3B30]' : 'bg-[#34C759]/10 text-[#34C759]'
                  }`}>
                    {hotWaterStatus.filter(h => h.status !== 'operational').length > 0 ? `${hotWaterStatus.filter(h => h.status !== 'operational').length} Tripping` : '100% Hot'}
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#FF9500] transition-colors">
                  Geysers & Hot Water Grid
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Inspect individual block & floor water heaters, monitor live temperatures, and toggle operational/heating/maintenance.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#E8E8ED] text-[#1D1D1F] px-2 py-0.5 rounded-full font-medium tabular-nums">
                    {hotWaterStatus.length} Geyser Units Online
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#FF9500]">
                <span>Control Geyser Grid</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 2. Maintenance Grievances */}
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
                    openComplaints.length > 0 ? 'bg-[#FF3B30]/10 text-[#FF3B30]' : 'bg-[#34C759]/10 text-[#34C759]'
                  }`}>
                    {openComplaints.length} Open Tickets
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#FF3B30] transition-colors">
                  Maintenance Complaints & SLA
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Direct student grievance pipeline for cold water, plumbing leaks, electrical MCB trips with AI repair note drafter.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#FF3B30]/10 text-[#FF3B30] px-2 py-0.5 rounded-full font-medium tabular-nums">
                    {maintComplaints.filter(c => c.isBreached).length} Breached SLA
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#FF3B30]">
                <span>Resolve Tickets</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 3. Substation & Pump Telemetry */}
            <div 
              onClick={() => openModule('telemetry')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
                    <Zap className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#007AFF] bg-[#007AFF]/10 px-2 py-0.5 rounded-full">
                    Grid Active
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#007AFF] transition-colors">
                  Substation & Pump Telemetry
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Real-time GPS geofencing telemetry across pump stations, electrical transformer loads, and morning/evening heating timers.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-2 py-0.5 rounded-full font-medium">
                    Heating Timers Synced
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#007AFF]">
                <span>Inspect Facilities Telemetry</span>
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
                onClick={() => openModule('geysers')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'geysers' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-[#FF9500]" strokeWidth={1.75} />
                <span>1. Geyser Grid ({hotWaterStatus.length})</span>
              </button>

              <button
                onClick={() => openModule('complaints')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'complaints' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-[#FF3B30]" strokeWidth={1.75} />
                <span>2. Grievances ({openComplaints.length})</span>
              </button>

              <button
                onClick={() => openModule('telemetry')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'telemetry' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} />
                <span>3. Substation & Pumps</span>
              </button>
            </div>

            {/* TAB 1: GEYSER CONTROL CENTER */}
            {activeTab === 'geysers' && (
              <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-[#1D1D1F] flex items-center gap-2">
                      <Flame className="w-4 h-4 text-[#FF9500]" strokeWidth={1.75} />
                      <span>Hostel Geyser & Hot Water Grid Control</span>
                    </h2>
                    <p className="text-xs text-[#86868B]">
                      Real-time telemetry and manual controls. If an MCB trips or heating element fails, update status to notify students immediately.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {hotWaterStatus.map(hw => {
                    const isWorking = hw.status === 'operational';
                    const isHeating = hw.status === 'heating';

                    return (
                      <div 
                        key={hw.id}
                        className={`p-4 rounded-xl border space-y-3 transition-all ${
                          isWorking ? 'bg-[#34C759]/5 border-[#34C759]/20' :
                          isHeating ? 'bg-[#FF9500]/5 border-[#FF9500]/20' :
                          'bg-[#FF3B30]/5 border-[#FF3B30]/30 ring-1 ring-[#FF3B30]/20'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#1D1D1F] text-sm">
                            {hw.block} • Floor {hw.floor}
                          </span>
                          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                            isWorking ? 'bg-[#34C759]/15 text-[#34C759]' :
                            isHeating ? 'bg-[#FF9500]/15 text-[#FF9500]' :
                            'bg-[#FF3B30] text-white'
                          }`}>
                            {hw.status}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#86868B]">Water Temp:</span>
                          <span className="font-bold text-base text-[#1D1D1F] tabular-nums">{hw.temperature}°C</span>
                        </div>

                        {hw.reportedColdCount > 0 && (
                          <p className="text-xs text-[#FF3B30] font-semibold tabular-nums">
                            ⚠️ {hw.reportedColdCount} student cold water complaints
                          </p>
                        )}

                        {/* Control buttons */}
                        <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-[rgba(0,0,0,0.06)]">
                          <button
                            onClick={() => updateGeyserStatus(hw.id, 'operational', 48)}
                            className="bg-[#34C759] hover:bg-[#30D158] text-white text-[11px] font-medium py-1 rounded apple-press shadow-2xs"
                          >
                            ON (Hot)
                          </button>
                          <button
                            onClick={() => updateGeyserStatus(hw.id, 'heating', 38)}
                            className="bg-[#FF9500] hover:bg-[#FF9500]/90 text-white text-[11px] font-medium py-1 rounded apple-press shadow-2xs"
                          >
                            Heating
                          </button>
                          <button
                            onClick={() => updateGeyserStatus(hw.id, 'maintenance', 18)}
                            className="bg-[#FF3B30] hover:bg-[#FF3B30]/90 text-white text-[11px] font-medium py-1 rounded apple-press shadow-2xs"
                          >
                            Tripped
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: MAINTENANCE GRIEVANCES */}
            {activeTab === 'complaints' && (
              <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-[#1D1D1F] flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-[#FF3B30]" strokeWidth={1.75} />
                      <span>Assigned Maintenance Grievances</span>
                    </h2>
                    <p className="text-xs text-[#86868B]">
                      Hot water, plumbing leaks, and electrical trips under active SLA resolution timers.
                    </p>
                  </div>
                  <span className="text-xs font-semibold bg-[#FF3B30]/10 text-[#FF3B30] px-2.5 py-1 rounded-full border border-[#FF3B30]/20 tabular-nums">
                    {openComplaints.length} Pending
                  </span>
                </div>

                <div className="space-y-3">
                  {maintComplaints.map(comp => {
                    const isResolved = comp.status === 'resolved';

                    return (
                      <div 
                        key={comp.id}
                        className={`p-4 rounded-xl border transition-all ${
                          isResolved ? 'bg-[#F5F5F7]/50 border-[rgba(0,0,0,0.04)] opacity-75' :
                          comp.isBreached ? 'bg-[#FF3B30]/5 border-[#FF3B30]/30' : 'bg-white border-[rgba(0,0,0,0.06)]'
                        }`}
                      >
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="space-y-1.5 flex-1">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-mono font-bold text-[#007AFF] bg-[#007AFF]/10 px-2 py-0.5 rounded">
                                {comp.ticketNumber}
                              </span>
                              <span className="font-semibold text-[#1D1D1F] capitalize">
                                {comp.category.replace('_', ' ')}
                              </span>
                              <span className="text-[#86868B] font-semibold">• {comp.upvotes.length} students affected</span>
                              {comp.isBreached && (
                                <span className="bg-[#FF3B30] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                                  ⚠️ SLA Breached
                                </span>
                              )}
                            </div>

                            <h3 className="font-bold text-[#1D1D1F] text-sm">{comp.title}</h3>
                            <p className="text-xs text-[#86868B] leading-relaxed">{comp.description}</p>
                            <p className="text-xs text-[#86868B]">
                              Reported by: <strong className="text-[#1D1D1F]">{comp.studentName}</strong> (Room {comp.roomNumber}, {comp.block})
                            </p>

                            {isResolved && (
                              <div className="p-2.5 bg-[#34C759]/10 rounded-lg text-xs text-[#34C759] font-medium border border-[#34C759]/20">
                                ✓ Fixed: {comp.resolutionNotes}
                              </div>
                            )}
                          </div>

                          <div className="flex items-end gap-2 shrink-0">
                            {!isResolved && (
                              <button
                                onClick={() => setResolvingCompId(comp.id)}
                                className="bg-[#34C759] hover:bg-[#30D158] text-white font-medium px-4 py-2 rounded-xl text-xs apple-press shadow-2xs"
                              >
                                Fix & Mark Resolved
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: SUBSTATION & PUMP TELEMETRY */}
            {activeTab === 'telemetry' && (
              <div className="space-y-6">
                <LocationBadge 
                  autoRequest={true}
                  watchMode={true}
                  onLocationUpdate={(loc) => setMaintLiveLocation(loc)}
                  label="Water Pumps & Electrical Substation Live GPS Stream"
                />

                <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
                  <h3 className="font-bold text-[#1D1D1F] text-base flex items-center gap-2">
                    <Zap className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />
                    <span>Hostel Facilities Telemetry & Heating Schedule</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs text-[#1D1D1F]">Morning Heating Cycle</span>
                        <span className="text-[10px] font-semibold bg-[#34C759]/10 text-[#34C759] px-2 py-0.5 rounded-full">
                          Automated
                        </span>
                      </div>
                      <p className="text-xl font-bold text-[#1D1D1F] tabular-nums">06:00 AM - 09:30 AM</p>
                      <p className="text-[11px] text-[#86868B]">Auto-ignites central immersion units across all blocks</p>
                    </div>

                    <div className="p-4 rounded-xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs text-[#1D1D1F]">Evening Heating Cycle</span>
                        <span className="text-[10px] font-semibold bg-[#34C759]/10 text-[#34C759] px-2 py-0.5 rounded-full">
                          Automated
                        </span>
                      </div>
                      <p className="text-xl font-bold text-[#1D1D1F] tabular-nums">06:00 PM - 08:30 PM</p>
                      <p className="text-[11px] text-[#86868B]">Scheduled before student evening curfew return</p>
                    </div>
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
            <h3 className="font-bold text-gray-900 text-base">Resolve Maintenance Ticket</h3>
            <form onSubmit={handleResolveComplaint} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-gray-700 uppercase">
                    Repair Action / Parts Replaced:
                  </label>
                  <button
                    type="button"
                    onClick={async () => {
                      const comp = complaints.find(c => c.id === resolvingCompId);
                      const title = comp ? comp.title : 'Maintenance Complaint';
                      setIsDraftingAiNote(true);
                      try {
                        const res = await fetch('/api/ai/generate', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            prompt: `Draft a concise technical repair action note for a hostel maintenance incharge resolving this ticket: "${title}". State technical parts replaced or diagnostic test passed. Keep it under 2 sentences.`,
                            role: 'maintenance_incharge'
                          })
                        });
                        const data = await res.json();
                        if (data.response) setResolutionNotes(data.response);
                      } finally {
                        setIsDraftingAiNote(false);
                      }
                    }}
                    className="text-[10px] text-orange-700 hover:text-orange-900 bg-orange-50 hover:bg-orange-100 px-2 py-0.5 rounded-lg flex items-center gap-1 font-semibold border border-orange-200 transition-colors shadow-2xs"
                  >
                    <Sparkles className="w-3 h-3 text-orange-600 animate-pulse" />
                    <span>{isDraftingAiNote ? 'Drafting...' : '✨ AI Draft Repair Note'}</span>
                  </button>
                </div>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Replaced faulty 3kW heating element in Block-B 3rd floor geyser (or click ✨ AI Draft Repair Note)."
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-orange-500"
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
                  Complete Repair
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
