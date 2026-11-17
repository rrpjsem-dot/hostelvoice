'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  ArrowUp, 
  Search, 
  X, 
  Command, 
  CheckCircle2, 
  User, 
  Building2, 
  Utensils, 
  ShieldCheck, 
  CreditCard, 
  Wrench,
  Sparkles,
  Bot
} from 'lucide-react';
import { AiCopilotModal } from '@/components/AiCopilotModal';

export function GlobalUtilities() {
  const { 
    currentUser, 
    users, 
    switchUser, 
    rooms, 
    complaints, 
    gatePasses, 
    openSettings,
    isAiOpen,
    openAi,
    closeAi,
    toggleAi,
    initialAiPrompt
  } = useApp();

  // Scroll state
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Command Palette / Global Search Modal
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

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

  // Keyboard Shortcuts (Ctrl+K, Alt+S, Ctrl+,, Escape, /)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger search or settings when typing inside form inputs unless it's a Ctrl/Alt combo
      const isInputFocused = ['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName);

      // Ctrl+K or Cmd+K to toggle Search
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette(prev => !prev);
      }
      // "/" to open search when not typing in an input
      else if (e.key === '/' && !isInputFocused) {
        e.preventDefault();
        setShowCommandPalette(true);
      }
      // Alt+S or Ctrl+, to open Settings
      else if ((e.altKey && e.key.toLowerCase() === 's') || ((e.ctrlKey || e.metaKey) && e.key === ',')) {
        e.preventDefault();
        openSettings();
      }
      // Alt+A to toggle AI Copilot
      else if (e.altKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        toggleAi();
      }
      // Escape to close command palette
      else if (e.key === 'Escape') {
        setShowCommandPalette(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openSettings, toggleAi]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      {/* Floating AI Copilot Trigger */}
      <button
        type="button"
        onClick={() => openAi()}
        aria-label="Open AI Copilot"
        className="fixed bottom-6 right-6 z-40 bg-gradient-to-r from-purple-700 via-indigo-600 to-blue-600 hover:from-purple-800 hover:to-indigo-700 text-white pl-3.5 pr-4 py-2.5 rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 font-bold text-xs border border-white/25 shadow-purple-500/40 no-print"
        title="HostelVoice AI Copilot (Alt+A)"
      >
        <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
          <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
        </div>
        <span>AI Copilot</span>
        <kbd className="hidden sm:inline font-mono text-[9px] bg-black/25 text-purple-200 px-1.5 py-0.5 rounded border border-white/20">
          Alt+A
        </kbd>
      </button>

      {/* Subtle Floating Scroll-To-Top Button (Stacked above AI Copilot) */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          className="fixed bottom-20 right-6 z-40 w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xl shadow-blue-500/30 flex flex-col items-center justify-center transition-all hover:scale-105 active:scale-95 animate-in fade-in slide-in-from-bottom-2 duration-200 no-print"
          title="Back to Top"
        >
          <ArrowUp className="w-3.5 h-3.5" />
          <span className="text-[8px] font-mono font-bold leading-none mt-0.5">
            {scrollProgress}%
          </span>
        </button>
      )}

      {/* AI Copilot Drawer / Modal */}
      <AiCopilotModal
        isOpen={isAiOpen}
        onClose={closeAi}
        initialPrompt={initialAiPrompt}
      />

      {/* Global Search & Command Palette Modal (Ctrl+K or /) */}
      {showCommandPalette && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center p-4 pt-16 sm:pt-24 animate-in fade-in duration-150 no-print">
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
                          <span className="font-bold text-[10px] uppercase px-2 py-0.5 rounded bg-white border">
                            {gp.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {matchedUsers.length === 0 && matchedRooms.length === 0 && matchedComplaints.length === 0 && matchedPasses.length === 0 && (
                    <div className="py-8 text-center text-gray-400">
                      No matching records found for "{searchQuery}".
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
              <div className="flex items-center gap-3">
                <span>Press <kbd className="font-mono bg-white px-1.5 py-0.5 rounded border border-gray-200">ESC</kbd> to exit</span>
                <span>•</span>
                <span>Press <kbd className="font-mono bg-white px-1.5 py-0.5 rounded border border-gray-200">Alt+S</kbd> for Settings</span>
              </div>
              <button
                type="button"
                onClick={() => setShowCommandPalette(false)}
                className="hover:text-gray-900 font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
