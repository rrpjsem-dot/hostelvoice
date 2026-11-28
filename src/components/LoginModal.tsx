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
  onOpenAdmission?: () => void;
}

export function LoginModal({ onOpenCreateHostel, onOpenAdmission }: Props) {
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
        const targetEmail = res.destinationEmail || resetIdInput;
        setSimulatedOtp(deliveredOtp);
        setOtpStep(2);
        setOtpInput(deliveredOtp); // Auto-fill for testing ease
        setResetFeedback({ success: true, msg: res.message });
        setOtpDeliveryInfo({
          userName: res.userName || 'Resident / Staff',
          loginId: res.loginId || resetIdInput,
          phone: '',
          email: targetEmail,
          otp: deliveredOtp,
          realDelivery: res.realDelivery
        });

        // Trigger device chime
        playSmsChime();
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
    const targetKey = otpDeliveryInfo?.email || otpDeliveryInfo?.loginId || resetIdInput;
    const res = verifyOtpAndResetPassword(targetKey, otpInput, newPasswordInput);
    if (res.success) {
      alert(`✅ Password successfully reset!\n\nYou can now sign in using your Login ID (${otpDeliveryInfo?.loginId || targetKey}) and your new password.`);
      setLoginId(otpDeliveryInfo?.loginId || resetIdInput);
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
    <div className="min-h-screen bg-[#F5F5F7] flex flex-col justify-center items-center p-4 sm:p-6 font-apple text-[#1D1D1F]">
      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 bg-white rounded-3xl shadow-apple-modal overflow-hidden border border-[rgba(0,0,0,0.06)]">
        {/* Left Side: Brand & Quick Demo Logins (Apple Sidebar Style) */}
        <div className="bg-[#F5F5F7]/70 backdrop-blur-md border-r border-[rgba(0,0,0,0.06)] p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#007AFF] flex items-center justify-center text-white shadow-apple-sm">
                <Building2 className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <span className="text-[17px] font-bold tracking-tight text-[#1D1D1F]">HostelVoice</span>
                <span className="block text-[10px] text-[#86868B] uppercase tracking-wider font-semibold">
                  Accountability Platform
                </span>
              </div>
            </div>

            <p className="text-[13px] text-[#86868B] leading-relaxed">
              Sign in with your assigned ID. <strong className="text-[#1D1D1F]">Your password is your Date of Birth (DOB)</strong> registered by the Warden.
            </p>

            {/* Quick Demo Autofill List */}
            <div className="space-y-2 pt-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#86868B] block">
                Quick 1-Click Demo Profiles (Testing):
              </span>

              <div className="grid grid-cols-1 gap-2 text-xs">
                {users.map(u => {
                  const isFees = u.role === 'fees_incharge' || u.loginId === 'INC-FEES';
                  return (
                    <button
                      key={u.id}
                      onClick={() => handleQuickDemoFill(u.loginId, u.dateOfBirth)}
                      className={`w-full text-left p-2.5 rounded-2xl border transition-all flex items-center justify-between text-xs apple-press ${
                        isFees 
                          ? 'bg-[#34C759]/10 hover:bg-[#34C759]/15 border-[#34C759]/30' 
                          : 'bg-white hover:bg-[#FAFAFC] border-[rgba(0,0,0,0.06)] shadow-apple-sm'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <img src={u.avatar} alt={u.name} className="w-7 h-7 rounded-full object-cover border border-[rgba(0,0,0,0.06)]" />
                        <div>
                          <div className="font-semibold text-[#1D1D1F] leading-tight flex items-center gap-1.5 text-[13px]">
                            <span>{u.name}</span>
                            {isFees && <span className="bg-[#34C759] text-white font-bold text-[9px] px-1.5 py-0.2 rounded-full">FEE</span>}
                          </div>
                          <div className="text-[11px] text-[#86868B]">{u.roleTitle}</div>
                        </div>
                      </div>
                      <div className="text-right font-mono text-[10px]">
                        <span className={`px-2 py-0.5 rounded-full font-bold tabular-nums ${isFees ? 'bg-[#34C759] text-white' : 'bg-[#007AFF]/10 text-[#007AFF]'}`}>
                          {u.loginId}
                        </span>
                        <span className="block text-[#86868B] text-[10px] mt-0.5 tabular-nums">Pass: {u.dateOfBirth}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[rgba(0,0,0,0.06)] flex items-center justify-between text-[12px] text-[#86868B]">
            <span>Student-First Governance</span>
            <button
              onClick={onOpenCreateHostel}
              className="text-[#007AFF] hover:underline font-semibold flex items-center gap-1 apple-press"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Create New Hostel</span>
            </button>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="p-6 sm:p-8 flex flex-col justify-center space-y-5 bg-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#1D1D1F]">Sign In to Hostel</h2>
              <p className="text-[13px] text-[#86868B] mt-1">
                Enter your Student or Incharge ID and Date of Birth as password.
              </p>
            </div>
            <button
              type="button"
              onClick={openSettings}
              className="w-9 h-9 rounded-full bg-[#E8E8ED]/70 hover:bg-[#E8E8ED] text-[#1D1D1F] flex items-center justify-center transition-colors apple-press"
              title="Settings & System Preferences (⌘,)"
            >
              <Settings className="w-4 h-4 text-[#86868B]" strokeWidth={1.75} />
            </button>
          </div>

          {(errorMsg || loginError) && (
            <div className="p-3.5 rounded-2xl bg-[#FF3B30]/8 border border-[#FF3B30]/20 text-[#FF3B30] text-[12px] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
              <span className="font-medium">{errorMsg || loginError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold text-[#86868B] uppercase tracking-wider mb-1">
                Login ID (Student ID / Incharge ID)
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="e.g. WARDEN-01, INC-FEES, STU-101"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value.toUpperCase())}
                  className="w-full bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl px-3.5 py-2.5 text-[14px] font-mono text-[#1D1D1F] focus:ring-2 focus:ring-[#007AFF]/25 focus:bg-white focus:border-[#007AFF] transition-all tabular-nums"
                />
              </div>
              <span className="text-[11px] text-[#86868B] mt-1 block">
                Examples: WARDEN-01 (Warden), INC-FEES (Fee Head), STU-101 (Student)
              </span>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#86868B] uppercase tracking-wider mb-1">
                Password = Date of Birth (YYYY-MM-DD)
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="YYYY-MM-DD (e.g. 2005-04-12)"
                  value={dobPassword}
                  onChange={(e) => setDobPassword(e.target.value)}
                  className="w-full bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl px-3.5 py-2.5 text-[14px] font-mono text-[#1D1D1F] focus:ring-2 focus:ring-[#007AFF]/25 focus:bg-white focus:border-[#007AFF] transition-all tabular-nums"
                />
              </div>
              <div className="flex items-center justify-between mt-1.5">
                <span className="text-[11px] text-[#34C759] font-medium">
                  Rule: Password is always the registered Date of Birth.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setResetIdInput(loginId);
                    setShowForgotModal(true);
                  }}
                  className="text-[12px] font-semibold text-[#007AFF] hover:underline flex items-center gap-1 apple-press"
                >
                  <Lock className="w-3 h-3" strokeWidth={1.75} />
                  <span>Forgot Password?</span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="apple-btn-blue w-full py-3 text-[14px] font-semibold rounded-full shadow-apple-sm transition-all flex items-center justify-center gap-2 apple-press"
            >
              <LogIn className="w-4 h-4" strokeWidth={2} />
              <span>Sign In to Dashboard</span>
            </button>
          </form>

          <div className="pt-2 text-center text-[12px] text-[#86868B] space-y-2">
            {onOpenAdmission && (
              <div>
                <button
                  type="button"
                  onClick={onOpenAdmission}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#34C759]/10 hover:bg-[#34C759]/20 text-[#34C759] font-semibold text-[13px] border border-[#34C759]/20 transition-all flex items-center justify-center gap-1.5 apple-press"
                >
                  <Sparkles className="w-4 h-4 text-[#34C759]" />
                  <span>New Student? Register for Hostel Admission & Room Selection</span>
                </button>
              </div>
            )}
            <div>
              <span>Are you a Chief Warden setting up a new hostel? </span>
              <button
                onClick={onOpenCreateHostel}
                className="font-semibold text-[#007AFF] hover:underline"
              >
                Create Hostel Wizard
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password: Email Verification Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Reset Password via Email</h3>
                  <p className="text-[11px] text-gray-500">Official verification code sent from hostel email</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowForgotModal(false);
                  setResetFeedback(null);
                  setSimulatedOtp(null);
                  setOtpStep(1);
                }}
                className="text-gray-400 hover:text-gray-700 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Feedback Alert */}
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

            {otpStep === 1 ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-2xl text-xs text-blue-950 space-y-1">
                  <p className="font-semibold text-blue-900 flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-blue-600" />
                    <span>Automatic Email Verification</span>
                  </p>
                  <p className="text-[11px] text-blue-800 leading-relaxed">
                    Forgot your password? Enter your registered email address or Login ID (Warden, Incharge, or Student). The web app will automatically send an official 6-digit verification code to your email.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Registered Email Address or Login ID:
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. warden.kulkarni@hostel.edu, fees.chandra@hostel.edu, or STU-101"
                    value={resetIdInput}
                    onChange={(e) => setResetIdInput(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm font-mono focus:ring-2 focus:ring-blue-600 bg-white"
                  />
                  <div className="text-[10px] text-gray-500 mt-2 space-y-0.5 bg-gray-50 p-2.5 rounded-xl border border-gray-200">
                    <p className="font-bold text-gray-700">Official Roster Accounts:</p>
                    <p className="font-mono text-gray-600">&bull; Chief Warden: <code>warden.kulkarni@hostel.edu</code> (ID: <code>WARDEN-01</code>)</p>
                    <p className="font-mono text-gray-600">&bull; Fee Incharge: <code>fees.chandra@hostel.edu</code> (ID: <code>INC-FEES</code>)</p>
                    <p className="font-mono text-gray-600">&bull; Mess Incharge: <code>mess.patil@hostel.edu</code> (ID: <code>INC-MESS</code>)</p>
                    <p className="font-mono text-gray-600">&bull; Students: Enter your registered student email ID or Student ID</p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSendingOtp}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {isSendingOtp ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Sending Verification Code to Email...</span>
                    </>
                  ) : (
                    <>
                      <Mail className="w-3.5 h-3.5" />
                      <span>Send 6-Digit Code to My Email</span>
                    </>
                  )}
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                {/* Email Delivery Card */}
                {otpDeliveryInfo && (
                  <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-2xl text-xs text-blue-950 space-y-2">
                    <div className="flex items-center justify-between font-bold text-blue-900">
                      <span className="flex items-center gap-1.5">
                        <Mail className="w-4 h-4 text-blue-600" />
                        <span>Email Sent Successfully!</span>
                      </span>
                      <span className="font-mono text-xs bg-white px-2.5 py-0.5 rounded-lg border border-blue-300 text-blue-900 font-bold">
                        {otpDeliveryInfo.email}
                      </span>
                    </div>

                    <p className="text-[11px] text-blue-800 leading-snug">
                      We sent a 6-digit verification code from <strong>security@hostelvoice.edu</strong> with subject <em>&ldquo;Your HostelVoice Password Reset Code&rdquo;</em>.
                    </p>

                    {otpDeliveryInfo.realDelivery?.previewUrl && (
                      <div className="pt-1">
                        <a
                          href={otpDeliveryInfo.realDelivery.previewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>📬 View Delivered Email in Browser (Live Test Inbox)</span>
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {/* Instant Helper Badge */}
                {simulatedOtp && (
                  <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-amber-900 block">Verification Code:</span>
                      <span className="font-mono text-base font-extrabold text-amber-950 tracking-widest">{simulatedOtp}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpInput(simulatedOtp);
                        navigator.clipboard.writeText(simulatedOtp);
                        setCopiedOtp(true);
                        setTimeout(() => setCopiedOtp(false), 2000);
                      }}
                      className="px-2.5 py-1 bg-amber-200 hover:bg-amber-300 text-amber-950 rounded-lg text-[11px] font-bold transition-all"
                    >
                      {copiedOtp ? 'Copied & Filled!' : 'Auto-Fill Code'}
                    </button>
                  </div>
                )}

                {/* Form to Enter Code & Reset Password */}
                <form onSubmit={handleVerifyAndReset} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Enter 6-Digit Code from Email:
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder="• • • • • •"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.trim())}
                      className="w-full border border-gray-300 rounded-xl px-3 py-2 text-lg font-mono tracking-widest text-center font-bold focus:ring-2 focus:ring-blue-600 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Create New Password:
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 1985-05-20 or MySecurePass123"
                      value={newPasswordInput}
                      onChange={(e) => setNewPasswordInput(e.target.value)}
                      className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-blue-600 bg-white"
                    />
                    <span className="text-[10px] text-gray-400 mt-0.5 block">
                      Minimum 4 characters. You can use your Date of Birth or a custom password.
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
                      <span>Verify Code & Reset Password</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1 border-t border-gray-100">
                    <span>Didn&apos;t receive the email?</span>
                    <button
                      type="button"
                      onClick={(e) => handleSendOtp(e)}
                      className="text-blue-600 font-bold hover:underline flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Resend Email</span>
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
