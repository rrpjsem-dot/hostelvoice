'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { getStartingAlphabet, getAlphabetBadgeColor } from '@/lib/avatar';
import { 
  Settings as SettingsIcon,
  X,
  User,
  Key,
  Shield,
  Palette,
  Maximize2,
  Minimize2,
  Type,
  MapPin,
  Camera,
  Bell,
  Volume2,
  VolumeX,
  Keyboard,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Mail,
  Phone,
  Building2,
  Printer,
  Compass,
  Video,
  Eye,
  EyeOff,
  Copy,
  MessageSquare,
  Send,
  RefreshCw,
  Radio,
  ExternalLink,
  Server,
  Globe,
  Sparkles,
  Zap
} from 'lucide-react';
import { AppPreferences } from '@/types';
import { playSmsChime, triggerDeviceNotification } from '@/lib/smsAudio';
import { normalizeRole } from '@/lib/rbac';

type SettingsTab = 'account' | 'appearance' | 'permissions' | 'alerts' | 'gateway' | 'ai' | 'shortcuts' | 'system';

export function SettingsModal() {
  const { 
    isSettingsOpen, 
    closeSettings, 
    currentUser, 
    updateUserProfile, 
    appPreferences, 
    updateAppPreferences, 
    resetToDefaults, 
    hostel, 
    rooms, 
    users,
    requestPasswordResetOtp,
    gatewayConfig,
    updateGatewayConfig,
    updateHostelCommunicationSettings
  } = useApp();

  const [activeTab, setActiveTab] = useState<SettingsTab>('account');
  const isWardenUser = !!currentUser && normalizeRole(currentUser.role, currentUser.loginId) === 'WARDEN';
  const [commWhatsapp, setCommWhatsapp] = useState(hostel.officialWhatsappNumber || '+91 98450 56210');
  const [commEmail, setCommEmail] = useState(hostel.officialEmail || 'office@hostelvoice.edu');
  const [commSaving, setCommSaving] = useState(false);
  const [commFeedback, setCommFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Account Tab State
  const [editName, setEditName] = useState(currentUser.name || '');
  const [editPhone, setEditPhone] = useState(currentUser.phone || '');
  const [editEmail, setEditEmail] = useState(currentUser.email || '');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Mobile Verification & Test OTP State
  const [testOtp, setTestOtp] = useState<string | null>(null);
  const [testOtpInput, setTestOtpInput] = useState('');
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [otpSentFeedback, setOtpSentFeedback] = useState<string | null>(null);
  const [copiedSettingOtp, setCopiedSettingOtp] = useState(false);
  const [isSendingTestOtp, setIsSendingTestOtp] = useState(false);
  const [lastRealDelivery, setLastRealDelivery] = useState<any>(null);

  // Gateway Settings State
  const [smtpHost, setSmtpHost] = useState(gatewayConfig?.smtpHost || '');
  const [smtpPort, setSmtpPort] = useState<number>(gatewayConfig?.smtpPort || 587);
  const [smtpUser, setSmtpUser] = useState(gatewayConfig?.smtpUser || '');
  const [smtpPass, setSmtpPass] = useState(gatewayConfig?.smtpPass || '');
  const [fromEmail, setFromEmail] = useState(gatewayConfig?.fromEmail || '');
  const [resendApiKey, setResendApiKey] = useState(gatewayConfig?.resendApiKey || '');
  const [fast2smsApiKey, setFast2smsApiKey] = useState(gatewayConfig?.fast2smsApiKey || '');
  const [twilioSid, setTwilioSid] = useState(gatewayConfig?.twilioSid || '');
  const [twilioAuthToken, setTwilioAuthToken] = useState(gatewayConfig?.twilioAuthToken || '');
  const [twilioFromNumber, setTwilioFromNumber] = useState(gatewayConfig?.twilioFromNumber || '');
  const [customSmsWebhookUrl, setCustomSmsWebhookUrl] = useState(gatewayConfig?.customSmsWebhookUrl || '');
  const [gatewaySavedMsg, setGatewaySavedMsg] = useState<string | null>(null);

  // AI Settings State
  const [geminiApiKey, setGeminiApiKey] = useState(gatewayConfig?.geminiApiKey || '');
  const [aiModel, setAiModel] = useState(gatewayConfig?.aiModel || 'gemini-1.5-flash');
  const [aiTone, setAiTone] = useState<'professional' | 'strict_warden' | 'helpful_guide' | 'empathetic'>(gatewayConfig?.aiTone || 'professional');
  const [aiTestPrompt, setAiTestPrompt] = useState('Suggest 3 healthy breakfast ideas for hostel mess');
  const [aiTestResult, setAiTestResult] = useState<string | null>(null);
  const [isTestingAi, setIsTestingAi] = useState(false);
  const [aiSavedMsg, setAiSavedMsg] = useState<string | null>(null);

  // Camera Test State
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Fullscreen State
  const [isFullscreen, setIsFullscreen] = useState(false);

  const stopCameraTest = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  // Sync state with currentUser whenever modal opens
  useEffect(() => {
    if (isSettingsOpen) {
      setEditName(currentUser.name || '');
      setEditPhone(currentUser.phone || '');
      setEditEmail(currentUser.email || '');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordError(null);
      setSaveSuccessMsg(null);
      setCameraError(null);
      setCapturedPhoto(null);

      // Gateway sync
      if (gatewayConfig) {
        setSmtpHost(gatewayConfig.smtpHost || '');
        setSmtpPort(gatewayConfig.smtpPort || 587);
        setSmtpUser(gatewayConfig.smtpUser || '');
        setSmtpPass(gatewayConfig.smtpPass || '');
        setFromEmail(gatewayConfig.fromEmail || '');
        setResendApiKey(gatewayConfig.resendApiKey || '');
        setFast2smsApiKey(gatewayConfig.fast2smsApiKey || '');
        setTwilioSid(gatewayConfig.twilioSid || '');
        setTwilioAuthToken(gatewayConfig.twilioAuthToken || '');
        setTwilioFromNumber(gatewayConfig.twilioFromNumber || '');
        setCustomSmsWebhookUrl(gatewayConfig.customSmsWebhookUrl || '');
        setGeminiApiKey(gatewayConfig.geminiApiKey || '');
        setAiModel(gatewayConfig.aiModel || 'gemini-1.5-flash');
        setAiTone(gatewayConfig.aiTone || 'professional');
      }
    } else {
      stopCameraTest();
    }
    return () => {
      stopCameraTest();
    };
  }, [isSettingsOpen, currentUser, gatewayConfig]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFs = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFs);
    return () => document.removeEventListener('fullscreenchange', handleFs);
  }, []);

  // Keyboard shortcut listener for closing
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSettingsOpen) {
        closeSettings();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSettingsOpen, closeSettings]);

  if (!isSettingsOpen) return null;

  // Save Account Profile
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);

    const updates: any = {
      name: editName.trim() || currentUser.name,
      phone: editPhone.trim() || currentUser.phone,
      email: editEmail.trim() || currentUser.email
    };

    // If changing password
    if (newPassword || oldPassword) {
      if (oldPassword !== currentUser.dateOfBirth) {
        setPasswordError('Current Password / Date of Birth is incorrect.');
        return;
      }
      if (newPassword.length < 4) {
        setPasswordError('New password must be at least 4 characters long.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setPasswordError('New password confirmation does not match.');
        return;
      }
      updates.dateOfBirth = newPassword;
    }

    updateUserProfile(currentUser.id, updates);
    setSaveSuccessMsg('Profile and credentials updated successfully!');
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setSaveSuccessMsg(null), 3500);
  };

  // Email & Account Verification Dispatch
  const handleSendTestOtp = async () => {
    const target = editEmail.trim() || editPhone.trim() || currentUser.email;
    if (!target) {
      alert('Please enter a registered email address to receive the verification code.');
      return;
    }
    if (editEmail.trim()) {
      updateUserProfile(currentUser.id, { email: editEmail.trim() });
    }
    setIsSendingTestOtp(true);
    setOtpSentFeedback(null);
    try {
      const res = await requestPasswordResetOtp(target);
      if (res.success && res.otp) {
        setTestOtp(res.otp);
        setTestOtpInput(res.otp);
        setLastRealDelivery(res.realDelivery || null);
        setOtpSentFeedback(`Verification code dispatched to ${res.destinationEmail || target}! Check your inbox.`);
        playSmsChime();
        triggerDeviceNotification(
          'HostelVoice Email Verification',
          `Your verification code is ${res.otp}. Dispatched to ${res.destinationEmail || target}.`
        );
      } else {
        setOtpSentFeedback(res.message);
      }
    } catch (err: any) {
      setOtpSentFeedback(`Failed to dispatch verification email: ${err.message || 'Network error'}`);
    } finally {
      setIsSendingTestOtp(false);
    }
  };

  const handleSaveGateway = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    updateGatewayConfig({
      smtpHost: smtpHost.trim(),
      smtpPort: Number(smtpPort) || 587,
      smtpUser: smtpUser.trim(),
      smtpPass: smtpPass.trim(),
      fromEmail: fromEmail.trim(),
      resendApiKey: resendApiKey.trim(),
      fast2smsApiKey: fast2smsApiKey.trim(),
      twilioSid: twilioSid.trim(),
      twilioAuthToken: twilioAuthToken.trim(),
      twilioFromNumber: twilioFromNumber.trim(),
      customSmsWebhookUrl: customSmsWebhookUrl.trim(),
    });
    setGatewaySavedMsg('Gateway credentials saved successfully! Live OTPs will route through these providers.');
    setTimeout(() => setGatewaySavedMsg(null), 4000);
  };

  const handleAutofillGmail = () => {
    setSmtpHost('smtp.gmail.com');
    setSmtpPort(587);
    if (!smtpUser && editEmail) {
      setSmtpUser(editEmail);
    }
    if (!fromEmail && editEmail) {
      setFromEmail(`"Hostel Administration" <${editEmail}>`);
    }
  };

  const handleVerifyTestOtp = () => {
    if (!testOtp) return;
    if (testOtpInput.trim() === testOtp.trim()) {
      setPhoneVerified(true);
      setOtpSentFeedback(`Mobile number ${editPhone.trim()} verified & officially linked to ${currentUser.name}!`);
      updateUserProfile(currentUser.id, { phone: editPhone.trim() });
    } else {
      alert('Invalid OTP code. Please enter the 6-digit code shown in the dispatch card.');
    }
  };

  // Camera Hardware Test Handlers
  const startCameraTest = async () => {
    setCameraError(null);
    setCapturedPhoto(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Camera API is not supported in this browser environment.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480, facingMode: 'user' } 
      });
      streamRef.current = stream;
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.error('Camera test error:', err);
      setCameraError(err.message || 'Unable to access camera. Please ensure permissions are granted.');
    }
  };

  const snapTestPhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        setCapturedPhoto(canvas.toDataURL('image/jpeg', 0.85));
        stopCameraTest();
      }
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const playPreviewChime = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    } catch (e) {
      console.warn('AudioContext preview not allowed before user gesture', e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200 no-print font-apple">
      <div 
        className="bg-white rounded-3xl max-w-3xl w-full shadow-apple-modal border border-[rgba(0,0,0,0.08)] overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-heading"
      >
        {/* Header (Apple System Settings Style) */}
        <div className="px-5 py-3.5 border-b border-[rgba(0,0,0,0.06)] flex items-center justify-between bg-white/80 backdrop-blur-md text-[#1D1D1F]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#007AFF] flex items-center justify-center text-white shadow-apple-sm">
              <SettingsIcon className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div>
              <h2 id="settings-heading" className="text-[15px] font-semibold text-[#1D1D1F] flex items-center gap-2 tracking-tight">
                HostelVoice Settings
                <span className="text-[10px] font-mono font-medium bg-[#E8E8ED] text-[#1D1D1F] px-2 py-0.5 rounded-full tabular-nums">
                  {hostel.code}
                </span>
              </h2>
              <p className="text-[11px] text-[#86868B]">
                Personal preferences, permissions, and system controls
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <kbd className="hidden sm:inline bg-[#E8E8ED] text-[#86868B] text-[10px] px-2 py-0.5 rounded-md font-mono border border-[rgba(0,0,0,0.06)]">
              ESC
            </kbd>
            <button
              type="button"
              onClick={closeSettings}
              className="w-7 h-7 rounded-full hover:bg-[#E8E8ED] text-[#86868B] hover:text-[#1D1D1F] flex items-center justify-center transition-colors apple-press"
              title="Close Settings (Escape)"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Tab Navigation Pill Bar (Apple Segmented Style) */}
        <div className="bg-[#E8E8ED]/70 backdrop-blur-md border-b border-[rgba(0,0,0,0.06)] px-3 py-1.5 flex items-center gap-1 overflow-x-auto text-xs scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('account')}
            className={`px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 transition-all whitespace-nowrap text-[12px] apple-press ${
              activeTab === 'account'
                ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm'
                : 'text-[#86868B] hover:bg-white/40 hover:text-[#1D1D1F]'
            }`}
          >
            <User className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} />
            <span>Profile & Account</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('appearance')}
            className={`px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 transition-all whitespace-nowrap text-[12px] apple-press ${
              activeTab === 'appearance'
                ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm'
                : 'text-[#86868B] hover:bg-white/40 hover:text-[#1D1D1F]'
            }`}
          >
            <Palette className="w-3.5 h-3.5 text-[#AF52DE]" strokeWidth={1.75} />
            <span>Display & Zoom</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('permissions')}
            className={`px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 transition-all whitespace-nowrap text-[12px] apple-press ${
              activeTab === 'permissions'
                ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm'
                : 'text-[#86868B] hover:bg-white/40 hover:text-[#1D1D1F]'
            }`}
          >
            <Camera className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} />
            <span>Permissions & GPS</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('alerts')}
            className={`px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 transition-all whitespace-nowrap text-[12px] apple-press ${
              activeTab === 'alerts'
                ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm'
                : 'text-[#86868B] hover:bg-white/40 hover:text-[#1D1D1F]'
            }`}
          >
            <Bell className="w-3.5 h-3.5 text-[#FF9500]" strokeWidth={1.75} />
            <span>Alerts & Audio</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('gateway')}
            className={`px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 transition-all whitespace-nowrap text-[12px] apple-press ${
              activeTab === 'gateway'
                ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm'
                : 'text-[#86868B] hover:bg-white/40 hover:text-[#1D1D1F]'
            }`}
          >
            <Radio className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} />
            <span>Real Gateways</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ai')}
            className={`px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 transition-all whitespace-nowrap text-[12px] apple-press ${
              activeTab === 'ai'
                ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm'
                : 'text-[#86868B] hover:bg-white/40 hover:text-[#1D1D1F]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#AF52DE]" strokeWidth={1.75} />
            <span>Intelligence & AI</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('shortcuts')}
            className={`px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 transition-all whitespace-nowrap text-[12px] apple-press ${
              activeTab === 'shortcuts'
                ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm'
                : 'text-[#86868B] hover:bg-white/40 hover:text-[#1D1D1F]'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5 text-[#86868B]" strokeWidth={1.75} />
            <span>Shortcuts</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('system')}
            className={`px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 transition-all whitespace-nowrap text-[12px] apple-press ${
              activeTab === 'system'
                ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm'
                : 'text-[#86868B] hover:bg-white/40 hover:text-[#1D1D1F]'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} />
            <span>Hostel & Demo Data</span>
          </button>
        </div>

        {/* Content Body (Scrollable max-h-[70vh]) */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 text-sm">
          {saveSuccessMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-semibold">{saveSuccessMsg}</span>
            </div>
          )}

          {/* TAB 1: ACCOUNT & SECURITY */}
          {activeTab === 'account' && (
            <div className="space-y-5">
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div className="flex items-center gap-3 p-3 bg-blue-50/60 border border-blue-100 rounded-2xl">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg border border-white shadow-xs shrink-0 ${getAlphabetBadgeColor(currentUser.name)}`}>
                  {getStartingAlphabet(currentUser.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-gray-900 text-base">{currentUser.name}</div>
                  <div className="text-xs text-blue-800 font-semibold">{currentUser.roleTitle}</div>
                  <div className="text-[11px] text-gray-500 font-mono">
                    Login ID: <strong>{currentUser.loginId}</strong> • Password (DOB): <strong>{currentUser.dateOfBirth}</strong>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    placeholder="Full Name"
                    required
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Registered Mobile Number
                    </label>
                    {phoneVerified ? (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified
                      </span>
                    ) : (
                      <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                        Carrier Gateway Ready
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Phone className="w-3.5 h-3.5 absolute left-3 top-3 text-gray-400" />
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => {
                          setEditPhone(e.target.value);
                          setPhoneVerified(false);
                        }}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                        placeholder="+91 98765 43210"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSendTestOtp}
                      disabled={isSendingTestOtp}
                      className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors shrink-0"
                      title="Send verification OTP to registered email"
                    >
                      {isSendingTestOtp ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <Mail className="w-3.5 h-3.5" />
                          <span>Send Test Email OTP</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Test OTP Dispatch Card inside Settings */}
                  {testOtp && (
                    <div className="mt-2.5 p-3.5 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-300 rounded-2xl text-xs space-y-2 shadow-xs">
                      <div className="flex items-center justify-between font-bold text-emerald-950">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 animate-pulse" />
                          <span>Email Gateway: Code Dispatched!</span>
                        </span>
                        <span className="font-mono text-xs bg-white px-2 py-0.5 rounded border border-emerald-300 text-emerald-900 font-bold">
                          {testOtp}
                        </span>
                      </div>

                      <p className="text-[11px] text-emerald-900 bg-white/70 p-2 rounded-xl border border-emerald-200">
                        Official verification code <strong className="font-mono text-xs text-emerald-950 bg-emerald-100 px-1.5 py-0.5 rounded">{testOtp}</strong> dispatched to {editEmail || currentUser.email}.
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="6-Digit OTP"
                          value={testOtpInput}
                          onChange={(e) => setTestOtpInput(e.target.value.trim())}
                          className="w-28 px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-white font-mono font-bold text-center text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => setTestOtpInput(testOtp)}
                          className="px-2.5 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-lg text-[11px] font-semibold"
                        >
                          Auto-Fill
                        </button>
                        <button
                          type="button"
                          onClick={handleVerifyTestOtp}
                          className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-[11px] font-bold"
                        >
                          Verify & Link
                        </button>
                        <a
                          href={`https://api.whatsapp.com/send?phone=${editPhone.replace(/[^0-9]/g, '').length === 10 ? '91' + editPhone.replace(/[^0-9]/g, '') : editPhone.replace(/[^0-9]/g, '')}&text=${encodeURIComponent(`HostelVoice OTP is ${testOtp}. Valid for 10 mins.`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-semibold flex items-center gap-1 shadow-2xs"
                        >
                          <MessageSquare className="w-3 h-3" />
                          <span>WhatsApp</span>
                        </a>
                        <a
                          href={`sms:${editPhone.replace(/[^0-9]/g, '')}?body=${encodeURIComponent(`HostelVoice OTP is ${testOtp}. Valid for 10 mins.`)}`}
                          className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-semibold flex items-center gap-1 shadow-2xs"
                        >
                          <Send className="w-3 h-3" />
                          <span>SMS App</span>
                        </a>
                      </div>

                      {lastRealDelivery?.previewUrl && (
                        <div className="pt-1">
                          <a
                            href={lastRealDelivery.previewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-bold shadow-xs transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>📬 View Real Delivered Email Online</span>
                          </a>
                        </div>
                      )}

                      {otpSentFeedback && (
                        <p className="text-[10px] text-emerald-800 font-medium pt-1">
                          {otpSentFeedback}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Registered Official Email
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 absolute left-3 top-3 text-gray-400" />
                    <input
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                      placeholder="student@hostel.edu"
                    />
                  </div>
                </div>
              </div>

              {/* Password Change Box */}
              <div className="border border-gray-200 rounded-2xl p-4 bg-gray-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-blue-600" />
                    Change Sign-In Password (Default is Date of Birth)
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-500 hover:text-gray-700 text-xs flex items-center gap-1"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showPassword ? 'Hide' : 'Show'}</span>
                  </button>
                </div>

                {passwordError && (
                  <p className="text-xs text-red-600 bg-red-50 p-2 rounded-lg border border-red-100 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    {passwordError}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-gray-600 mb-1">
                      Current Password (or DOB)
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      placeholder="e.g. 2005-04-12"
                      className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-gray-600 mb-1">
                      New Password
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New password"
                      className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-gray-600 mb-1">
                      Confirm New Password
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat new password"
                      className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-md transition-colors flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Save Profile Changes
                </button>
              </div>
            </form>

            {isWardenUser && (
              <div className="mt-5 border border-indigo-200 rounded-2xl p-4 bg-indigo-50/40 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-indigo-950 uppercase tracking-wider flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                      Hostel Communication Settings (Warden Official Desk)
                    </h3>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Used as automated Reply-To Email and Official WhatsApp Support link across application approvals, room allocations, fee reminders, and ticket updates.
                    </p>
                  </div>
                </div>

                {commFeedback && (
                  <div
                    className={`p-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                      commFeedback.type === 'success'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-rose-50 text-rose-800 border border-rose-200'
                    }`}
                  >
                    {commFeedback.type === 'success' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{commFeedback.text}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                      Official Hostel WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      value={commWhatsapp}
                      onChange={(e) => setCommWhatsapp(e.target.value)}
                      placeholder="+91 98450 56210"
                      className="w-full px-3 py-2 rounded-xl border border-indigo-200 bg-white text-xs font-mono focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                      Official Hostel Contact Email *
                    </label>
                    <input
                      type="email"
                      value={commEmail}
                      onChange={(e) => setCommEmail(e.target.value)}
                      placeholder="warden.office@sirmvit.edu"
                      className="w-full px-3 py-2 rounded-xl border border-indigo-200 bg-white text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={commSaving}
                    onClick={async () => {
                      setCommSaving(true);
                      setCommFeedback(null);
                      const res = await updateHostelCommunicationSettings({
                        officialWhatsappNumber: commWhatsapp,
                        officialEmail: commEmail
                      });
                      setCommSaving(false);
                      setCommFeedback({
                        type: res.success ? 'success' : 'error',
                        text: res.message
                      });
                    }}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{commSaving ? 'Saving...' : 'Save Hostel Contacts'}</span>
                  </button>
                </div>
              </div>
            )}
            </div>
          )}

          {/* TAB 2: APPEARANCE & DISPLAY */}
          {activeTab === 'appearance' && (
            <div className="space-y-6">
              {/* Font Size Accessibility Scaling */}
              <div className="border border-gray-200 rounded-2xl p-4 bg-slate-50/50 space-y-3">
                <div>
                  <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Type className="w-4 h-4 text-blue-600" />
                    Font Size Accessibility Scaling
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Adjust text scaling globally across tables, lists, and forms.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-1">
                  {[
                    { id: 'normal', label: 'Standard (100%)', sample: '16px Default', desc: 'Optimal for desktop' },
                    { id: 'large', label: 'Large (110%)', sample: '17.5px Scaled', desc: 'Easier reading' },
                    { id: 'xl', label: 'Extra Large (120%)', sample: '19px Big', desc: 'High visibility' }
                  ].map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => updateAppPreferences({ fontSizeScale: lvl.id as any })}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        appPreferences.fontSizeScale === lvl.id
                          ? 'border-blue-600 bg-blue-50/70 text-blue-900 ring-2 ring-blue-500/30'
                          : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <div className="font-bold text-xs">{lvl.label}</div>
                      <div className="text-[11px] text-gray-500 mt-1">{lvl.sample}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Smooth Scrolling & Density Toggles */}
              <div className="border border-gray-200 rounded-2xl p-4 space-y-4">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Page Scrolling & Layout Preferences
                </h3>

                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <div>
                    <span className="font-semibold text-gray-800 text-xs block">Native Smooth Scrolling</span>
                    <span className="text-[11px] text-gray-500">Smooth animated gliding when jumping to top or bottom</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={appPreferences.smoothScroll}
                    onChange={(e) => updateAppPreferences({ smoothScroll: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <div>
                    <span className="font-semibold text-gray-800 text-xs block">Compact Table Density</span>
                    <span className="text-[11px] text-gray-500">Compress padding in complaint rosters and meal indents</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={appPreferences.compactView}
                    onChange={(e) => updateAppPreferences({ compactView: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* View Utilities */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 flex items-center gap-2 shadow-2xs"
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4 text-gray-600" /> : <Maximize2 className="w-4 h-4 text-gray-600" />}
                  <span>{isFullscreen ? 'Exit Fullscreen' : 'Toggle Fullscreen Mode'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeSettings();
                    setTimeout(() => window.print(), 250);
                  }}
                  className="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 flex items-center gap-2 shadow-2xs"
                >
                  <Printer className="w-4 h-4 text-gray-600" />
                  <span>Print View or PDF Export (Ctrl+P)</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: PERMISSIONS & GPS */}
          {activeTab === 'permissions' && (
            <div className="space-y-5">
              {/* Geolocation Section */}
              <div className="border border-gray-200 rounded-2xl p-4 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-emerald-600" />
                    <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                      Live Geolocation & GPS Tracking
                    </h3>
                  </div>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded-full">
                    Active
                  </span>
                </div>
                <p className="text-xs text-gray-600">
                  HostelVoice continuously checks GPS coordinates when students request gate clearance or report room maintenance to verify on-campus presence.
                </p>

                <div className="flex items-center justify-between py-2 border-t border-gray-200/60 text-xs">
                  <div>
                    <span className="font-semibold text-gray-800 block">Continuous GPS Watch Mode</span>
                    <span className="text-[11px] text-gray-500">Live background coordinates updates</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={appPreferences.continuousGpsWatch}
                    onChange={(e) => updateAppPreferences({ continuousGpsWatch: e.target.checked })}
                    className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Camera Hardware Section & Live Test */}
              <div className="border border-gray-200 rounded-2xl p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Camera className="w-4 h-4 text-blue-600" />
                    <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                      Camera Hardware & Face Verification
                    </h3>
                  </div>
                  <span className="text-[10px] bg-blue-100 text-blue-800 font-semibold px-2 py-0.5 rounded-full">
                    Ready
                  </span>
                </div>
                <p className="text-xs text-gray-600">
                  Used by Main Gate Security for contactless student exit verification, student ID snapshot, and photo document uploads.
                </p>

                {cameraError && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>{cameraError}</span>
                  </div>
                )}

                {/* Camera preview area */}
                {cameraActive && (
                  <div className="p-3 bg-black rounded-2xl flex flex-col items-center gap-3">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full max-w-sm h-48 rounded-xl object-cover bg-slate-900 border border-slate-700"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={snapTestPhoto}
                        className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        Capture Test Snapshot
                      </button>
                      <button
                        type="button"
                        onClick={stopCameraTest}
                        className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white rounded-xl text-xs font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {capturedPhoto && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3">
                    <img 
                      src={capturedPhoto} 
                      alt="Camera Hardware Test" 
                      className="w-16 h-16 rounded-xl object-cover border border-emerald-300 shrink-0" 
                    />
                    <div className="flex-1 min-w-0">
                      <span className="font-bold text-emerald-900 text-xs block">Camera Hardware Working Properly!</span>
                      <span className="text-[11px] text-emerald-700">Snapshot captured successfully via WebRTC stream.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCapturedPhoto(null)}
                      className="text-gray-400 hover:text-gray-600 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {!cameraActive && !capturedPhoto && (
                  <button
                    type="button"
                    onClick={startCameraTest}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-xs"
                  >
                    <Video className="w-3.5 h-3.5" />
                    Test Web Camera Access
                  </button>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: ALERTS & AUDIO */}
          {activeTab === 'alerts' && (
            <div className="space-y-4">
              <div className="border border-gray-200 rounded-2xl p-4 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div>
                    <span className="font-semibold text-gray-900 text-xs block flex items-center gap-1.5">
                      <Volume2 className="w-4 h-4 text-blue-600" />
                      SLA Escalation Chime Sound
                    </span>
                    <span className="text-[11px] text-gray-500">Play gentle audio tone when a ticket breaches resolution deadline</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={playPreviewChime}
                      className="text-[11px] text-blue-600 hover:underline px-2 py-1 bg-blue-50 rounded-lg font-medium"
                      title="Test Audio Chime"
                    >
                      Test Chime
                    </button>
                    <input
                      type="checkbox"
                      checked={appPreferences.enableChimeSound}
                      onChange={(e) => updateAppPreferences({ enableChimeSound: e.target.checked })}
                      className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div>
                    <span className="font-semibold text-gray-900 text-xs block flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-emerald-600" />
                      SMS Gateway Alerts
                    </span>
                    <span className="text-[11px] text-gray-500">Send instant SMS for OTP reset and gate pass clearances</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={appPreferences.enableSmsAlerts}
                    onChange={(e) => updateAppPreferences({ enableSmsAlerts: e.target.checked })}
                    className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-gray-900 text-xs block flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-purple-600" />
                      Official Hostel Email Dispatches
                    </span>
                    <span className="text-[11px] text-gray-500">Send fee receipts and credentials to student/parent email</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={appPreferences.enableEmailAlerts}
                    onChange={(e) => updateAppPreferences({ enableEmailAlerts: e.target.checked })}
                    className="w-4 h-4 text-purple-600 rounded border-gray-300 focus:ring-purple-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB: REAL SMS & EMAIL GATEWAYS */}
          {activeTab === 'gateway' && (
            <div className="space-y-6">
              {/* Header Info */}
              <div className="flex items-start justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 border border-blue-200 shadow-xs">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                    <Radio className="w-4 h-4 text-emerald-600 animate-pulse" />
                    <span>Real Multi-Channel Dispatch Gateway</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                      Production Ready
                    </span>
                  </h3>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                    HostelVoice connects to live communication channels. All OTP requests are dispatched to real mailboxes and cellular carriers.
                    Configure your live <strong>Gmail / SMTP relay</strong>, <strong>Resend API</strong>, <strong>Fast2SMS (India)</strong>, or <strong>Twilio (Global)</strong> below.
                  </p>
                </div>
              </div>

              {gatewaySavedMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-semibold">{gatewaySavedMsg}</span>
                </div>
              )}

              {/* Status Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl border border-gray-200 bg-white shadow-2xs space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-gray-700 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-blue-600" />
                      Email Gateway Mode:
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      (resendApiKey || smtpHost) ? 'bg-emerald-100 text-emerald-800' : 'bg-indigo-100 text-indigo-800'
                    }`}>
                      {(resendApiKey || smtpHost) ? 'Live SMTP / Resend' : 'Ethereal Live Test Mailbox'}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500">
                    {(resendApiKey || smtpHost) 
                      ? `Active: ${resendApiKey ? 'Resend API' : `${smtpHost}:${smtpPort} (${smtpUser || 'anonymous'})`}`
                      : 'Delivers real test emails with online inspection URLs (Ethereal network).'}
                  </p>
                </div>

                <div className="p-3 rounded-2xl border border-gray-200 bg-white shadow-2xs space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-gray-700 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-emerald-600" />
                      SMS Gateway Mode:
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      (fast2smsApiKey || twilioSid) ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {(fast2smsApiKey || twilioSid) ? 'Direct Carrier API' : 'Device Carrier Protocol'}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500">
                    {(fast2smsApiKey || twilioSid)
                      ? `Active: ${fast2smsApiKey ? 'Fast2SMS India' : 'Twilio Cellular Network'}`
                      : 'WhatsApp Direct & Carrier SMS App links with instant pre-filled OTP.'}
                  </p>
                </div>
              </div>

              {/* Form Section */}
              <form onSubmit={handleSaveGateway} className="space-y-6">
                {/* 1. Real Email Settings */}
                <div className="border border-gray-200 rounded-2xl p-4 bg-slate-50/50 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                          1. Real Email Dispatch (Gmail / SMTP / Resend)
                        </h4>
                        <p className="text-[11px] text-gray-500">
                          Configure live email relay for password reset OTPs and fee receipts
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleAutofillGmail}
                      className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                      title="Set smtp.gmail.com and port 587"
                    >
                      <Zap className="w-3 h-3 text-blue-600" />
                      <span>⚡ Auto-Fill Gmail Relay</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                        SMTP Host (e.g. smtp.gmail.com)
                      </label>
                      <input
                        type="text"
                        value={smtpHost}
                        onChange={(e) => setSmtpHost(e.target.value)}
                        placeholder="smtp.gmail.com"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                        Port (587 or 465)
                      </label>
                      <input
                        type="number"
                        value={smtpPort}
                        onChange={(e) => setSmtpPort(Number(e.target.value) || 587)}
                        placeholder="587"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                        SMTP Username / Email
                      </label>
                      <input
                        type="text"
                        value={smtpUser}
                        onChange={(e) => setSmtpUser(e.target.value)}
                        placeholder="yourname@gmail.com"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                        SMTP Password / App Password
                      </label>
                      <input
                        type="password"
                        value={smtpPass}
                        onChange={(e) => setSmtpPass(e.target.value)}
                        placeholder="16-character App Password"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white focus:ring-2 focus:ring-blue-500 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                        From Email / Display Header
                      </label>
                      <input
                        type="text"
                        value={fromEmail}
                        onChange={(e) => setFromEmail(e.target.value)}
                        placeholder='"Hostel Security" <security@hostel.edu>'
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                        Or Resend API Key (Optional)
                      </label>
                      <input
                        type="password"
                        value={resendApiKey}
                        onChange={(e) => setResendApiKey(e.target.value)}
                        placeholder="re_..."
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white focus:ring-2 focus:ring-blue-500 font-mono"
                      />
                    </div>
                  </div>

                  <p className="text-[11px] text-gray-500 bg-white p-2.5 rounded-xl border border-gray-200 leading-relaxed">
                    💡 <strong>Gmail Tip:</strong> To use a standard Gmail address, turn ON 2-Step Verification in your Google Account, then generate an <strong>App Password</strong> under <em>Security &gt; 2-Step Verification &gt; App Passwords</em>. Paste the 16-character app password above.
                  </p>
                </div>

                {/* 2. Real SMS Settings */}
                <div className="border border-gray-200 rounded-2xl p-4 bg-slate-50/50 space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                        2. Real SMS Dispatch (Fast2SMS / Twilio / Webhook)
                      </h4>
                      <p className="text-[11px] text-gray-500">
                        Dispatches actual SMS messages directly to physical smartphones
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-bold text-gray-700 uppercase">
                        Fast2SMS API Key (Instant Indian Numbers +91)
                      </label>
                      <a
                        href="https://www.fast2sms.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] text-emerald-600 hover:underline flex items-center gap-0.5"
                      >
                        <span>fast2sms.com</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                    <input
                      type="password"
                      value={fast2smsApiKey}
                      onChange={(e) => setFast2smsApiKey(e.target.value)}
                      placeholder="Paste your Fast2SMS authorization key"
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white focus:ring-2 focus:ring-emerald-500 font-mono"
                    />
                    <span className="text-[10px] text-gray-400 mt-0.5 block">
                      Fast2SMS delivers real OTP SMS to any 10-digit Indian phone (Airtel, Jio, Vi, BSNL) instantly using the quick OTP route.
                    </span>
                  </div>

                  <div className="pt-2 border-t border-gray-200 space-y-3">
                    <h5 className="text-[11px] font-bold text-gray-700 uppercase">
                      Or Twilio Global Carrier Gateway (International Numbers)
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-600 mb-1">Twilio Account SID</label>
                        <input
                          type="text"
                          value={twilioSid}
                          onChange={(e) => setTwilioSid(e.target.value)}
                          placeholder="ACxxxxxxxxxxxxxxxx"
                          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-600 mb-1">Twilio Auth Token</label>
                        <input
                          type="password"
                          value={twilioAuthToken}
                          onChange={(e) => setTwilioAuthToken(e.target.value)}
                          placeholder="xxxxxxxxxxxxxxxx"
                          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-600 mb-1">Twilio From Number</label>
                        <input
                          type="text"
                          value={twilioFromNumber}
                          onChange={(e) => setTwilioFromNumber(e.target.value)}
                          placeholder="+1234567890"
                          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-200">
                    <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                      Custom SMS Webhook URL (Enterprise / College Gateway)
                    </label>
                    <input
                      type="url"
                      value={customSmsWebhookUrl}
                      onChange={(e) => setCustomSmsWebhookUrl(e.target.value)}
                      placeholder="https://sms-gateway.college.edu/api/dispatch"
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="text-[10px] text-gray-400 mt-0.5 block">
                      HTTP POST payload sent: &#123; phone, message, otp &#125;
                    </span>
                  </div>
                </div>

                {/* Save & Test Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition-all flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Save Gateway Credentials</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSendTestOtp}
                    disabled={isSendingTestOtp}
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-2"
                  >
                    {isSendingTestOtp ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Dispatching Real OTP to Gateway...</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4" />
                        <span>⚡ Send Real Test OTP Now</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Real Delivery Result Banner */}
              {testOtp && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-blue-50 border border-emerald-300 space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 animate-pulse" />
                      <span className="font-bold text-gray-900 text-xs">
                        Real Multi-Channel OTP Dispatch Succeeded!
                      </span>
                    </div>
                    <span className="font-mono font-bold text-xs bg-white px-3 py-1 rounded-lg border border-emerald-300 text-emerald-900 shadow-2xs">
                      {testOtp}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 bg-white rounded-xl border border-emerald-200">
                      <span className="text-gray-500 text-[10px] block">Email Dispatch</span>
                      <span className="font-semibold text-emerald-800">
                        {lastRealDelivery?.emailDelivered ? '✅ Delivered' : 'Dispatched to Mail Server'}
                      </span>
                      <span className="text-[10px] text-gray-500 block">
                        Provider: {lastRealDelivery?.emailProvider || 'Ethereal / SMTP'}
                      </span>
                      {lastRealDelivery?.previewUrl && (
                        <div className="mt-2">
                          <a
                            href={lastRealDelivery.previewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-bold shadow-xs transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>📬 View Real Delivered Email Online</span>
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="p-2.5 bg-white rounded-xl border border-emerald-200">
                      <span className="text-gray-500 text-[10px] block">SMS Dispatch</span>
                      <span className="font-semibold text-emerald-800">
                        {lastRealDelivery?.smsDelivered ? '✅ Dispatched to Carrier' : 'Direct Protocol Ready'}
                      </span>
                      <span className="text-[10px] text-gray-500 block">
                        Provider: {lastRealDelivery?.smsProvider || 'Device Protocol / Carrier Link'}
                      </span>
                      <div className="mt-2 flex items-center gap-2">
                        <a
                          href={`https://api.whatsapp.com/send?phone=${editPhone.replace(/[^0-9]/g, '').length === 10 ? '91' + editPhone.replace(/[^0-9]/g, '') : editPhone.replace(/[^0-9]/g, '')}&text=${encodeURIComponent(`HostelVoice OTP is ${testOtp}. Valid for 10 mins.`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-semibold shadow-2xs"
                        >
                          <MessageSquare className="w-3 h-3" />
                          <span>WhatsApp</span>
                        </a>
                        <a
                          href={`sms:${editPhone.replace(/[^0-9]/g, '')}?body=${encodeURIComponent(`HostelVoice OTP is ${testOtp}. Valid for 10 mins.`)}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-semibold shadow-2xs"
                        >
                          <Send className="w-3 h-3" />
                          <span>SMS App</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: AI INTELLIGENCE & GEMINI */}
          {activeTab === 'ai' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white p-5 rounded-2xl shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-purple-300 animate-pulse" />
                    <h3 className="text-sm font-bold">HostelVoice AI Engine & Google Gemini</h3>
                  </div>
                  <span className="text-[10px] bg-purple-400/20 text-purple-200 border border-purple-400/30 px-2 py-0.5 rounded-full font-mono">
                    Zero Restrictions
                  </span>
                </div>
                <p className="text-xs text-purple-200/90 leading-relaxed">
                  HostelVoice operates on our high-speed, built-in intelligent neural engine with full contextual understanding of hostel rules, diets, complaints, and student records. You can also connect a Google Gemini API key for enhanced reasoning.
                </p>
              </div>

              {aiSavedMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{aiSavedMsg}</span>
                </div>
              )}

              {/* Status Indicator */}
              <div className="p-4 rounded-2xl border border-gray-200 bg-gray-50/70 space-y-2">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                  Active Intelligence Mode:
                </span>
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${geminiApiKey.trim() ? 'bg-purple-600 animate-pulse' : 'bg-emerald-500 animate-pulse'}`}></span>
                  <span className="text-xs font-bold text-gray-900">
                    {geminiApiKey.trim() ? 'Google Gemini API (Cloud Connected)' : 'Built-in Intelligent Hostel Neural Engine (Always Active)'}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500">
                  {geminiApiKey.trim() 
                    ? 'Using your custom Gemini key for open-ended queries across all portals.' 
                    : '100% free, unlimited, zero quota limits, and zero rate limits. Works offline and out of the box!'}
                </p>
              </div>

              {/* Gemini Configuration */}
              <div className="space-y-4 p-4 rounded-2xl border border-gray-200 bg-white shadow-2xs">
                <h4 className="font-bold text-gray-900 text-xs uppercase flex items-center justify-between">
                  <span>Google Gemini API Configuration (Optional)</span>
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] text-purple-600 hover:text-purple-800 font-normal flex items-center gap-1 underline"
                  >
                    <span>Get Free Gemini Key</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </h4>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Gemini API Key:
                  </label>
                  <input
                    type="password"
                    placeholder="AIzaSy... (leave blank to use built-in neural engine)"
                    value={geminiApiKey}
                    onChange={(e) => setGeminiApiKey(e.target.value)}
                    className="w-full text-xs font-mono border border-gray-300 rounded-xl px-3 py-2 focus:ring-2 focus:ring-purple-500"
                  />
                  <p className="text-[10px] text-gray-500 mt-1">
                    Free tier keys available at <span className="font-mono text-purple-700">aistudio.google.com</span>. Key is stored locally in your browser session.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Model Choice:
                    </label>
                    <select
                      value={aiModel}
                      onChange={(e) => setAiModel(e.target.value)}
                      className="w-full text-xs border border-gray-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="gemini-1.5-flash">Gemini 1.5 Flash (Fast & Recommended)</option>
                      <option value="gemini-2.5-flash">Gemini 2.5 Flash (Next-Gen Preview)</option>
                      <option value="gemini-1.5-pro">Gemini 1.5 Pro (Deep Reasoning)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Persona Response Tone:
                    </label>
                    <select
                      value={aiTone}
                      onChange={(e) => setAiTone(e.target.value as any)}
                      className="w-full text-xs border border-gray-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="professional">Professional & Direct</option>
                      <option value="strict_warden">Strict Institutional Warden</option>
                      <option value="helpful_guide">Helpful Campus Guide</option>
                      <option value="empathetic">Empathetic & Supportive</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      updateGatewayConfig({
                        geminiApiKey: geminiApiKey.trim(),
                        aiModel: aiModel.trim(),
                        aiTone: aiTone
                      });
                      setAiSavedMsg('✓ AI Configuration saved successfully!');
                      setTimeout(() => setAiSavedMsg(null), 3000);
                    }}
                    className="bg-purple-700 hover:bg-purple-800 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Save AI Settings</span>
                  </button>
                </div>
              </div>

              {/* Live Playground / Connection Test */}
              <div className="space-y-3 p-4 rounded-2xl border border-purple-100 bg-purple-50/40">
                <h4 className="font-bold text-purple-900 text-xs uppercase flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-purple-600" />
                  Live AI Connection & Playground Test
                </h4>
                <p className="text-[11px] text-gray-600">
                  Verify how the AI responds right now with your current settings:
                </p>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={aiTestPrompt}
                    onChange={(e) => setAiTestPrompt(e.target.value)}
                    placeholder="Type any question or prompt..."
                    className="flex-1 text-xs border border-gray-300 rounded-xl px-3 py-2 focus:ring-2 focus:ring-purple-500 bg-white"
                  />
                  <button
                    type="button"
                    disabled={isTestingAi || !aiTestPrompt.trim()}
                    onClick={async () => {
                      setIsTestingAi(true);
                      setAiTestResult(null);
                      try {
                        const res = await fetch('/api/ai/generate', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            prompt: aiTestPrompt.trim(),
                            role: currentUser.role,
                            userName: currentUser.name,
                            geminiApiKey: geminiApiKey.trim() || undefined,
                            model: aiModel
                          })
                        });
                        const data = await res.json();
                        setAiTestResult(data.response || data.error || 'No response returned.');
                      } catch (err: any) {
                        setAiTestResult('Connection failed: ' + err?.message);
                      } finally {
                        setIsTestingAi(false);
                      }
                    }}
                    className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shrink-0 transition-colors shadow-2xs"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isTestingAi ? 'Testing...' : 'Test AI Generation'}</span>
                  </button>
                </div>

                {aiTestResult && (
                  <div className="p-3 bg-white border border-purple-200 rounded-xl text-xs text-gray-800 space-y-1.5 shadow-2xs">
                    <span className="font-bold text-[10px] text-purple-900 uppercase block">
                      AI Generated Output:
                    </span>
                    <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-gray-700">
                      {aiTestResult}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: KEYBOARD SHORTCUTS GUIDE */}
          {activeTab === 'shortcuts' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Keyboard className="w-4 h-4 text-blue-600" />
                  Keyboard Shortcuts Cheatsheet
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Power-user hotkeys for swift hostel administration without popups.
                </p>
              </div>

              <div className="border border-gray-200 rounded-2xl overflow-hidden text-xs">
                <table className="w-full text-left divide-y divide-gray-200">
                  <thead className="bg-slate-50 font-bold text-gray-600">
                    <tr>
                      <th className="py-2.5 px-4">Shortcut</th>
                      <th className="py-2.5 px-4">Action</th>
                      <th className="py-2.5 px-4">Scope</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    <tr>
                      <td className="py-2 px-4 font-mono font-bold text-blue-700">
                        <kbd className="px-2 py-0.5 bg-gray-100 rounded border text-[11px]">Ctrl + K</kbd> or <kbd className="px-1.5 py-0.5 bg-gray-100 rounded border text-[11px]">/</kbd>
                      </td>
                      <td className="py-2 px-4 font-medium text-gray-800">Global Search & Command Palette</td>
                      <td className="py-2 px-4 text-gray-500">Everywhere</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-4 font-mono font-bold text-purple-700">
                        <kbd className="px-2 py-0.5 bg-gray-100 rounded border text-[11px]">Alt + S</kbd> or <kbd className="px-2 py-0.5 bg-gray-100 rounded border text-[11px]">Ctrl + ,</kbd>
                      </td>
                      <td className="py-2 px-4 font-medium text-gray-800">Open Settings & Preferences</td>
                      <td className="py-2 px-4 text-gray-500">Everywhere</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-4 font-mono font-bold text-gray-700">
                        <kbd className="px-2 py-0.5 bg-gray-100 rounded border text-[11px]">Ctrl + P</kbd>
                      </td>
                      <td className="py-2 px-4 font-medium text-gray-800">Print Receipt / Save PDF</td>
                      <td className="py-2 px-4 text-gray-500">Receipts & Rosters</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-4 font-mono font-bold text-gray-700">
                        <kbd className="px-2 py-0.5 bg-gray-100 rounded border text-[11px]">Escape</kbd>
                      </td>
                      <td className="py-2 px-4 font-medium text-gray-800">Close Open Modal / Dialog</td>
                      <td className="py-2 px-4 text-gray-500">All Dialogs</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-4 font-mono font-bold text-emerald-700">
                        <kbd className="px-2 py-0.5 bg-gray-100 rounded border text-[11px]">Alt + 1 ... 7</kbd>
                      </td>
                      <td className="py-2 px-4 font-medium text-gray-800">Direct Persona Switcher</td>
                      <td className="py-2 px-4 text-gray-500">All Views</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 6: HOSTEL & DEMO DATA */}
          {activeTab === 'system' && (
            <div className="space-y-5">
              <div className="border border-gray-200 rounded-2xl p-4 bg-slate-50 space-y-3">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Hostel Infrastructure & Records
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-2.5 bg-white rounded-xl border border-gray-200">
                    <span className="text-gray-500 block text-[10px]">Hostel Code</span>
                    <span className="font-mono font-bold text-blue-700">{hostel.code}</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-gray-200">
                    <span className="text-gray-500 block text-[10px]">Total Rooms</span>
                    <span className="font-bold text-purple-700">{rooms.length} Rooms</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-gray-200">
                    <span className="text-gray-500 block text-[10px]">Registered Users</span>
                    <span className="font-bold text-emerald-700">{users.length} Users</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-gray-200">
                    <span className="text-gray-500 block text-[10px]">Chief Rector</span>
                    <span className="font-bold text-gray-800">{hostel.wardenName}</span>
                  </div>
                </div>
              </div>

              {/* Reset Demo Data */}
              <div className="border border-red-200 bg-red-50/40 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-red-600" />
                  <h3 className="text-xs font-bold text-red-900 uppercase tracking-wider">
                    Reset Demo State
                  </h3>
                </div>
                <p className="text-xs text-red-700">
                  Restore default sample students, rooms, menus, fee receipts, and complaints.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Are you sure you want to restore all initial hostel data?')) {
                        resetToDefaults();
                        closeSettings();
                      }
                    }}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
                  >
                    Reset All Demo Data to Initial State
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
          <span>HostelVoice v2.8 • Role-Based Accountability System</span>
          <button
            type="button"
            onClick={closeSettings}
            className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-xl font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
