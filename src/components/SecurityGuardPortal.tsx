'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  ShieldCheck, 
  Search, 
  CheckCircle2, 
  LogOut, 
  LogIn, 
  Clock, 
  AlertCircle, 
  Users,
  Building2,
  MapPin,
  KeyRound,
  Sparkles,
  Check,
  Ticket
} from 'lucide-react';
import { LocationBadge } from '@/components/LocationBadge';

export function SecurityGuardPortal() {
  const { 
    currentUser, 
    gatePasses, 
    markGateDeparture, 
    markGateArrival 
  } = useApp();

  const [activeView, setActiveView] = useState<'home' | 'clearance' | 'directory' | 'telemetry'>('home');
  const [activeTab, setActiveTab] = useState<'clearance' | 'directory' | 'telemetry'>('clearance');

  const openModule = (mod: 'clearance' | 'directory' | 'telemetry') => {
    setActiveTab(mod);
    setActiveView(mod);
  };

  const getModuleTitle = (view: string) => {
    switch (view) {
      case 'clearance': return 'Instant Pass Code Clearance';
      case 'directory': return 'Student Outpasses Directory';
      case 'telemetry': return 'Gate Checkpoint Telemetry';
      default: return 'Security Guard Portal';
    }
  };

  const getModuleIcon = (view: string) => {
    switch (view) {
      case 'clearance': return <KeyRound className="w-4 h-4 text-[#FF9500]" strokeWidth={1.75} />;
      case 'directory': return <Ticket className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />;
      case 'telemetry': return <ShieldCheck className="w-4 h-4 text-[#34C759]" strokeWidth={1.75} />;
      default: return null;
    }
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [quickPassInput, setQuickPassInput] = useState('');
  const [quickActionMsg, setQuickActionMsg] = useState<string | null>(null);
  const [guardLocation, setGuardLocation] = useState<string>('Main Gate Post [19.0760°N, 72.8777°E]');

  // Filter gate passes by search
  const filteredPasses = gatePasses.filter(gp => 
    gp.passCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    gp.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    gp.roomNumber.includes(searchTerm) ||
    gp.destination.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const currentlyOutCount = gatePasses.filter(gp => gp.status === 'departed').length;
  const returnedTodayCount = gatePasses.filter(gp => gp.status === 'returned').length;

  const handleQuickCodeClearance = (action: 'departure' | 'arrival') => {
    setQuickActionMsg(null);
    const cleanedCode = quickPassInput.trim().toUpperCase();
    if (!cleanedCode) return;

    const matched = gatePasses.find(
      gp => gp.passCode.toUpperCase() === cleanedCode ||
            gp.passCode.toUpperCase().endsWith(cleanedCode) ||
            gp.studentName.toLowerCase().includes(cleanedCode.toLowerCase())
    );

    if (!matched) {
      setQuickActionMsg(`❌ No gate pass found for "${quickPassInput}". Please check the code or room number.`);
      return;
    }

    if (action === 'departure') {
      if (matched.status === 'departed') {
        setQuickActionMsg(`⚠️ Student ${matched.studentName} is already recorded as OUT since ${matched.actualOutTime}.`);
      } else {
        markGateDeparture(matched.id, guardLocation);
        setQuickActionMsg(`✅ DEPARTURE LOGGED: ${matched.studentName} (${matched.passCode}, Room ${matched.roomNumber}) checked OUT safely.`);
        setQuickPassInput('');
      }
    } else {
      if (matched.status === 'returned') {
        setQuickActionMsg(`⚠️ Student ${matched.studentName} is already checked IN back.`);
      } else {
        markGateArrival(matched.id, guardLocation);
        setQuickActionMsg(`✅ ARRIVAL LOGGED: ${matched.studentName} (${matched.passCode}, Room ${matched.roomNumber}) checked IN back safely.`);
        setQuickPassInput('');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Security Incharge Profile & Gate Overview Card (Apple Elevated Card) */}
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
                  <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
                  Main Gate Security Incharge
                </span>
              </div>
              <p className="text-[#86868B] text-sm mt-1">
                Verify digital student gate passes, log departures & arrivals with 1-click timestamps. 
                <strong className="text-[#1D1D1F]"> Adult residents (21+) pass instantly without warden signatures.</strong>
              </p>
              <p className="text-xs text-[#86868B] mt-0.5">
                Main Gate Post • Password (DOB): <code className="font-mono text-xs bg-[#F2F2F7] px-1.5 py-0.5 rounded text-[#1D1D1F]">{currentUser.dateOfBirth}</code>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => openModule('clearance')}
              className="bg-[#007AFF] hover:bg-[#0062CC] text-white font-medium px-4 py-2 rounded-full text-xs flex items-center gap-1.5 shadow-apple-sm transition-all apple-press"
            >
              <KeyRound className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Fast Clearance Bar</span>
            </button>

            <button
              onClick={() => openModule('telemetry')}
              className="bg-[#F2F2F7] hover:bg-[#E8E8ED] text-[#1D1D1F] font-medium px-4 py-2 rounded-full text-xs flex items-center gap-1.5 border border-[rgba(0,0,0,0.06)] transition-all apple-press"
            >
              <MapPin className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} />
              <span>Satellite Stream</span>
            </button>
          </div>
        </div>

        {/* Quick Metric Tiles Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-[rgba(0,0,0,0.06)]">
          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <LogOut className="w-3.5 h-3.5 text-[#FF9500]" strokeWidth={1.75} /> Outside Campus
              </span>
              <span className={`w-2 h-2 rounded-full ${currentlyOutCount > 0 ? 'bg-[#FF9500] animate-ping' : 'bg-[#34C759]'}`}></span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {currentlyOutCount} Students
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">Checked out at gate</p>
          </div>

          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <LogIn className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} /> Returned Today
              </span>
              <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-1.5 py-0.5 rounded-full font-medium">
                Safe
              </span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {returnedTodayCount} Hostellers
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">Checked in back safely</p>
          </div>

          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} /> Active Passes
              </span>
              <span className="text-[10px] bg-[#007AFF]/10 text-[#007AFF] px-1.5 py-0.5 rounded-full font-medium tabular-nums">
                {gatePasses.length} Total
              </span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {gatePasses.filter(gp => gp.status === 'active').length} Ready
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">Ready for departure</p>
          </div>

          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} /> Overdue Status
              </span>
              <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-1.5 py-0.5 rounded-full font-bold uppercase">
                Zero
              </span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#34C759] tabular-nums">
              0 Overdue
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">All residents on schedule</p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HOME VIEW: Security Bento Grid (3 Modules)                                */}
      {/* ========================================================================= */}
      {activeView === 'home' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[18px] font-bold text-[#1D1D1F] tracking-tight">Main Gate & Perimeter Modules</h2>
              <p className="text-[13px] text-[#86868B]">Tap any checkpoint module below to clear student passes, inspect records, or audit satellite telemetry.</p>
            </div>
            <span className="text-[11px] font-semibold text-[#007AFF] bg-[#007AFF]/10 px-2.5 py-1 rounded-full border border-[#007AFF]/20">
              3 Active Modules
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 1. Instant Pass Code Clearance */}
            <div 
              onClick={() => openModule('clearance')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#FF9500]/10 text-[#FF9500] flex items-center justify-center">
                    <KeyRound className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#FF9500] bg-[#FF9500]/10 px-2 py-0.5 rounded-full">
                    No QR Required
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#FF9500] transition-colors">
                  Instant Pass Code Clearance
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Type numeric code (e.g. 8841) announced by resident for instantaneous 1-click departure OUT or arrival IN timestamp.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#E8E8ED] text-[#1D1D1F] px-2 py-0.5 rounded-full font-medium">
                    1-Click Fast Gate Timestamping
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#FF9500]">
                <span>Open Clearance Terminal</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 2. Registered Student Outpasses Directory */}
            <div 
              onClick={() => openModule('directory')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
                    <Ticket className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#007AFF] bg-[#007AFF]/10 px-2 py-0.5 rounded-full tabular-nums">
                    {gatePasses.length} Total Passes
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#007AFF] transition-colors">
                  Registered Outpasses Directory
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Complete scannable student list with age 21+ compliance badges, room numbers, destinations, and gate verification.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-2 py-0.5 rounded-full font-medium tabular-nums">
                    {currentlyOutCount} Students Outside Campus
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#007AFF]">
                <span>Search Outpasses</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 3. Gate Checkpoint Telemetry */}
            <div 
              onClick={() => openModule('telemetry')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#34C759]/10 text-[#34C759] flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#34C759] bg-[#34C759]/10 px-2 py-0.5 rounded-full">
                    Main Gate Post
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#34C759] transition-colors">
                  Gate Satellite Telemetry
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Continuous GPS satellite telemetry stream from Main Gate terminal with geofence audit compliance.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-2 py-0.5 rounded-full font-medium">
                    100% Perimeter Security Active
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#34C759]">
                <span>Inspect Gate Telemetry</span>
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
                onClick={() => openModule('clearance')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'clearance' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5 text-[#FF9500]" strokeWidth={1.75} />
                <span>1. Fast Clearance Bar</span>
              </button>

              <button
                onClick={() => openModule('directory')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'directory' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <Ticket className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} />
                <span>2. Outpasses Directory ({gatePasses.length})</span>
              </button>

              <button
                onClick={() => openModule('telemetry')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'telemetry' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} />
                <span>3. Checkpoint Telemetry</span>
              </button>
            </div>

            {/* TAB 1: FAST PASS CLEARANCE */}
            {activeTab === 'clearance' && (
              <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
                <div className="bg-[#1D1D1F] text-white p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-apple">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-[#FF9500] uppercase tracking-wider flex items-center gap-1.5">
                      <KeyRound className="w-4 h-4" strokeWidth={1.75} />
                      <span>Instant Numeric Pass Clearance (No QR Scan Required)</span>
                    </span>
                    <p className="text-[12px] text-[#86868B]">
                      Resident states the 4-digit or full code (e.g. <strong className="text-white">HV-PASS-8841</strong> or <strong className="text-white">8841</strong>).
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="e.g. 8841"
                      value={quickPassInput}
                      onChange={(e) => setQuickPassInput(e.target.value)}
                      className="bg-white/10 text-white placeholder-gray-400 font-mono text-xs px-3.5 py-2.5 rounded-xl border border-white/20 focus:outline-hidden focus:ring-2 focus:ring-[#FF9500] w-44"
                    />
                    <button
                      onClick={() => handleQuickCodeClearance('departure')}
                      className="bg-[#FF9500] hover:bg-[#FF9500]/90 text-[#1D1D1F] font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1 apple-press shadow-2xs"
                    >
                      <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Log OUT</span>
                    </button>
                    <button
                      onClick={() => handleQuickCodeClearance('arrival')}
                      className="bg-[#34C759] hover:bg-[#30D158] text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1 apple-press shadow-2xs"
                    >
                      <LogIn className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Log IN</span>
                    </button>
                  </div>
                </div>

                {quickActionMsg && (
                  <div className="p-3.5 bg-[#007AFF]/10 border border-[#007AFF]/20 text-[#007AFF] rounded-2xl text-xs font-medium flex items-center justify-between">
                    <span>{quickActionMsg}</span>
                    <button onClick={() => setQuickActionMsg(null)} className="text-[#007AFF] hover:underline text-xs font-bold ml-2">Dismiss</button>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: REGISTERED OUTPASSES DIRECTORY */}
            {activeTab === 'directory' && (
              <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <div>
                    <h2 className="text-base font-bold text-[#1D1D1F] flex items-center gap-2">
                      <Ticket className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />
                      <span>Registered Student Outpasses Directory</span>
                    </h2>
                    <p className="text-xs text-[#86868B]">
                      Filter by numeric code, student name, or room number to check out/in.
                    </p>
                  </div>

                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-[#86868B] absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Search Pass Code / Room / Name..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 border border-[rgba(0,0,0,0.12)] rounded-xl text-xs bg-[#F5F5F7] text-[#1D1D1F] focus:ring-2 focus:ring-[#007AFF]"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredPasses.length === 0 ? (
                    <p className="text-xs text-[#86868B] py-6 text-center">No matching passes found.</p>
                  ) : (
                    filteredPasses.map(gp => {
                      const isOut = gp.status === 'departed';
                      const isIn = gp.status === 'returned';

                      return (
                        <div 
                          key={gp.id}
                          className={`p-4 rounded-xl border transition-all ${
                            isOut ? 'bg-[#FF9500]/5 border-[#FF9500]/25' :
                            isIn ? 'bg-[#34C759]/5 border-[#34C759]/20' :
                            'bg-white border-[rgba(0,0,0,0.06)]'
                          }`}
                        >
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="space-y-1.5 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono font-bold text-xs bg-[#007AFF]/10 text-[#007AFF] px-2 py-0.5 rounded">
                                  {gp.passCode}
                                </span>

                                <span className="font-bold text-[#1D1D1F] text-sm">
                                  {gp.studentName}
                                </span>

                                <span className="text-xs text-[#86868B]">
                                  (Room {gp.roomNumber}, {gp.block})
                                </span>

                                <span className="bg-[#34C759]/15 text-[#34C759] text-[10px] font-bold px-2 py-0.5 rounded-full">
                                  Age: {gp.studentAge} (21+ Self-Pass)
                                </span>

                                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                                  isOut ? 'bg-[#FF9500] text-white' :
                                  isIn ? 'bg-[#34C759] text-white' :
                                  'bg-[#007AFF]/10 text-[#007AFF]'
                                }`}>
                                  {isOut ? 'Currently Outside' : isIn ? 'Returned (Safe)' : 'Pass Issued (Inside)'}
                                </span>
                              </div>

                              <p className="text-xs text-[#1D1D1F]">
                                <strong>Destination:</strong> {gp.destination} • 
                                <strong className="ml-1">Reason:</strong> {gp.reason}
                              </p>

                              <div className="flex flex-wrap gap-4 text-xs text-[#86868B] pt-1">
                                <span>Expected Out: <strong className="text-[#1D1D1F]">{gp.outTimeExpected}</strong></span>
                                <span>Expected Return: <strong className="text-[#1D1D1F]">{gp.returnTimeExpected}</strong></span>
                                {gp.actualOutTime && (
                                  <span className="text-[#FF9500] font-semibold">
                                    ✓ Left Gate at: {gp.actualOutTime}
                                  </span>
                                )}
                                {gp.actualInTime && (
                                  <span className="text-[#34C759] font-semibold">
                                    ✓ Returned at: {gp.actualInTime}
                                  </span>
                                )}
                              </div>

                              {(gp.outLocationCoords || gp.inLocationCoords) && (
                                <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-mono">
                                  {gp.outLocationCoords && (
                                    <span className="text-[#FF9500] bg-[#FF9500]/10 px-2 py-0.5 rounded border border-[#FF9500]/20 flex items-center gap-1">
                                      <MapPin className="w-3 h-3 text-[#FF9500]" />
                                      <span>Out GPS: {gp.outLocationCoords}</span>
                                    </span>
                                  )}
                                  {gp.inLocationCoords && (
                                    <span className="text-[#34C759] bg-[#34C759]/10 px-2 py-0.5 rounded border border-[#34C759]/20 flex items-center gap-1">
                                      <MapPin className="w-3 h-3 text-[#34C759]" />
                                      <span>In GPS: {gp.inLocationCoords}</span>
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {gp.status === 'active' && (
                                <button
                                  onClick={() => markGateDeparture(gp.id, guardLocation)}
                                  className="bg-[#FF9500] hover:bg-[#FF9500]/90 text-white font-medium px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 apple-press shadow-2xs"
                                >
                                  <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
                                  <span>Log Departure (OUT)</span>
                                </button>
                              )}

                              {gp.status === 'departed' && (
                                <button
                                  onClick={() => markGateArrival(gp.id, guardLocation)}
                                  className="bg-[#34C759] hover:bg-[#30D158] text-white font-medium px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 apple-press shadow-2xs"
                                >
                                  <LogIn className="w-3.5 h-3.5" strokeWidth={1.75} />
                                  <span>Log Arrival (IN)</span>
                                </button>
                              )}

                              {gp.status === 'returned' && (
                                <span className="text-xs text-[#34C759] font-semibold flex items-center gap-1">
                                  <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                                  Gate Verified
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: GATE SATELLITE TELEMETRY */}
            {activeTab === 'telemetry' && (
              <div className="space-y-6">
                <LocationBadge 
                  autoRequest={true}
                  watchMode={true}
                  label="Main Gate Security Checkpoint Live Satellite Stream"
                  onLocationUpdate={(loc) => setGuardLocation(loc)}
                />

                <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
                  <h3 className="font-bold text-[#1D1D1F] text-base flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#34C759]" strokeWidth={1.75} />
                    <span>Terminal Gate Post Status</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7]">
                      <p className="text-xs text-[#86868B]">Terminal Station</p>
                      <p className="font-bold text-sm text-[#1D1D1F] mt-1">GATE-01 (Main Entry)</p>
                    </div>
                    <div className="p-3.5 rounded-xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7]">
                      <p className="text-xs text-[#86868B]">Geofence Perimeter</p>
                      <p className="font-bold text-sm text-[#34C759] mt-1">Hostel Boundary Active</p>
                    </div>
                    <div className="p-3.5 rounded-xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7]">
                      <p className="text-xs text-[#86868B]">Curfew Mode</p>
                      <p className="font-bold text-sm text-[#1D1D1F] mt-1">21+ Self-Checkout Permitted</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
