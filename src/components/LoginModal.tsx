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

  const [loginId, setLoginId] = useState('WARDEN-01');
  const [dobPassword, setDobPassword] = useState('1970-05-15');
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
        setOtpInput(deliveredOtp); // Auto-fill immediately so user is never stuck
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
          'HostelVoice Security OTP',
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
                  placeholder="e.g. WARDEN-01, INC-FEES, STU-101"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value.toUpperCase())}
                  className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm font-mono focus:ring-2 focus:ring-blue-600 bg-white"
                />
              </div>
              <span className="text-[10px] text-gray-400 mt-0.5 block">
                Examples: WARDEN-01 (Chief Warden), INC-FEES (Fee Incharge), STU-101 (Student)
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
              <div className="space-y-3">
                {/* 1. Golden Attention Banner with the OTP */}
                <div className="bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-400 text-slate-950 p-4 rounded-2xl shadow-lg border-2 border-amber-600 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🔑</span>
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-950 block">Your Verification OTP:</span>
                        <span className="font-mono text-3xl font-black text-slate-950 tracking-widest select-all">{simulatedOtp}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setOtpInput(simulatedOtp);
                          navigator.clipboard.writeText(simulatedOtp);
                          setCopiedOtp(true);
                          setTimeout(() => setCopiedOtp(false), 2000);
                        }}
                        className="bg-slate-950 hover:bg-slate-900 text-amber-300 font-extrabold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 shadow-md transition-all active:scale-95"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{copiedOtp ? 'Copied & Auto-Filled!' : 'Copy & Auto-Fill'}</span>
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-amber-950 font-medium">
                    ⚡ Auto-filled in the input box below. Use this OTP to immediately reset your password.
                  </p>
                </div>

                {/* 2. Instant WhatsApp Direct Dispatch */}
                <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-2xl text-xs text-emerald-950 space-y-2 shadow-xs">
                  <div className="flex items-center justify-between font-bold text-emerald-900">
                    <span className="flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-emerald-600" />
                      <span>WhatsApp Instant Delivery:</span>
                    </span>
                    <span className="font-mono text-xs bg-white px-2.5 py-0.5 rounded-lg border border-emerald-300 text-emerald-900 font-bold">
                      {otpDeliveryInfo.phone}
                    </span>
                  </div>

                  <p className="text-xs text-emerald-900 leading-snug">
                    Want this OTP on your phone right now? Click below to open WhatsApp with the message ready:
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`https://api.whatsapp.com/send?phone=${otpDeliveryInfo.phone.replace(/[^0-9]/g, '').length === 10 ? '91' + otpDeliveryInfo.phone.replace(/[^0-9]/g, '') : otpDeliveryInfo.phone.replace(/[^0-9]/g, '')}&text=${encodeURIComponent(`HostelVoice Security OTP is ${simulatedOtp} for ${otpDeliveryInfo.userName}. Valid for 10 mins.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>💬 Open WhatsApp to Send to Phone</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>

                    <a
                      href={`sms:${otpDeliveryInfo.phone.replace(/[^0-9]/g, '')}?body=${encodeURIComponent(`HostelVoice OTP is ${simulatedOtp}. Valid for 10 mins.`)}`}
                      className="px-3 py-2 bg-white hover:bg-gray-100 border border-gray-300 rounded-xl text-xs font-semibold text-gray-700 flex items-center gap-1.5 shadow-2xs transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Open SMS App</span>
                    </a>
                  </div>
                </div>

                {/* 3. Email Dispatch Card */}
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl text-xs text-blue-950 space-y-1.5">
                  <div className="flex items-center justify-between font-bold text-blue-900">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-blue-700" />
                      <span>Real Email Dispatch:</span>
                    </span>
                    <span className="font-mono text-[11px] bg-white px-2 py-0.5 rounded border border-blue-300 text-blue-800">
                      {otpDeliveryInfo.email}
                    </span>
                  </div>
                  <p className="text-[11px] text-blue-800 leading-tight">
                    From: <strong>security@hostelvoice.edu</strong> &bull; Subject: <em>Password Reset OTP Code for {otpDeliveryInfo.userName}</em>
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
                        <span>📬 View Real Delivered Email Online (Live Test Inbox)</span>
                      </a>
                    </div>
                  )}
                </div>

                {/* 4. Telecom Carrier Notice */}
                <div className="p-2.5 bg-slate-50 border border-gray-200 rounded-xl text-[11px] text-gray-600 flex items-start justify-between gap-2">
                  <div>
                    <span className="font-bold text-gray-700 block">📡 Carrier Cellular SMS Notice:</span>
                    <span>Direct cellular SMS over telecom towers requires connecting your SMS gateway (Twilio / Fast2SMS API key).</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForgotModal(false);
                      openSettings();
                    }}
                    className="text-blue-700 hover:underline font-bold text-[11px] shrink-0 flex items-center gap-1"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>Setup Gateway</span>
                  </button>
                </div>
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
                    placeholder="e.g. WARDEN-01, INC-FEES, STU-101, +91 98765 00000, or student@hostel.edu"
                    value={resetIdInput}
                    onChange={(e) => setResetIdInput(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-blue-600 bg-white"
                  />
                  <span className="text-[10px] text-gray-500 mt-0.5 block">
                    Enter your Login ID (WARDEN-01, INC-FEES, STU-101), registered mobile number, or email.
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
