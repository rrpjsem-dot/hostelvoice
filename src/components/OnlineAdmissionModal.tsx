'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Building2, 
  UserCheck, 
  CheckCircle2, 
  X, 
  ArrowRight, 
  ArrowLeft, 
  ShieldCheck, 
  Clock, 
  Lock, 
  Download, 
  Sparkles, 
  CreditCard, 
  QrCode, 
  FileText, 
  Check, 
  AlertCircle, 
  Flame, 
  Sparkle, 
  Users, 
  Compass, 
  Calendar, 
  Bed, 
  ChevronRight,
  Info
} from 'lucide-react';
import { 
  PreloadedUSNStudent, 
  RoommateQuizAnswers, 
  HostelRoom, 
  AdmissionReceipt,
  User 
} from '@/types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccessLogin?: (user: User) => void;
}

export function OnlineAdmissionModal({ isOpen, onClose, onSuccessLogin }: Props) {
  const { 
    lookupStudentByUSN, 
    preloadedStudents, 
    rooms, 
    lockBed, 
    releaseBedLock, 
    bedLocks, 
    calculateRoommateCompatibility,
    submitOnlineAdmissionApplication,
    completeOnlineAdmission
  } = useApp();

  // Wizard Step: 1 = USN & Profile, 2 = Room & Bed Selector, 3 = Concurrency Lock, 4 = Payment & Receipt
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: USN & Student Data
  const [usnInput, setUsnInput] = useState('1MV24CS119');
  const [verifiedStudent, setVerifiedStudent] = useState<PreloadedUSNStudent | null>(null);
  const [usnError, setUsnError] = useState<string | null>(null);

  // Lifestyle / Roommate DNA Quiz State
  const [quizAnswers, setQuizAnswers] = useState<RoommateQuizAnswers>({
    sleepSchedule: 'night_owl',
    studyEnvironment: 'silence',
    acPreference: 'cool',
    cleanlinessRating: 4,
    dietaryPreference: 'non_veg',
    guestPolicy: 'moderate'
  });

  // Step 2: Room Selection State
  const [sharingFilter, setSharingFilter] = useState<'all' | '1' | '2' | '3' | '4'>('all');
  const [selectedRoom, setSelectedRoom] = useState<HostelRoom | null>(null);
  const [selectedBedNumber, setSelectedBedNumber] = useState<number>(2);

  // Step 3: Concurrency Lock State
  const [lockRemainingSeconds, setLockRemainingSeconds] = useState<number>(15 * 60);
  const [lockError, setLockError] = useState<string | null>(null);

  // Step 4: Checkout & Receipt State
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'NetBanking'>('UPI');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [completedReceipt, setCompletedReceipt] = useState<AdmissionReceipt | null>(null);

  // Pre-fill default verified student on first mount
  useEffect(() => {
    if (isOpen && !verifiedStudent) {
      const defaultStu = lookupStudentByUSN('1MV24CS119');
      if (defaultStu) {
        setVerifiedStudent(defaultStu);
      }
    }
  }, [isOpen]);

  // Concurrency Timer Countdown (Step 3)
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 3 && lockRemainingSeconds > 0) {
      timer = setInterval(() => {
        setLockRemainingSeconds(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setLockError('Your 15-minute concurrency lock has expired. Please select a bed again.');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, lockRemainingSeconds]);

  if (!isOpen) return null;

  // Format countdown mm:ss
  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Step 1: Verify USN
  const handleVerifyUSN = (usnToVerify?: string) => {
    const targetUSN = (usnToVerify || usnInput).trim();
    setUsnError(null);
    const student = lookupStudentByUSN(targetUSN);
    if (!student) {
      setUsnError(`USN "${targetUSN}" not found in College SIS database. Try sample USNs below.`);
      setVerifiedStudent(null);
      return;
    }
    setVerifiedStudent(student);
    setUsnInput(student.usn);
  };

  // Step 2: Select Room & Proceed to Lock
  const handleProceedToLock = () => {
    if (!selectedRoom || !verifiedStudent) return;
    
    // Acquire concurrency lock
    const lockResult = lockBed(selectedRoom.id, selectedBedNumber, verifiedStudent.usn);
    if (!lockResult.success) {
      setLockError(lockResult.error || 'Failed to lock bed. Please choose another.');
      return;
    }
    setLockRemainingSeconds(15 * 60);
    setLockError(null);
    setStep(3);
  };

  // Calculate pricing based on room capacity
  const getRoomPrice = (room: HostelRoom) => {
    switch (room.capacity) {
      case 1: return { rent: 45000, mess: 22000, maint: 3000, total: 70000 };
      case 2: return { rent: 32000, mess: 22000, maint: 2000, total: 56000 };
      case 3: return { rent: 24000, mess: 22000, maint: 1500, total: 47500 };
      case 4: default: return { rent: 18000, mess: 22000, maint: 1000, total: 41000 };
    }
  };

  // Step 4: Confirm Checkout & Generate Receipt
  const handleCompleteCheckout = () => {
    if (!selectedRoom || !verifiedStudent) return;
    setIsProcessingPayment(true);

    setTimeout(() => {
      const price = getRoomPrice(selectedRoom);
      const receiptNum = `RCP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const qrData = `HOSTELVOICE:VERIFIED:${receiptNum}:${verifiedStudent.usn}:${selectedRoom.roomNumber}`;

      const receipt: AdmissionReceipt = {
        receiptNumber: receiptNum,
        usn: verifiedStudent.usn,
        studentName: verifiedStudent.name,
        course: `${verifiedStudent.department} (${verifiedStudent.semester})`,
        allocatedRoom: selectedRoom.roomNumber,
        allocatedBlock: selectedRoom.unitName,
        sharingType: `${selectedRoom.capacity}-Sharing (Bed #${selectedBedNumber})`,
        totalAmountPaid: price.total,
        paymentMethod: paymentMethod,
        transactionRef: `TXN-RZP-${Date.now().toString().slice(-8)}`,
        paidAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
        moveInDate: '2026-08-01',
        qrVerificationCode: qrData
      };

      submitOnlineAdmissionApplication({
        receipt,
        verifiedStudent,
        room: selectedRoom,
        bedNumber: selectedBedNumber,
        quizAnswers,
        paymentMethod
      });

      setCompletedReceipt(receipt);
      setIsProcessingPayment(false);
      setStep(4);
    }, 1200);
  };

  // Print/Download Receipt
  const handleDownloadReceipt = () => {
    window.print();
  };

  // Filtered rooms
  const filteredRooms = rooms.filter(r => {
    if (sharingFilter === 'all') return true;
    return r.capacity === parseInt(sharingFilter, 10);
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-4xl max-h-[92vh] flex flex-col bg-white dark:bg-[#1C1C1E] rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.18)] border border-black/[0.08] dark:border-white/[0.12] overflow-hidden"
        style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", sans-serif' }}
      >
        {/* Sticky Frosted Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 border-b border-black/[0.06] dark:border-white/[0.08] bg-white/85 dark:bg-[#1C1C1E]/85 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center">
              <Building2 className="w-5 h-5 stroke-[1.75]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[17px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tracking-tight">
                  Student Self-Admission
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#0071E3]/10 text-[#0071E3]">
                  USN Instant Verification
                </span>
              </div>
              <p className="text-[12px] text-[#86868B] tracking-tight">
                Academic Year 2026 - 2027 • Aryabhata Engineering Hostel
              </p>
            </div>
          </div>

          {/* Step Progress Pill */}
          <div className="hidden sm:flex items-center gap-1 px-3 py-1 bg-[#F5F5F7] dark:bg-[#2C2C2E] rounded-full text-[12px] font-medium text-[#86868B]">
            <span className={step >= 1 ? 'text-[#0071E3] font-semibold' : ''}>1. USN</span>
            <ChevronRight className="w-3 h-3" />
            <span className={step >= 2 ? 'text-[#0071E3] font-semibold' : ''}>2. Room & Bed</span>
            <ChevronRight className="w-3 h-3" />
            <span className={step >= 3 ? 'text-[#0071E3] font-semibold' : ''}>3. 15m Lock</span>
            <ChevronRight className="w-3 h-3" />
            <span className={step >= 4 ? 'text-[#34C759] font-semibold' : ''}>4. Receipt</span>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* STEP 1: USN VERIFICATION & ROOMMATE DNA QUIZ */}
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* USN Query Card */}
              <div className="p-5 rounded-2xl bg-[#F5F5F7] dark:bg-[#2C2C2E] border border-black/[0.04] dark:border-white/[0.06] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <label className="text-[14px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      Enter College USN (University Seat Number)
                    </label>
                    <p className="text-[12px] text-[#86868B]">
                      Verified directly against Autonomous College SIS Database
                    </p>
                  </div>
                  {/* Sample USN Quick Pills */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-[#86868B]">Sample:</span>
                    {preloadedStudents.slice(0, 3).map(stu => (
                      <button
                        key={stu.usn}
                        type="button"
                        onClick={() => {
                          setUsnInput(stu.usn);
                          handleVerifyUSN(stu.usn);
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-mono transition-all ${
                          usnInput === stu.usn 
                            ? 'bg-[#0071E3] text-white shadow-sm' 
                            : 'bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/5'
                        }`}
                      >
                        {stu.usn}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={usnInput}
                      onChange={e => setUsnInput(e.target.value.toUpperCase())}
                      placeholder="e.g. 1MV24CS119"
                      className="w-full h-11 px-4 bg-white dark:bg-[#1C1C1E] rounded-xl border border-black/[0.08] dark:border-white/[0.12] text-[15px] font-mono font-medium text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20 focus:border-[#0071E3]"
                    />
                  </div>
                  <button
                    onClick={() => handleVerifyUSN()}
                    className="px-5 h-11 rounded-xl bg-[#0071E3] hover:bg-[#0077ED] text-white font-medium text-[14px] flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <UserCheck className="w-4 h-4" />
                    Verify USN
                  </button>
                </div>

                {usnError && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-[#FF3B30]/10 text-[#FF3B30] text-[13px]">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {usnError}
                  </div>
                )}
              </div>

              {/* Verified Student Details Card */}
              {verifiedStudent && (
                <div className="p-5 rounded-2xl bg-white dark:bg-[#2C2C2E] border border-[#34C759]/30 shadow-sm space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-[#34C759]/10 text-[#34C759] flex items-center justify-center font-bold text-[18px]">
                        {verifiedStudent.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-[17px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
                            {verifiedStudent.name}
                          </h3>
                          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#34C759]/10 text-[#34C759]">
                            <CheckCircle2 className="w-3 h-3" /> SIS Verified
                          </span>
                        </div>
                        <p className="text-[13px] text-[#86868B] font-mono">
                          {verifiedStudent.usn} • {verifiedStudent.department}
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-[12px] font-medium bg-[#F5F5F7] dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {verifiedStudent.semester}
                    </span>
                  </div>

                  {/* Student Metadata Inset */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-[#1C1C1E] text-[12px]">
                    <div>
                      <span className="text-[#86868B] block">Date of Birth</span>
                      <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums font-mono">{verifiedStudent.dob}</span>
                    </div>
                    <div>
                      <span className="text-[#86868B] block">Blood Group</span>
                      <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">{verifiedStudent.bloodGroup}</span>
                    </div>
                    <div>
                      <span className="text-[#86868B] block">Student Mobile</span>
                      <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums">{verifiedStudent.phone}</span>
                    </div>
                    <div>
                      <span className="text-[#86868B] block">Parent / Guardian</span>
                      <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">{verifiedStudent.guardianName}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* 60-Second "Roommate DNA" Compatibility Quiz */}
              <div className="p-5 rounded-2xl bg-[#F5F5F7] dark:bg-[#2C2C2E] border border-black/[0.04] dark:border-white/[0.06] space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#0071E3]" />
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      60-Second "Roommate DNA" Lifestyle Compatibility Quiz
                    </h3>
                    <p className="text-[12px] text-[#86868B]">
                      We algorithmically match your habits with current room occupants
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Sleep Schedule */}
                  <div className="p-3 bg-white dark:bg-[#1C1C1E] rounded-xl border border-black/[0.06] space-y-2">
                    <label className="text-[13px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] block">
                      Sleep Schedule
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setQuizAnswers(prev => ({ ...prev, sleepSchedule: 'night_owl' }))}
                        className={`py-2 px-3 rounded-lg text-[12px] font-medium border text-center transition-all ${
                          quizAnswers.sleepSchedule === 'night_owl'
                            ? 'bg-[#0071E3] text-white border-[#0071E3] shadow-sm'
                            : 'bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] border-transparent'
                        }`}
                      >
                        🌙 Night Owl (After 1 AM)
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuizAnswers(prev => ({ ...prev, sleepSchedule: 'early_riser' }))}
                        className={`py-2 px-3 rounded-lg text-[12px] font-medium border text-center transition-all ${
                          quizAnswers.sleepSchedule === 'early_riser'
                            ? 'bg-[#0071E3] text-white border-[#0071E3] shadow-sm'
                            : 'bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] border-transparent'
                        }`}
                      >
                        ☀️ Early Bird (Before 6 AM)
                      </button>
                    </div>
                  </div>

                  {/* Study Environment */}
                  <div className="p-3 bg-white dark:bg-[#1C1C1E] rounded-xl border border-black/[0.06] space-y-2">
                    <label className="text-[13px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] block">
                      Study Environment
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setQuizAnswers(prev => ({ ...prev, studyEnvironment: 'silence' }))}
                        className={`py-2 px-3 rounded-lg text-[12px] font-medium border text-center transition-all ${
                          quizAnswers.studyEnvironment === 'silence'
                            ? 'bg-[#0071E3] text-white border-[#0071E3] shadow-sm'
                            : 'bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] border-transparent'
                        }`}
                      >
                        🤫 Pin-Drop Silence
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuizAnswers(prev => ({ ...prev, studyEnvironment: 'light_music' }))}
                        className={`py-2 px-3 rounded-lg text-[12px] font-medium border text-center transition-all ${
                          quizAnswers.studyEnvironment === 'light_music'
                            ? 'bg-[#0071E3] text-white border-[#0071E3] shadow-sm'
                            : 'bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] border-transparent'
                        }`}
                      >
                        🎧 Lo-Fi / Music OK
                      </button>
                    </div>
                  </div>

                  {/* AC / Temperature Preference */}
                  <div className="p-3 bg-white dark:bg-[#1C1C1E] rounded-xl border border-black/[0.06] space-y-2">
                    <label className="text-[13px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] block">
                      Room Temperature & AC
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['cool', 'moderate', 'fan_only'] as const).map(pref => (
                        <button
                          key={pref}
                          type="button"
                          onClick={() => setQuizAnswers(prev => ({ ...prev, acPreference: pref }))}
                          className={`py-2 px-2 rounded-lg text-[11px] font-medium border text-center capitalize transition-all ${
                            quizAnswers.acPreference === pref
                              ? 'bg-[#0071E3] text-white border-[#0071E3] shadow-sm'
                              : 'bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] border-transparent'
                          }`}
                        >
                          {pref === 'cool' ? '❄️ Chilled (20°C)' : pref === 'moderate' ? '🍃 Mild (24°C)' : '🌀 Fan Only'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Cleanliness Rating (1 to 5) */}
                  <div className="p-3 bg-white dark:bg-[#1C1C1E] rounded-xl border border-black/[0.06] space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[13px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                        Cleanliness & Tidiness Standard
                      </label>
                      <span className="text-[12px] font-bold text-[#0071E3]">
                        {quizAnswers.cleanlinessRating} / 5 Stars
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map(rating => (
                        <button
                          key={rating}
                          type="button"
                          onClick={() => setQuizAnswers(prev => ({ ...prev, cleanlinessRating: rating }))}
                          className={`flex-1 py-1.5 rounded-lg text-[13px] font-bold transition-all ${
                            quizAnswers.cleanlinessRating >= rating
                              ? 'bg-[#0071E3] text-white'
                              : 'bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#86868B]'
                          }`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 1 Footer CTA */}
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  disabled={!verifiedStudent}
                  onClick={() => setStep(2)}
                  className="px-6 h-12 rounded-full bg-[#0071E3] hover:bg-[#0077ED] disabled:opacity-40 text-white font-medium text-[15px] flex items-center gap-2 shadow-sm transition-all"
                >
                  Choose Room & Bed
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: ROOM & BED SELECTOR (1/2/3/4 SHARING FILTERS + ROOMMATE DNA) */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    Select Your Room & Bed
                  </h3>
                  <p className="text-[13px] text-[#86868B]">
                    Filter by occupancy and check live roommate compatibility
                  </p>
                </div>

                {/* Sharing Filter Pills */}
                <div className="flex items-center gap-1 p-1 bg-[#F5F5F7] dark:bg-[#2C2C2E] rounded-full border border-black/[0.04]">
                  {(['all', '1', '2', '3', '4'] as const).map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setSharingFilter(f)}
                      className={`px-3 py-1 rounded-full text-[12px] font-medium transition-all ${
                        sharingFilter === f 
                          ? 'bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-sm font-semibold' 
                          : 'text-[#86868B] hover:text-[#1D1D1F]'
                      }`}
                    >
                      {f === 'all' ? 'All Rooms' : `${f}-Bed`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Room Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredRooms.map(room => {
                  const pricing = getRoomPrice(room);
                  const isSelected = selectedRoom?.id === room.id;
                  const occupiedCount = room.allocatedStudentNames?.length || 0;
                  const availableBeds = room.capacity - occupiedCount;
                  const roommateMatch = calculateRoommateCompatibility(quizAnswers);

                  return (
                    <div
                      key={room.id}
                      onClick={() => {
                        setSelectedRoom(room);
                        // Default to first open bed
                        setSelectedBedNumber(occupiedCount + 1);
                      }}
                      className={`cursor-pointer rounded-2xl p-5 border transition-all text-left space-y-4 ${
                        isSelected
                          ? 'bg-white dark:bg-[#2C2C2E] border-[#0071E3] ring-2 ring-[#0071E3]/20 shadow-md'
                          : 'bg-white dark:bg-[#1C1C1E] border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.15] shadow-sm'
                      }`}
                    >
                      {/* Room Header */}
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-[17px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
                              Room {room.roomNumber}
                            </h4>
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7]">
                              {room.capacity}-Sharing
                            </span>
                          </div>
                          <p className="text-[12px] text-[#86868B]">
                            {room.unitName} • Floor {room.floor}
                          </p>
                        </div>

                        {/* Price Badge */}
                        <div className="text-right">
                          <span className="text-[16px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums">
                            ₹{pricing.total.toLocaleString()}
                          </span>
                          <span className="block text-[10px] text-[#86868B]">per semester</span>
                        </div>
                      </div>

                      {/* Room Amenities Pills */}
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="px-2 py-0.5 rounded-md bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center gap-1">
                          {room.hasAttachedBathroom ? '🚿 Attached Bath' : '🛁 Shared Floor Bath'}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center gap-1">
                          <Flame className="w-3 h-3 text-[#FF9500]" /> Geyser 42°C Active
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#34C759] flex items-center gap-1">
                          <Check className="w-3 h-3" /> Sanitized Daily
                        </span>
                      </div>

                      {/* Bed Slots Visualization */}
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-medium text-[#86868B] block">
                          Bed Allocation ({availableBeds} of {room.capacity} Available)
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {Array.from({ length: room.capacity }).map((_, idx) => {
                            const bedNum = idx + 1;
                            const isOccupied = bedNum <= occupiedCount;
                            const isChosen = isSelected && selectedBedNumber === bedNum;
                            const occupantName = room.allocatedStudentNames?.[idx];

                            return (
                              <button
                                key={bedNum}
                                type="button"
                                disabled={isOccupied}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedRoom(room);
                                  setSelectedBedNumber(bedNum);
                                }}
                                className={`p-2 rounded-xl text-center border text-[11px] transition-all ${
                                  isOccupied 
                                    ? 'bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#86868B] border-transparent cursor-not-allowed'
                                    : isChosen
                                    ? 'bg-[#0071E3] text-white border-[#0071E3] shadow-sm font-semibold'
                                    : 'bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-[#F5F5F7] border-black/[0.08] hover:border-[#0071E3]'
                                }`}
                              >
                                <div className="font-bold">Bed #{bedNum}</div>
                                <div className="text-[10px] truncate">
                                  {isOccupied ? occupantName?.split(' ')[0] || 'Occupied' : isChosen ? 'Selected' : 'Available'}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Live Roommate DNA Badge (if room already has occupants) */}
                      {occupiedCount > 0 && (
                        <div className="p-2.5 rounded-xl bg-[#F0F7FF] dark:bg-[#0071E3]/10 border border-[#0071E3]/20 flex items-center gap-2 text-[12px] text-[#0071E3]">
                          <Sparkles className="w-4 h-4 shrink-0 text-[#0071E3]" />
                          <span className="font-medium tracking-tight truncate">
                            {roommateMatch.summary}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Step 2 Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-black/[0.06] dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 h-11 rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] font-medium text-[14px] flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
                <button
                  type="button"
                  disabled={!selectedRoom}
                  onClick={handleProceedToLock}
                  className="px-6 h-11 rounded-full bg-[#0071E3] hover:bg-[#0077ED] disabled:opacity-40 text-white font-medium text-[14px] flex items-center gap-2 shadow-sm transition-all"
                >
                  Lock Bed for 15 Mins
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: 15-MINUTE CONCURRENCY LOCK COUNTDOWN */}
          {step === 3 && selectedRoom && verifiedStudent && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Atomic Lock Notification Banner */}
              <div className="p-6 rounded-2xl bg-gradient-to-r from-[#0071E3]/10 to-[#34C759]/10 border border-[#0071E3]/20 text-center space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0071E3] text-white text-[12px] font-semibold">
                  <Lock className="w-3.5 h-3.5" />
                  15-Minute Concurrency Lock Active
                </div>
                <div>
                  <h3 className="text-[20px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    Room {selectedRoom.roomNumber} (Bed #{selectedBedNumber}) is Reserved For You
                  </h3>
                  <p className="text-[13px] text-[#86868B] max-w-md mx-auto">
                    This bed is atomically locked across all campus admission terminals. Complete checkout before the timer reaches zero.
                  </p>
                </div>

                {/* Pulsing Timer Display */}
                <div className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.08] shadow-sm">
                  <Clock className="w-6 h-6 text-[#0071E3] animate-pulse" />
                  <span className="text-[32px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7] font-mono tracking-tight tabular-nums">
                    {formatTimer(lockRemainingSeconds)}
                  </span>
                </div>

                {lockError && (
                  <div className="p-3 rounded-xl bg-[#FF3B30]/10 text-[#FF3B30] text-[13px] font-medium">
                    {lockError}
                  </div>
                )}
              </div>

              {/* Selected Reservation Breakdown */}
              <div className="p-5 rounded-2xl bg-[#F5F5F7] dark:bg-[#2C2C2E] border border-black/[0.04] space-y-4">
                <h4 className="text-[14px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                  Fee Structure & Move-in Checklist
                </h4>

                <div className="space-y-2 text-[13px]">
                  {(() => {
                    const price = getRoomPrice(selectedRoom);
                    return (
                      <>
                        <div className="flex justify-between py-1 border-b border-black/[0.04]">
                          <span className="text-[#86868B]">Hostel Accommodation Rent ({selectedRoom.capacity}-Sharing)</span>
                          <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums">₹{price.rent.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-black/[0.04]">
                          <span className="text-[#86868B]">Mess Catering Advance (Unlimited 4-Meals / Day)</span>
                          <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums">₹{price.mess.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-black/[0.04]">
                          <span className="text-[#86868B]">Campus Facilities & Hot Water Geyser Maintenance</span>
                          <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums">₹{price.maint.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between pt-2 text-[16px] font-bold">
                          <span className="text-[#1D1D1F] dark:text-[#F5F5F7]">Total Amount Payable</span>
                          <span className="text-[#0071E3] tabular-nums">₹{price.total.toLocaleString()}</span>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-3">
                <label className="text-[14px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] block">
                  Select Payment Gateway
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'UPI', label: 'UPI / QR Code', icon: QrCode },
                    { id: 'Card', label: 'Debit / Credit Card', icon: CreditCard },
                    { id: 'NetBanking', label: 'Net Banking', icon: Building2 }
                  ].map(m => {
                    const Icon = m.icon;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id as any)}
                        className={`p-3.5 rounded-xl border flex flex-col items-center gap-1.5 text-center transition-all ${
                          paymentMethod === m.id
                            ? 'bg-[#0071E3]/10 text-[#0071E3] border-[#0071E3] shadow-sm font-semibold'
                            : 'bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-[#F5F5F7] border-black/[0.08]'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="text-[12px]">{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3 Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-black/[0.06] dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => {
                    releaseBedLock(selectedRoom.id, selectedBedNumber);
                    setStep(2);
                  }}
                  className="px-5 h-11 rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] font-medium text-[14px]"
                >
                  Change Bed
                </button>
                <button
                  type="button"
                  disabled={lockRemainingSeconds <= 0 || isProcessingPayment}
                  onClick={handleCompleteCheckout}
                  className="px-7 h-12 rounded-full bg-[#34C759] hover:bg-[#2FB34F] disabled:opacity-40 text-white font-semibold text-[15px] flex items-center gap-2 shadow-md transition-all"
                >
                  {isProcessingPayment ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Authorizing Payment...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4" />
                      Pay & Finalize Admission
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: DOWNLOADABLE PDF RECEIPT & ADMISSION CONFIRMATION */}
          {step === 4 && completedReceipt && (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Official Printable PDF Receipt Card */}
              <div 
                id="hostel-admission-receipt"
                className="p-8 rounded-3xl bg-white dark:bg-[#1C1C1E] border-2 border-black/[0.12] dark:border-white/[0.16] shadow-lg space-y-6 text-[#1D1D1F] dark:text-[#F5F5F7]"
              >
                {/* Receipt Header */}
                <div className="flex items-start justify-between border-b border-black/[0.1] pb-5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-[#0071E3] text-white flex items-center justify-center font-bold text-[14px]">
                        HV
                      </div>
                      <h3 className="text-[18px] font-bold tracking-tight">
                        Aryabhata Central Engineering Hostel
                      </h3>
                    </div>
                    <p className="text-[12px] text-[#86868B]">
                      Main Tech Campus • Office of the Chief Warden & Housing Accounts
                    </p>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#FF9500]/15 text-[#FF9500] border border-[#FF9500]/30">
                      <Clock className="w-3.5 h-3.5" />
                      APPLICATION SUBMITTED • AWAITING ADMISSION STAFF APPROVAL
                    </span>
                  </div>

                  <div className="text-right space-y-1">
                    <div className="font-mono text-[16px] font-bold text-[#0071E3]">
                      {completedReceipt.receiptNumber}
                    </div>
                    <div className="text-[11px] text-[#86868B] tabular-nums">
                      {completedReceipt.paidAt}
                    </div>
                  </div>
                </div>

                {/* Status Notice */}
                <div className="p-4 rounded-2xl bg-[#0071E3]/5 border border-[#0071E3]/20 space-y-1.5 text-[12px]">
                  <div className="font-semibold text-[#0071E3] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    Routed to Admission Staff (Mr. Satish Chandra • INC-FEES)
                  </div>
                  <p className="text-[#86868B] leading-relaxed">
                    Your 17-point admission application for Room {completedReceipt.allocatedRoom} ({completedReceipt.sharingType}) and fee transaction reference ({completedReceipt.transactionRef}) have been submitted to the Admission Staff queue. Once audited and approved, your resident credentials (Username: STU-{completedReceipt.usn}, Password: Date of Birth) will be dispatched to your email.
                  </p>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-[13px]">
                  <div>
                    <span className="text-[#86868B] block text-[11px]">Student Name</span>
                    <span className="font-bold text-[15px]">{completedReceipt.studentName}</span>
                  </div>
                  <div>
                    <span className="text-[#86868B] block text-[11px]">USN Seat Number</span>
                    <span className="font-mono font-bold text-[15px]">{completedReceipt.usn}</span>
                  </div>
                  <div>
                    <span className="text-[#86868B] block text-[11px]">Allocated Wing & Room</span>
                    <span className="font-bold text-[15px] text-[#0071E3]">
                      Room {completedReceipt.allocatedRoom} ({completedReceipt.sharingType})
                    </span>
                  </div>
                  <div>
                    <span className="text-[#86868B] block text-[11px]">Academic Course</span>
                    <span className="font-medium">{completedReceipt.course}</span>
                  </div>
                  <div>
                    <span className="text-[#86868B] block text-[11px]">Reporting Move-in Date</span>
                    <span className="font-bold text-[#34C759]">{completedReceipt.moveInDate}</span>
                  </div>
                  <div>
                    <span className="text-[#86868B] block text-[11px]">Payment Mode & Ref</span>
                    <span className="font-mono text-[12px]">{completedReceipt.paymentMethod} • {completedReceipt.transactionRef}</span>
                  </div>
                </div>

                {/* QR Code & Verification Footprint */}
                <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F5F5F7] dark:bg-[#2C2C2E] border border-black/[0.06]">
                  <div className="space-y-1 max-w-md">
                    <span className="text-[12px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center gap-1.5">
                      <QrCode className="w-4 h-4 text-[#0071E3]" />
                      Tamper-Proof Scannable QR Security Code
                    </span>
                    <p className="text-[11px] text-[#86868B]">
                      Present this QR code to Main Gate Security (Officer Bahadur Singh) on move-in day for automatic room key release.
                    </p>
                  </div>
                  <div className="w-16 h-16 rounded-xl bg-white p-1 border border-black/[0.1] flex items-center justify-center">
                    <QrCode className="w-14 h-14 text-black" />
                  </div>
                </div>

                {/* Total Paid Callout */}
                <div className="flex items-center justify-between pt-3 border-t border-black/[0.1]">
                  <div>
                    <span className="text-[12px] text-[#86868B] block">Total Amount Cleared</span>
                    <span className="text-[22px] font-bold text-[#34C759] tabular-nums">
                      ₹{completedReceipt.totalAmountPaid.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-right text-[11px] text-[#86868B]">
                    <span>Digitally Signed by</span>
                    <div className="font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">Dr. S. Kulkarni (Chief Warden)</div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleDownloadReceipt}
                  className="w-full sm:w-auto px-6 h-11 rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] hover:bg-black/5 text-[#1D1D1F] dark:text-[#F5F5F7] font-medium text-[14px] flex items-center justify-center gap-2 border border-black/[0.08]"
                >
                  <Download className="w-4 h-4" />
                  Print / Download PDF Receipt
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto px-8 h-12 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold text-[15px] flex items-center justify-center gap-2 shadow-md transition-all apple-press"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  Done • Awaiting Verification
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
