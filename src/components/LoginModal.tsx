'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  LogIn, 
  AlertCircle, 
  CheckCircle2, 
  X, 
  Lock, 
  Eye, 
  EyeOff, 
  Info, 
  FileText, 
  Mail, 
  ChevronDown,
  UserCheck,
  Building2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ArrowRight
} from 'lucide-react';
import { playSmsChime } from '@/lib/smsAudio';

interface Props {
  onOpenCreateHostel: () => void;
  onOpenAdmission?: () => void;
}

export function LoginModal({ onOpenCreateHostel, onOpenAdmission }: Props) {
  const { 
    login, 
    loginError, 
    users, 
    hostel, 
    availableHostels,
    switchHostel,
    requestPasswordResetOtp, 
    verifyOtpAndResetPassword 
  } = useApp();

  const [username, setUsername] = useState('1MV24CS119');
  const [password, setPassword] = useState('2006-02-14');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showDemoProfiles, setShowDemoProfiles] = useState(false);

  // Full-Screen Carousel State (Respects Warden deletions & custom slider edits)
  const defaultSliderImages = [
    '/collegiate_campus_quad.jpg',
    '/sirmvit_campus_hero.jpg',
    '/sirmvit_building.jpg',
    'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1920&q=80'
  ];

  const sliderImages = Array.isArray(hostel.campusSliderImages)
    ? Array.from(new Set(hostel.campusSliderImages.filter(img => img && img !== '/campus_reference_bg2.jpg')))
    : defaultSliderImages;

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (sliderImages.length === 0) {
      if (currentSlide !== 0) setCurrentSlide(0);
    } else if (currentSlide >= sliderImages.length) {
      setCurrentSlide(0);
    }
  }, [sliderImages.length, currentSlide]);

  // Auto-slide effect every 4.5 seconds
  useEffect(() => {
    if (!isPlaying || sliderImages.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % sliderImages.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isPlaying, sliderImages.length]);

  // Forgot Password / OTP State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetIdInput, setResetIdInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [otpStep, setOtpStep] = useState<1 | 2>(1);
  const [simulatedOtp, setSimulatedOtp] = useState<string | null>(null);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [resetFeedback, setResetFeedback] = useState<{ success: boolean; msg: string } | null>(null);
  const [otpDeliveryInfo, setOtpDeliveryInfo] = useState<{
    userName: string;
    loginId: string;
    email: string;
    otp: string;
    realDelivery?: any;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const success = login(username, password);
    if (!success) {
      setErrorMsg(loginError || 'Invalid credentials. Password is registered Date of Birth (YYYY-MM-DD).');
    }
  };

  const handleQuickDemoFill = (id: string, dob: string) => {
    setUsername(id);
    setPassword(dob);
    setErrorMsg(null);
    login(id, dob);
  };

  // OTP handlers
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
        setOtpInput(deliveredOtp);
        setResetFeedback({ success: true, msg: res.message });
        setOtpDeliveryInfo({
          userName: res.userName || 'Resident / Staff',
          loginId: res.loginId || resetIdInput,
          email: targetEmail,
          otp: deliveredOtp,
          realDelivery: res.realDelivery
        });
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
      setUsername(otpDeliveryInfo?.loginId || resetIdInput);
      setPassword(newPasswordInput);
      setShowForgotModal(false);
      setOtpStep(1);
      setResetIdInput('');
    } else {
      setResetFeedback({ success: false, msg: res.message });
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 font-sans select-none">

      {/* ======================================================= */}
      {/* TOP HEADER: INSTITUTIONAL BRANDING & CORNER ACTIONS    */}
      {/* ======================================================= */}
      <header className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 sm:px-6 py-4 pointer-events-none">
        {/* Left: Institution Logo / Name */}
        <div className="flex items-center gap-3 bg-white/50 hover:bg-white/70 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/40 shadow-sm pointer-events-auto transition-all">
          <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
            HV
          </div>
          <div>
            <div className="text-xs font-bold text-gray-900 tracking-tight leading-tight">
              {hostel.name || 'Campus Hostel Portal'}
            </div>
            <div className="text-[10px] text-gray-700 font-medium">
              {hostel.campus || hostel.address || 'Autonomous Smart Campus'}
            </div>
          </div>
        </div>

        {/* Right: Multi-Hostel Selector & Create New Hostel Button */}
        <div className="flex items-center gap-2.5 pointer-events-auto">
          {availableHostels && availableHostels.length > 1 && (
            <div className="flex items-center bg-white/60 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-white/40 shadow-xs">
              <label htmlFor="hostel-selector-corner" className="text-[11px] font-semibold text-gray-700 mr-2 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-blue-600" />
                <span className="hidden sm:inline">Hostel:</span>
              </label>
              <select
                id="hostel-selector-corner"
                value={hostel.id}
                onChange={(e) => switchHostel(e.target.value)}
                aria-label="Select hostel"
                className="bg-transparent text-xs font-bold text-gray-900 focus:outline-none cursor-pointer pr-1"
              >
                {availableHostels.map((h) => (
                  <option key={h.id} value={h.id} className="bg-white text-gray-900 font-medium">
                    {h.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Sleek Corner "Create New Hostel" Button */}
          <button
            type="button"
            onClick={onOpenCreateHostel}
            className="group flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-3.5 py-2 rounded-2xl shadow-lg shadow-blue-600/25 border border-white/20 backdrop-blur-md text-xs font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            title="Create New Hostel (Warden Authentication Required)"
          >
            <Building2 className="w-4 h-4 text-blue-100 group-hover:rotate-6 transition-transform" />
            <span>Create New Hostel</span>
            <span className="hidden md:inline-block bg-white/20 text-[10px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider">
              Warden
            </span>
          </button>
        </div>
      </header>

      {/* ======================================================= */}
      {/* FULL-SCREEN BACKGROUND PHOTO SLIDER                      */}
      {/* ======================================================= */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
        {sliderImages.map((imgUrl, idx) => {
          const isActive = idx === currentSlide;
          return (
            <div
              key={imgUrl + idx}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none z-0'
              }`}
            >
              <img
                src={imgUrl}
                alt={`Campus ${idx + 1}`}
                className={`w-full h-full object-cover object-center transition-transform duration-[6000ms] ease-out ${
                  isActive ? 'scale-105' : 'scale-100'
                }`}
              />
            </div>
          );
        })}

        {/* Very subtle overlay to keep sunny collegiate lawn vibrant */}
        <div className="absolute inset-0 bg-black/15 z-15 pointer-events-none" />
      </div>

      {/* ======================================================= */}
      {/* FLOATING SLIDER CONTROLS (Z-40 Clickable Navigation)    */}
      {/* ======================================================= */}
      {sliderImages.length > 0 && (
      <>
      {/* Left Nav Arrow */}
      <button
        type="button"
        onClick={() => setCurrentSlide(prev => (prev - 1 + sliderImages.length) % sliderImages.length)}
        className="hidden md:flex fixed left-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 items-center justify-center rounded-full bg-black/35 hover:bg-black/60 backdrop-blur-md text-white/90 hover:text-white border border-white/20 shadow-lg transition-all cursor-pointer hover:scale-105 active:scale-95"
        title="Previous Photo"
        aria-label="Previous Photo"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {/* Right Nav Arrow */}
      <button
        type="button"
        onClick={() => setCurrentSlide(prev => (prev + 1) % sliderImages.length)}
        className="hidden md:flex fixed right-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 items-center justify-center rounded-full bg-black/35 hover:bg-black/60 backdrop-blur-md text-white/90 hover:text-white border border-white/20 shadow-lg transition-all cursor-pointer hover:scale-105 active:scale-95"
        title="Next Photo"
        aria-label="Next Photo"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Bottom: Slide Controls */}
      <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2 bg-black/45 hover:bg-black/65 backdrop-blur-md px-3.5 py-2 rounded-full border border-white/20 shadow-xl transition-all pointer-events-auto">
        <button
          type="button"
          onClick={() => setCurrentSlide(prev => (prev - 1 + sliderImages.length) % sliderImages.length)}
          className="p-1 text-white/80 hover:text-white hover:scale-110 transition-all cursor-pointer"
          title="Previous Photo"
          aria-label="Previous Photo"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1.5 px-1.5">
          {sliderImages.map((_, dotIdx) => (
            <button
              key={dotIdx}
              type="button"
              onClick={() => setCurrentSlide(dotIdx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                dotIdx === currentSlide ? 'w-5 bg-blue-500 shadow-xs' : 'w-2 bg-white/40 hover:bg-white/80'
              }`}
              title={`Go to photo ${dotIdx + 1}`}
              aria-label={`Photo ${dotIdx + 1}`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setCurrentSlide(prev => (prev + 1) % sliderImages.length)}
          className="p-1 text-white/80 hover:text-white hover:scale-110 transition-all cursor-pointer"
          title="Next Photo"
          aria-label="Next Photo"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setIsPlaying(!isPlaying)}
          className="p-1 text-white/80 hover:text-white hover:scale-110 transition-all border-l border-white/20 pl-2 ml-1 cursor-pointer"
          title={isPlaying ? "Pause Slideshow" : "Resume Slideshow"}
          aria-label={isPlaying ? "Pause Slideshow" : "Resume Slideshow"}
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Play className="w-3.5 h-3.5 text-white" />
          )}
        </button>
      </div>
      </>
      )}

      {/* ======================================================= */}
      {/* CENTERED FROSTED-GLASS LOGIN CARD (Inspired by Reference) */}
      {/* ======================================================= */}
      <div className="fixed inset-0 z-30 flex items-center justify-center p-4 overflow-y-auto pointer-events-none">
        <div className="relative w-full max-w-[420px] pointer-events-auto">

          {/* The Card — exact look from reference: frosted glass, rounded-3xl, shadow-2xl */}
          <div
            className="rounded-[28px] overflow-hidden shadow-2xl transition-all"
            style={{
              background: 'rgba(255, 255, 255, 0.22)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1.5px solid rgba(255, 255, 255, 0.4)',
              boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.25), inset 0 1px 1px rgba(255, 255, 255, 0.3)',
            }}
          >
            <div className="p-8 sm:p-9 space-y-6">

              {/* Header: Left aligned */}
              <div>
                <h1 className="text-[26px] sm:text-[28px] font-semibold text-gray-900 tracking-tight">
                  Student &amp; Staff Login
                </h1>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">

                {/* Username */}
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-2">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="USN or Staff ID"
                    value={username}
                    onChange={e => setUsername(e.target.value.toUpperCase())}
                    className="w-full rounded-xl px-4 py-3.5 text-sm font-medium text-gray-900 placeholder-gray-500/70 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all"
                    style={{
                      background: 'rgba(255, 255, 255, 0.22)',
                      backdropFilter: 'blur(8px)',
                      WebkitBackdropFilter: 'blur(8px)',
                      border: '1.5px solid rgba(255, 255, 255, 0.35)',
                    }}
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Password (DOB: YYYY-MM-DD)"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full rounded-xl px-4 py-3.5 pr-11 text-sm font-medium text-gray-900 placeholder-gray-500/70 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all"
                      style={{
                        background: 'rgba(255, 255, 255, 0.22)',
                        backdropFilter: 'blur(8px)',
                        WebkitBackdropFilter: 'blur(8px)',
                        border: '1.5px solid rgba(255, 255, 255, 0.35)',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800 transition-colors p-1 cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Error */}
                {(errorMsg || loginError) && (
                  <div className="p-3 rounded-xl bg-red-500/20 border border-red-400/40 text-red-900 text-xs flex items-start gap-2 font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
                    <span>{errorMsg || loginError}</span>
                  </div>
                )}

                {/* Sign In Button */}
                <button
                  type="submit"
                  className="w-full bg-[#1D6CE5] hover:bg-[#185dc4] active:scale-[0.99] text-white font-medium text-base py-3.5 px-4 rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center cursor-pointer"
                >
                  Sign In
                </button>
              </form>

              {/* Subtle Secondary Actions */}
              <div className="pt-2 border-t border-white/20 flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setResetIdInput(username);
                      setShowForgotModal(true);
                    }}
                    className="text-gray-700 hover:text-blue-800 font-medium hover:underline transition-colors cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                  <button
                    type="button"
                    onClick={onOpenAdmission}
                    className="text-gray-700 hover:text-blue-800 font-medium hover:underline transition-colors cursor-pointer"
                  >
                    Online Admission →
                  </button>
                </div>

                {/* Quick Demo Profiles (Subtle Collapsible Pill) */}
                <div className="rounded-xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.3)' }}>
                  <button
                    type="button"
                    onClick={() => setShowDemoProfiles(!showDemoProfiles)}
                    className="w-full px-3 py-1.5 flex items-center justify-between text-gray-700 hover:text-gray-900 font-medium text-[11px] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-blue-700" />
                      Quick Demo Profiles
                    </span>
                    <ChevronDown className={`w-3.5 h-3.5 text-gray-600 transition-transform ${showDemoProfiles ? 'rotate-180' : ''}`} />
                  </button>

                  {showDemoProfiles && (
                    <div className="p-2 space-y-1 bg-white/95 backdrop-blur-md border-t border-white/40 max-h-36 overflow-y-auto">
                      {users.map(u => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => handleQuickDemoFill(u.loginId, u.dateOfBirth)}
                          className="w-full text-left p-1.5 rounded hover:bg-slate-100 flex items-center justify-between text-[11px] transition-colors cursor-pointer"
                        >
                          <div>
                            <span className="font-semibold text-slate-900">{u.name}</span>
                            <span className="block text-[10px] text-slate-500">{u.roleTitle}</span>
                          </div>
                          <span className="font-mono text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-bold">
                            {u.loginId}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* ======================================================= */}
      {/* FORGOT PASSWORD MODAL                                     */}
      {/* ======================================================= */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-sm">Reset Account Password</h3>
              </div>
              <button
                onClick={() => {
                  setShowForgotModal(false);
                  setOtpStep(1);
                  setResetFeedback(null);
                }}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {otpStep === 1 ? (
              <form onSubmit={handleSendOtp} className="space-y-3 text-xs">
                <p className="text-slate-600 leading-relaxed">
                  Enter your registered <strong>USN</strong> or <strong>Staff Login ID</strong> to receive a secure OTP code.
                </p>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Login ID / USN:</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 1MV24CS119, WARDEN001"
                    value={resetIdInput}
                    onChange={e => setResetIdInput(e.target.value.toUpperCase())}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm uppercase"
                  />
                </div>

                {resetFeedback && (
                  <div className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                    resetFeedback.success ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
                  }`}>
                    {resetFeedback.success ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-red-600" />}
                    <span>{resetFeedback.msg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSendingOtp}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2.5 rounded-xl shadow-xs transition-colors"
                >
                  {isSendingOtp ? 'Sending OTP Code...' : 'Send Verification OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyAndReset} className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-blue-600" />
                    <span>OTP Sent to {otpDeliveryInfo?.userName}</span>
                  </p>
                  <p className="text-[11px] text-blue-700 font-mono">
                    Sent to: {otpDeliveryInfo?.email}
                  </p>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">6-Digit OTP:</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="e.g. 582914"
                    value={otpInput}
                    onChange={e => setOtpInput(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono text-center tracking-widest text-lg font-bold"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">New Password (or YYYY-MM-DD):</label>
                  <input
                    type="password"
                    required
                    placeholder="Enter new password"
                    value={newPasswordInput}
                    onChange={e => setNewPasswordInput(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm"
                  />
                </div>

                {resetFeedback && (
                  <div className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                    resetFeedback.success ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
                  }`}>
                    {resetFeedback.success ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-red-600" />}
                    <span>{resetFeedback.msg}</span>
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setOtpStep(1)}
                    className="w-1/3 border border-slate-200 text-slate-600 py-2.5 rounded-xl font-semibold hover:bg-slate-50"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="w-2/3 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl shadow-xs"
                  >
                    Set New Password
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
