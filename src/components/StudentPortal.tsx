'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Home,
  Utensils, 
  Sparkles, 
  Wrench, 
  ShieldCheck, 
  Flame, 
  Clock, 
  ThumbsUp, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronRight, 
  Plus, 
  Star, 
  Calendar, 
  MapPin, 
  Send, 
  MessageSquare, 
  X, 
  Camera, 
  Info,
  Droplets,
  HeartPulse,
  UserCheck,
  CreditCard,
  Download,
  Bell,
  Users,
  Ticket,
  RotateCw,
  Printer,
  Navigation,
  Vote,
  Award,
  FileText,
  ExternalLink,
  QrCode,
  Check,
  ArrowRight,
  Shield,
  Layers,
  Inbox,
  Share2
} from 'lucide-react';
import { GoogleDocModal } from '@/components/GoogleDocModal';
import { 
  MealType, 
  DayOfWeek, 
  TasteRating, 
  ComplaintCategory, 
  ComplaintPriority,
  Complaint 
} from '@/types';
import { CameraCaptureModal } from '@/components/CameraCaptureModal';
import { LocationBadge } from '@/components/LocationBadge';

export function StudentPortal() {
  const { 
    currentUser, 
    rooms,
    units,
    fees,
    weeklyMenu, 
    mealFeedbacks, 
    complaints, 
    cleaningRequests, 
    hotWaterStatus, 
    gatePasses, 
    announcements,
    payStudentFee,
    addComplaint, 
    upvoteComplaint, 
    addComplaintComment, 
    escalateToChiefWarden, 
    rateComplaintResolution, 
    reopenComplaint,
    addMealFeedback, 
    toggleMealSkip, 
    isMealSkipped,
    requestCleaning, 
    rateCleaningRequest,
    reportColdWater,
    createGatePass,
    markGateDeparture,
    markGateArrival,
    cancelGatePass,
    menuPolls,
    voteMenuOption,
    idCardConfig,
    googleDocForms
  } = useApp();

  const [activeTab, setActiveTab] = useState<'room' | 'complaints' | 'mess' | 'fees' | 'gatepass' | 'notices' | 'idcard'>('room');
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('Monday');
  const [idCardSide, setIdCardSide] = useState<'front' | 'back'>('front');
  const [showMyGoogleDocModal, setShowMyGoogleDocModal] = useState(false);
  
  // Modals state
  const [showNewComplaintModal, setShowNewComplaintModal] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [compLocation, setCompLocation] = useState<string | null>(null);
  const [compCustomLocation, setCompCustomLocation] = useState('');
  const [gpLocation, setGpLocation] = useState<string | null>(null);
  const [mealLocation, setMealLocation] = useState<string | null>(null);
  const [mealCustomLocation, setMealCustomLocation] = useState('');
  const [cleanLocation, setCleanLocation] = useState<string | null>(null);
  const [cleanCustomLocation, setCleanCustomLocation] = useState('');
  const [studentLiveLocation, setStudentLiveLocation] = useState<string | null>(null);
  const [showMealFeedbackModal, setShowMealFeedbackModal] = useState<{ open: boolean; mealType: MealType; day: DayOfWeek }>({
    open: false,
    mealType: 'lunch',
    day: 'Monday'
  });
  const [showCleaningModal, setShowCleaningModal] = useState(false);
  const [showNewGatePassModal, setShowNewGatePassModal] = useState(false);

  // Fee Payment Modal State
  const [showPayFeeModal, setShowPayFeeModal] = useState(false);
  const [isAiPolishingComp, setIsAiPolishingComp] = useState(false);
  const [isAiDraftingPassReason, setIsAiDraftingPassReason] = useState(false);
  const [payFeeAmount, setPayFeeAmount] = useState<number>(0);
  const [payFeeMethod, setPayFeeMethod] = useState<'Online' | 'Cash' | 'Net Banking' | 'Cheque or DD'>('Online');
  const [payFeeRef, setPayFeeRef] = useState('');
  const [payFeeSuccessMsg, setPayFeeSuccessMsg] = useState<string | null>(null);

  // New Complaint Form State
  const [newCompTitle, setNewCompTitle] = useState('');
  const [newCompDesc, setNewCompDesc] = useState('');
  const [newCompCategory, setNewCompCategory] = useState<ComplaintCategory>('mess_food');
  const [newCompPriority, setNewCompPriority] = useState<ComplaintPriority>('high');
  const [newCompPhoto, setNewCompPhoto] = useState('');

  // Meal Feedback Form State
  const [mealRatingVal, setMealRatingVal] = useState<number>(3);
  const [mealTasteVal, setMealTasteVal] = useState<TasteRating>('Tasteless');
  const [mealHygieneVal, setMealHygieneVal] = useState<number>(3);
  const [mealTagsVal, setMealTagsVal] = useState<string[]>(['No Salt', 'Cold Food']);
  const [mealCommentVal, setMealCommentVal] = useState('');

  // Cleaning Form State
  const [cleanTimeSlot, setCleanTimeSlot] = useState('09:00 AM - 11:00 AM');
  const [cleanDate, setCleanDate] = useState('2026-11-12');
  const [cleanNotes, setCleanNotes] = useState('');

  // Gate Pass Form State
  const [gpDestination, setGpDestination] = useState('');
  const [gpReason, setGpReason] = useState('');
  const [gpOutTime, setGpOutTime] = useState('05:00 PM');
  const [gpReturnTime, setGpReturnTime] = useState('09:30 PM');
  const [gpType, setGpType] = useState<'adult_day_outing' | 'college_academic' | 'overnight_leave' | 'emergency'>('adult_day_outing');

  // Filter complaints
  const [complaintFilter, setComplaintFilter] = useState<'all' | 'mine' | 'breached' | 'mess' | 'hotwater' | 'cleaning'>('all');

  // Student specific data
  const myRoom = rooms.find(r => r.roomNumber === currentUser.roomNumber) || rooms[0];
  const myUnit = units.find(u => u.id === myRoom?.unitId) || units[0];
  const myFee = fees.find(f => f.studentId === currentUser.id || f.studentLoginId === currentUser.loginId);
  const myActivePass = gatePasses.find(gp => gp.studentId === currentUser.id && (gp.status === 'active' || gp.status === 'departed'));
  const myFloorHw = hotWaterStatus.find(h => h.block === (currentUser.block || 'Block-B') && h.floor === 3);

  // Filtered complaints
  const filteredComplaints = complaints.filter(c => {
    if (complaintFilter === 'mine') return c.studentId === currentUser.id;
    if (complaintFilter === 'breached') return c.isBreached && c.status !== 'resolved';
    if (complaintFilter === 'mess') return c.category === 'mess_food';
    if (complaintFilter === 'hotwater') return c.category === 'hot_water';
    if (complaintFilter === 'cleaning') return c.category === 'room_cleaning';
    return true;
  });

  const handleAutofillLocationFor = (type: 'complaint' | 'gatepass' | 'mess' | 'clean') => {
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const locStr = `${pos.coords.latitude.toFixed(4)}°N, ${pos.coords.longitude.toFixed(4)}°E (±${Math.round(pos.coords.accuracy)}m)`;
          if (type === 'complaint') {
            setCompCustomLocation(`Room ${myRoom?.roomNumber || '304'} [Live GPS: ${locStr}]`);
            setCompLocation(locStr);
          } else if (type === 'gatepass') {
            setGpDestination((prev) => prev ? `${prev} [Exit GPS: ${locStr}]` : `City Library [Exit GPS: ${locStr}]`);
            setGpLocation(locStr);
          } else if (type === 'mess') {
            setMealCustomLocation(`Mess Dining Table [GPS: ${locStr}]`);
            setMealLocation(locStr);
          } else if (type === 'clean') {
            setCleanCustomLocation(`Room ${myRoom?.roomNumber || '304'}, Floor 3 [GPS: ${locStr}]`);
            setCleanLocation(locStr);
          }
        },
        () => {
          const fallback = 'Hostel Complex [19.0760°N, 72.8777°E]';
          if (type === 'complaint') setCompCustomLocation(`Room ${myRoom?.roomNumber || '304'} [${fallback}]`);
          if (type === 'gatepass') setGpDestination((prev) => prev ? `${prev} [${fallback}]` : `City Library [${fallback}]`);
          if (type === 'mess') setMealCustomLocation(`Mess Dining Hall [${fallback}]`);
          if (type === 'clean') setCleanCustomLocation(`Room ${myRoom?.roomNumber || '304'} [${fallback}]`);
        },
        { timeout: 6000 }
      );
    }
  };

  const handleCreateComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompTitle.trim() || !newCompDesc.trim()) return;

    const locTag = compCustomLocation || compLocation;
    const finalDesc = locTag
      ? `${newCompDesc}\n\n[Incident Location: ${locTag}]`
      : newCompDesc;

    addComplaint({
      title: newCompTitle,
      description: finalDesc,
      category: newCompCategory,
      priority: newCompPriority,
      photoUrl: newCompPhoto || undefined,
      locationCoords: locTag || undefined
    });

    setNewCompTitle('');
    setNewCompDesc('');
    setNewCompPhoto('');
    setCompLocation(null);
    setCompCustomLocation('');
    setShowNewComplaintModal(false);
  };

  const handleMealFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const locTag = mealCustomLocation || mealLocation || studentLiveLocation || undefined;
    addMealFeedback({
      day: showMealFeedbackModal.day,
      mealType: showMealFeedbackModal.mealType,
      date: new Date().toISOString().split('T')[0],
      rating: mealRatingVal,
      taste: mealTasteVal,
      hygieneRating: mealHygieneVal,
      tags: mealTagsVal,
      comment: mealCommentVal,
      locationCoords: locTag
    });

    setShowMealFeedbackModal({ open: false, mealType: 'lunch', day: 'Monday' });
    setMealCommentVal('');
    setMealLocation(null);
    setMealCustomLocation('');
  };

  const handleCleaningSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const locTag = cleanCustomLocation || cleanLocation || studentLiveLocation || undefined;
    requestCleaning({
      date: cleanDate,
      timeSlot: cleanTimeSlot,
      specialInstructions: cleanNotes,
      locationCoords: locTag
    });
    setCleanNotes('');
    setCleanLocation(null);
    setCleanCustomLocation('');
    setShowCleaningModal(false);
  };

  const handleGatePassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gpDestination.trim()) return;
    createGatePass({
      destination: gpDestination,
      reason: gpReason || 'Regular evening errands / books purchase',
      passType: gpType,
      outTimeExpected: gpOutTime,
      returnTimeExpected: gpReturnTime,
      outLocationCoords: gpLocation || undefined
    });
    setGpDestination('');
    setGpReason('');
    setGpLocation(null);
    setShowNewGatePassModal(false);
  };

  const currentDayMenu = weeklyMenu.find(m => m.day === selectedDay) || weeklyMenu[0];

  // Helper for incharge routing badge info
  const getRoutingInfo = (category: ComplaintCategory) => {
    switch (category) {
      case 'mess_food':
        return { incharge: 'Mr. Ramesh Verma', role: 'Food Incharge', tag: 'Routed to Food Incharge' };
      case 'hot_water':
        return { incharge: 'Mr. Rajesh Kumar', role: 'Water Incharge', tag: 'Routed to Water Incharge' };
      case 'room_cleaning':
        return { incharge: 'Mrs. Shanti Devi', role: 'Cleaning Incharge', tag: 'Routed to Cleaning Incharge' };
      case 'plumbing':
        return { incharge: 'Mr. Rajesh Kumar', role: 'Plumbing Incharge', tag: 'Routed to Plumbing Incharge' };
      case 'electrical':
        return { incharge: 'Mr. Rajesh Kumar', role: 'Electrical Incharge', tag: 'Routed to Electrical Incharge' };
      default:
        return { incharge: 'Dr. S. Kulkarni', role: 'Chief Warden', tag: 'Routed to Chief Warden' };
    }
  };

  // Helper for crisp SLA countdown calculation
  const getSlaRemainingText = (createdAt: string, slaHours: number, isResolved: boolean) => {
    if (isResolved) return 'Resolved within SLA';
    const createdTime = new Date(createdAt).getTime();
    const slaDeadline = createdTime + slaHours * 3600 * 1000;
    const now = Date.now();
    const diffMs = slaDeadline - now;
    if (diffMs <= 0) {
      const overdueMins = Math.abs(Math.round(diffMs / (60 * 1000)));
      const overdueHours = Math.floor(overdueMins / 60);
      const mins = overdueMins % 60;
      return `Breached by ${overdueHours}h ${mins}m`;
    }
    const remainingMins = Math.round(diffMs / (60 * 1000));
    const hours = Math.floor(remainingMins / 60);
    const mins = remainingMins % 60;
    return `${hours}h ${mins}m remaining`;
  };

  return (
    <div className="max-w-[1120px] mx-auto space-y-6 font-apple text-[#1D1D1F]">
      {/* Student Profile & Quick Overview Card (Apple HIG Elevated Card) */}
      <div className="bg-white rounded-[20px] p-6 border border-[rgba(0,0,0,0.06)] shadow-apple relative overflow-hidden transition-all duration-300">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <img 
              src={currentUser.avatar} 
              alt={currentUser.name} 
              className="w-16 h-16 rounded-2xl object-cover border border-[rgba(0,0,0,0.08)] shadow-apple-sm"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-[#1D1D1F]">{currentUser.name}</h1>
                <span className="font-mono bg-[#E8E8ED] text-[#1D1D1F] text-xs px-2.5 py-0.5 rounded-full font-semibold tabular-nums">
                  ID: {currentUser.loginId}
                </span>
                <span className="bg-[#34C759]/10 text-[#34C759] border border-[#34C759]/20 text-xs px-2.5 py-0.5 rounded-full font-semibold flex items-center gap-1">
                  <UserCheck className="w-[18px] h-[18px]" strokeWidth={1.75} />
                  Age: {currentUser.age} (Adult Resident)
                </span>
                <span className="bg-[#007AFF]/10 text-[#007AFF] border border-[#007AFF]/20 text-xs px-2.5 py-0.5 rounded-full font-medium">
                  Room {currentUser.roomNumber}, {currentUser.block}
                </span>
              </div>
              <p className="text-[#86868B] text-[13px] mt-1.5">
                {currentUser.course} • {currentUser.year} • Password (DOB): <code className="bg-[#E8E8ED] px-1.5 py-0.5 rounded text-[#1D1D1F] font-mono text-[11px] tabular-nums">{currentUser.dateOfBirth}</code>
              </p>
              
              {/* Highlight 21+ Gate Policy & Direct Incharge Guarantee */}
              <div className="mt-3.5 flex flex-wrap items-center gap-2 text-[13px] text-[#1D1D1F] bg-[#F5F5F7] px-3.5 py-2 rounded-2xl border border-[rgba(0,0,0,0.05)] max-w-2xl">
                <span className="font-semibold text-[#0071E3] flex items-center gap-1.5">
                  <ShieldCheck className="w-[18px] h-[18px] text-[#0071E3]" strokeWidth={1.75} />
                  Direct Incharge Routing:
                </span>
                <span className="text-[#86868B]">
                  Food complaints reach <strong className="text-[#1D1D1F]">Food Incharge</strong>, water reaches <strong className="text-[#1D1D1F]">Water Incharge</strong>. 
                  As a 21-year-old resident, you have <strong className="text-[#1D1D1F]">instant self-service gate pass</strong> rights.
                </span>
              </div>
            </div>
          </div>

          {/* Quick Real-Time Status Widgets (Apple Inset Cards) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className={`p-3.5 rounded-2xl border text-xs transition-all ${
              myFloorHw?.status === 'operational'
                ? 'bg-[#34C759]/8 border-[#34C759]/20 text-[#1D1D1F]'
                : 'bg-[#FF3B30]/8 border-[#FF3B30]/20 text-[#1D1D1F]'
            }`}>
              <div className="flex items-center justify-between font-semibold">
                <span className="flex items-center gap-1.5">
                  <Flame className="w-[18px] h-[18px] text-[#FF9500]" strokeWidth={1.75} /> 3rd Flr Geyser
                </span>
                <span className={`w-2 h-2 rounded-full ${myFloorHw?.status === 'operational' ? 'bg-[#34C759]' : 'bg-[#FF3B30] animate-ping'}`}></span>
              </div>
              <p className="mt-1 font-bold text-sm tabular-nums">
                {myFloorHw?.status === 'operational' ? `${myFloorHw.temperature}°C (Hot)` : 'Cold / Tripping!'}
              </p>
              <p className="text-[11px] text-[#86868B] mt-0.5">
                {myFloorHw?.status === 'operational' ? 'Heating Active' : 'Under Incharge SLA'}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
              <div className="flex items-center justify-between font-semibold">
                <span className="flex items-center gap-1.5">
                  <Ticket className="w-[18px] h-[18px] text-[#0071E3]" strokeWidth={1.75} /> Gate Outpass
                </span>
                <span className="text-[10px] bg-[#0071E3]/10 text-[#0071E3] px-1.5 py-0.5 rounded-full font-medium">21+ Self</span>
              </div>
              <p className="mt-1 font-bold text-sm text-[#1D1D1F] font-mono tabular-nums">
                {myActivePass ? myActivePass.passCode : 'No Active Pass'}
              </p>
              <p className="text-[11px] text-[#86868B] mt-0.5">
                {myActivePass ? (myActivePass.status === 'departed' ? 'Outside Campus' : 'Ready at Gate') : 'Generate in 10s'}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F] col-span-2 sm:col-span-1">
              <div className="flex items-center justify-between font-semibold">
                <span className="flex items-center gap-1.5">
                  <CreditCard className="w-[18px] h-[18px] text-[#34C759]" strokeWidth={1.75} /> Fees Status
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                  myFee?.status === 'paid' ? 'bg-[#34C759]/15 text-[#34C759]' : 'bg-[#FF9500]/15 text-[#FF9500]'
                }`}>
                  {myFee?.status || 'Active'}
                </span>
              </div>
              <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
                {myFee ? `₹${myFee.paidAmount.toLocaleString()} / ₹${myFee.totalAmount.toLocaleString()}` : 'Settled'}
              </p>
              <p className="text-[11px] text-[#86868B] mt-0.5">Hostel + Mess Fee</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Apple Segmented Tab Navigation Bar */}
      <div className="bg-[#E8E8ED]/80 backdrop-blur-md rounded-full p-1.5 border border-[rgba(0,0,0,0.04)] flex flex-wrap gap-1 shadow-2xs">
        <button
          onClick={() => setActiveTab('room')}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium transition-all apple-press ${
            activeTab === 'room' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
          }`}
        >
          <Home className="w-[18px] h-[18px]" strokeWidth={1.75} />
          <span>1. Room Details</span>
        </button>

        <button
          onClick={() => setActiveTab('complaints')}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium transition-all apple-press ${
            activeTab === 'complaints' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
          }`}
        >
          <AlertTriangle className="w-[18px] h-[18px] text-[#FF3B30]" strokeWidth={1.75} />
          <span>2. Complaints & SLA</span>
          <span className="bg-[#FF3B30]/10 text-[#FF3B30] px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums">
            {complaints.filter(c => c.status !== 'resolved').length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('mess')}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium transition-all apple-press ${
            activeTab === 'mess' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
          }`}
        >
          <Utensils className="w-[18px] h-[18px] text-[#FF9500]" strokeWidth={1.75} />
          <span>3. Mess & Diet</span>
        </button>

        <button
          onClick={() => setActiveTab('fees')}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium transition-all apple-press ${
            activeTab === 'fees' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
          }`}
        >
          <CreditCard className="w-[18px] h-[18px] text-[#34C759]" strokeWidth={1.75} />
          <span>4. Fees & Receipts</span>
        </button>

        <button
          onClick={() => setActiveTab('gatepass')}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium transition-all apple-press ${
            activeTab === 'gatepass' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
          }`}
        >
          <Ticket className="w-[18px] h-[18px] text-[#0071E3]" strokeWidth={1.75} />
          <span>5. Gate Outpass</span>
          {myActivePass && <span className="w-2 h-2 rounded-full bg-[#34C759] animate-pulse"></span>}
        </button>

        <button
          onClick={() => setActiveTab('notices')}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium transition-all apple-press ${
            activeTab === 'notices' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
          }`}
        >
          <Bell className="w-[18px] h-[18px] text-[#AF52DE]" strokeWidth={1.75} />
          <span>6. Notices</span>
          <span className="bg-[#E8E8ED] text-[#1D1D1F] px-1.5 py-0.2 rounded-full text-[11px] tabular-nums font-semibold">
            {announcements.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('idcard')}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium transition-all apple-press ${
            activeTab === 'idcard' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
          }`}
        >
          <UserCheck className="w-[18px] h-[18px] text-[#0071E3]" strokeWidth={1.75} />
          <span>7. Virtual ID</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: ROOM DETAILS                                                       */}
      {/* ========================================================================= */}
      {activeTab === 'room' && (
        <div className="space-y-6">
          <div className="bg-white rounded-[20px] p-6 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[rgba(0,0,0,0.06)] pb-4">
              <div>
                <h2 className="text-lg font-bold text-[#1D1D1F] flex items-center gap-2 tracking-tight">
                  <Home className="w-[18px] h-[18px] text-[#0071E3]" strokeWidth={1.75} />
                  <span>My Allocated Room: Room {currentUser.roomNumber} ({currentUser.block})</span>
                </h2>
                <p className="text-xs text-[#86868B] mt-0.5">
                  Unit: {myUnit?.name || 'Unit 2'} • Floor: 3 • Capacity: {myRoom?.capacity || 2} Beds
                </p>
              </div>

              <button
                onClick={() => setShowCleaningModal(true)}
                className="bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold px-4 py-2 rounded-full text-xs flex items-center gap-1.5 shadow-apple-sm apple-press transition-all shrink-0"
              >
                <Sparkles className="w-[18px] h-[18px]" strokeWidth={1.75} />
                <span>Request Room Cleaning</span>
              </button>
            </div>

            {/* Room Features Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-[#F5F5F7] border border-[rgba(0,0,0,0.06)] space-y-2">
                <span className="font-bold text-[#86868B] uppercase text-[10px] tracking-wider">Room Occupants / Roommates</span>
                <div className="space-y-1 font-semibold text-[#1D1D1F]">
                  <p className="text-[#0071E3]">✓ {currentUser.name} (You - Age {currentUser.age})</p>
                  <p className="text-[#86868B]">✓ Amit Verma (Roll 2023-CS-18)</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F5F5F7] border border-[rgba(0,0,0,0.06)] space-y-2">
                <span className="font-bold text-[#86868B] uppercase text-[10px] tracking-wider">Hot Water / Geyser Status</span>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#1D1D1F] text-sm tabular-nums">{myFloorHw?.temperature || 18}°C</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    myFloorHw?.status === 'operational' ? 'bg-[#34C759]/15 text-[#34C759]' : 'bg-[#FF3B30]/15 text-[#FF3B30]'
                  }`}>
                    {myFloorHw?.status.toUpperCase() || 'MAINTENANCE'}
                  </span>
                </div>
                <p className="text-[#86868B] text-[11px]">
                  Scheduled: 06:00 AM - 09:30 AM & 06:00 PM - 08:30 PM
                </p>

                {myFloorHw?.status !== 'operational' && (
                  <button
                    type="button"
                    onClick={() => {
                      reportColdWater(myFloorHw?.id || 'hw_b_3', studentLiveLocation || undefined);
                      alert('🚨 Cold water report dispatched to Mr. Rajesh Kumar (Water Incharge) with your live GPS coordinates stamped!');
                    }}
                    className="w-full mt-2 py-1.5 bg-[#FF3B30] hover:bg-[#FF453A] text-white rounded-full text-[11px] font-semibold shadow-xs flex items-center justify-center gap-1 apple-press transition-all"
                  >
                    <Flame className="w-[18px] h-[18px]" strokeWidth={1.75} />
                    <span>Report Cold Water (Stamp Live GPS)</span>
                  </button>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-[#F5F5F7] border border-[rgba(0,0,0,0.06)] space-y-2">
                <span className="font-bold text-[#86868B] uppercase text-[10px] tracking-wider">Cleanliness Status</span>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#1D1D1F] text-sm">Needs Attention</span>
                  <span className="text-[10px] font-bold bg-[#FF9500]/15 text-[#FF9500] px-2 py-0.5 rounded-full">
                    Sweep Due
                  </span>
                </div>
                <p className="text-[#86868B] text-[11px]">Last mopped: 4 days ago</p>
              </div>
            </div>

            {/* Live Campus Geolocation Badge with Continuous Satellite Telemetry */}
            <LocationBadge 
              autoRequest={true}
              watchMode={true}
              onLocationUpdate={(loc) => setStudentLiveLocation(loc)}
              label="Student Resident Live Geolocation (Campus Perimeter Verification)"
            />

            {/* Recent Cleaning Requests for this room */}
            <div className="pt-2">
              <h3 className="font-bold text-[#1D1D1F] text-xs mb-2">Cleaning Requests History for Room {currentUser.roomNumber}:</h3>
              <div className="space-y-2">
                {cleaningRequests.map(cr => (
                  <div key={cr.id} className="p-3 rounded-xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-[#1D1D1F]">{cr.timeSlot} on {cr.date}</span>
                      <p className="text-[#86868B] text-[11px]">{cr.specialInstructions || 'Regular sweep & mop'}</p>
                    </div>
                    <span className="bg-[#0071E3]/10 text-[#0071E3] font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase">
                      {cr.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 17-Point Verified Onboarding Profile Section */}
            <div className="p-5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[rgba(0,0,0,0.06)] pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#0071E3] text-white flex items-center justify-center shadow-apple-sm">
                    <FileText className="w-[18px] h-[18px]" strokeWidth={1.75} />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#1D1D1F] text-xs sm:text-sm">
                      Verified 17-Point Onboarding & Google Document Profile
                    </h3>
                    <p className="text-[11px] text-[#86868B]">
                      Audited by Chief Accounts & Fee Incharge Mr. Satish Chandra • Linked Hostel Email Dispatch Active
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowMyGoogleDocModal(true)}
                  className="bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 shadow-apple-sm apple-press transition-all shrink-0"
                >
                  <ExternalLink className="w-[18px] h-[18px]" strokeWidth={1.75} />
                  <span>View Google Document (17 Details)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="bg-white p-3 rounded-xl border border-[rgba(0,0,0,0.06)] space-y-1 shadow-2xs">
                  <span className="text-[#86868B] text-[10px] uppercase font-bold tracking-wider block">Parents Verification</span>
                  <p className="font-semibold text-[#1D1D1F]">Father: {currentUser.fatherName || 'Mahesh Sharma'}</p>
                  <p className="text-[#86868B]">Mother: {currentUser.motherName || 'Kavita Sharma'}</p>
                  <p className="text-[#86868B] font-mono text-[11px] tabular-nums">{currentUser.parentsContact || '+91 98765 11223'}</p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-[rgba(0,0,0,0.06)] space-y-1 shadow-2xs">
                  <span className="text-[#86868B] text-[10px] uppercase font-bold tracking-wider block">Local Guardian</span>
                  <p className="font-semibold text-[#1D1D1F]">{currentUser.localGuardianName || 'Mr. Sanjay Sharma (Uncle)'}</p>
                  <p className="text-[#86868B] font-mono text-[11px] tabular-nums">{currentUser.localGuardianContact || '+91 98220 44556'}</p>
                  <span className="text-[10px] text-[#34C759] font-medium block">✓ Verified for Outings</span>
                </div>

                <div className="bg-white p-3 rounded-xl border border-[rgba(0,0,0,0.06)] space-y-1 shadow-2xs">
                  <span className="text-[#86868B] text-[10px] uppercase font-bold tracking-wider block">Mother Tongue & Reg No</span>
                  <p className="font-bold text-[#1D1D1F]">{currentUser.motherTongue || 'Hindi'}</p>
                  <p className="font-mono text-[#0071E3] font-bold tabular-nums">{currentUser.rollNumber || currentUser.collegeRollNumber || '2026-ENG-201'}</p>
                  <p className="text-[#86868B] text-[10px]">{currentUser.course || 'B.Tech'}</p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-[rgba(0,0,0,0.06)] space-y-1 shadow-2xs">
                  <span className="text-[#86868B] text-[10px] uppercase font-bold tracking-wider block">ID Proof & Fee Payment</span>
                  <p className="font-bold text-[#1D1D1F]">{currentUser.idProofType || 'Aadhaar Card'}</p>
                  <span className="bg-[#34C759]/15 text-[#34C759] text-[10px] font-bold px-2 py-0.5 rounded-full inline-block">
                    ✓ Fee Paid via {currentUser.feePaymentMethod || 'Online (UPI / Net Banking)'}
                  </span>
                  <p className="text-[10px] text-[#86868B]">Verified by Accounts Incharge</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: COMPLAINTS & SLA TAB                                               */}
      {/* ========================================================================= */}
      {activeTab === 'complaints' && (
        <div className="space-y-6">
          {/* Top Summary Strip: 3 Equal-Width Inset Metric Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#F5F5F7] rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] transition-all">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-[#86868B] uppercase tracking-wider">Open Tickets</span>
                <span className="w-2 h-2 rounded-full bg-[#0071E3]" />
              </div>
              <div className="mt-2 text-3xl font-bold tracking-tight text-[#1D1D1F] tabular-nums">
                {complaints.filter(c => c.status !== 'resolved').length}
              </div>
              <p className="text-[12px] text-[#86868B] mt-1">Directly assigned across incharges</p>
            </div>

            <div className="bg-[#F5F5F7] rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] transition-all">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-[#86868B] uppercase tracking-wider">Active SLA Countdowns</span>
                <span className="w-2 h-2 rounded-full bg-[#FF9500] animate-pulse" />
              </div>
              <div className="mt-2 text-3xl font-bold tracking-tight text-[#FF9500] tabular-nums">
                {complaints.filter(c => c.status !== 'resolved').length}
              </div>
              <p className="text-[12px] text-[#86868B] mt-1">Guaranteed resolution windows</p>
            </div>

            <div className="bg-[#F5F5F7] rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] transition-all">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-[#86868B] uppercase tracking-wider">Resolved This Month</span>
                <span className="w-2 h-2 rounded-full bg-[#34C759]" />
              </div>
              <div className="mt-2 text-3xl font-bold tracking-tight text-[#34C759] tabular-nums">
                {complaints.filter(c => c.status === 'resolved').length}
              </div>
              <p className="text-[12px] text-[#86868B] mt-1">Verified with student closure stamp</p>
            </div>
          </div>

          {/* Main Area: Clean Two-Column Split (65% active list / 35% compact new complaint form) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 65%: Active Complaint List */}
            <div className="lg:col-span-8 space-y-4">
              {/* Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                <span className="text-[#86868B] font-semibold uppercase tracking-wider text-[11px] mr-1">Filter:</span>
                {[
                  { id: 'all', label: `All (${complaints.length})` },
                  { id: 'mine', label: 'Filed by Me' },
                  { id: 'breached', label: `SLA Breached (${complaints.filter(c => c.isBreached && c.status !== 'resolved').length})` },
                  { id: 'mess', label: 'Mess & Food' },
                  { id: 'hotwater', label: 'Hot Water' },
                  { id: 'cleaning', label: 'Cleanliness' }
                ].map(f => (
                  <button
                    key={f.id}
                    onClick={() => setComplaintFilter(f.id as any)}
                    className={`px-3 py-1.5 rounded-full font-medium transition-all shrink-0 apple-press ${
                      complaintFilter === f.id
                        ? 'bg-[#1D1D1F] text-white shadow-2xs'
                        : 'bg-white text-[#86868B] hover:text-[#1D1D1F] border border-[rgba(0,0,0,0.06)]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Complaints List */}
              {filteredComplaints.length === 0 ? (
                <div className="bg-white rounded-[20px] p-12 border border-[rgba(0,0,0,0.06)] shadow-apple text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#F5F5F7] text-[#86868B] flex items-center justify-center mx-auto">
                    <Inbox className="w-6 h-6" strokeWidth={1.75} />
                  </div>
                  <h3 className="font-semibold text-[#1D1D1F] text-base">No Grievances in this Category</h3>
                  <p className="text-xs text-[#86868B] max-w-sm mx-auto">
                    Everything is running smoothly! Use the quick form on the right if you need to dispatch a ticket to an incharge.
                  </p>
                </div>
              ) : (
                filteredComplaints.map(comp => {
                  const isMyComplaint = comp.studentId === currentUser.id;
                  const hasUpvoted = comp.upvotes.includes(currentUser.id);
                  const isBreached = comp.isBreached && comp.status !== 'resolved';
                  const routing = getRoutingInfo(comp.category);
                  const slaText = getSlaRemainingText(comp.createdAt, comp.slaHours, comp.status === 'resolved');

                  return (
                    <div
                      key={comp.id}
                      className={`bg-white rounded-[20px] p-6 border transition-all duration-200 hover:shadow-apple-md ${
                        isBreached ? 'border-[#FF3B30]/30 ring-1 ring-[#FF3B30]/20' : 'border-[rgba(0,0,0,0.06)] shadow-apple'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="space-y-2.5 flex-1 min-w-0">
                          {/* Tags row */}
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] font-semibold text-[#0071E3] bg-[#F0F7FF] border border-[#0071E3]/15 px-2.5 py-0.5 rounded-full tabular-nums">
                              {comp.ticketNumber}
                            </span>

                            {/* Direct Routing Tag Pill */}
                            <span className="text-[11px] font-semibold bg-[#F0F7FF] text-[#0071E3] border border-[#0071E3]/20 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5 text-[#0071E3]" strokeWidth={1.75} />
                              <span>{routing.tag}</span>
                            </span>

                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                              comp.priority === 'critical' ? 'bg-[#FF3B30] text-white' :
                              comp.priority === 'high' ? 'bg-[#FF3B30]/15 text-[#FF3B30]' :
                              'bg-[#E8E8ED] text-[#1D1D1F]'
                            }`}>
                              {comp.priority}
                            </span>

                            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E8E8ED] text-[#1D1D1F] capitalize">
                              {comp.status.replace('_', ' ')}
                            </span>

                            {isBreached && (
                              <span className="text-[11px] font-bold bg-[#FF3B30] text-white px-2.5 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                                <AlertTriangle className="w-3 h-3" strokeWidth={1.75} /> SLA Breached
                              </span>
                            )}
                          </div>

                          <h3 className="text-[15px] font-semibold text-[#1D1D1F] tracking-tight">{comp.title}</h3>
                          <p className="text-[13px] text-[#1D1D1F]/80 leading-relaxed whitespace-pre-line">{comp.description}</p>

                          {/* Photo & GPS Tags if present */}
                          {(comp.photoUrl || comp.locationCoords) && (
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              {comp.locationCoords && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F5F5F7] border border-[rgba(0,0,0,0.06)] text-[#1D1D1F] text-[11px] font-mono tabular-nums">
                                  <MapPin className="w-3.5 h-3.5 text-[#0071E3] shrink-0" strokeWidth={1.75} />
                                  <span>GPS: {comp.locationCoords}</span>
                                </span>
                              )}
                              {comp.photoUrl && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#34C759]/10 border border-[#34C759]/20 text-[#34C759] text-[11px] font-semibold">
                                  <Camera className="w-3.5 h-3.5 text-[#34C759] shrink-0" strokeWidth={1.75} />
                                  <span>Live Photo Evidence Attached</span>
                                </span>
                              )}
                            </div>
                          )}

                          {comp.photoUrl && (
                            <div className="pt-1">
                              <img 
                                src={comp.photoUrl} 
                                alt="Incident Evidence" 
                                className="w-36 h-24 object-cover rounded-xl border border-[rgba(0,0,0,0.08)] shadow-2xs"
                              />
                            </div>
                          )}

                          {/* Assigned incharge & SLA Timer Row */}
                          <div className="flex flex-wrap items-center justify-between gap-y-2 gap-x-4 pt-2.5 text-xs text-[#86868B] border-t border-[rgba(0,0,0,0.06)]">
                            <div className="flex items-center gap-3">
                              <span>Assigned: <strong className="text-[#1D1D1F]">{comp.assignedInchargeName.split('(')[0]}</strong></span>
                              <span>•</span>
                              <span>Filed by: <strong className="text-[#1D1D1F]">{comp.studentName} (Rm {comp.roomNumber})</strong></span>
                            </div>

                            {/* Live SLA Timer in Crisp Tabular Numerals */}
                            <div className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums font-semibold text-[#0071E3] bg-[#0071E3]/5 px-2.5 py-0.5 rounded-full border border-[#0071E3]/15">
                              <Clock className="w-3.5 h-3.5 text-[#0071E3]" strokeWidth={1.75} />
                              <span>{slaText}</span>
                            </div>
                          </div>

                          {/* Resolution details if fixed */}
                          {comp.status === 'resolved' && (
                            <div className="mt-2 p-3 bg-[#34C759]/10 rounded-xl border border-[#34C759]/20 text-xs">
                              <p className="font-semibold text-[#34C759] flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-[#34C759]" strokeWidth={1.75} />
                                <span>Resolved by Incharge: {comp.resolutionNotes || 'Fixed and verified.'}</span>
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Upvote & Escalate Column */}
                        <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-2.5 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-[rgba(0,0,0,0.06)]">
                          <button
                            onClick={() => upvoteComplaint(comp.id)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all apple-press ${
                              hasUpvoted ? 'bg-[#0071E3] text-white shadow-2xs' : 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#E8E8ED] border border-[rgba(0,0,0,0.06)]'
                            }`}
                            title="Show community solidarity"
                          >
                            <ThumbsUp className={`w-3.5 h-3.5 ${hasUpvoted ? 'fill-white' : ''}`} strokeWidth={1.75} />
                            <span className="tabular-nums">{comp.upvotes.length} Facing This</span>
                          </button>

                          {comp.status !== 'resolved' && comp.status !== 'escalated_to_warden' && (
                            <button
                              onClick={() => {
                                const reason = prompt('Why escalate to Chief Warden?');
                                if (reason) escalateToChiefWarden(comp.id, reason);
                              }}
                              className="text-xs text-[#AF52DE] hover:bg-[#AF52DE]/10 font-semibold px-3 py-1.5 rounded-full border border-[#AF52DE]/20 transition-colors apple-press"
                            >
                              Escalate to Warden
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Right 35%: Compact "New Complaint" Form Card */}
            <div className="lg:col-span-4 bg-white rounded-[20px] p-6 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4 sticky top-20">
              <div className="border-b border-[rgba(0,0,0,0.06)] pb-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[#1D1D1F] text-base tracking-tight">Raise Grievance</h3>
                  <span className="text-[10px] bg-[#0071E3]/10 text-[#0071E3] font-semibold px-2 py-0.5 rounded-full border border-[#0071E3]/20">
                    Direct Routing
                  </span>
                </div>
                <p className="text-xs text-[#86868B] mt-0.5">Dispatches immediately with SLA countdown.</p>
              </div>

              <form onSubmit={handleCreateComplaintSubmit} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider mb-1">
                    Target Category & Incharge:
                  </label>
                  <select
                    value={newCompCategory}
                    onChange={(e) => setNewCompCategory(e.target.value as ComplaintCategory)}
                    className="w-full h-10 bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl px-3 text-[13px] text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                  >
                    <option value="mess_food">Mess & Food (Mr. Ramesh Verma - Food Incharge)</option>
                    <option value="hot_water">Hot Water & Geyser (Mr. Rajesh Kumar - Water Incharge)</option>
                    <option value="room_cleaning">Room Cleaning (Mrs. Shanti Devi - Cleaning Incharge)</option>
                    <option value="plumbing">Plumbing & Washrooms (Mr. Rajesh Kumar)</option>
                    <option value="electrical">Electrical & Breakers (Mr. Rajesh Kumar)</option>
                    <option value="general">General Neglect (Chief Warden Dr. Kulkarni)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider mb-1">
                    Issue Title:
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tasteless watery dal or 3rd floor geyser cold"
                    value={newCompTitle}
                    onChange={(e) => setNewCompTitle(e.target.value)}
                    className="w-full h-10 bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl px-3 text-[13px] text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider">
                      Incident Location:
                    </label>
                    <button
                      type="button"
                      onClick={() => handleAutofillLocationFor('complaint')}
                      className="text-[10px] font-semibold text-[#0071E3] hover:underline flex items-center gap-1 transition-all apple-press"
                    >
                      <Navigation className="w-3 h-3 text-[#0071E3]" strokeWidth={1.75} />
                      <span>Autofill Location</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. Room 304, Unit 1 or Dining Table 4"
                    value={compCustomLocation}
                    onChange={(e) => setCompCustomLocation(e.target.value)}
                    className="w-full h-10 bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl px-3 text-[13px] text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider">
                      Description:
                    </label>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!newCompTitle && !newCompDesc) {
                          alert('Please enter an issue title or rough notes first, then click to polish with AI!');
                          return;
                        }
                        setIsAiPolishingComp(true);
                        try {
                          const res = await fetch('/api/ai/generate', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              prompt: `Enhance and write a clear, factual, and respectful hostel grievance report for title: "${newCompTitle}" and draft notes: "${newCompDesc}". Include urgency details and expected resolution. Keep it concise.`,
                              role: 'student',
                              userName: currentUser.name,
                              context: {
                                complaintCategory: newCompCategory,
                                roomNumber: currentUser.roomNumber
                              }
                            })
                          });
                          const data = await res.json();
                          if (data.response) {
                            setNewCompDesc(data.response);
                          }
                        } finally {
                          setIsAiPolishingComp(false);
                        }
                      }}
                      className="text-[10px] text-[#AF52DE] hover:bg-[#AF52DE]/10 bg-[#AF52DE]/5 px-2 py-0.5 rounded-full flex items-center gap-1 font-semibold border border-[#AF52DE]/20 transition-all apple-press"
                    >
                      <Sparkles className="w-3 h-3 text-[#AF52DE] animate-pulse" strokeWidth={1.75} />
                      <span>{isAiPolishingComp ? 'Polishing...' : '✨ AI Polish'}</span>
                    </button>
                  </div>
                  <textarea
                    required
                    rows={3}
                    placeholder="Describe the issue... (or enter rough notes & click ✨ AI Polish)"
                    value={newCompDesc}
                    onChange={(e) => setNewCompDesc(e.target.value)}
                    className="w-full bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl p-3 text-[13px] text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                  />
                </div>

                {/* Evidence: Camera snapshot & GPS pill */}
                <div className="p-3 bg-[#F5F5F7] rounded-xl border border-[rgba(0,0,0,0.06)] space-y-2">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setShowCameraModal(true)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all apple-press ${
                        newCompPhoto 
                          ? 'bg-[#34C759] text-white shadow-2xs' 
                          : 'bg-white border border-[rgba(0,0,0,0.08)] text-[#1D1D1F] hover:bg-[#E8E8ED]'
                      }`}
                    >
                      <Camera className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>{newCompPhoto ? "✓ Photo Attached" : "Capture Photo"}</span>
                    </button>

                    {newCompPhoto && (
                      <button
                        type="button"
                        onClick={() => setNewCompPhoto('')}
                        className="text-[10px] text-[#FF3B30] hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  {newCompPhoto && (
                    <img 
                      src={newCompPhoto} 
                      alt="Complaint preview" 
                      className="w-20 h-16 object-cover rounded-lg border border-[rgba(0,0,0,0.08)] mt-1 shadow-2xs"
                    />
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full h-11 bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold rounded-full text-[13px] shadow-apple-sm flex items-center justify-center gap-1.5 apple-press transition-all"
                >
                  <Send className="w-4 h-4" strokeWidth={1.75} />
                  <span>Dispatch Grievance to Incharge</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: MESS & DIET TAB                                                    */}
      {/* ========================================================================= */}
      {activeTab === 'mess' && (
        <div className="space-y-6">
          {/* Day-of-Week Segmented Pill (Mon–Sun) */}
          <div className="bg-[#E8E8ED]/80 backdrop-blur-md rounded-full p-1 border border-[rgba(0,0,0,0.04)] flex flex-wrap gap-1 shadow-2xs">
            {(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as DayOfWeek[]).map(day => (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`flex-1 min-w-[90px] py-2 px-3 rounded-full text-xs font-semibold transition-all text-center apple-press ${
                  selectedDay === day 
                    ? 'bg-white text-[#1D1D1F] shadow-apple-sm' 
                    : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                {day}
              </button>
            ))}
          </div>

          {/* 2x2 Bento Grid of #FFFFFF Cards (Breakfast, Lunch, Snacks, Dinner) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(['breakfast', 'lunch', 'snacks', 'dinner'] as MealType[]).map(mealKey => {
              const meal = currentDayMenu[mealKey];
              const todayDateStr = new Date().toISOString().split('T')[0];
              const isSkipped = isMealSkipped(todayDateStr, mealKey);

              return (
                <div 
                  key={mealKey} 
                  className={`bg-white rounded-[20px] p-6 border transition-all duration-200 flex flex-col justify-between ${
                    isSkipped ? 'border-dashed border-[rgba(0,0,0,0.15)] bg-[#F5F5F7]/70' : 'border-[rgba(0,0,0,0.06)] shadow-apple'
                  }`}
                >
                  <div>
                    {/* Header: Meal Name & Timing */}
                    <div className="flex items-center justify-between pb-3 border-b border-[rgba(0,0,0,0.06)]">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-[#1D1D1F] capitalize text-base tracking-tight">{mealKey}</h3>
                          {meal.isSpecialDiet && (
                            <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] border border-[#34C759]/20 font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                              <HeartPulse className="w-3 h-3" strokeWidth={1.75} /> Diet Plan
                            </span>
                          )}
                        </div>
                        <span className="text-[12px] text-[#86868B] flex items-center gap-1 mt-0.5 tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-[#86868B]" strokeWidth={1.75} /> {meal.time}
                        </span>
                      </div>

                      <span className="text-[11px] font-mono font-semibold text-[#1D1D1F] bg-[#F5F5F7] border border-[rgba(0,0,0,0.06)] px-2.5 py-1 rounded-full tabular-nums">
                        {meal.calories} kcal • {meal.protein}
                      </span>
                    </div>

                    {/* Today's Dishes */}
                    <div className="py-4">
                      <p className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider mb-2.5">Menu Items:</p>
                      <ul className="space-y-2">
                        {meal.items.map((item, idx) => (
                          <li key={idx} className="text-[15px] font-medium text-[#1D1D1F] flex items-center gap-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#0071E3] shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Footer with iOS-Style Toggle & Review Action */}
                  <div className="flex items-center justify-between pt-3.5 border-t border-[rgba(0,0,0,0.06)] mt-2">
                    {/* iOS-Style Pill Switch */}
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => toggleMealSkip(todayDateStr, mealKey)}
                        className={`w-11 h-6 flex items-center rounded-full p-0.5 transition-colors duration-200 apple-press ${
                          isSkipped ? 'bg-[#FF3B30]' : 'bg-[#34C759]'
                        }`}
                        title={isSkipped ? 'Click to attend this meal' : 'Click to skip this meal'}
                      >
                        <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 ${
                          isSkipped ? 'translate-x-5' : 'translate-x-0'
                        }`} />
                      </button>
                      <span className="text-[12px] font-medium text-[#1D1D1F]">
                        {isSkipped ? 'Meal Skipped' : 'Attending Meal'}
                      </span>
                    </div>

                    <button
                      onClick={() => setShowMealFeedbackModal({ open: true, mealType: mealKey, day: selectedDay })}
                      className="text-xs font-semibold text-[#0071E3] hover:underline flex items-center gap-1 apple-press"
                    >
                      <Star className="w-3.5 h-3.5 text-[#FF9500]" strokeWidth={1.75} />
                      <span>Review Quality</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Democratic Student Majority Menu Voting */}
          <div className="bg-white rounded-[20px] p-6 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[rgba(0,0,0,0.06)] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#1D1D1F] flex items-center gap-2 tracking-tight">
                  <Vote className="w-[18px] h-[18px] text-[#0071E3]" strokeWidth={1.75} />
                  <span>Student Mess Menu Majority Voting (Democratic Food Choice)</span>
                </h3>
                <p className="text-xs text-[#86868B] mt-0.5">
                  Vote for your favorite dishes. The dish with the highest student majority is adopted into the upcoming menu plan!
                </p>
              </div>
              <span className="bg-[#0071E3]/10 text-[#0071E3] text-xs font-semibold px-3 py-1 rounded-full self-start sm:self-auto border border-[#0071E3]/20 tabular-nums">
                {menuPolls.filter(p => p.status === 'active').length} Active Polls
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {menuPolls.map(poll => {
                const totalVotes = poll.totalVotes || 1;
                const winnerOption = [...poll.options].sort((a, b) => b.votesCount - a.votesCount)[0];

                return (
                  <div key={poll.id} className="bg-[#F5F5F7] p-5 rounded-2xl border border-[rgba(0,0,0,0.06)] space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-[#0071E3] bg-[#0071E3]/10 px-2 py-0.5 rounded-full border border-[#0071E3]/20">
                          {poll.day} • {poll.mealType.toUpperCase()}
                        </span>
                        <h4 className="font-semibold text-[#1D1D1F] text-sm mt-1">{poll.title}</h4>
                      </div>
                      <span className="text-[11px] font-mono text-[#86868B] tabular-nums">
                        Total: <strong>{poll.totalVotes}</strong> votes
                      </span>
                    </div>

                    <p className="text-xs text-[#86868B]">{poll.description}</p>

                    <div className="space-y-2.5 pt-1">
                      {poll.options.map(opt => {
                        const pct = Math.round((opt.votesCount / totalVotes) * 100);
                        const isUserVoted = (opt.voters || []).includes(currentUser.id);
                        const isLeading = winnerOption && winnerOption.id === opt.id && opt.votesCount > 0;

                        return (
                          <div 
                            key={opt.id}
                            className={`p-3 rounded-xl border transition-all ${
                              isUserVoted 
                                ? 'bg-white border-[#0071E3] ring-1 ring-[#0071E3]/30' 
                                : 'bg-white border-[rgba(0,0,0,0.06)]'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs mb-1.5">
                              <span className="font-semibold text-[#1D1D1F] flex items-center gap-1.5">
                                {opt.dishName}
                                {isLeading && (
                                  <span className="bg-[#FF9500]/15 text-[#FF9500] text-[10px] px-2 py-0.2 rounded-full font-bold">
                                    Majority Leader
                                  </span>
                                )}
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-semibold text-[#86868B] tabular-nums">{opt.votesCount} ({pct}%)</span>
                                <button
                                  type="button"
                                  onClick={() => voteMenuOption(poll.id, opt.id, currentUser.id)}
                                  className={`text-[11px] font-semibold px-3 py-1 rounded-full transition-all apple-press ${
                                    isUserVoted 
                                      ? 'bg-[#34C759] text-white shadow-2xs' 
                                      : 'bg-[#0071E3] hover:bg-[#0077ED] text-white shadow-2xs'
                                  }`}
                                >
                                  {isUserVoted ? '✓ Voted' : 'Vote'}
                                </button>
                              </div>
                            </div>

                            {/* Clean 6px Progress Bar */}
                            <div className="w-full bg-[#E8E8ED] h-1.5 rounded-full overflow-hidden">
                              <div 
                                className={`h-full transition-all duration-500 rounded-full ${isLeading ? 'bg-[#0071E3]' : 'bg-[#0071E3]/60'}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="text-[11px] text-[#86868B] flex items-center justify-between pt-1 border-t border-[rgba(0,0,0,0.06)] tabular-nums">
                      <span>Deadline: {poll.votingDeadline}</span>
                      <span className="font-medium text-[#0071E3]">Winning choice prepares in mess</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: FEES & RECEIPTS TAB                                                */}
      {/* ========================================================================= */}
      {activeTab === 'fees' && (
        <div className="space-y-6">
          {/* Top Summary Hero Card */}
          <div className="bg-white rounded-[20px] p-6 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[12px] font-semibold text-[#86868B] uppercase tracking-wider">Hostel & Mess Fee Account</span>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl font-bold tracking-tight text-[#1D1D1F] tabular-nums">
                    ₹{(myFee?.paidAmount || 0).toLocaleString()}
                  </span>
                  <span className="text-base text-[#86868B] font-medium tabular-nums">
                    / ₹{(myFee?.totalAmount || 37000).toLocaleString()} Paid
                  </span>
                </div>
                <p className="text-xs text-[#86868B] mt-0.5">
                  Remaining balance due: <strong className="text-[#FF3B30] font-mono tabular-nums">₹{((myFee?.totalAmount || 37000) - (myFee?.paidAmount || 0)).toLocaleString()}</strong>
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                  myFee?.status === 'paid' ? 'bg-[#34C759]/15 text-[#34C759]' : 'bg-[#FF9500]/15 text-[#FF9500]'
                }`}>
                  {myFee?.status === 'paid' ? 'Paid in Full' : 'Pending Clearance'}
                </span>

                {myFee?.status !== 'paid' && (
                  <button
                    onClick={() => {
                      setPayFeeAmount((myFee?.totalAmount || 37000) - (myFee?.paidAmount || 0));
                      setPayFeeRef(`UPI/2026/${Math.floor(1000000 + Math.random() * 9000000)}`);
                      setPayFeeSuccessMsg(null);
                      setShowPayFeeModal(true);
                    }}
                    className="bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold px-5 py-2.5 rounded-full text-xs shadow-apple-sm flex items-center gap-1.5 apple-press transition-all"
                  >
                    <CreditCard className="w-4 h-4" strokeWidth={1.75} />
                    <span>Pay Now</span>
                  </button>
                )}
              </div>
            </div>

            {/* Sleek 6px Rounded Progress Bar */}
            <div className="w-full bg-[#E8E8ED] h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-[#0071E3] h-full rounded-full transition-all duration-500"
                style={{ 
                  width: `${Math.min(100, Math.round(((myFee?.paidAmount || 0) / (myFee?.totalAmount || 37000)) * 100))}%` 
                }}
              />
            </div>
          </div>

          {/* Apple-Style Grouped Table / List of Fee Breakdowns */}
          <div className="bg-white rounded-[20px] p-6 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
            <div className="border-b border-[rgba(0,0,0,0.06)] pb-3 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-[#1D1D1F] text-base tracking-tight">Fee Breakdown & Official Receipts</h3>
                <p className="text-xs text-[#86868B]">Official verified statement under Accounts Incharge Mr. Satish Chandra.</p>
              </div>

              {myFee?.receiptNumber && (
                <button
                  onClick={() => alert(`Official Payment Receipt: ${myFee.receiptNumber}\nStudent: ${myFee.studentName}\nTotal Paid: ₹${myFee.paidAmount}\nStatus: ${myFee.status.toUpperCase()}\nMethod: ${myFee.paymentMethod || 'Online'}`)}
                  className="bg-[#F5F5F7] hover:bg-[#E8E8ED] border border-[rgba(0,0,0,0.06)] text-[#1D1D1F] font-semibold px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 apple-press transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-[#0071E3]" strokeWidth={1.75} />
                  <span>Download Receipt ({myFee.receiptNumber})</span>
                </button>
              )}
            </div>

            <div className="divide-y divide-[#E5E5EA]">
              <div className="py-3.5 flex items-center justify-between text-[14px]">
                <div className="space-y-0.5">
                  <p className="font-semibold text-[#1D1D1F]">Hostel Room Rent</p>
                  <p className="text-[12px] text-[#86868B]">Allotted accommodation & furniture maintenance</p>
                </div>
                <div className="text-right">
                  <span className="font-mono font-semibold text-[#1D1D1F] tabular-nums">
                    ₹{(myFee?.hostelRent || 22000).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="py-3.5 flex items-center justify-between text-[14px]">
                <div className="space-y-0.5">
                  <p className="font-semibold text-[#1D1D1F]">Mess Advance & Food Charges</p>
                  <p className="text-[12px] text-[#86868B]">Breakfast, lunch, evening snacks & dinner for semester</p>
                </div>
                <div className="text-right">
                  <span className="font-mono font-semibold text-[#1D1D1F] tabular-nums">
                    ₹{(myFee?.messFees || 12000).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="py-3.5 flex items-center justify-between text-[14px]">
                <div className="space-y-0.5">
                  <p className="font-semibold text-[#1D1D1F]">Maintenance & Hot Water Geyser</p>
                  <p className="text-[12px] text-[#86868B]">Geyser power, plumbing SLA and daily room sanitation</p>
                </div>
                <div className="text-right">
                  <span className="font-mono font-semibold text-[#1D1D1F] tabular-nums">
                    ₹{(myFee?.maintenanceFee || 3000).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="py-3.5 flex items-center justify-between text-[14px]">
                <div className="space-y-0.5">
                  <p className="font-semibold text-[#1D1D1F]">Caution Deposit</p>
                  <p className="text-[12px] text-[#86868B]">Security deposit refundable upon course completion</p>
                </div>
                <div className="text-right">
                  <span className="font-mono font-semibold text-[#1D1D1F] tabular-nums">
                    ₹{((myFee as any)?.cautionDeposit || 5000).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between text-base font-bold text-[#1D1D1F]">
                <span>Total Semester Bill</span>
                <span className="font-mono text-[#0071E3] tabular-nums">
                  ₹{(myFee?.totalAmount || 37000).toLocaleString()}
                </span>
              </div>
            </div>

            {payFeeSuccessMsg && (
              <div className="p-3.5 bg-[#34C759]/10 border border-[#34C759]/20 rounded-xl text-[#34C759] text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#34C759] shrink-0" strokeWidth={1.75} />
                <span>{payFeeSuccessMsg}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: GATE OUTPASS TAB                                                   */}
      {/* ========================================================================= */}
      {activeTab === 'gatepass' && (
        <div className="space-y-6">
          {/* Header Card with Clean Live GPS Verification Badge */}
          <div className="bg-white rounded-[20px] p-6 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[rgba(0,0,0,0.06)] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-[#1D1D1F] tracking-tight">21+ Adult Resident Gate Outpass</h2>
                  <span className="bg-[#34C759]/10 text-[#34C759] border border-[#34C759]/20 text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                    Self-Service Permitted
                  </span>
                </div>
                <p className="text-xs text-[#86868B] mt-0.5">
                  As an adult resident (Age 21+), you have self-service clearance rights. Generate your pass code to log exit records with Main Gate Security.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-[#0071E3] font-semibold bg-[#F0F7FF] border border-[#0071E3]/15 px-3 py-1 rounded-full tabular-nums">
                  Age: {currentUser.age} Verified
                </span>
              </div>
            </div>

            {/* Embedded Live GPS Verification Badge */}
            <LocationBadge 
              autoRequest={true}
              watchMode={true}
              label="Live Campus Geofence Telemetry (Perimeter: 13.1485° N, 77.6897° E)"
              onLocationUpdate={(loc) => setGpLocation(loc)}
            />
          </div>

          {/* Split Layout: Instant Generator on Left / Active & Past Passes on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column (5 of 12): Instant 21+ Generator Card */}
            <div className="lg:col-span-5 bg-white rounded-[20px] p-6 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
              <div className="border-b border-[rgba(0,0,0,0.06)] pb-3">
                <h3 className="font-bold text-[#1D1D1F] text-base tracking-tight">Instant Pass Generator</h3>
                <p className="text-xs text-[#86868B]">Frictionless registration for city outings & library visits.</p>
              </div>

              <form onSubmit={handleGatePassSubmit} className="space-y-3.5 text-xs">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider">
                      Destination:
                    </label>
                    <button
                      type="button"
                      onClick={() => handleAutofillLocationFor('gatepass')}
                      className="text-[10px] font-semibold text-[#0071E3] hover:underline flex items-center gap-1 transition-all apple-press"
                    >
                      <Navigation className="w-3 h-3 text-[#0071E3]" strokeWidth={1.75} />
                      <span>Autofill GPS</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="e.g. City Central Library, Coaching Center"
                    value={gpDestination}
                    onChange={(e) => setGpDestination(e.target.value)}
                    className="w-full h-10 bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl px-3.5 text-[13px] text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider mb-1">
                      Expected Exit:
                    </label>
                    <input
                      type="text"
                      value={gpOutTime}
                      onChange={(e) => setGpOutTime(e.target.value)}
                      className="w-full h-10 bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl px-3 text-[13px] text-[#1D1D1F] font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider mb-1">
                      Expected Return:
                    </label>
                    <input
                      type="text"
                      value={gpReturnTime}
                      onChange={(e) => setGpReturnTime(e.target.value)}
                      className="w-full h-10 bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl px-3 text-[13px] text-[#1D1D1F] font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider">
                      Reason:
                    </label>
                    <button
                      type="button"
                      onClick={async () => {
                        setIsAiDraftingPassReason(true);
                        try {
                          const res = await fetch('/api/ai/generate', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              prompt: `Draft a concise, valid student outpass/gate clearance reason for destination: "${gpDestination || 'City Center'}" and rough reason: "${gpReason || 'Academic Study & Errands'}". Keep it strictly under 15 words.`,
                              role: 'student'
                            })
                          });
                          const data = await res.json();
                          if (data.response) setGpReason(data.response.replace(/^"|"$/g, '').trim());
                        } finally {
                          setIsAiDraftingPassReason(false);
                        }
                      }}
                      className="text-[10px] text-[#AF52DE] hover:bg-[#AF52DE]/10 bg-[#AF52DE]/5 px-2 py-0.5 rounded-full flex items-center gap-1 font-semibold border border-[#AF52DE]/20 transition-all apple-press"
                    >
                      <Sparkles className="w-3 h-3 text-[#AF52DE] animate-pulse" strokeWidth={1.75} />
                      <span>{isAiDraftingPassReason ? 'Formalizing...' : '✨ AI Formalize'}</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. Project research books, evening groceries"
                    value={gpReason}
                    onChange={(e) => setGpReason(e.target.value)}
                    className="w-full h-10 bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl px-3.5 text-[13px] text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                  />
                </div>

                <div className="p-3 bg-[#F5F5F7] rounded-xl border border-[rgba(0,0,0,0.06)] text-[11px] text-[#86868B]">
                  <strong className="text-[#34C759]">✓ Instant Approval:</strong> Age 21 verified. Generates an immediate digital pass code for Main Gate Security Officer Bahadur Singh.
                </div>

                <button
                  type="submit"
                  className="w-full h-11 bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold rounded-full text-[13px] shadow-apple-sm flex items-center justify-center gap-1.5 apple-press transition-all"
                >
                  <Plus className="w-4 h-4" strokeWidth={1.75} />
                  <span>Issue Gate Pass</span>
                </button>
              </form>
            </div>

            {/* Right Column (7 of 12): Active Pass & Past Passes Inset List */}
            <div className="lg:col-span-7 space-y-4">
              {myActivePass ? (
                <div className="bg-white rounded-[20px] p-6 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
                  <div className="flex items-center justify-between border-b border-[rgba(0,0,0,0.06)] pb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-base text-[#0071E3] bg-[#F0F7FF] px-3 py-1 rounded-full border border-[#0071E3]/20 tabular-nums">
                        {myActivePass.passCode}
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#34C759]/15 text-[#34C759] uppercase">
                        {myActivePass.status}
                      </span>
                    </div>

                    <button
                      onClick={() => cancelGatePass(myActivePass.id)}
                      className="text-xs text-[#FF3B30] hover:underline font-semibold apple-press"
                    >
                      Cancel Pass
                    </button>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-[#1D1D1F] tracking-tight">{myActivePass.destination}</h3>
                    <p className="text-xs text-[#86868B] mt-0.5">{myActivePass.reason}</p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F5F5F7] p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] text-xs">
                    <div>
                      <span className="text-[#86868B] block text-[10px] uppercase font-bold tracking-wider">Resident:</span>
                      <span className="font-semibold text-[#1D1D1F]">{myActivePass.studentName}</span>
                    </div>
                    <div>
                      <span className="text-[#86868B] block text-[10px] uppercase font-bold tracking-wider">Room:</span>
                      <span className="font-semibold text-[#1D1D1F]">Rm {myActivePass.roomNumber}</span>
                    </div>
                    <div>
                      <span className="text-[#86868B] block text-[10px] uppercase font-bold tracking-wider">Out Window:</span>
                      <span className="font-semibold text-[#1D1D1F] font-mono tabular-nums">{myActivePass.outTimeExpected}</span>
                    </div>
                    <div>
                      <span className="text-[#86868B] block text-[10px] uppercase font-bold tracking-wider">Return By:</span>
                      <span className="font-semibold text-[#1D1D1F] font-mono tabular-nums">{myActivePass.returnTimeExpected}</span>
                    </div>
                  </div>

                  {myActivePass.outLocationCoords && (
                    <div className="p-3 rounded-xl bg-[#F5F5F7] border border-[rgba(0,0,0,0.06)] text-xs flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#0071E3] shrink-0" strokeWidth={1.75} />
                      <div className="truncate">
                        <span className="font-bold text-[10px] uppercase text-[#86868B] block">Departure Coordinates:</span>
                        <span className="font-mono text-[11px] text-[#1D1D1F] tabular-nums">{myActivePass.outLocationCoords}</span>
                      </div>
                    </div>
                  )}

                  {/* Scannable Pass Code Card */}
                  <div className="p-4 rounded-2xl bg-[#1D1D1F] text-white flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <span className="text-[10px] uppercase tracking-wider text-white/60 font-semibold">Security Checkpoint Verification Code</span>
                      <div className="text-xl font-mono font-bold tracking-widest text-[#34C759] tabular-nums">
                        {myActivePass.passCode}
                      </div>
                      <p className="text-[11px] text-white/70">Show this code or tap at the Main Gate kiosk</p>
                    </div>

                    <div className="w-14 h-14 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
                      <QrCode className="w-8 h-8 text-white" strokeWidth={1.75} />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-[20px] p-12 border border-[rgba(0,0,0,0.06)] shadow-apple text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#F5F5F7] text-[#86868B] flex items-center justify-center mx-auto">
                    <Ticket className="w-6 h-6" strokeWidth={1.75} />
                  </div>
                  <h3 className="font-semibold text-[#1D1D1F] text-base">No Active Gate Outpass</h3>
                  <p className="text-xs text-[#86868B] max-w-sm mx-auto">
                    You currently have no active pass registered. Fill out the generator on the left to obtain instant gate clearance.
                  </p>
                </div>
              )}

              {/* Past Passes History */}
              <div className="bg-white rounded-[20px] p-6 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#86868B]">Recent Pass History</h4>
                <div className="space-y-2 text-xs">
                  {gatePasses
                    .filter(gp => gp.studentId === currentUser.id && gp.id !== myActivePass?.id)
                    .slice(0, 3)
                    .map(gp => (
                      <div key={gp.id} className="p-3 rounded-xl bg-[#F5F5F7] border border-[rgba(0,0,0,0.06)] flex items-center justify-between">
                        <div>
                          <span className="font-semibold text-[#1D1D1F]">{gp.destination}</span>
                          <p className="text-[11px] text-[#86868B] font-mono tabular-nums">{gp.outTimeExpected} - {gp.returnTimeExpected}</p>
                        </div>
                        <span className="font-mono text-[11px] font-bold text-[#86868B] tabular-nums">{gp.passCode}</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: NOTICES TAB                                                        */}
      {/* ========================================================================= */}
      {activeTab === 'notices' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-1">
            <h2 className="text-base font-bold text-[#1D1D1F] tracking-tight">Hostel Directives & Announcements</h2>
            <span className="text-xs text-[#86868B] tabular-nums font-medium">{announcements.length} Total</span>
          </div>

          {announcements.length === 0 ? (
            <div className="bg-white rounded-[20px] p-12 border border-[rgba(0,0,0,0.06)] shadow-apple text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#F5F5F7] text-[#86868B] flex items-center justify-center mx-auto">
                <Bell className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <h3 className="font-semibold text-[#1D1D1F] text-base">No Notices Currently</h3>
              <p className="text-xs text-[#86868B]">All recent notices have been cleared.</p>
            </div>
          ) : (
            announcements.map((ann, idx) => (
              <div 
                key={ann.id} 
                className="bg-white rounded-[20px] p-6 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-3 transition-all duration-200 hover:shadow-apple-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    {/* Unread 8px Blue Dot on first announcements */}
                    {idx < 2 && (
                      <span className="w-2 h-2 rounded-full bg-[#0071E3] shrink-0" />
                    )}
                    <span className="bg-[#E8E8ED] text-[#1D1D1F] font-semibold px-2.5 py-0.5 rounded-full text-[11px]">
                      {ann.badge || ann.category.toUpperCase()}
                    </span>
                    <h3 className="font-semibold text-[#1D1D1F] text-[15px] tracking-tight">{ann.title}</h3>
                  </div>
                  <span className="text-[#86868B] text-[12px] font-mono tabular-nums">
                    {new Date(ann.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="text-[14px] text-[#1D1D1F]/80 leading-relaxed pl-4 border-l-2 border-[#0071E3]/20">
                  {ann.content}
                </p>

                <div className="flex items-center justify-between pt-1 text-[11px] text-[#86868B]">
                  <span>From: <strong className="text-[#1D1D1F]">{ann.authorName}</strong> ({ann.authorRole.replace('_', ' ')})</span>
                  <span className="text-[10px] bg-[#F5F5F7] px-2 py-0.5 rounded-md border border-[rgba(0,0,0,0.06)]">Verified Directive</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 7: VIRTUAL ID TAB (Apple Wallet Pass Style)                          */}
      {/* ========================================================================= */}
      {activeTab === 'idcard' && (
        <div className="space-y-6">
          {/* Header Bar */}
          <div className="bg-white rounded-[20px] p-6 border border-[rgba(0,0,0,0.06)] shadow-apple flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#1D1D1F] tracking-tight">Official Resident Digital Pass</h2>
              <p className="text-xs text-[#86868B]">Authorized by Chief Warden {idCardConfig.wardenSignatureText}. Compatible with Apple Wallet.</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIdCardSide(prev => prev === 'front' ? 'back' : 'front')}
                className="bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#1D1D1F] border border-[rgba(0,0,0,0.06)] font-semibold px-4 py-2 rounded-full text-xs flex items-center gap-1.5 transition-all apple-press"
              >
                <RotateCw className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Flip to {idCardSide === 'front' ? 'Back' : 'Front'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold px-4 py-2 rounded-full text-xs flex items-center gap-1.5 shadow-apple-sm transition-all apple-press"
              >
                <Printer className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Print / Save</span>
              </button>
            </div>
          </div>

          {/* Authentic Apple Wallet-Style Vertical ID Card (max-w-[380px] centered) */}
          <div className="flex justify-center p-4">
            <div className="w-full max-w-[380px]">
              {idCardSide === 'front' ? (
                /* FRONT SIDE */
                <div className="bg-gradient-to-b from-[#1C1C1E] via-[#2C2C2E] to-[#1C1C1E] text-white rounded-[24px] p-6 shadow-2xl border border-white/10 relative overflow-hidden space-y-4">
                  {/* Frosted glow corner element */}
                  <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#0071E3]/20 rounded-full blur-2xl pointer-events-none" />

                  {/* Header */}
                  <div className="text-center border-b border-white/10 pb-3">
                    <span className="text-[10px] text-white/60 font-bold uppercase tracking-widest block">
                      {idCardConfig.collegeName}
                    </span>
                    <h3 className="text-base font-bold tracking-tight text-white mt-0.5">
                      {idCardConfig.hostelName}
                    </h3>
                    <span className="text-[10px] text-white/50 block">
                      {idCardConfig.affiliationText}
                    </span>
                  </div>

                  {/* Student Photo & Info */}
                  <div className="flex items-center gap-4">
                    <div className="relative shrink-0">
                      <img 
                        src={currentUser.avatar} 
                        alt={currentUser.name} 
                        className="w-20 h-24 object-cover rounded-2xl border border-white/20 shadow-lg"
                      />
                      <span className="absolute -bottom-1.5 inset-x-0 mx-auto text-center bg-[#34C759] text-black text-[9px] font-bold uppercase px-1.5 py-0.2 rounded-full w-16 shadow-2xs">
                        VERIFIED
                      </span>
                    </div>

                    <div className="space-y-1 text-xs flex-1 min-w-0">
                      <h4 className="text-[16px] font-bold text-white tracking-tight truncate">{currentUser.name}</h4>
                      <p className="text-white/80 font-mono text-[11px] tabular-nums font-semibold">
                        ID: {currentUser.loginId}
                      </p>
                      <p className="text-white/70 text-[11px]">
                        Room 101 • Block-A
                      </p>
                      <span className="inline-block bg-[#34C759]/20 text-[#34C759] border border-[#34C759]/30 text-[10px] font-bold px-2 py-0.5 rounded-full mt-0.5">
                        Adult Resident 21+
                      </span>
                      {idCardConfig.showBloodGroup && (
                        <p className="text-white/60 text-[10px]">
                          Blood Group: {currentUser.bloodGroup || 'O+'}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* High-Contrast Scannable QR Code & Barcode */}
                  <div className="border-t border-white/10 pt-4 flex flex-col items-center gap-3">
                    {/* SVG QR Code Simulation */}
                    <div className="p-3 bg-white rounded-2xl shadow-md flex items-center justify-center">
                      <div className="w-28 h-28 grid grid-cols-6 gap-1 p-1 bg-black rounded-lg">
                        {Array.from({ length: 36 }).map((_, i) => (
                          <div 
                            key={i} 
                            className={`${(i % 2 === 0 || i % 5 === 0 || i === 0 || i === 5 || i === 30 || i === 35) ? 'bg-white' : 'bg-transparent'} rounded-xs`}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-white/50 tracking-wider tabular-nums">
                      AUTH-ID: HV-{currentUser.loginId}-2026
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-white/50 pt-1 border-t border-white/10 tabular-nums">
                    <span>Valid: <strong>{idCardConfig.validUntil}</strong></span>
                    <button 
                      onClick={() => setIdCardSide('back')}
                      className="text-[#0071E3] hover:text-[#0077ED] font-semibold flex items-center gap-0.5 apple-press"
                    >
                      <span>Terms & Back</span>
                      <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              ) : (
                /* BACK SIDE */
                <div className="bg-gradient-to-b from-[#1C1C1E] via-[#2C2C2E] to-[#1C1C1E] text-white rounded-[24px] p-6 shadow-2xl border border-white/10 space-y-4">
                  <div className="border-b border-white/10 pb-3 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-white/60 font-bold uppercase tracking-wider">
                        HOSTEL RESIDENCE COMPLIANCE
                      </span>
                      <h4 className="text-sm font-bold text-white">Emergency & Terms of Stay</h4>
                    </div>
                    <span className="bg-white/10 text-white text-[10px] px-2 py-0.5 rounded-full font-mono font-bold">
                      SIDE 2
                    </span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10 space-y-1">
                      <span className="text-[10px] text-white/50 uppercase font-bold tracking-wider block">
                        24x7 Emergency Contact Numbers:
                      </span>
                      <p className="font-mono text-[#FF9500] font-bold tabular-nums">
                        Helpline: {idCardConfig.emergencyHelpline}
                      </p>
                      <p className="font-mono text-white/70 text-[11px] tabular-nums">
                        Guardian: {currentUser.guardianContact || '+91 98220 11223'}
                      </p>
                    </div>

                    <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10 space-y-1">
                      <span className="text-[10px] text-white/50 uppercase font-bold tracking-wider block">
                        Campus Address:
                      </span>
                      <p className="text-white/70 text-[11px] leading-relaxed">
                        {idCardConfig.hostelName}, University Campus Enclave, Sector 4, Boulevard Road, Pin 400076.
                      </p>
                    </div>

                    <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10 space-y-1">
                      <span className="text-[10px] text-[#0071E3] uppercase font-bold tracking-wider block">
                        Official Directives:
                      </span>
                      <p className="text-white/70 text-[11px] leading-relaxed">
                        {idCardConfig.rulesText}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-white/50 pt-2 border-t border-white/10">
                    <span className="font-mono text-[10px] text-white/40">Security Checkpoint Verified</span>
                    <button 
                      onClick={() => setIdCardSide('front')}
                      className="text-[#0071E3] hover:text-[#0077ED] font-semibold flex items-center gap-1 apple-press"
                    >
                      <RotateCw className="w-3 h-3" strokeWidth={1.75} />
                      <span>Flip to Front</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: RAISE NEW COMPLAINT (Alternative Popup Trigger)                     */}
      {/* ========================================================================= */}
      {showNewComplaintModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] max-w-lg w-full p-6 shadow-apple-modal border border-[rgba(0,0,0,0.08)] space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[rgba(0,0,0,0.06)] pb-3">
              <div>
                <h3 className="font-bold text-[#1D1D1F] text-lg tracking-tight">Raise Grievance to Incharge</h3>
                <p className="text-xs text-[#86868B]">Automatically routes with an SLA timer.</p>
              </div>
              <button 
                onClick={() => setShowNewComplaintModal(false)} 
                className="text-[#86868B] hover:text-[#1D1D1F] p-1 rounded-full hover:bg-[#E8E8ED] apple-press transition-colors"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>

            <form onSubmit={handleCreateComplaintSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider mb-1">
                  Category & Target Incharge:
                </label>
                <select
                  value={newCompCategory}
                  onChange={(e) => setNewCompCategory(e.target.value as ComplaintCategory)}
                  className="w-full h-10 bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl px-3 text-[13px] text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                >
                  <option value="mess_food">Mess & Food (Mr. Ramesh Verma - Food Incharge)</option>
                  <option value="hot_water">Hot Water & Geyser (Mr. Rajesh Kumar - Water Incharge)</option>
                  <option value="room_cleaning">Room Cleaning (Mrs. Shanti Devi - Cleaning Incharge)</option>
                  <option value="plumbing">Plumbing & Washrooms (Mr. Rajesh Kumar)</option>
                  <option value="electrical">Electrical & Breakers (Mr. Rajesh Kumar)</option>
                  <option value="general">General Neglect (Chief Warden Dr. Kulkarni)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider mb-1">Issue Title:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tasteless watery dal or Cold water on 3rd floor"
                  value={newCompTitle}
                  onChange={(e) => setNewCompTitle(e.target.value)}
                  className="w-full h-10 bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl px-3.5 text-[13px] text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider">Incident Location:</label>
                  <button
                    type="button"
                    onClick={() => handleAutofillLocationFor('complaint')}
                    className="text-[10px] font-semibold text-[#0071E3] hover:underline flex items-center gap-1 transition-all apple-press"
                  >
                    <Navigation className="w-3 h-3 text-[#0071E3]" strokeWidth={1.75} />
                    <span>Autofill Current Location</span>
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="e.g. Room 304, Unit 1 or Dining Table 4"
                  value={compCustomLocation}
                  onChange={(e) => setCompCustomLocation(e.target.value)}
                  className="w-full h-10 bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl px-3.5 text-[13px] text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider">Description:</label>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newCompTitle && !newCompDesc) {
                        alert('Please enter an issue title or rough notes first, then click to polish with AI!');
                        return;
                      }
                      setIsAiPolishingComp(true);
                      try {
                        const res = await fetch('/api/ai/generate', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            prompt: `Enhance and write a clear, factual, and respectful hostel grievance report for title: "${newCompTitle}" and draft notes: "${newCompDesc}". Include urgency details and expected resolution. Keep it concise.`,
                            role: 'student',
                            userName: currentUser.name,
                            context: {
                              complaintCategory: newCompCategory,
                              roomNumber: currentUser.roomNumber
                            }
                          })
                        });
                        const data = await res.json();
                        if (data.response) {
                          setNewCompDesc(data.response);
                        }
                      } finally {
                        setIsAiPolishingComp(false);
                      }
                    }}
                    className="text-[10px] text-[#AF52DE] hover:bg-[#AF52DE]/10 bg-[#AF52DE]/5 px-2 py-0.5 rounded-full flex items-center gap-1 font-semibold border border-[#AF52DE]/20 transition-all apple-press"
                  >
                    <Sparkles className="w-3 h-3 text-[#AF52DE] animate-pulse" strokeWidth={1.75} />
                    <span>{isAiPolishingComp ? 'Polishing...' : '✨ AI Polish Grievance'}</span>
                  </button>
                </div>
                <textarea
                  required
                  rows={4}
                  placeholder="Describe what is broken or needed... (or type rough notes and click ✨ AI Polish)"
                  value={newCompDesc}
                  onChange={(e) => setNewCompDesc(e.target.value)}
                  className="w-full bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl p-3 text-[13px] text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                />
              </div>

              {/* Camera & Geolocation Access Tools */}
              <div className="space-y-3 p-3 bg-[#F5F5F7] rounded-2xl border border-[rgba(0,0,0,0.06)]">
                <span className="font-semibold text-[#86868B] uppercase text-[10px] tracking-wider block">
                  Evidence & Verification:
                </span>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCameraModal(true)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-semibold transition-all apple-press ${
                      newCompPhoto 
                        ? 'bg-[#34C759] text-white shadow-2xs' 
                        : 'bg-white border border-[rgba(0,0,0,0.08)] text-[#1D1D1F] hover:bg-[#E8E8ED]'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>{newCompPhoto ? "✓ Photo Attached" : "Capture Live Photo"}</span>
                  </button>
                </div>

                {newCompPhoto && (
                  <div className="relative mt-2 inline-block">
                    <img 
                      src={newCompPhoto} 
                      alt="Complaint proof" 
                      className="w-24 h-24 object-cover rounded-xl border border-[rgba(0,0,0,0.08)] shadow-2xs"
                    />
                    <button
                      type="button"
                      onClick={() => setNewCompPhoto('')}
                      className="absolute -top-1.5 -right-1.5 bg-[#FF3B30] text-white rounded-full p-0.5 shadow-2xs hover:bg-[#FF453A]"
                      title="Remove Photo"
                    >
                      <X className="w-3 h-3" strokeWidth={1.75} />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewComplaintModal(false)}
                  className="px-4 py-2 rounded-full text-[#86868B] hover:bg-[#E8E8ED] font-semibold transition-colors apple-press"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold px-5 py-2 rounded-full shadow-apple-sm apple-press transition-all"
                >
                  Dispatch to Incharge
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: RATE MEAL                                                          */}
      {/* ========================================================================= */}
      {showMealFeedbackModal.open && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] max-w-md w-full p-6 shadow-apple-modal border border-[rgba(0,0,0,0.08)] space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[rgba(0,0,0,0.06)] pb-3">
              <h3 className="font-bold text-[#1D1D1F] text-base tracking-tight">
                Rate {showMealFeedbackModal.day} {showMealFeedbackModal.mealType.toUpperCase()}
              </h3>
              <button
                onClick={() => setShowMealFeedbackModal({ open: false, mealType: 'lunch', day: 'Monday' })}
                className="text-[#86868B] hover:text-[#1D1D1F] p-1 rounded-full hover:bg-[#E8E8ED] apple-press"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            <form onSubmit={handleMealFeedbackSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider mb-2">Stars (1 to 5):</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setMealRatingVal(star)}
                      className="p-1 apple-press"
                    >
                      <Star className={`w-7 h-7 ${star <= mealRatingVal ? 'fill-[#FF9500] text-[#FF9500]' : 'text-[#E8E8ED]'}`} strokeWidth={1.75} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider mb-2">Taste Quality:</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Delicious', 'Good', 'Average', 'Tasteless', 'Uneatable'] as TasteRating[]).map(t => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setMealTasteVal(t)}
                      className={`py-2 px-2 rounded-xl font-semibold border transition-all apple-press ${
                        mealTasteVal === t ? 'bg-[#0071E3] text-white border-[#0071E3] shadow-2xs' : 'bg-[#F5F5F7] text-[#1D1D1F] border-[rgba(0,0,0,0.06)]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider mb-1">Feedback Comment:</label>
                <textarea
                  required
                  rows={2}
                  value={mealCommentVal}
                  onChange={(e) => setMealCommentVal(e.target.value)}
                  className="w-full bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl p-3 text-[13px] text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider">Dining Table / Mess Spot:</label>
                  <button
                    type="button"
                    onClick={() => handleAutofillLocationFor('mess')}
                    className="text-[10px] font-semibold text-[#0071E3] hover:underline flex items-center gap-1 transition-all apple-press"
                  >
                    <Navigation className="w-3 h-3 text-[#0071E3]" strokeWidth={1.75} />
                    <span>Autofill Location</span>
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="e.g. Mess Hall Table 5 or North Dining Wing"
                  value={mealCustomLocation}
                  onChange={(e) => setMealCustomLocation(e.target.value)}
                  className="w-full h-10 bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl px-3.5 text-[13px] text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMealFeedbackModal({ open: false, mealType: 'lunch', day: 'Monday' })}
                  className="px-4 py-2 rounded-full text-[#86868B] hover:bg-[#E8E8ED] font-semibold apple-press"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold px-5 py-2 rounded-full shadow-apple-sm apple-press transition-all"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: SCHEDULE ROOM CLEANING                                             */}
      {/* ========================================================================= */}
      {showCleaningModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] max-w-md w-full p-6 shadow-apple-modal border border-[rgba(0,0,0,0.08)] space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[rgba(0,0,0,0.06)] pb-3">
              <h3 className="font-bold text-[#1D1D1F] text-base tracking-tight">Schedule Daily Room Cleaning</h3>
              <button 
                onClick={() => setShowCleaningModal(false)}
                className="text-[#86868B] hover:text-[#1D1D1F] p-1 rounded-full hover:bg-[#E8E8ED] apple-press"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            <form onSubmit={handleCleaningSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider mb-1">Preferred Time Slot:</label>
                <select
                  value={cleanTimeSlot}
                  onChange={(e) => setCleanTimeSlot(e.target.value)}
                  className="w-full h-10 bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl px-3 text-[13px] text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                >
                  <option value="09:00 AM - 11:00 AM">Morning (09:00 AM - 11:00 AM)</option>
                  <option value="11:00 AM - 01:00 PM">Noon (11:00 AM - 01:00 PM)</option>
                  <option value="02:00 PM - 04:00 PM">Afternoon (02:00 PM - 04:00 PM)</option>
                  <option value="04:00 PM - 06:00 PM">Evening (04:00 PM - 06:00 PM)</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider">Room Spot / Balcony:</label>
                  <button
                    type="button"
                    onClick={() => handleAutofillLocationFor('clean')}
                    className="text-[10px] font-semibold text-[#0071E3] hover:underline flex items-center gap-1 transition-all apple-press"
                  >
                    <Navigation className="w-3 h-3 text-[#0071E3]" strokeWidth={1.75} />
                    <span>Autofill Location</span>
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="e.g. Room 304, Unit 1"
                  value={cleanCustomLocation}
                  onChange={(e) => setCleanCustomLocation(e.target.value)}
                  className="w-full h-10 bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl px-3.5 text-[13px] text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#86868B] uppercase text-[10px] tracking-wider mb-1">Special Instructions:</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Mop balcony floor, sweep under beds, wipe desk dust..."
                  value={cleanNotes}
                  onChange={(e) => setCleanNotes(e.target.value)}
                  className="w-full bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl p-3 text-[13px] text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCleaningModal(false)}
                  className="px-4 py-2 rounded-full text-[#86868B] hover:bg-[#E8E8ED] font-semibold apple-press"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold px-5 py-2 rounded-full shadow-apple-sm apple-press transition-all"
                >
                  Schedule Cleaning
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ONLINE FEE PAYMENT                                                 */}
      {/* ========================================================================= */}
      {showPayFeeModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] max-w-lg w-full p-6 shadow-apple-modal border border-[rgba(0,0,0,0.08)] space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[rgba(0,0,0,0.06)] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center font-bold">
                  <CreditCard className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#1D1D1F] tracking-tight">Hostel Fee Payment Portal</h3>
                  <p className="text-[11px] text-[#86868B]">Student: {currentUser.name} • Room {currentUser.roomNumber}</p>
                </div>
              </div>
              <button
                onClick={() => setShowPayFeeModal(false)}
                className="text-[#86868B] hover:text-[#1D1D1F] p-1 rounded-full hover:bg-[#E8E8ED] apple-press"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>

            {/* Fee summary card */}
            <div className="bg-[#F5F5F7] border border-[rgba(0,0,0,0.06)] rounded-2xl p-4 text-xs space-y-2">
              <div className="flex justify-between text-[#86868B]">
                <span>Total Semester Fee:</span>
                <span className="font-bold text-[#1D1D1F] font-mono tabular-nums">₹{(myFee?.totalAmount || 37000).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#86868B]">
                <span>Already Paid:</span>
                <span className="font-bold text-[#34C759] font-mono tabular-nums">₹{(myFee?.paidAmount || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#1D1D1F] font-bold border-t border-[rgba(0,0,0,0.06)] pt-2 text-sm">
                <span>Remaining Balance Due:</span>
                <span className="font-mono text-[#0071E3] tabular-nums">
                  ₹{((myFee?.totalAmount || 37000) - (myFee?.paidAmount || 0)).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-[#86868B] uppercase tracking-wider">Payment Method:</label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { id: 'Online', label: 'Online UPI / QR', desc: 'GPay, PhonePe, Paytm' },
                  { id: 'Net Banking', label: 'Net Banking', desc: 'SBI, HDFC, ICICI, Axis' },
                  { id: 'Cash', label: 'Cash Counter', desc: 'Deposit at Accounts Desk' },
                  { id: 'Cheque or DD', label: 'Cheque / DD', desc: 'Aryabhata Hostel Trust' }
                ].map(m => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPayFeeMethod(m.id as any)}
                    className={`p-3 rounded-xl border text-left transition-all apple-press ${
                      payFeeMethod === m.id
                        ? 'border-[#0071E3] bg-[#0071E3]/5 text-[#0071E3] ring-1 ring-[#0071E3]/30 font-semibold'
                        : 'border-[rgba(0,0,0,0.06)] hover:bg-[#F5F5F7] text-[#1D1D1F]'
                    }`}
                  >
                    <div className="font-semibold text-xs">{m.label}</div>
                    <div className="text-[10px] text-[#86868B]">{m.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* UPI QR & Virtual Payment Address Demo */}
            {payFeeMethod === 'Online' && (
              <div className="bg-[#F5F5F7] p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] text-xs flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold uppercase text-[#86868B] tracking-wider">Hostel Accounts VPA:</span>
                  <div className="font-mono font-bold text-[#0071E3] text-sm">hostelvoice@okaxis</div>
                  <div className="text-[10px] text-[#86868B]">Scan via BHIM, Google Pay, PhonePe, Paytm</div>
                </div>
                <div className="w-14 h-14 bg-white border border-[rgba(0,0,0,0.08)] rounded-xl flex items-center justify-center p-1 text-[9px] font-mono font-bold text-[#86868B] text-center leading-tight shadow-2xs">
                  [UPI QR]
                </div>
              </div>
            )}

            {/* Amount input */}
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-[#86868B] uppercase tracking-wider">
                Payment Amount (₹):
              </label>
              <input
                type="number"
                min="100"
                max={(myFee?.totalAmount || 37000) - (myFee?.paidAmount || 0)}
                value={payFeeAmount}
                onChange={(e) => setPayFeeAmount(Number(e.target.value))}
                className="w-full h-10 bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl px-3.5 text-sm font-mono font-bold text-[#0071E3] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
              />
            </div>

            {/* Transaction Ref Input */}
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-[#86868B] uppercase tracking-wider">
                Transaction Reference / UTR Number:
              </label>
              <input
                type="text"
                required
                value={payFeeRef}
                onChange={(e) => setPayFeeRef(e.target.value)}
                placeholder="e.g. UPI/2026/8941235 or Chq #4401"
                className="w-full h-10 bg-[#F5F5F7] border border-[rgba(0,0,0,0.08)] rounded-xl px-3.5 text-xs font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-2 border-t border-[rgba(0,0,0,0.06)]">
              <button
                type="button"
                onClick={() => setShowPayFeeModal(false)}
                className="px-4 py-2 text-xs font-semibold text-[#86868B] hover:bg-[#E8E8ED] rounded-full apple-press"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (payFeeAmount <= 0) {
                    alert('Please enter a valid amount.');
                    return;
                  }
                  payStudentFee(myFee?.id || 'fee_default', payFeeAmount, payFeeMethod, payFeeRef);
                  setPayFeeSuccessMsg(`Payment of ₹${payFeeAmount.toLocaleString()} via ${payFeeMethod} recorded successfully! Receipt generated.`);
                  setShowPayFeeModal(false);
                }}
                className="bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold px-5 py-2 rounded-full text-xs shadow-apple-sm flex items-center gap-1.5 apple-press transition-all"
              >
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Confirm & Pay ₹{payFeeAmount.toLocaleString()}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CAMERA CAPTURE MODAL */}
      <CameraCaptureModal
        isOpen={showCameraModal}
        onClose={() => setShowCameraModal(false)}
        onCapture={(img) => {
          setNewCompPhoto(img);
          setShowCameraModal(false);
        }}
        title="Snap Live Photo Evidence"
        subtitle="Hold camera toward the problem (food quality, room cleanliness, broken fixtures)"
      />

      {/* 17-POINT GOOGLE DOCUMENT VERIFICATION MODAL */}
      {showMyGoogleDocModal && (() => {
        const matchingDoc = googleDocForms.find(f => 
          f.collegeRegisterNumber === (currentUser.rollNumber || (currentUser as any).collegeRollNumber) || 
          f.studentName.toLowerCase() === currentUser.name.toLowerCase() || 
          f.allocatedRoomNumber === currentUser.roomNumber
        ) || googleDocForms[0];

        return (
          <GoogleDocModal
            isOpen={showMyGoogleDocModal}
            onClose={() => setShowMyGoogleDocModal(false)}
            form={matchingDoc}
            readOnly={matchingDoc?.status === 'verified'}
          />
        );
      })()}
    </div>
  );
}
