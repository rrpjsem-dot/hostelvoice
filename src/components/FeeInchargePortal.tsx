'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  CreditCard, 
  CheckCircle2, 
  X, 
  FileText, 
  Mail, 
  Send, 
  ExternalLink, 
  Eye, 
  Clock, 
  AlertCircle, 
  Sparkles, 
  UserCheck, 
  ShieldCheck, 
  User, 
  Users, 
  Languages, 
  FileSpreadsheet, 
  DollarSign, 
  Lock, 
  Download, 
  Printer, 
  RefreshCw,
  Search,
  Check
} from 'lucide-react';
import { GoogleDocVerificationForm, HostelDispatchedEmail } from '@/types';
import { GoogleDocModal } from '@/components/GoogleDocModal';

export function FeeInchargePortal() {
  const { 
    currentUser, 
    googleDocForms, 
    dispatchedEmails, 
    fees, 
    users, 
    verifyAndApproveGoogleDocForm, 
    rejectGoogleDocForm 
  } = useApp();

  const [activeView, setActiveView] = useState<'home' | 'queue' | 'outbox' | 'ledger'>('home');
  const [activeTab, setActiveTab] = useState<'queue' | 'outbox' | 'ledger'>('queue');

  const openModule = (mod: 'queue' | 'outbox' | 'ledger') => {
    setActiveTab(mod);
    setActiveView(mod);
  };

  const getModuleTitle = (view: string) => {
    switch (view) {
      case 'queue': return '17-Point Verification Queue';
      case 'outbox': return 'Dispatched Email Outbox';
      case 'ledger': return 'Fee Ledger & Accounts Audit';
      default: return 'Fee & Accounts Portal';
    }
  };

  const getModuleIcon = (view: string) => {
    switch (view) {
      case 'queue': return <FileText className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />;
      case 'outbox': return <Mail className="w-4 h-4 text-[#AF52DE]" strokeWidth={1.75} />;
      case 'ledger': return <CreditCard className="w-4 h-4 text-[#34C759]" strokeWidth={1.75} />;
      default: return null;
    }
  };
  const [selectedFormForAudit, setSelectedFormForAudit] = useState<GoogleDocVerificationForm | null>(null);
  const [selectedFormForEdit, setSelectedFormForEdit] = useState<GoogleDocVerificationForm | null>(null);
  const [selectedEmailToView, setSelectedEmailToView] = useState<HostelDispatchedEmail | null>(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [auditNotes, setAuditNotes] = useState('');
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [verificationSuccess, setVerificationSuccess] = useState<{
    user: any;
    email: any;
    emailDelivery?: any;
    waLink?: string;
  } | null>(null);

  // Metrics
  const pendingCount = googleDocForms.filter(f => f.status === 'submitted').length;
  const verifiedCount = googleDocForms.filter(f => f.status === 'verified').length;
  const totalCollected = fees.filter(f => f.status === 'paid').reduce((sum, f) => sum + (f.paidAmount || 0), 0);
  const dispatchedEmailCount = dispatchedEmails.length;

  const handleVerify = async (formId: string) => {
    setVerifyingId(formId);
    try {
      const res = await verifyAndApproveGoogleDocForm(formId);
      setVerifyingId(null);
      if (res.success) {
        setSelectedFormForAudit(null);
        setVerificationSuccess({
          user: res.user,
          email: res.email,
          emailDelivery: res.emailDelivery,
          waLink: res.waLink
        });
      } else {
        alert(res.message);
      }
    } catch (e: any) {
      setVerifyingId(null);
      alert('Verification error: ' + (e?.message || 'Failed'));
    }
  };

  const handleReject = (formId: string) => {
    const reason = prompt('Please specify the reason for correction / re-submission:', 'Fee payment proof transaction reference unclear or unverified with bank.');
    if (reason) {
      rejectGoogleDocForm(formId, reason);
      alert('Form flagged for correction. Student notified to re-upload details.');
      setSelectedFormForAudit(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Accounts Incharge Profile & Fee Bureau Overview Card (Apple Elevated Card) */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[rgba(0,0,0,0.06)] shadow-apple text-[#1D1D1F] relative overflow-hidden transition-all duration-300">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#34C759]/10 border border-[#34C759]/20 flex items-center justify-center text-[#34C759] shadow-apple-sm shrink-0">
              <CreditCard className="w-8 h-8" strokeWidth={1.75} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-[#1D1D1F]">{currentUser?.name || 'Accounts Bureau'}</h1>
                <span className="font-mono bg-[#E8E8ED] text-[#1D1D1F] text-xs px-2.5 py-0.5 rounded-full font-semibold tabular-nums">
                  ID: {currentUser?.loginId || 'INC-FEES'}
                </span>
                <span className="bg-[#34C759]/10 text-[#34C759] text-xs px-2.5 py-0.5 rounded-full font-semibold border border-[#34C759]/20 flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5" strokeWidth={1.75} />
                  Fee & Accounts Incharge
                </span>
              </div>
              <p className="text-[#86868B] text-sm mt-1">
                Audits 17-point student admission dossiers, validates fee receipts, and dispatches credentials via hostel email.
              </p>
              <p className="text-xs text-[#86868B] mt-0.5">
                Hostel Linked Email: <strong className="text-[#1D1D1F]">fees@hostelvoice.edu</strong> • Password (DOB): <code className="font-mono text-xs bg-[#F2F2F7] px-1.5 py-0.5 rounded text-[#1D1D1F]">{currentUser?.dateOfBirth || '1987-04-12'}</code>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => openModule('queue')}
              className="bg-[#007AFF] hover:bg-[#0062CC] text-white font-medium px-4 py-2 rounded-full text-xs flex items-center gap-1.5 shadow-apple-sm transition-all apple-press"
            >
              <FileText className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Verify Queue</span>
              {pendingCount > 0 && (
                <span className="bg-white/20 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full tabular-nums">
                  {pendingCount}
                </span>
              )}
            </button>

            <button
              onClick={() => openModule('ledger')}
              className="bg-[#34C759] hover:bg-[#30D158] text-white font-medium px-4 py-2 rounded-full text-xs flex items-center gap-1.5 shadow-apple-sm transition-all apple-press"
            >
              <CreditCard className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Accounts Ledger</span>
            </button>
          </div>
        </div>

        {/* Quick Metric Tiles Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-[rgba(0,0,0,0.06)]">
          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#FF9500]" strokeWidth={1.75} /> Awaiting Audit
              </span>
              <span className={`w-2 h-2 rounded-full ${pendingCount > 0 ? 'bg-[#FF9500] animate-ping' : 'bg-[#34C759]'}`}></span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {pendingCount} Submissions
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">17-Point Google Docs</p>
          </div>

          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} /> Activated
              </span>
              <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-1.5 py-0.5 rounded-full font-medium">
                Verified
              </span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {verifiedCount} Students
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">Profiles live on portal</p>
          </div>

          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} /> Reconciled
              </span>
              <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-1.5 py-0.5 rounded-full font-medium">
                Audited
              </span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              ₹{(totalCollected / 1000).toFixed(0)}k Collected
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">Bank receipts verified</p>
          </div>

          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} /> Email Outbox
              </span>
              <span className="text-[10px] bg-[#007AFF]/10 text-[#007AFF] px-1.5 py-0.5 rounded-full font-medium">
                Sent
              </span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {dispatchedEmailCount} Dispatches
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">Welcome credentials & PDF</p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HOME VIEW: Fee Incharge Bento Grid (3 Modules)                            */}
      {/* ========================================================================= */}
      {activeView === 'home' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[18px] font-bold text-[#1D1D1F] tracking-tight">Finance & Student Verification Modules</h2>
              <p className="text-[13px] text-[#86868B]">Tap any financial bureau module below to audit student admissions, email outbox, and fee records.</p>
            </div>
            <span className="text-[11px] font-semibold text-[#34C759] bg-[#34C759]/10 px-2.5 py-1 rounded-full border border-[#34C759]/20">
              3 Active Modules
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 1. 17-Point Verification Queue */}
            <div 
              onClick={() => openModule('queue')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
                    <FileText className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    pendingCount > 0 ? 'bg-[#FF9500]/10 text-[#FF9500]' : 'bg-[#34C759]/10 text-[#34C759]'
                  }`}>
                    {pendingCount > 0 ? `${pendingCount} Awaiting Audit` : 'All Verified'}
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#007AFF] transition-colors">
                  17-Point Verification Queue
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Inspect 17-point student admission dossiers: fee payment proofs, parental photos, medical affidavits, and bank references.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#E8E8ED] text-[#1D1D1F] px-2 py-0.5 rounded-full font-medium tabular-nums">
                    {googleDocForms.length} Student Submissions Logged
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#007AFF]">
                <span>Audit Verification Queue</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 2. Dispatched Email Outbox */}
            <div 
              onClick={() => openModule('outbox')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#AF52DE]/10 text-[#AF52DE] flex items-center justify-center">
                    <Mail className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#AF52DE] bg-[#AF52DE]/10 px-2 py-0.5 rounded-full tabular-nums">
                    {dispatchedEmails.length} Dispatched
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#AF52DE] transition-colors">
                  Hostel Linked Email Outbox
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Audit real-time credential welcome emails, fee receipt PDFs, room allotment confirmations, and WhatsApp link logs.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-2 py-0.5 rounded-full font-medium">
                    100% Delivery Audit Trail
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#AF52DE]">
                <span>View Email Outbox</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 3. Fee Ledger & Accounts Overview */}
            <div 
              onClick={() => openModule('ledger')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#34C759]/10 text-[#34C759] flex items-center justify-center">
                    <CreditCard className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#34C759] bg-[#34C759]/10 px-2 py-0.5 rounded-full tabular-nums">
                    ₹{(totalCollected / 1000).toFixed(0)}k Collected
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#34C759] transition-colors">
                  Fee Ledger & Accounts Audit
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Reconcile term fees, mess advances, caution deposits, and instant receipt PDF generation with live balance tracking.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-2 py-0.5 rounded-full font-medium tabular-nums">
                    {fees.filter(f => f.status === 'paid').length} / {fees.length} Students Paid
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#34C759]">
                <span>Inspect Fee Ledger</span>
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
                {currentUser?.loginId || 'INC-FEES'}
              </span>
              <div className="w-9 h-9 rounded-full bg-[#34C759]/10 border border-[#34C759]/20 flex items-center justify-center text-[#34C759] shadow-2xs">
                <CreditCard className="w-4 h-4" strokeWidth={1.75} />
              </div>
            </div>
          </div>

          <div className="max-w-5xl mx-auto space-y-6">
            {/* Horizontal Apple Segmented Tab Switcher for In-Drill Switching */}
            <div className="bg-[#E8E8ED]/80 backdrop-blur-md rounded-2xl sm:rounded-full p-1.5 border border-[rgba(0,0,0,0.04)] flex flex-wrap gap-1 shadow-2xs">
              <button
                onClick={() => openModule('queue')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'queue' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <FileText className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} />
                <span>1. Verification Queue ({googleDocForms.length})</span>
                {pendingCount > 0 && (
                  <span className="bg-[#FF9500] text-white px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums">
                    {pendingCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => openModule('outbox')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'outbox' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <Mail className="w-3.5 h-3.5 text-[#AF52DE]" strokeWidth={1.75} />
                <span>2. Email Outbox ({dispatchedEmails.length})</span>
              </button>

              <button
                onClick={() => openModule('ledger')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'ledger' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} />
                <span>3. Fee Ledger & Audit</span>
              </button>
            </div>

      {/* Tab 1: Verification Queue */}
      {activeTab === 'queue' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchFilter}
                onChange={e => setSearchFilter(e.target.value)}
                placeholder="Search by student name, roll number, room or payment method..."
                className="w-full pl-9 pr-3 py-1.5 border rounded-lg text-xs"
              />
            </div>

            <div className="text-xs text-gray-500 flex items-center gap-2">
              <span>Showing: <strong>{googleDocForms.length}</strong> forms submitted by room-allocated students</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {googleDocForms
              .filter(f => 
                (f.studentName || '').toLowerCase().includes(searchFilter.toLowerCase()) ||
                (f.collegeRegisterNumber || '').toLowerCase().includes(searchFilter.toLowerCase()) ||
                (f.allocatedRoomNumber || '').includes(searchFilter) ||
                (f.feePaymentMethod || '').toLowerCase().includes(searchFilter.toLowerCase())
              )
              .map(form => {
                const isPending = form.status === 'submitted';
                const isVerified = form.status === 'verified';

                return (
                  <div
                    key={form.id}
                    className={`bg-white rounded-2xl border p-5 transition-all shadow-xs ${
                      isPending ? 'border-amber-300 ring-1 ring-amber-200' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      
                      {/* Left: Student & Document Overview */}
                      <div className="flex items-start gap-4">
                        <img
                          src={form.studentPhoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                          alt={form.studentName}
                          className="w-14 h-14 rounded-2xl object-cover border border-gray-200 shadow-xs shrink-0"
                        />

                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-gray-900 text-sm">{form.studentName}</h3>
                            <span className="font-mono text-xs font-bold bg-blue-100 text-blue-900 px-2 py-0.5 rounded">
                              {form.collegeRegisterNumber}
                            </span>
                            <span className="bg-purple-100 text-purple-900 text-xs px-2 py-0.5 rounded font-semibold">
                              Room {form.allocatedRoomNumber} ({form.allocatedBlock})
                            </span>
                            {form.source === 'online_self_registration' && (
                              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                                Online Self-Admission (Bed #{form.bedNumber || 1})
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                            <span>Phone: <strong className="text-gray-800">{form.mobileNumber}</strong></span>
                            <span>•</span>
                            <span>Email: <strong className="text-gray-800">{form.email}</strong></span>
                            <span>•</span>
                            <span>Mother Tongue: <strong className="text-gray-800">{form.motherTongue}</strong></span>
                            <span>•</span>
                            <span>Father: <strong className="text-gray-800">{form.fatherName || 'Not filled'}</strong></span>
                          </div>

                          <div className="flex items-center gap-2 pt-1 text-[11px]">
                            <span className="text-gray-500">Hostel Fee:</span>
                            <span className="font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                              ₹{form.feeAmount.toLocaleString()} via {form.feePaymentMethod}
                            </span>
                            <span className="text-gray-400 font-mono">Ref: {form.transactionRef || 'Pending'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Actions & Status */}
                      <div className="flex flex-col sm:flex-row md:flex-col items-end gap-2 shrink-0">
                        <div className="flex items-center gap-1.5">
                          {isVerified ? (
                            <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-lg text-xs flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Verified & Credentialed</span>
                            </span>
                          ) : isPending ? (
                            <span className="bg-amber-100 text-amber-900 font-bold px-2.5 py-1 rounded-lg text-xs flex items-center gap-1 animate-pulse">
                              <Clock className="w-3.5 h-3.5 text-amber-600" />
                              <span>Audit Pending (17 Items)</span>
                            </span>
                          ) : (
                            <span className="bg-gray-100 text-gray-700 font-bold px-2.5 py-1 rounded-lg text-xs">
                              Form Sent (Waiting Student)
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setSelectedFormForAudit(form)}
                            className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 shadow-xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Audit 17 Details</span>
                          </button>

                          {isPending && (
                            <button
                              type="button"
                              disabled={verifyingId === form.id}
                              onClick={() => handleVerify(form.id)}
                              className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 shadow-xs"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{verifyingId === form.id ? 'Approving...' : '✅ Verify & Approve Admission'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Verified Credentials Banner */}
                    {isVerified && form.generatedLoginId && (
                      <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between text-xs bg-emerald-50/60 p-2.5 rounded-xl">
                        <div className="flex items-center gap-2 text-emerald-900">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Official Credentials: Username: <strong className="font-mono bg-white px-1.5 py-0.5 rounded border border-emerald-300">{form.generatedLoginId}</strong> • Password (DOB): <strong className="font-mono bg-white px-1.5 py-0.5 rounded border border-emerald-300">{form.generatedPasswordDob}</strong></span>
                        </div>
                        <span className="text-[11px] text-gray-500">
                          Dispatched from <strong>fees@hostelvoice.edu</strong> to {form.emailDispatchedTo}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Tab 2: Hostel Linked Email Outbox */}
      {activeTab === 'outbox' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-gray-200 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-gray-900 text-sm">Hostel Official Automated Email Dispatch Outbox</h3>
                <p className="text-xs text-gray-500">
                  Every time the Fee Incharge approves an onboarding document, this system sends an official admission letter with Login Username & Password from <strong className="text-teal-800">fees@hostelvoice.edu</strong>.
                </p>
              </div>

              <span className="bg-teal-100 text-teal-800 font-bold px-2.5 py-1 rounded-lg text-xs font-mono">
                Linked Host: smtp.hostelvoice.edu
              </span>
            </div>
          </div>

          <div className="divide-y divide-gray-200 bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
            {dispatchedEmails.map(email => (
              <div key={email.id} className="p-4 hover:bg-gray-50 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900 text-sm">{email.subject}</span>
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.5 rounded">
                        Delivered
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-gray-500 text-[11px] mt-0.5">
                      <span>From: <strong className="text-gray-700">{email.fromEmail}</strong></span>
                      <span>→</span>
                      <span>To: <strong className="text-blue-700">{email.toEmail}</strong></span>
                      <span>•</span>
                      <span>Sent: {new Date(email.dispatchedAt).toLocaleString()}</span>
                    </div>

                    <p className="text-gray-600 mt-1 line-clamp-1">{email.contentSummary}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedEmailToView(email)}
                  className="bg-teal-50 hover:bg-teal-100 text-teal-900 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 border border-teal-200 shrink-0"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Inspect Email</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Fee Ledger & Reconciliations */}
      {activeTab === 'ledger' && (
        <div className="bg-white rounded-2xl p-5 border border-gray-200 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-gray-900 text-sm">Hostel Accounts & Fee Payment Ledger</h3>
            <span className="text-xs text-gray-500">Reconciled by Accounts Incharge Mr. Satish Chandra</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b border-gray-200 font-bold text-gray-700 uppercase text-[11px]">
                <tr>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">Room</th>
                  <th className="py-2.5 px-3">Total Due</th>
                  <th className="py-2.5 px-3">Amount Paid</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Payment Method</th>
                  <th className="py-2.5 px-3">Receipt No</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {fees.map(f => (
                  <tr key={f.id} className="hover:bg-gray-50">
                    <td className="py-2.5 px-3 font-semibold text-gray-900">{f.studentName}</td>
                    <td className="py-2.5 px-3 font-mono">{f.roomNumber} ({f.unitName})</td>
                    <td className="py-2.5 px-3 font-mono">₹{f.totalAmount.toLocaleString()}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">₹{f.paidAmount.toLocaleString()}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase ${
                        f.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {f.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">{f.paymentMethod || 'Online (UPI / QR)'}</td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-gray-600">{f.receiptNumber || 'Pending'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
          </div>
        </div>
      )}

      {/* 17-Point Audit Drawer / Modal */}
      {selectedFormForAudit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-gray-200 overflow-hidden my-auto flex flex-col max-h-[92vh]">
            
            {/* Header */}
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">
                    17-Point Google Document Audit — {selectedFormForAudit.studentName}
                  </h3>
                  <p className="text-[11px] text-gray-400">
                    Allocated: Room {selectedFormForAudit.allocatedRoomNumber} ({selectedFormForAudit.allocatedBlock}) • Fee: ₹{selectedFormForAudit.feeAmount.toLocaleString()}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedFormForAudit(null)}
                className="text-gray-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content: 17 Items */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs bg-slate-50/50">
              
              {/* Part 1: Student & Academic */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-3">
                <h4 className="font-bold text-gray-900 text-xs uppercase border-b pb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-blue-600" />
                  <span>Part 1: Student Information (Points 1, 2, 3, 4, 11, 12, 13)</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-gray-500 block text-[10px] uppercase font-bold">1. Student Name:</span>
                    <strong className="text-gray-900 text-xs">{selectedFormForAudit.studentName}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px] uppercase font-bold">2. Mobile Number:</span>
                    <strong className="font-mono text-gray-900">{selectedFormForAudit.mobileNumber}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px] uppercase font-bold">3. Student Email:</span>
                    <strong className="font-mono text-blue-800">{selectedFormForAudit.email}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px] uppercase font-bold">11. Mother Tongue:</span>
                    <strong className="text-gray-900">{selectedFormForAudit.motherTongue}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px] uppercase font-bold">12. College Registered No:</span>
                    <strong className="font-mono text-purple-800 font-bold">{selectedFormForAudit.collegeRegisterNumber}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px] uppercase font-bold">Allocated Room:</span>
                    <strong className="text-emerald-800 font-bold">Room {selectedFormForAudit.allocatedRoomNumber}</strong>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100">
                  <div>
                    <span className="text-gray-500 block text-[10px] uppercase font-bold mb-1">4. Student Photo:</span>
                    <img
                      src={selectedFormForAudit.studentPhoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                      alt="Student"
                      className="w-20 h-20 rounded-xl object-cover border border-gray-200"
                    />
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px] uppercase font-bold mb-1">13. College ID Card Photo:</span>
                    <img
                      src={selectedFormForAudit.collegeIdPhoto || 'https://images.unsplash.com/photo-1589386417686-0d34b5903d23?w=150&auto=format&fit=crop&q=80'}
                      alt="College ID"
                      className="w-28 h-20 rounded-xl object-cover border border-gray-200"
                    />
                  </div>
                </div>
              </div>

              {/* Part 2: Parents & Local Guardian */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-3">
                <h4 className="font-bold text-gray-900 text-xs uppercase border-b pb-1.5 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-purple-600" />
                  <span>Part 2: Parents & Local Guardian (Points 5, 6, 7, 8, 9, 10)</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-bold">5. Father & Mother Name:</span>
                      <strong className="text-gray-900">Father: {selectedFormForAudit.fatherName || 'Harish Malhotra'} • Mother: {selectedFormForAudit.motherName || 'Sunita Malhotra'}</strong>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-bold">7. Mobile Number of Parents:</span>
                      <strong className="font-mono text-gray-900">{selectedFormForAudit.parentsMobileNumber || '+91 98450 99887'}</strong>
                    </div>
                    <div className="pt-1">
                      <span className="text-gray-500 block text-[10px] uppercase font-bold mb-1">6. Photo of Parents:</span>
                      <img
                        src={selectedFormForAudit.parentsPhoto || 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=150&auto=format&fit=crop&q=80'}
                        alt="Parents"
                        className="w-24 h-18 rounded-xl object-cover border border-gray-200"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-bold">8. Name of Local Guardian:</span>
                      <strong className="text-gray-900">{selectedFormForAudit.localGuardianName || 'Mr. Rajesh Khanna (Uncle)'}</strong>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-bold">9. Mobile Number of Local Guardian:</span>
                      <strong className="font-mono text-gray-900">{selectedFormForAudit.localGuardianMobile || '+91 98111 77665'}</strong>
                    </div>
                    <div className="pt-1">
                      <span className="text-gray-500 block text-[10px] uppercase font-bold mb-1">10. Photo of Local Guardian:</span>
                      <img
                        src={selectedFormForAudit.localGuardianPhoto || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'}
                        alt="Local Guardian"
                        className="w-20 h-18 rounded-xl object-cover border border-gray-200"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Part 3: Proof of Identity & Fee Payment Proof */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-3">
                <h4 className="font-bold text-gray-900 text-xs uppercase border-b pb-1.5 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Part 3: Identity & Fee Payment Audit (Points 14, 15, 16, 17)</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-bold">14. Proof of Identity Type:</span>
                      <span className="bg-sky-100 text-sky-900 font-bold px-2 py-0.5 rounded text-xs">
                        {selectedFormForAudit.proofOfIdentityType}
                      </span>
                    </div>

                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-bold mb-1">15. Photo/PDF of Proof of Identity:</span>
                      <img
                        src={selectedFormForAudit.proofOfIdentityDocument || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=150&auto=format&fit=crop&q=80'}
                        alt="Proof Doc"
                        className="w-36 h-24 rounded-xl object-cover border border-gray-200"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 bg-emerald-50/60 p-3 rounded-xl border border-emerald-200">
                    <div>
                      <span className="text-emerald-900 block text-[10px] uppercase font-bold">16. Hostel Fee Payment Method:</span>
                      <strong className="text-emerald-950 text-xs">{selectedFormForAudit.feePaymentMethod}</strong>
                    </div>

                    <div>
                      <span className="text-emerald-900 block text-[10px] uppercase font-bold">Transaction Reference / UTR:</span>
                      <strong className="font-mono text-emerald-900">{selectedFormForAudit.transactionRef || 'UPI/2026/8841920'}</strong>
                    </div>

                    <div>
                      <span className="text-emerald-900 block text-[10px] uppercase font-bold mb-1">17. Fee Payment Proof (Bank / UPI Receipt):</span>
                      <img
                        src={selectedFormForAudit.feePaymentProof || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=150&auto=format&fit=crop&q=80'}
                        alt="Receipt"
                        className="w-36 h-24 rounded-xl object-cover border border-emerald-300"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer with Verification Buttons */}
            <div className="bg-white px-6 py-4 border-t border-gray-200 flex items-center justify-between shrink-0">
              <div className="text-xs text-gray-500">
                Audited by: <strong className="text-gray-800">{currentUser.name} (Fee Incharge)</strong>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleReject(selectedFormForAudit.id)}
                  className="px-4 py-2 border border-red-200 text-red-700 hover:bg-red-50 rounded-xl font-bold text-xs transition-all"
                >
                  Flag for Correction
                </button>

                <button
                  type="button"
                  disabled={verifyingId === selectedFormForAudit.id}
                  onClick={() => handleVerify(selectedFormForAudit.id)}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold px-6 py-2 rounded-xl text-xs flex items-center gap-2 shadow-md transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{verifyingId === selectedFormForAudit.id ? 'Applying & Dispatching...' : '✅ Verify Document & Send Email Credentials'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Email Modal */}
      {selectedEmailToView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-gray-200 overflow-hidden my-auto flex flex-col max-h-[90vh] overflow-y-auto">
            
            {/* Email Header */}
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-teal-400" />
                <span className="font-bold text-sm">Dispatched Hostel Official Email</span>
              </div>
              <button onClick={() => setSelectedEmailToView(null)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Email Body: Styled Letterhead */}
            <div className="p-6 space-y-4 text-xs bg-slate-50/50">
              <div className="border-b border-gray-200 pb-3 space-y-1">
                <div className="flex justify-between text-gray-500">
                  <span><strong>From:</strong> {selectedEmailToView.fromEmail}</span>
                  <span>{new Date(selectedEmailToView.dispatchedAt).toLocaleString()}</span>
                </div>
                <div className="text-gray-500"><strong>To:</strong> <span className="text-blue-700 font-mono">{selectedEmailToView.toEmail}</span></div>
                <div className="text-gray-900 font-bold text-sm pt-1"><strong>Subject:</strong> {selectedEmailToView.subject}</div>
              </div>

              {/* Official Hostel Admission Letter */}
              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-3 font-sans leading-relaxed">
                <div className="text-center border-b border-gray-100 pb-3">
                  <div className="font-black text-gray-900 text-sm uppercase">Aryabhata Central Engineering Hostel</div>
                  <div className="text-[11px] text-gray-500">Office of the Accounts & Fee Incharge • Campus Resident Admissions</div>
                </div>

                <p>Dear <strong>{selectedEmailToView.studentName}</strong>,</p>

                <p className="text-gray-700">
                  Congratulations! Your 17-point onboarding verification document and hostel fee payment of <strong>₹{selectedEmailToView.feeAmountPaid.toLocaleString()}</strong> ({selectedEmailToView.paymentMethod}) have been audited and officially approved by Chief Accounts & Fee Incharge <strong>Mr. Satish Chandra</strong>.
                </p>

                {/* Credentials Box */}
                <div className="bg-emerald-50 border-2 border-emerald-300 rounded-xl p-4 my-2 text-center space-y-2">
                  <span className="text-[11px] font-bold text-emerald-900 uppercase block">
                    Your Official Resident Login Credentials
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-left bg-white p-3 rounded-lg border border-emerald-200">
                    <div>
                      <span className="text-gray-500 text-[10px] uppercase font-bold block">Login Username:</span>
                      <strong className="font-mono text-sm text-blue-900">{selectedEmailToView.loginUsername}</strong>
                    </div>
                    <div>
                      <span className="text-gray-500 text-[10px] uppercase font-bold block">Password (Date of Birth):</span>
                      <strong className="font-mono text-sm text-purple-900">{selectedEmailToView.loginPasswordDob}</strong>
                    </div>
                  </div>
                  <p className="text-[10px] text-emerald-800 font-medium">
                    Allocated: <strong>{selectedEmailToView.allocatedRoom}</strong> • Fee Receipt: <strong>{selectedEmailToView.receiptNumber}</strong>
                  </p>
                </div>

                <p className="text-gray-700">
                  You can now log in at <strong className="text-blue-700 underline">http://localhost:3000</strong> using your Username and Date of Birth as password. Through your portal, you can view your weekly diet menu, cast majority meal votes, raise incharge tickets, generate 21+ adult gate passes, and access your Virtual ID Card.
                </p>

                <div className="pt-3 border-t border-gray-100 flex justify-between text-[11px] text-gray-500">
                  <div>
                    <strong>Mr. Satish Chandra</strong><br />
                    Chief Accounts & Fee Incharge
                  </div>
                  <div className="text-right">
                    <strong>Dr. S. Kulkarni</strong><br />
                    Chief Warden & Rector
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedEmailToView(null)}
                className="bg-slate-900 text-white font-bold px-4 py-2 rounded-xl text-xs"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Verification Success & Real Credentials Delivery Modal */}
      {verificationSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-white max-w-lg w-full rounded-3xl shadow-2xl border border-gray-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-base">Profile Verified & Credentials Dispatched</h3>
                  <p className="text-xs text-gray-500">Google Doc audited & approved by Accounts Desk</p>
                </div>
              </div>
              <button onClick={() => setVerificationSuccess(null)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-200 space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="font-bold text-emerald-950 text-sm">{verificationSuccess.user?.name}</span>
                <span className="bg-emerald-200 text-emerald-900 font-bold px-2 py-0.5 rounded text-[10px]">
                  Room {verificationSuccess.user?.roomNumber} ({verificationSuccess.user?.block})
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-white p-3 rounded-xl border border-emerald-100 mt-2">
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">Generated Login ID:</span>
                  <strong className="font-mono text-blue-900 text-sm">{verificationSuccess.user?.loginId}</strong>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">Password (Date of Birth):</span>
                  <strong className="font-mono text-purple-900 text-sm">{verificationSuccess.user?.dateOfBirth}</strong>
                </div>
              </div>
            </div>

            {/* Real Delivery Details */}
            <div className="space-y-2 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-gray-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-800 flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-teal-600" />
                    <span>Official Hostel Email Dispatched:</span>
                  </span>
                  <span className="font-mono text-[11px] text-gray-600 font-bold">{verificationSuccess.email?.toEmail}</span>
                </div>
                <p className="text-gray-500 text-[11px]">
                  Official credentials email sent from <code>fees@hostelvoice.edu</code>.
                </p>

                {verificationSuccess.emailDelivery?.previewUrl && (
                  <a
                    href={verificationSuccess.emailDelivery.previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    <span>📬 View Real Delivered Email Online</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {verificationSuccess.waLink && (
                <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-emerald-950 block">WhatsApp Credentials Link Ready</span>
                    <span className="text-gray-500 text-[11px]">Send credentials directly to student&apos;s mobile number</span>
                  </div>
                  <a
                    href={verificationSuccess.waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center gap-1.5 shrink-0 shadow-xs"
                  >
                    <span>💬 Open WhatsApp</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2 border-t">
              <button
                type="button"
                onClick={() => setVerificationSuccess(null)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
