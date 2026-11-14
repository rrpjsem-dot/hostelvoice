'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  ArrowUp, 
  ArrowDown, 
  Search, 
  X, 
  Maximize2, 
  Minimize2, 
  Printer, 
  Type, 
  Command, 
  CheckCircle2, 
  Keyboard, 
  User, 
  Building2, 
  Utensils, 
  ShieldCheck, 
  CreditCard, 
  Wrench,
  Sparkles,
  HelpCircle,
  RotateCw
} from 'lucide-react';
import { UserRole } from '@/types';

export function GlobalUtilities() {
  const { 
    currentUser, 
    users, 
    switchUser, 
    rooms, 
    complaints, 
    weeklyMenu, 
    gatePasses, 
    fees,
    hostel 
  } = useApp();

  // Scroll state
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Command Palette / Global Search Modal
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Display / Accessibility State
  const [fontSizeScale, setFontSizeScale] = useState<'normal' | 'large' | 'xl'>('normal');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Scroll Listener
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      const currentScroll = window.scrollY;
      
      if (currentScroll > 200) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }

      if (totalScroll > 0) {
        setScrollProgress(Math.min(100, Math.round((currentScroll / totalScroll) * 100)));
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keyboard Shortcuts (Ctrl+K, Esc, ?)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+K or Cmd+K or "/" to open search (when not in an input)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette(prev => !prev);
      } else if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault();
        setShowCommandPalette(true);
      } else if (e.key === 'Escape') {
        setShowCommandPalette(false);
        setShowHelpModal(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Font scaling effect on body
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (fontSizeScale === 'normal') {
        root.style.fontSize = '16px';
      } else if (fontSizeScale === 'large') {
        root.style.fontSize = '17.5px';
      } else if (fontSizeScale === 'xl') {
        root.style.fontSize = '19px';
      }
    }
  }, [fontSizeScale]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Scrolled to Top');
  };

  const scrollToBottom = () => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    showToast('Scrolled to Bottom');
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
      showToast('Entered Fullscreen Mode');
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
      showToast('Exited Fullscreen Mode');
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  // Filter search results
  const q = searchQuery.trim().toLowerCase();
  
  const matchedUsers = q ? users.filter(u => 
    u.name.toLowerCase().includes(q) ||
    u.loginId.toLowerCase().includes(q) ||
    u.roleTitle.toLowerCase().includes(q) ||
    (u.roomNumber && u.roomNumber.includes(q))
  ) : [];

  const matchedRooms = q ? rooms.filter(r => 
    r.roomNumber.includes(q) ||
    r.allocatedStudentNames.some(n => n.toLowerCase().includes(q))
  ) : [];

  const matchedComplaints = q ? complaints.filter(c => 
    c.ticketNumber.toLowerCase().includes(q) ||
    c.title.toLowerCase().includes(q) ||
    c.category.toLowerCase().includes(q)
  ) : [];

  const matchedPasses = q ? gatePasses.filter(gp => 
    gp.passCode.toLowerCase().includes(q) ||
    gp.studentName.toLowerCase().includes(q) ||
    gp.destination.toLowerCase().includes(q)
  ) : [];

  return (
    <>
      {/* Floating Action Controls Container (Bottom Right) */}
      <aside aria-label="Floating Navigation & Utilities Toolbar" className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5 no-print">
        {/* Quick Search Shortcut Pill */}
        <button
          type="button"
          onClick={() => setShowCommandPalette(true)}
          className="bg-slate-900/90 hover:bg-slate-900 text-white border border-slate-700/80 rounded-full px-3.5 py-2 shadow-xl backdrop-blur-md flex items-center gap-2 text-xs font-semibold transition-all hover:scale-105 group"
          title="Global Search & Quick Actions (Ctrl+K or /)"
        >
          <Search className="w-3.5 h-3.5 text-blue-400 group-hover:rotate-12 transition-transform" />
          <span className="hidden sm:inline">Search Everything</span>
          <kbd className="bg-slate-800 text-[10px] text-gray-300 px-1.5 py-0.5 rounded border border-slate-700 font-mono">
            Ctrl+K
          </kbd>
        </button>

        {/* Accessibility & Utilities Mini Floating Bar */}
        <div className="bg-white/95 backdrop-blur-md border border-gray-200/90 rounded-2xl shadow-xl p-1.5 flex items-center gap-1 text-gray-700">
          {/* Font Scaling (A-, A, A+) */}
          <button
            type="button"
            onClick={() => {
              setFontSizeScale(prev => prev === 'normal' ? 'large' : prev === 'large' ? 'xl' : 'normal');
              showToast(`Font Scale: ${fontSizeScale === 'normal' ? 'Large (+10%)' : fontSizeScale === 'large' ? 'Extra Large (+20%)' : 'Standard (100%)'}`);
            }}
            className="p-1.5 hover:bg-gray-100 rounded-xl transition-all text-gray-700 hover:text-blue-600 relative group"
            title={`Adjust Text Zoom (Current: ${fontSizeScale.toUpperCase()})`}
          >
            <Type className="w-4 h-4" />
            <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Zoom: {fontSizeScale}
            </span>
          </button>

          {/* Print Current Page / Receipt */}
          <button
            type="button"
            onClick={() => {
              showToast('Opening Print Preview...');
              setTimeout(() => window.print(), 200);
            }}
            className="p-1.5 hover:bg-gray-100 rounded-xl transition-all text-gray-700 hover:text-blue-600 relative group"
            title="Print Current View or PDF Export (Ctrl+P)"
          >
            <Printer className="w-4 h-4" />
            <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Print / PDF
            </span>
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-1.5 hover:bg-gray-100 rounded-xl transition-all text-gray-700 hover:text-blue-600 relative group"
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen Mode'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            </span>
          </button>

          {/* Keyboard Shortcuts Help */}
          <button
            type="button"
            onClick={() => setShowHelpModal(true)}
            className="p-1.5 hover:bg-gray-100 rounded-xl transition-all text-gray-700 hover:text-blue-600 relative group"
            title="Keyboard Shortcuts & System Help"
          >
            <HelpCircle className="w-4 h-4" />
            <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Shortcuts
            </span>
          </button>
        </div>

        {/* Scroll Buttons: Smooth Scroll To Top / Bottom */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={scrollToBottom}
            className="w-10 h-10 rounded-2xl bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 hover:text-blue-600 shadow-md flex items-center justify-center transition-all hover:scale-105"
            title="Scroll to Bottom of Page"
          >
            <ArrowDown className="w-4 h-4" />
          </button>

          {showScrollTop && (
            <button
              type="button"
              onClick={scrollToTop}
              className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xl shadow-blue-500/30 flex flex-col items-center justify-center transition-all hover:scale-110 animate-in fade-in slide-in-from-bottom-3 duration-200 relative group"
              title="Smooth Scroll to Top (Home)"
            >
              <ArrowUp className="w-4 h-4" />
              <span className="text-[8px] font-mono font-bold leading-none mt-0.5">
                {scrollProgress}%
              </span>
            </button>
          )}
        </div>
      </aside>

      {/* Global Toast Notification */}
      {toastMessage && (
        <div className="fixed top-14 right-5 z-50 bg-slate-900/95 text-white px-4 py-2.5 rounded-2xl shadow-2xl border border-slate-700/80 backdrop-blur-md flex items-center gap-2.5 text-xs animate-in fade-in slide-in-from-top-2 duration-200 no-print">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-medium">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-gray-400 hover:text-white p-0.5 ml-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Global Search & Command Palette Modal (Ctrl+K) */}
      {showCommandPalette && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center p-4 pt-16 sm:pt-24 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[82vh] animate-in zoom-in-95 duration-150">
            {/* Search Input Header */}
            <div className="p-4 border-b border-gray-100 flex items-center gap-3 bg-slate-50/50">
              <Search className="w-5 h-5 text-gray-400 shrink-0" />
              <input
                type="text"
                autoFocus
                placeholder="Search students, rooms (e.g. 304), incharges, gate passes, meals, tickets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-sm text-gray-900 placeholder-gray-400 focus:outline-hidden font-medium"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-1 text-gray-400 hover:text-gray-600 rounded-lg text-xs"
                >
                  Clear
                </button>
              )}
              <kbd className="bg-white text-gray-500 text-[10px] px-2 py-0.5 rounded-md border border-gray-200 font-mono shadow-2xs">
                ESC
              </kbd>
            </div>

            {/* Results Body (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              {!searchQuery ? (
                <div className="space-y-3 py-2">
                  <span className="text-[10px] font-bold uppercase text-gray-400 tracking-wider block px-1">
                    Quick Role Perspectives (1-Click Switch):
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {users.map(u => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          switchUser(u.id);
                          setShowCommandPalette(false);
                          showToast(`Switched active persona to ${u.name}`);
                        }}
                        className="p-2.5 rounded-xl border border-gray-200 hover:border-blue-500 hover:bg-blue-50/50 text-left transition-all flex items-center gap-2.5"
                      >
                        <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-lg object-cover" />
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-gray-900 truncate">{u.name}</div>
                          <div className="text-[10px] text-gray-500 truncate">{u.roleTitle} ({u.loginId})</div>
                        </div>
                        {u.role === 'fees_incharge' && <span className="text-xs">💳</span>}
                      </button>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500 px-1">
                    <span>Tip: Type room numbers like <code>304</code> or staff names to search.</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Matched Users */}
                  {matchedUsers.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase text-blue-600 tracking-wider block">
                        Users & Residents ({matchedUsers.length}):
                      </span>
                      {matchedUsers.map(u => (
                        <div
                          key={u.id}
                          onClick={() => {
                            switchUser(u.id);
                            setShowCommandPalette(false);
                            showToast(`Switched to ${u.name}`);
                          }}
                          className="p-2.5 rounded-xl border border-gray-100 hover:bg-blue-50/50 cursor-pointer flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2.5">
                            <img src={u.avatar} alt={u.name} className="w-7 h-7 rounded-lg object-cover" />
                            <div>
                              <div className="font-bold text-gray-900">{u.name}</div>
                              <div className="text-[10px] text-gray-500">ID: {u.loginId} • Pass: {u.dateOfBirth} • {u.roleTitle}</div>
                            </div>
                          </div>
                          <span className="text-[10px] text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded">
                            Switch
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Matched Rooms */}
                  {matchedRooms.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase text-purple-600 tracking-wider block">
                        Hostel Rooms ({matchedRooms.length}):
                      </span>
                      {matchedRooms.map(r => (
                        <div key={r.id} className="p-2.5 rounded-xl border border-gray-100 bg-purple-50/30 flex items-center justify-between">
                          <div>
                            <span className="font-bold text-gray-900">Room {r.roomNumber} ({r.unitName})</span>
                            <div className="text-[10px] text-gray-600 mt-0.5">
                              Occupants: {r.allocatedStudentNames.join(', ') || 'Vacant Bed'}
                            </div>
                          </div>
                          <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded border">
                            Floor {r.floor}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Matched Complaints */}
                  {matchedComplaints.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase text-red-600 tracking-wider block">
                        Grievances & Tickets ({matchedComplaints.length}):
                      </span>
                      {matchedComplaints.map(c => (
                        <div key={c.id} className="p-2.5 rounded-xl border border-gray-100 bg-red-50/30 flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-red-700">{c.ticketNumber}</span>
                              <span className="font-medium text-gray-900">{c.title}</span>
                            </div>
                            <div className="text-[10px] text-gray-500 mt-0.5">
                              Room {c.roomNumber} • Assigned to: {c.assignedInchargeName}
                            </div>
                          </div>
                          <span className="font-bold text-[10px] uppercase px-2 py-0.5 rounded bg-white border">
                            {c.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Matched Gate Passes */}
                  {matchedPasses.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase text-emerald-600 tracking-wider block">
                        Gate Passes ({matchedPasses.length}):
                      </span>
                      {matchedPasses.map(gp => (
                        <div key={gp.id} className="p-2.5 rounded-xl border border-gray-100 bg-emerald-50/30 flex items-center justify-between">
                          <div>
                            <span className="font-mono font-bold text-emerald-800">{gp.passCode}</span>
                            <div className="text-[10px] text-gray-700">
                              {gp.studentName} (Room {gp.roomNumber}) → {gp.destination}
                            </div>
                          </div>
                          <span className="font-bold text-[10px] uppercase px-2 py-0.5 rounded bg-white border text-emerald-800">
                            {gp.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {matchedUsers.length === 0 && matchedRooms.length === 0 && matchedComplaints.length === 0 && matchedPasses.length === 0 && (
                    <div className="py-8 text-center text-gray-400 space-y-1">
                      <p className="text-sm font-semibold">No results found for &ldquo;{searchQuery}&rdquo;</p>
                      <p className="text-[11px]">Try searching by student name, room number, or roll number.</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400 px-4">
              <span>Press <kbd className="font-mono bg-white px-1.5 py-0.5 rounded border text-gray-600">ESC</kbd> to close</span>
              <span>Smooth Search & Direct Routing</span>
            </div>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts & System Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                  <Keyboard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Basic Features & Shortcuts</h3>
                  <p className="text-[11px] text-gray-500">Navigation, scrolling, and keyboard actions</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="text-gray-400 hover:text-gray-700 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100 space-y-2">
                <span className="font-bold text-gray-900 block uppercase text-[10px] tracking-wider">
                  Keyboard Shortcuts:
                </span>
                <div className="space-y-1.5 font-mono text-[11px]">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Global Search & Command:</span>
                    <span className="bg-white border px-2 py-0.5 rounded font-bold">Ctrl + K / /</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Close Any Modal / Drawer:</span>
                    <span className="bg-white border px-2 py-0.5 rounded font-bold">ESC</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Print / PDF Export:</span>
                    <span className="bg-white border px-2 py-0.5 rounded font-bold">Ctrl + P</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Scroll to Top:</span>
                    <span className="bg-white border px-2 py-0.5 rounded font-bold">Home</span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50/60 p-3 rounded-2xl border border-blue-100 space-y-1.5 text-blue-950">
                <span className="font-bold block uppercase text-[10px] tracking-wider text-blue-900">
                  Scrolling & Screen Adaptation:
                </span>
                <p className="text-[11px] leading-relaxed text-blue-900">
                  • <strong>Floating Scroll Button:</strong> Appears when you scroll down; click to smoothly jump back to the top with scroll percentage.<br />
                  • <strong>Scrollable Dialogs:</strong> All modals adapt to <code>max-h-[90vh] overflow-y-auto</code> for mobile & laptop screens.<br />
                  • <strong>Font Size Zoom:</strong> Click the <code>T</code> icon to scale font size between 100%, 110%, and 120%.<br />
                  • <strong>Fullscreen Mode:</strong> Ideal for gate security verification desks and kitchen token counters.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowHelpModal(false)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs transition-all shadow-md"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}
