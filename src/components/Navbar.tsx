'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Building2, 
  Utensils, 
  Sparkles, 
  Wrench, 
  ShieldCheck, 
  Crown, 
  GraduationCap, 
  UserCheck, 
  AlertTriangle,
  RotateCcw,
  Bell,
  CheckCircle2,
  ChevronDown,
  LogOut,
  Plus,
  CreditCard,
  Search,
  Settings
} from 'lucide-react';
import { UserRole } from '@/types';
import { LocationBadge } from '@/components/LocationBadge';

interface Props {
  onOpenCreateHostel: () => void;
  onOpenAdmission?: () => void;
}

export function Navbar({ onOpenCreateHostel, onOpenAdmission }: Props) {
  const { currentUser, users, switchUser, resetToDefaults, complaints, logout, hostel, openSettings, openAi } = useApp();
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showNotificationPopup, setShowNotificationPopup] = useState(false);

  const breachedCount = complaints.filter(c => c.isBreached && c.status !== 'resolved').length;

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'student': return <GraduationCap className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} />;
      case 'mess_incharge': return <Utensils className="w-3.5 h-3.5 text-[#FF9500]" strokeWidth={1.75} />;
      case 'cleaning_incharge': return <Sparkles className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} />;
      case 'maintenance_incharge': return <Wrench className="w-3.5 h-3.5 text-[#FF9500]" strokeWidth={1.75} />;
      case 'security_guard': return <ShieldCheck className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} />;
      case 'fees_incharge': return <CreditCard className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} />;
      case 'chief_warden': return <Crown className="w-3.5 h-3.5 text-[#AF52DE]" strokeWidth={1.75} />;
      default: return <UserCheck className="w-3.5 h-3.5 text-[#86868B]" strokeWidth={1.75} />;
    }
  };

  return (
    <header className="sticky top-0 z-40 font-apple">
      {/* Top Banner: Apple Dynamic Island / Menu Bar Persona Switcher */}
      <div className="bg-[#1D1D1F] text-white text-[12px] py-1.5 px-4 border-b border-black/10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white/90 flex items-center gap-1.5 tracking-tight text-[11px] uppercase">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#34C759] animate-pulse"></span>
              Persona Switcher
            </span>
            <span className="text-[#86868B] text-[11px] hidden sm:inline">• Test active roles:</span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {users.map((u) => {
              const isActive = u.id === currentUser.id;
              const isFees = u.role === 'fees_incharge' || u.loginId === 'INC-FEES';
              return (
                <button
                  key={u.id}
                  onClick={() => switchUser(u.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all apple-press flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[#007AFF] text-white shadow-xs font-semibold'
                      : isFees
                      ? 'bg-white/10 text-emerald-300 hover:bg-white/20'
                      : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                  title={`${u.name} (${u.roleTitle} • ID: ${u.loginId} • Pass: ${u.dateOfBirth})`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-white' : isFees ? 'bg-[#34C759]' : 'bg-white/40'}`}></span>
                  <span>{u.name.split(' ')[0]}</span>
                  <span className="text-[10px] opacity-70 hidden md:inline tabular-nums">
                    ({u.loginId})
                  </span>
                  {isFees && <span className="text-[10px] font-semibold text-emerald-300">Fee</span>}
                </button>
              );
            })}
            
            <button
              onClick={onOpenCreateHostel}
              className="bg-white/10 hover:bg-white/20 text-white text-[11px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1 ml-1 apple-press"
              title="Warden Create Hostel"
            >
              <Plus className="w-3 h-3" strokeWidth={2} />
              <span>Hostel</span>
            </button>

            <button
              onClick={() => {
                if (confirm('Reset all demo data back to initial hostel state?')) {
                  resetToDefaults();
                }
              }}
              className="text-[#86868B] hover:text-white text-[11px] flex items-center gap-1 px-2 py-1 rounded-full hover:bg-white/10 ml-0.5 apple-press transition-colors"
              title="Reset Demo Data"
            >
              <RotateCcw className="w-3 h-3" strokeWidth={1.75} />
              <span className="hidden lg:inline">Reset</span>
            </button>

            <button
              onClick={logout}
              className="text-[#FF3B30] hover:bg-[#FF3B30]/20 text-[11px] flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FF3B30]/10 ml-1 transition-colors font-medium apple-press"
              title="Sign Out to Login Screen"
            >
              <LogOut className="w-3 h-3" strokeWidth={1.75} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Apple Glass Header Navigation */}
      <div className="apple-glass shadow-apple-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Tagline */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#007AFF] flex items-center justify-center text-white shadow-apple-sm">
                <Building2 className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[17px] font-bold text-[#1D1D1F] tracking-tight">
                    HostelVoice
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider bg-[#007AFF]/10 text-[#007AFF] px-2 py-0.5 rounded-full border border-[#007AFF]/15 tabular-nums">
                    {hostel.code}
                  </span>
                </div>
                <p className="text-[11px] text-[#86868B] hidden sm:block tracking-tight">
                  {hostel.name} • Direct Incharge Routing & SLA
                </p>
              </div>
            </div>

            {/* Right Area: Alerts & Active User Indicator */}
            <div className="flex items-center gap-2.5">
              {/* Online Admission Trigger Pill */}
              {onOpenAdmission && (
                <button
                  onClick={onOpenAdmission}
                  className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#34C759]/10 hover:bg-[#34C759]/20 text-[#34C759] border border-[#34C759]/25 text-[12px] font-semibold transition-all apple-press shadow-2xs"
                  title="Instant Online Student Admission with USN & Room Allocation"
                >
                  <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Self-Admission (USN)</span>
                </button>
              )}

              {/* Global Command Palette / Quick Search Trigger (Apple Style) */}
              <button
                onClick={() => {
                  const event = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true });
                  window.dispatchEvent(event);
                }}
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E8E8ED]/70 hover:bg-[#E8E8ED] border border-[rgba(0,0,0,0.06)] text-[#1D1D1F] text-[13px] font-medium transition-all apple-press"
                title="Search students, rooms, incharges, passes (⌘K or /)"
              >
                <Search className="w-3.5 h-3.5 text-[#86868B]" strokeWidth={1.75} />
                <span className="text-[#86868B]">Search</span>
                <kbd className="bg-white text-[10px] px-1.5 py-0.5 rounded-md border border-[rgba(0,0,0,0.08)] font-mono text-[#86868B] shadow-2xs">
                  ⌘K
                </kbd>
              </button>

              {/* Real-time Global Live GPS Pill */}
              <LocationBadge 
                variant="pill"
                autoRequest={true}
                watchMode={true}
              />

              {/* SLA Breaches / Alerts Indicator */}
              <div className="relative">
                <button
                  onClick={() => setShowNotificationPopup(!showNotificationPopup)}
                  className="w-9 h-9 rounded-full bg-[#E8E8ED]/70 hover:bg-[#E8E8ED] text-[#1D1D1F] flex items-center justify-center transition-colors apple-press relative"
                  title="Grievance SLA Alerts"
                >
                  <Bell className="w-4 h-4" strokeWidth={1.75} />
                  {breachedCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#FF3B30] text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
                      {breachedCount}
                    </span>
                  )}
                </button>

                {/* Notification popover (Apple Card style) */}
                {showNotificationPopup && (
                  <>
                    <div 
                      className="fixed inset-0 z-40 bg-black/10 backdrop-blur-2xs" 
                      onClick={() => setShowNotificationPopup(false)} 
                    />
                    <div className="absolute right-0 mt-2 w-80 sm:w-88 apple-glass-elevated rounded-2xl shadow-apple-modal border border-[rgba(0,0,0,0.08)] py-3 px-4 z-50 text-sm max-h-[80vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                      <div className="flex items-center justify-between border-b border-[rgba(0,0,0,0.06)] pb-2 mb-2 shrink-0">
                        <span className="font-semibold text-[#1D1D1F] flex items-center gap-1.5 text-[14px]">
                          <AlertTriangle className="w-4 h-4 text-[#FF9500]" strokeWidth={1.75} />
                          Hostel SLA & Grievance Alerts
                        </span>
                        <span className="text-[11px] text-[#86868B] font-mono tabular-nums">{breachedCount} breached</span>
                      </div>

                      <div className="space-y-1.5 flex-1 min-h-0 overflow-y-auto pr-1">
                        {breachedCount === 0 ? (
                          <div className="py-6 text-center">
                            <CheckCircle2 className="w-6 h-6 text-[#34C759] mx-auto mb-1.5" strokeWidth={1.75} />
                            <p className="text-[13px] font-medium text-[#1D1D1F]">All clear</p>
                            <p className="text-[11px] text-[#86868B]">No neglected complaints right now</p>
                          </div>
                        ) : (
                          complaints
                            .filter(c => c.isBreached && c.status !== 'resolved')
                            .map(comp => (
                              <div key={comp.id} className="p-2.5 rounded-xl bg-[#FF3B30]/5 border border-[#FF3B30]/15 text-xs">
                                <div className="flex items-center justify-between font-semibold text-[#FF3B30]">
                                  <span className="font-mono tabular-nums">{comp.ticketNumber}</span>
                                  <span className="text-[10px] bg-[#FF3B30]/15 text-[#FF3B30] px-2 py-0.5 rounded-full font-medium">
                                    SLA Breached
                                  </span>
                                </div>
                                <p className="text-[#1D1D1F] font-medium line-clamp-1 mt-1">{comp.title}</p>
                                <p className="text-[11px] text-[#86868B] mt-0.5">
                                  Target: {comp.assignedInchargeName.split('(')[0]}
                                </p>
                              </div>
                            ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Apple Intelligence / AI Copilot Trigger */}
              <button
                onClick={() => openAi()}
                className="px-3 py-1.5 rounded-full text-[#AF52DE] bg-[#AF52DE]/10 hover:bg-[#AF52DE]/15 transition-all flex items-center gap-1.5 font-semibold text-[13px] border border-[#AF52DE]/20 shadow-2xs apple-press"
                title="HostelVoice AI Copilot (Alt+A)"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#AF52DE]" strokeWidth={1.75} />
                <span className="hidden md:inline">Intelligence</span>
              </button>

              {/* System Settings Trigger Button */}
              <button
                onClick={openSettings}
                className="w-9 h-9 rounded-full bg-[#E8E8ED]/70 hover:bg-[#E8E8ED] text-[#1D1D1F] flex items-center justify-center transition-colors apple-press"
                title="Settings & System Preferences (Alt+S or ⌘,)"
              >
                <Settings className="w-4 h-4 text-[#86868B]" strokeWidth={1.75} />
              </button>

              {/* Quick Sign Out Header Button */}
              <button
                onClick={logout}
                className="w-9 h-9 rounded-full bg-[#E8E8ED]/70 hover:bg-[#FF3B30]/10 hover:text-[#FF3B30] text-[#86868B] flex items-center justify-center transition-colors apple-press"
                title="Sign Out to Login Screen"
              >
                <LogOut className="w-4 h-4" strokeWidth={1.75} />
              </button>

              {/* Current User Card & Selector (Apple ID Avatar Pill) */}
              <div className="relative">
                <button
                  onClick={() => setShowRoleDropdown(!showRoleDropdown)}
                  className="flex items-center gap-2 p-1 pr-2.5 rounded-full bg-white border border-[rgba(0,0,0,0.08)] shadow-apple-sm hover:shadow-apple transition-all apple-press"
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-7 h-7 rounded-full object-cover border border-[rgba(0,0,0,0.06)] shadow-2xs"
                  />
                  <div className="text-left hidden sm:block">
                    <div className="text-[12px] font-semibold leading-tight text-[#1D1D1F] flex items-center gap-1">
                      {currentUser.name}
                      <span className="text-[10px] font-mono text-[#86868B] tabular-nums">({currentUser.loginId})</span>
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#86868B]" strokeWidth={1.75} />
                </button>

                {/* macOS Ventura / Sequoia Style Account Popover */}
                {showRoleDropdown && (
                  <>
                    <div 
                      className="fixed inset-0 z-40 bg-black/15 backdrop-blur-2xs" 
                      onClick={() => setShowRoleDropdown(false)} 
                    />
                    <div className="absolute right-0 mt-2 w-80 sm:w-84 max-w-[calc(100vw-24px)] apple-glass-elevated rounded-2xl shadow-apple-modal border border-[rgba(0,0,0,0.08)] z-50 max-h-[calc(100dvh-120px)] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                      {/* Header - Current Active User Info & Quick Sign Out */}
                      <div className="px-3.5 py-2.5 border-b border-[rgba(0,0,0,0.06)] shrink-0 bg-white/70">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-semibold text-[#1D1D1F] truncate">{currentUser.name}</p>
                            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                              <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-[#007AFF]/10 text-[#007AFF] border border-[#007AFF]/20 tabular-nums">
                                {currentUser.loginId}
                              </span>
                              <span className="text-[11px] text-[#86868B] font-mono tabular-nums">
                                DOB: {currentUser.dateOfBirth}
                              </span>
                            </div>
                          </div>

                          {/* Instant One-Click Sign Out Button in Header */}
                          <button
                            onClick={() => {
                              setShowRoleDropdown(false);
                              logout();
                            }}
                            className="px-2.5 py-1 rounded-full text-[11px] font-semibold text-[#FF3B30] bg-[#FF3B30]/10 hover:bg-[#FF3B30]/20 transition-colors flex items-center gap-1 shrink-0 apple-press"
                            title="Sign Out immediately to login screen"
                          >
                            <LogOut className="w-3 h-3 text-[#FF3B30]" strokeWidth={1.75} />
                            <span>Sign Out</span>
                          </button>
                        </div>

                        {currentUser.role === 'student' && (
                          <p className="text-[11px] text-[#007AFF] font-medium mt-1">
                            Room {currentUser.roomNumber}, {currentUser.block} • Age: {currentUser.age} yrs
                          </p>
                        )}
                      </div>

                      {/* Scrollable Accounts List (Apple Inset Group style) */}
                      <div className="flex-1 min-h-[100px] max-h-[200px] overflow-y-auto px-2 py-1.5 overscroll-contain">
                        <div className="flex items-center justify-between px-2 pb-1 pt-0.5 sticky top-0 bg-white/95 backdrop-blur-xs z-10 border-b border-[rgba(0,0,0,0.04)] mb-1">
                          <span className="text-[10px] font-semibold text-[#86868B] uppercase tracking-wider">
                            Switch Active Account ({users.length})
                          </span>
                          <span className="text-[10px] text-[#007AFF] font-medium">
                            ↕ Scroll to select
                          </span>
                        </div>
                        
                        <div className="space-y-1">
                          {users.map(u => (
                            <button
                              key={u.id}
                              onClick={() => {
                                switchUser(u.id);
                                setShowRoleDropdown(false);
                              }}
                              className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center gap-2.5 transition-colors apple-press ${
                                u.id === currentUser.id 
                                  ? 'bg-[#007AFF]/10 font-semibold text-[#007AFF]' 
                                  : 'hover:bg-[#E8E8ED]/60 text-[#1D1D1F]'
                              }`}
                            >
                              <div className="w-6 h-6 rounded-full overflow-hidden shrink-0 border border-[rgba(0,0,0,0.08)] shadow-2xs">
                                <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="truncate font-medium flex items-center justify-between gap-1">
                                  <span className="truncate text-[12px]">{u.name}</span>
                                  <span className="text-[10px] font-mono text-[#86868B] font-normal shrink-0 tabular-nums">({u.loginId})</span>
                                </div>
                                <div className="text-[10px] text-[#86868B] truncate flex items-center gap-1">
                                  <span className="tabular-nums">Pass: {u.dateOfBirth}</span>
                                  {u.roleTitle && (
                                    <>
                                      <span>•</span>
                                      <span className="truncate text-[#86868B]">{u.roleTitle.split(' ')[0]}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                              {u.id === currentUser.id && <CheckCircle2 className="w-3.5 h-3.5 text-[#007AFF] shrink-0" strokeWidth={1.75} />}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Footer - Pinned Actions ALWAYS VISIBLE */}
                      <div className="p-2 border-t border-[rgba(0,0,0,0.06)] space-y-1 shrink-0 bg-white/70">
                        <button
                          onClick={() => {
                            setShowRoleDropdown(false);
                            openSettings();
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-xl text-[12px] text-[#1D1D1F] hover:bg-[#E8E8ED]/70 font-medium flex items-center justify-between transition-colors apple-press"
                        >
                          <div className="flex items-center gap-2">
                            <Settings className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} />
                            <span>Settings & Preferences</span>
                          </div>
                          <kbd className="font-mono text-[9px] bg-white text-[#86868B] px-1.5 py-0.5 rounded border border-[rgba(0,0,0,0.08)] shadow-2xs">
                            ⌘,
                          </kbd>
                        </button>

                        <button
                          onClick={() => {
                            setShowRoleDropdown(false);
                            logout();
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-xl text-[12px] text-[#FF3B30] hover:bg-[#FF3B30]/10 font-semibold flex items-center justify-between transition-colors apple-press"
                        >
                          <div className="flex items-center gap-2">
                            <LogOut className="w-3.5 h-3.5 text-[#FF3B30]" strokeWidth={1.75} />
                            <span>Sign Out to Login Screen</span>
                          </div>
                          <span className="text-[10px] uppercase tracking-wider font-semibold">Log Out</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
