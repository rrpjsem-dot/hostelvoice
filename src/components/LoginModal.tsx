'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Building2, 
  Key, 
  UserCheck, 
  LogIn, 
  ShieldCheck, 
  Calendar, 
  AlertCircle, 
  GraduationCap, 
  Utensils, 
  Wrench, 
  Sparkles, 
  Crown,
  Plus,
  Mail,
  Phone,
  CheckCircle2,
  X,
  RefreshCw,
  Lock,
  Settings,
  Copy,
  ExternalLink,
  MessageSquare,
  Send
} from 'lucide-react';
import { UserRole } from '@/types';
import { playSmsChime, triggerDeviceNotification } from '@/lib/smsAudio';

interface Props {
  onOpenCreateHostel: () => void;
}

export function LoginModal({ onOpenCreateHostel }: Props) {
  const { login, loginError, users, requestPasswordResetOtp, verifyOtpAndResetPassword, openSettings } = useApp();

  const [loginId, setLoginId] = useState('STU-304');
  const [dobPassword, setDobPassword] = useState('2005-04-12');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Forgot Password / OTP State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetIdInput, setResetIdInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [otpStep, setOtpStep] = useState<1 | 2>(1); // 1 = Request, 2 = Verify
  const [simulatedOtp, setSimulatedOtp] = useState<string | null>(null);
  const [copiedOtp, setCopiedOtp] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [resetFeedback, setResetFeedback] = useState<{ success: boolean; msg: string } | null>(null);
  const [otpDeliveryInfo, setOtpDeliveryInfo] = useState<{
    userName: string;
    loginId: string;
    phone: string;
    email: string;
    otp: string;
    realDelivery?: any;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const success = login(loginId, dobPassword);
    if (!success) {
      setErrorMsg(loginError || 'Invalid credentials. Password is your Date of Birth (YYYY-MM-DD).');
    }
  };

  const handleQuickDemoFill = (id: string, dob: string) => {
    setLoginId(id);
    setDobPassword(dob);
    login(id, dob);
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetFeedback(null);
    setIsSendingOtp(true);
    try {
      const res = await requestPasswordResetOtp(resetIdInput);
      if (res.success) {
        const deliveredOtp = res.otp || '582914';
        const targetPhone = res.destinationPhone || resetIdInput;
        setSimulatedOtp(deliveredOtp);
        setOtpStep(2);
        setResetFeedback({ success: true, msg: res.message });
        setOtpDeliveryInfo({
          userName: res.userName || 'Resident User',
          loginId: res.loginId || resetIdInput,
          phone: targetPhone,
          email: res.destinationEmail || 'student@hostel.edu',
          otp: deliveredOtp,
          realDelivery: res.realDelivery
        });

        // Play audio chime & push native notification
        playSmsChime();
        triggerDeviceNotification(
          'HostelVoice SMS Gateway',
          `Your OTP is ${deliveredOtp}. Dispatched to ${targetPhone}.`
        );
      } else {
        setResetFeedback({ success: false, msg: res.message });
      }
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyAndReset = (e: React.FormEvent) => {
    e.preventDefault();
    setResetFeedback(null);
    const targetKey = otpDeliveryInfo?.loginId || resetIdInput;
    const res = verifyOtpAndResetPassword(targetKey, otpInput, newPasswordInput);
    if (res.success) {
      alert(`Success: ${res.message}`);
      setLoginId(targetKey.toUpperCase());
      setDobPassword(newPasswordInput);
      setShowForgotModal(false);
      setOtpStep(1);
      setResetIdInput('');
      setOtpInput('');
      setNewPasswordInput('');
      setSimulatedOtp(null);
      setOtpDeliveryInfo(null);
    } else {
      setResetFeedback({ success: false, msg: res.message });
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-4">
      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-6 bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200">
        {/* Left Side: Brand & Quick Demo Logins */}
        <div className="bg-gradient-to-br from-blue-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white shadow-md">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xl font-bold">HostelVoice</span>
                <span className="block text-[10px] text-blue-300 uppercase tracking-widest font-semibold">
                  Accountability Platform
                </span>
              </div>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed">
              Sign in with your assigned ID. <strong>Your password is your Date of Birth (DOB)</strong> registered by the Warden.
            </p>

            {/* Quick Demo Autofill List */}
            <div className="space-y-2 pt-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">
                Quick 1-Click Demo Profiles (Testing):
              </span>

              <div className="grid grid-cols-1 gap-2 text-xs">
                {users.map(u => {
                  const isFees = u.role === 'fees_incharge' || u.loginId === 'INC-FEES';
                  return (
                    <button
                      key={u.id}
                      onClick={() => handleQuickDemoFill(u.loginId, u.dateOfBirth)}
                      className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between text-xs ${
                        isFees 
                          ? 'bg-teal-900/40 hover:bg-teal-900/60 border-teal-400/50 ring-1 ring-teal-400/30' 
                          : 'bg-white/10 hover:bg-white/20 border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <img src={u.avatar} alt={u.name} className="w-7 h-7 rounded-lg object-cover" />
                        <div>
                          <div className="font-semibold text-white leading-tight flex items-center gap-1.5">
                            <span>{u.name}</span>
                            {isFees && <span className="bg-teal-400 text-slate-950 font-bold text-[9px] px-1 rounded">💳 FEE HEAD</span>}
                          </div>
                          <div className="text-[10px] text-gray-300">{u.roleTitle}</div>
                        </div>
                      </div>
                      <div className="text-right font-mono text-[10px]">
                        <span className={`px-1.5 py-0.5 rounded font-bold ${isFees ? 'bg-teal-400 text-slate-950' : 'bg-blue-500/30 text-blue-200'}`}>
                          {u.loginId}
                        </span>
                        <span className="block text-gray-400 text-[9px] mt-0.5">Pass: {u.dateOfBirth}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-gray-400">
            <span>Student-First Hostel Governance</span>
            <button
              onClick={onOpenCreateHostel}
              className="text-amber-300 hover:text-white font-semibold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create New Hostel</span>
            </button>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="p-6 sm:p-8 flex flex-col justify-center space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Sign In to Hostel</h2>
              <p className="text-xs text-gray-500 mt-1">
                Enter your Student ID or Incharge ID and your Date of Birth as password.
              </p>
            </div>
            <button
              type="button"
              onClick={openSettings}
              className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors flex items-center gap-1.5 text-xs font-semibold"
              title="Settings & System Preferences (Alt+S or Ctrl+,)"
            >
              <Settings className="w-4 h-4 text-blue-600" />
              <span className="hidden sm:inline">Settings</span>
            </button>
          </div>

          {(errorMsg || loginError) && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg || loginError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Login ID (Student ID / Incharge ID):
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="e.g. STU-304, INC-MESS, WARDEN-01"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value.toUpperCase())}
                  className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm font-mono focus:ring-2 focus:ring-blue-600 bg-white"
                />
              </div>
              <span className="text-[10px] text-gray-400 mt-0.5 block">
                Examples: STU-304 (Student), INC-MESS (Mess Incharge), WARDEN-01 (Warden)
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Password = Date of Birth (YYYY-MM-DD):
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="YYYY-MM-DD (e.g. 2005-04-12)"
                  value={dobPassword}
                  onChange={(e) => setDobPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm font-mono focus:ring-2 focus:ring-blue-600 bg-white"
                />
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-[10px] text-emerald-700 font-semibold">
                  Rule: Password is always the user&apos;s Date of Birth.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setResetIdInput(loginId);
                    setShowForgotModal(true);
                  }}
                  className="text-[11px] font-bold text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1"
                >
                  <Lock className="w-3 h-3" />
                  <span>Forgot Password?</span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-sm shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In to Dashboard</span>
            </button>
          </form>

          <div className="pt-2 text-center text-xs text-gray-500">
            <span>Are you a Chief Warden setting up a new hostel? </span>
            <button
              onClick={onOpenCreateHostel}
              className="font-bold text-blue-600 hover:text-blue-800 underline"
            >
              Create Hostel Wizard
            </button>
          </div>
        </div>
      </div>

      {/* Forgot Password OTP Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Reset Password via OTP</h3>
                  <p className="text-[11px] text-gray-500">Verify identity via OTP sent to registered Mobile / Email</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowForgotModal(false);
                  setResetFeedback(null);
                  setSimulatedOtp(null);
                }}
                className="text-gray-400 hover:text-gray-700 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {resetFeedback && (
              <div
                className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                  resetFeedback.success
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border border-red-200 text-red-800'
                }`}
              >
                {resetFeedback.success ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                )}
                <span>{resetFeedback.msg}</span>
              </div>
            )}

            {/* Realistic SMS & Email Gateway Notifications */}
            {simulatedOtp && otpDeliveryInfo && (
              <div className="space-y-2.5">
                {/* 1. SMS Dispatch Card */}
                <div className="p-3.5 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-300 rounded-2xl text-xs text-emerald-950 space-y-2 shadow-xs">
                  <div className="flex items-center justify-between font-bold text-emerald-900">
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-emerald-600 animate-pulse" />
                      <span>SMS Gateway Live Dispatch:</span>
                    </span>
                    <span className="font-mono text-xs bg-white px-2.5 py-0.5 rounded-lg border border-emerald-300 text-emerald-900 font-bold shadow-2xs">
                      {otpDeliveryInfo.phone}
                    </span>
                  </div>

                  <p className="text-xs text-emerald-900 leading-snug bg-white/70 p-2.5 rounded-xl border border-emerald-200">
                    &ldquo;VK-HSTLVC: Your One-Time Password for password reset is{' '}
                    <strong className="font-mono text-base text-emerald-950 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                      {simulatedOtp}
                    </strong>
                    . Valid for 10 mins.&rdquo;
                  </p>

                  {/* Actions: Copy, WhatsApp, SMS App */}
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(simulatedOtp);
                        setCopiedOtp(true);
                        setTimeout(() => setCopiedOtp(false), 2000);
                      }}
                      className="px-2.5 py-1.5 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl text-[11px] font-semibold text-gray-700 flex items-center gap-1.5 shadow-2xs transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5 text-gray-500" />
                      <span>{copiedOtp ? 'Copied to Clipboard!' : 'Copy OTP'}</span>
                    </button>

                    <a
                      href={`https://api.whatsapp.com/send?phone=${otpDeliveryInfo.phone.replace(/[^0-9]/g, '').length === 10 ? '91' + otpDeliveryInfo.phone.replace(/[^0-9]/g, '') : otpDeliveryInfo.phone.replace(/[^0-9]/g, '')}&text=${encodeURIComponent(`HostelVoice OTP is ${simulatedOtp} for ${otpDeliveryInfo.userName}. Valid for 10 mins.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-semibold flex items-center gap-1.5 shadow-2xs transition-colors"
                      title="Open message in WhatsApp"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Open WhatsApp</span>
                    </a>

                    <a
                      href={`sms:${otpDeliveryInfo.phone.replace(/[^0-9]/g, '')}?body=${encodeURIComponent(`HostelVoice OTP is ${simulatedOtp}. Valid for 10 mins.`)}`}
                      className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[11px] font-semibold flex items-center gap-1.5 shadow-2xs transition-colors"
                      title="Open in Phone SMS app"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Open SMS App</span>
                    </a>
                  </div>
                </div>

                {/* 2. Email Dispatch Card */}
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl text-xs text-blue-950 space-y-1.5">
                  <div className="flex items-center justify-between font-bold text-blue-900">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-blue-700" />
                      <span>Official Real Email Dispatch:</span>
                    </span>
                    <span className="font-mono text-[11px] bg-white px-2 py-0.5 rounded border border-blue-300 text-blue-800">
                      {otpDeliveryInfo.email}
                    </span>
                  </div>
                  <p className="text-[11px] text-blue-800 leading-tight">
                    From: <strong>security@hostelvoice.edu</strong> • Subject: <em>Password Reset OTP Code for {otpDeliveryInfo.userName}</em>
                  </p>
                  <p className="text-[11px] text-blue-700">
                    Verification PIN: <strong className="font-mono text-sm text-blue-950 bg-white px-1.5 py-0.5 rounded border border-blue-300">{simulatedOtp}</strong>
                  </p>

                  {otpDeliveryInfo.realDelivery?.previewUrl && (
                    <div className="pt-1 flex items-center gap-2">
                      <a
                        href={otpDeliveryInfo.realDelivery.previewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[11px] font-bold flex items-center gap-1.5 shadow-2xs transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>📬 View Real Delivered Email Online</span>
                      </a>
                      <span className="text-[10px] text-blue-600 font-medium">
                        (Live Test Mailbox)
                      </span>
                    </div>
                  )}
                </div>

                {/* 1-Click Autofill Button */}
                <button
                  type="button"
                  onClick={() => setOtpInput(simulatedOtp)}
                  className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
                >
                  <CheckCircle2 className="w-4 h-4 text-slate-900" />
                  <span>⚡ 1-Click Auto-Fill OTP ({simulatedOtp})</span>
                </button>
              </div>
            )}

            {otpStep === 1 ? (
              <form onSubmit={handleSendOtp} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Student ID, Registered Mobile, or Official Email:
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. STU-304, +91 98765 43210, 9876543210, or rahul.s@hostel.edu"
                    value={resetIdInput}
                    onChange={(e) => setResetIdInput(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-blue-600 bg-white"
                  />
                  <span className="text-[10px] text-gray-500 mt-0.5 block">
                    Enter your Student ID (STU-304), Roll Number (2026-ENG-309), registered mobile number, or official hostel email.
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isSendingOtp}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {isSendingOtp ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Dispatching Real OTP to Gateway...</span>
                    </>
                  ) : (
                    <>
                      <Phone className="w-3.5 h-3.5" />
                      <span>Send Real OTP to Mobile & Email</span>
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyAndReset} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Enter 6-Digit OTP:
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="e.g. 582914"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.trim())}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-base font-mono tracking-widest text-center font-bold focus:ring-2 focus:ring-blue-600 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    New Password (YYYY-MM-DD Date of Birth or Custom Pass):
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 2005-04-12"
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-blue-600 bg-white"
                  />
                  <span className="text-[10px] text-gray-400 mt-0.5 block">
                    Hostel security recommends using your official Date of Birth format (YYYY-MM-DD).
                  </span>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setOtpStep(1);
                      setResetFeedback(null);
                    }}
                    className="w-1/3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2.5 rounded-xl text-xs transition-all"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="w-2/3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verify & Reset Password</span>
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1 border-t border-gray-100">
                  <span>Didn&apos;t receive SMS on your phone?</span>
                  <button
                    type="button"
                    onClick={(e) => handleSendOtp(e)}
                    className="text-blue-600 font-bold hover:underline flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Resend OTP</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
