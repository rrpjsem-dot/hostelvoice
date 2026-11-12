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
  Check
} from 'lucide-react';
import { LocationBadge } from '@/components/LocationBadge';

export function SecurityGuardPortal() {
  const { 
    currentUser, 
    gatePasses, 
    markGateDeparture, 
    markGateArrival 
  } = useApp();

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
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-800 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <img 
            src={currentUser.avatar} 
            alt={currentUser.name} 
            className="w-16 h-16 rounded-2xl object-cover ring-2 ring-indigo-400/40 shadow-lg"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold">{currentUser.name}</h1>
              <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs px-2.5 py-0.5 rounded-full font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Main Gate Security Incharge
              </span>
            </div>
            <p className="text-gray-300 text-sm mt-1">
              Verify digital student gate passes, log departures & arrivals with 1-click timestamps. 
              <strong> Adult residents (21+) pass instantly without warden signatures.</strong>
            </p>
          </div>
        </div>

        <div className="text-right text-xs bg-white/10 p-3 rounded-xl border border-white/20 shrink-0">
          <p className="font-bold text-indigo-200">Main Gate Post Active</p>
          <p>Terminal ID: GATE-01 (Main Entry)</p>
          <p className="text-emerald-400 font-semibold">{currentlyOutCount} Students Currently Outside</p>
        </div>
      </div>

      {/* Live Roll Call Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs">
          <span className="text-xs font-semibold text-gray-500 uppercase">Currently Outside Campus</span>
          <p className="text-3xl font-bold text-amber-600 mt-2">{currentlyOutCount}</p>
          <p className="text-[11px] text-gray-400 mt-1">Checked out at gate</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs">
          <span className="text-xs font-semibold text-gray-500 uppercase">Checked In Back Today</span>
          <p className="text-3xl font-bold text-emerald-600 mt-2">{returnedTodayCount}</p>
          <p className="text-[11px] text-gray-400 mt-1">Safely inside hostel</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs">
          <span className="text-xs font-semibold text-gray-500 uppercase">Overdue Returns</span>
          <p className="text-3xl font-bold text-gray-700 mt-2">0</p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">✓ All hostellers on schedule</p>
        </div>
      </div>

      {/* Fast Pass Clearance & Numeric Search Terminal */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-4">
        {/* Quick Numeric Pass Entry Bar */}
        <div className="bg-slate-900 text-white p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5" />
              <span>Instant Pass Code Entry (No QR Required)</span>
            </span>
            <p className="text-[11px] text-gray-300">
              Student announces or shows pass code (e.g. <strong>HV-PASS-8841</strong> or just <strong>8841</strong>).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="e.g. HV-PASS-8841"
              value={quickPassInput}
              onChange={(e) => setQuickPassInput(e.target.value)}
              className="bg-white/10 text-white placeholder-gray-400 font-mono text-xs px-3 py-2 rounded-lg border border-white/20 focus:outline-hidden focus:ring-2 focus:ring-amber-400 w-44"
            />
            <button
              onClick={() => handleQuickCodeClearance('departure')}
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-3 py-2 rounded-lg text-xs flex items-center gap-1 transition-all"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log OUT</span>
            </button>
            <button
              onClick={() => handleQuickCodeClearance('arrival')}
              className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-3 py-2 rounded-lg text-xs flex items-center gap-1 transition-all"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Log IN</span>
            </button>
          </div>
        </div>

        {quickActionMsg && (
          <div className="p-3 bg-blue-50 border border-blue-200 text-blue-900 rounded-xl text-xs font-medium flex items-center justify-between">
            <span>{quickActionMsg}</span>
            <button onClick={() => setQuickActionMsg(null)} className="text-blue-500 hover:text-blue-700 text-xs font-bold ml-2">Dismiss</button>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div>
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              <span>Registered Student Outpasses Directory</span>
            </h2>
            <p className="text-xs text-gray-500">
              Filter by numeric code, student name, or room number to check out/in.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search Pass Code / Room / Name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Live Main Gate Continuous GPS Stream */}
        <LocationBadge 
          autoRequest={true}
          watchMode={true}
          label="Main Gate Security Checkpoint Live Satellite Stream"
          onLocationUpdate={(loc) => setGuardLocation(loc)}
        />

        <div className="space-y-3">
          {filteredPasses.length === 0 ? (
            <p className="text-xs text-gray-500 py-6 text-center">No matching passes found.</p>
          ) : (
            filteredPasses.map(gp => {
              const isOut = gp.status === 'departed';
              const isIn = gp.status === 'returned';

              return (
                <div 
                  key={gp.id}
                  className={`p-4 rounded-xl border transition-all ${
                    isOut ? 'bg-amber-50/40 border-amber-300 ring-1 ring-amber-200' :
                    isIn ? 'bg-emerald-50/30 border-emerald-200' :
                    'bg-white border-gray-200 shadow-xs'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Pass Details */}
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-xs bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded">
                          {gp.passCode}
                        </span>

                        <span className="font-bold text-gray-900 text-sm">
                          {gp.studentName}
                        </span>

                        <span className="text-xs text-gray-500">
                          (Room {gp.roomNumber}, {gp.block})
                        </span>

                        {/* Adult 21+ badge */}
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          Age: {gp.studentAge} (21+ Self-Pass)
                        </span>

                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          isOut ? 'bg-amber-600 text-white' :
                          isIn ? 'bg-emerald-600 text-white' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {isOut ? 'Currently Outside' : isIn ? 'Returned (Safe)' : 'Pass Issued (Inside)'}
                        </span>
                      </div>

                      <p className="text-xs text-gray-700">
                        <strong className="text-gray-900">Destination:</strong> {gp.destination} • 
                        <strong className="text-gray-900 ml-1">Reason:</strong> {gp.reason}
                      </p>

                      <div className="flex flex-wrap gap-4 text-xs text-gray-500 pt-1">
                        <span>Expected Out: <strong>{gp.outTimeExpected}</strong></span>
                        <span>Expected Return: <strong>{gp.returnTimeExpected}</strong></span>
                        {gp.actualOutTime && (
                          <span className="text-amber-800 font-semibold">
                            ✓ Left Gate at: {gp.actualOutTime}
                          </span>
                        )}
                        {gp.actualInTime && (
                          <span className="text-emerald-800 font-semibold">
                            ✓ Returned at: {gp.actualInTime}
                          </span>
                        )}
                      </div>

                      {/* GPS stamp on the gate pass */}
                      {(gp.outLocationCoords || gp.inLocationCoords) && (
                        <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-mono">
                          {gp.outLocationCoords && (
                            <span className="text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-amber-600" />
                              <span>Out GPS: {gp.outLocationCoords}</span>
                            </span>
                          )}
                          {gp.inLocationCoords && (
                            <span className="text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-emerald-600" />
                              <span>In GPS: {gp.inLocationCoords}</span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Guard Action Buttons */}
                    <div className="flex items-center gap-2 shrink-0">
                      {gp.status === 'active' && (
                        <button
                          onClick={() => markGateDeparture(gp.id, guardLocation)}
                          className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Log Departure (OUT)</span>
                        </button>
                      )}

                      {gp.status === 'departed' && (
                        <button
                          onClick={() => markGateArrival(gp.id, guardLocation)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs"
                        >
                          <LogIn className="w-3.5 h-3.5" />
                          <span>Log Arrival (IN)</span>
                        </button>
                      )}

                      {gp.status === 'returned' && (
                        <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" />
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
    </div>
  );
}
