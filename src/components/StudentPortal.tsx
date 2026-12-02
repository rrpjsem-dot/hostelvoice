'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { getStartingAlphabet, getAlphabetBadgeColor } from '@/lib/avatar';
import {
  HOSTEL_PAYMENT_DETAILS,
  NET_BANKING_BANKS,
  UPI_APPS,
  buildUpiDeepLink,
  launchUpiAppRedirect,
  redirectToBankNetBanking
} from '@/lib/paymentConfig';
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
  WashingMachine,
  ShoppingBag,
  Tag,
  Search,
  Filter,
  Sliders,
  Check,
  Phone
} from 'lucide-react';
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
    googleDocForms,
    hostelConfig,
    laundryBookings,
    bookLaundrySlot,
    cancelLaundryBooking,
    marketplaceItems,
    addMarketplaceItem,
    buyMarketplaceItem,
    calculateRoommateCompatibility,
    saveRoommateQuiz
  } = useApp();

  const [activeView, setActiveView] = useState<'home' | 'room' | 'complaints' | 'mess' | 'fees' | 'gatepass' | 'notices' | 'idcard' | 'laundry' | 'marketplace'>('home');
  const [activeTab, setActiveTab] = useState<'room' | 'complaints' | 'mess' | 'fees' | 'gatepass' | 'notices' | 'idcard' | 'laundry' | 'marketplace'>('room');

  const openModule = (mod: 'room' | 'complaints' | 'mess' | 'fees' | 'gatepass' | 'notices' | 'idcard' | 'laundry' | 'marketplace') => {
    setActiveTab(mod);
    setActiveView(mod);
  };

  const getModuleTitle = (view: string) => {
    switch (view) {
      case 'room': return 'Room Details & Maintenance';
      case 'complaints': return 'Complaints & SLA Tracking';
      case 'mess': return 'Mess & Diet Menu';
      case 'fees': return 'Hostel Fees & Receipts';
      case 'gatepass': return 'Gatepass';
      case 'notices': return 'Notices & Announcements';
      case 'idcard': return 'Virtual Resident ID';
      case 'laundry': return 'Laundry Facility & Slot Booking';
      case 'marketplace': return 'P2P Campus Marketplace';
      default: return 'HostelVoice Portal';
    }
  };

  const getModuleIcon = (view: string) => {
    switch (view) {
      case 'room': return <Home className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />;
      case 'complaints': return <AlertTriangle className="w-4 h-4 text-[#FF3B30]" strokeWidth={1.75} />;
      case 'mess': return <Utensils className="w-4 h-4 text-[#FF9500]" strokeWidth={1.75} />;
      case 'fees': return <CreditCard className="w-4 h-4 text-[#34C759]" strokeWidth={1.75} />;
      case 'gatepass': return <Ticket className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />;
      case 'notices': return <Bell className="w-4 h-4 text-[#AF52DE]" strokeWidth={1.75} />;
      case 'idcard': return <CreditCard className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />;
      case 'laundry': return <WashingMachine className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />;
      case 'marketplace': return <ShoppingBag className="w-4 h-4 text-[#34C759]" strokeWidth={1.75} />;
      default: return null;
    }
  };

  // Laundry Module State
  const [selectedMachineId, setSelectedMachineId] = useState<number>(1);
  const [selectedSlotTime, setSelectedSlotTime] = useState<string>('09:00 AM - 09:45 AM');
  const [laundrySuccessMsg, setLaundrySuccessMsg] = useState<string | null>(null);

  // Marketplace Module State
  const [marketCategoryFilter, setMarketCategoryFilter] = useState<string>('All');
  const [showPostItemModal, setShowPostItemModal] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostDesc, setNewPostDesc] = useState('');
  const [newPostPrice, setNewPostPrice] = useState('');
  const [newPostCategory, setNewPostCategory] = useState<'Books & Notes' | 'Electronics' | 'Hostel Essentials' | 'Cycles & Travel' | 'Other'>('Hostel Essentials');
  const [newPostCondition, setNewPostCondition] = useState<'Like New' | 'Gently Used' | 'Functional'>('Like New');
  const [newPostPhone, setNewPostPhone] = useState(currentUser.phone || '+91 98765 43210');

  // Roommate DNA Quiz State
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [localQuizAnswers, setLocalQuizAnswers] = useState<any>(currentUser.roommateQuiz || {
    sleepSchedule: 'night_owl',
    studyEnvironment: 'silence',
    acPreference: 'cool',
    cleanlinessRating: 4,
    dietaryPreference: 'non_veg',
    guestPolicy: 'moderate'
  });
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('Monday');
  const [idCardSide, setIdCardSide] = useState<'front' | 'back'>('front');

  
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

  const handleGetGeoLocation = () => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = `${pos.coords.latitude.toFixed(4)}°N, ${pos.coords.longitude.toFixed(4)}°E (±${Math.round(pos.coords.accuracy)}m)`;
          setCompLocation(coords);
        },
        (err) => {
          alert("Location access error. Please allow location permissions in your browser bar.");
        },
        { enableHighAccuracy: true }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  const handleGetGpLocation = () => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = `Hostel Gate Perimeter [${pos.coords.latitude.toFixed(4)}°N, ${pos.coords.longitude.toFixed(4)}°E]`;
          setGpLocation(coords);
        },
        (err) => {
          alert("Location permission needed to log checkout coordinates.");
        },
        { enableHighAccuracy: true }
      );
    }
  };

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

  const handleCreateComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompTitle.trim() || !newCompDesc.trim()) return;

    const locTag = compCustomLocation || compLocation;
    const finalDesc = locTag
      ? `${newCompDesc}\n\n[📍 Incident Location: ${locTag}]`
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

  return (
    <div className="space-y-6">
      {/* Student Profile & Quick Overview Card (Apple Elevated Card) */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[rgba(0,0,0,0.06)] shadow-apple text-[#1D1D1F] relative overflow-hidden transition-all duration-300">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-bold text-2xl border border-[rgba(0,0,0,0.08)] shadow-apple-sm shrink-0 ${getAlphabetBadgeColor(currentUser.name)}`}>
              {getStartingAlphabet(currentUser.name)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-[#1D1D1F]">{currentUser.name}</h1>
                <span className="font-mono bg-[#E8E8ED] text-[#1D1D1F] text-xs px-2.5 py-0.5 rounded-full font-semibold tabular-nums">
                  ID: {currentUser.loginId}
                </span>
                <span className="bg-[#34C759]/10 text-[#34C759] border border-[#34C759]/20 text-xs px-2.5 py-0.5 rounded-full font-semibold flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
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
                <span className="font-semibold text-[#007AFF] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />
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
                  <Flame className="w-3.5 h-3.5 text-[#FF9500]" strokeWidth={1.75} /> 3rd Flr Geyser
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
                  <Ticket className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} /> Gate Outpass
                </span>
                <span className="text-[10px] bg-[#007AFF]/10 text-[#007AFF] px-1.5 py-0.5 rounded-full font-medium">21+ Self</span>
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
                  <CreditCard className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} /> Fees Status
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

      {/* ========================================================================= */}
      {/* HOME VIEW: Student Overview & 7 Apple Bento Action Tiles                  */}
      {/* ========================================================================= */}
      {activeView === 'home' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[18px] font-bold text-[#1D1D1F] tracking-tight">Hostel Services & Modules</h2>
              <p className="text-[13px] text-[#86868B]">Tap any module below to inspect live status or manage requests.</p>
            </div>
            <span className="text-[11px] font-semibold text-[#007AFF] bg-[#007AFF]/10 px-2.5 py-1 rounded-full border border-[#007AFF]/20">
              {7 + (hostelConfig.has_laundry ? 1 : 0) + (hostelConfig.p2p_marketplace_enabled ? 1 : 0)} Active Modules
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 1. Room Details */}
            <div 
              onClick={() => openModule('room')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
                    <Home className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#007AFF] bg-[#007AFF]/10 px-2 py-0.5 rounded-full">
                    Room {currentUser.roomNumber}
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#007AFF] transition-colors">
                  Room Details & Geyser
                </h3>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#FF3B30]/10 text-[#FF3B30] px-2 py-0.5 rounded-full font-medium">
                    Geyser Tripping
                  </span>
                  <span className="text-[10px] bg-[#FF9500]/10 text-[#FF9500] px-2 py-0.5 rounded-full font-medium">
                    Cleaning Due
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#007AFF]">
                <span>Manage Room</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 2. Complaints & SLA */}
            <div 
              onClick={() => openModule('complaints')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#FF3B30]/10 text-[#FF3B30] flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-bold text-[#FF3B30] bg-[#FF3B30]/10 px-2 py-0.5 rounded-full tabular-nums">
                    {complaints.filter(c => c.status !== 'resolved').length} Open
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#FF3B30] transition-colors">
                  Complaints & SLA
                </h3>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#007AFF]/10 text-[#007AFF] px-2 py-0.5 rounded-full font-medium">
                    Water Incharge
                  </span>
                  <span className="text-[10px] bg-[#FF9500]/10 text-[#FF9500] px-2 py-0.5 rounded-full font-medium">
                    Food Incharge
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#FF3B30]">
                <span>Raise or Track Issue</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 3. Mess & Diet Menu */}
            <div 
              onClick={() => openModule('mess')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#FF9500]/10 text-[#FF9500] flex items-center justify-center">
                    <Utensils className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-medium text-[#FF9500] bg-[#FF9500]/10 px-2 py-0.5 rounded-full">
                    7 Days Menu
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#FF9500] transition-colors">
                  Mess & Diet Menu
                </h3>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-2 py-0.5 rounded-full font-medium">
                    ✓ Opt-Out Active
                  </span>
                  <span className="text-[10px] bg-[#AF52DE]/10 text-[#AF52DE] px-2 py-0.5 rounded-full font-medium">
                    Polls Open
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#FF9500]">
                <span>Inspect Daily Meals</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 4. Fees & Receipts */}
            <div 
              onClick={() => openModule('fees')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#34C759]/10 text-[#34C759] flex items-center justify-center">
                    <CreditCard className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#FF9500] bg-[#FF9500]/10 px-2 py-0.5 rounded-full uppercase">
                    {myFee?.status || 'Pending'}
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#34C759] transition-colors">
                  Hostel Fees & Receipts
                </h3>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[11px] font-bold text-[#1D1D1F] tabular-nums">
                    ₹{myFee?.paidAmount.toLocaleString() || '0'} / ₹{myFee?.totalAmount.toLocaleString() || '37,000'}
                  </span>
                  <span className="text-[10px] text-[#86868B]">
                    (₹{((myFee?.totalAmount || 37000) - (myFee?.paidAmount || 0)).toLocaleString()} Due)
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#34C759]">
                <span>Pay or Download Receipt</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 5. Gate Outpass */}
            <div 
              onClick={() => openModule('gatepass')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
                    <Ticket className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    hostelConfig.instant_21_outpass_enabled ? 'bg-[#007AFF]/10 text-[#007AFF]' : 'bg-[#FF9500]/10 text-[#FF9500]'
                  }`}>
                    {hostelConfig.instant_21_outpass_enabled ? '21+ Self-Service' : 'Warden Approval'}
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#007AFF] transition-colors">
                  Instant Gate Outpass
                </h3>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-2 py-0.5 rounded-full font-medium">
                    {myActivePass ? `Active: ${myActivePass.passCode}` : 'Instant Issuance'}
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#007AFF]">
                <span>Issue Outpass</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 6. Notices */}
            <div 
              onClick={() => openModule('notices')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#AF52DE]/10 text-[#AF52DE] flex items-center justify-center">
                    <Bell className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#AF52DE] bg-[#AF52DE]/10 px-2 py-0.5 rounded-full tabular-nums">
                    {announcements.length} Bulletins
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#AF52DE] transition-colors">
                  Notices & Circulars
                </h3>
                <div className="mt-3 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#007AFF]"></span>
                  <span className="text-[11px] text-[#1D1D1F] font-medium">
                    {announcements[0]?.title || 'Maintenance Schedule'}
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#AF52DE]">
                <span>Read Announcements</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 7. Virtual ID */}
            <div 
              onClick={() => openModule('idcard')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
                    <CreditCard className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#34C759] bg-[#34C759]/10 px-2 py-0.5 rounded-full">
                    Active ID
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#007AFF] transition-colors">
                  Virtual ID
                </h3>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#E8E8ED] text-[#1D1D1F] px-2 py-0.5 rounded-full font-mono font-medium tabular-nums">
                    {currentUser.loginId}
                  </span>
                  <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-2 py-0.5 rounded-full font-medium">
                    Resident
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#007AFF]">
                <span>View Virtual ID</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 8. Laundry Facility (Conditional) */}
            {hostelConfig.has_laundry && (
              <div 
                onClick={() => openModule('laundry')}
                className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
                      <WashingMachine className="w-5 h-5 stroke-[1.75]" />
                    </div>
                    <span className="text-[11px] font-semibold text-[#007AFF] bg-[#007AFF]/10 px-2 py-0.5 rounded-full">
                      {hostelConfig.total_washing_machines} Machines
                    </span>
                  </div>
                  <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#007AFF] transition-colors">
                    Laundry Slot Booking
                  </h3>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-2 py-0.5 rounded-full font-medium">
                      Slots Available Today
                    </span>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#007AFF]">
                  <span>Book Laundry Slot</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            )}

            {/* 9. P2P Campus Marketplace (Conditional) */}
            {hostelConfig.p2p_marketplace_enabled && (
              <div 
                onClick={() => openModule('marketplace')}
                className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#34C759]/10 text-[#34C759] flex items-center justify-center">
                      <ShoppingBag className="w-5 h-5 stroke-[1.75]" />
                    </div>
                    <span className="text-[11px] font-semibold text-[#34C759] bg-[#34C759]/10 px-2 py-0.5 rounded-full">
                      P2P Campus
                    </span>
                  </div>
                  <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#34C759] transition-colors">
                    Campus P2P Marketplace
                  </h3>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-2 py-0.5 rounded-full font-medium tabular-nums">
                      {marketplaceItems.filter(i => i.status === 'available').length} Active Items
                    </span>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#34C759]">
                  <span>Browse Marketplace</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            )}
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
                {currentUser.loginId}
              </span>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border border-[rgba(0,0,0,0.08)] shadow-2xs shrink-0 ${getAlphabetBadgeColor(currentUser.name)}`}>
                {getStartingAlphabet(currentUser.name)}
              </div>
            </div>
          </div>

          <div className="max-w-[920px] mx-auto space-y-6">
            {/* Main Apple Segmented Tab Navigation for Quick Switching inside Drill-down */}
            <div className="bg-[#E8E8ED]/80 backdrop-blur-md rounded-full p-1.5 border border-[rgba(0,0,0,0.04)] flex flex-wrap gap-1 shadow-2xs">
              <button
                onClick={() => openModule('room')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'room' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <Home className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>1. Room Details</span>
              </button>

              <button
                onClick={() => openModule('complaints')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'complaints' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-[#FF3B30]" strokeWidth={1.75} />
                <span>2. Complaints & SLA</span>
                <span className="bg-[#FF3B30]/10 text-[#FF3B30] px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums">
                  {complaints.filter(c => c.status !== 'resolved').length}
                </span>
              </button>

              <button
                onClick={() => openModule('mess')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'mess' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <Utensils className="w-3.5 h-3.5 text-[#FF9500]" strokeWidth={1.75} />
                <span>3. Mess & Diet</span>
              </button>

              <button
                onClick={() => openModule('fees')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'fees' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} />
                <span>4. Fees & Receipts</span>
              </button>

              <button
                onClick={() => openModule('gatepass')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'gatepass' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <Ticket className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} />
                <span>5. Gate Outpass</span>
                {myActivePass && <span className="w-1.5 h-1.5 rounded-full bg-[#34C759] animate-pulse"></span>}
              </button>

              <button
                onClick={() => openModule('notices')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'notices' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <Bell className="w-3.5 h-3.5 text-[#AF52DE]" strokeWidth={1.75} />
                <span>6. Notices</span>
                <span className="bg-[#E8E8ED] text-[#1D1D1F] px-1.5 py-0.2 rounded-full text-[10px] tabular-nums">
                  {announcements.length}
                </span>
              </button>

              <button
                onClick={() => openModule('idcard')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'idcard' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} />
                <span>7. Virtual ID</span>
              </button>

              {hostelConfig.has_laundry && (
                <button
                  onClick={() => openModule('laundry')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                    activeTab === 'laundry' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                  }`}
                >
                  <WashingMachine className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} />
                  <span>8. Laundry</span>
                </button>
              )}

              {hostelConfig.p2p_marketplace_enabled && (
                <button
                  onClick={() => openModule('marketplace')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                    activeTab === 'marketplace' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} />
                  <span>9. Marketplace</span>
                </button>
              )}
            </div>

      {/* ========================================================================= */}
      {/* TAB 1: ROOM DETAILS                                                       */}
      {/* ========================================================================= */}
      {activeTab === 'room' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Home className="w-5 h-5 text-blue-600" />
                  <span>My Allocated Room: Room {currentUser.roomNumber} ({currentUser.block})</span>
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Unit: {myUnit?.name || 'Unit 2'} • Floor: 3 • Capacity: {myRoom?.capacity || 2} Beds
                </p>
              </div>

              <button
                onClick={() => setShowCleaningModal(true)}
                className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Request Room Cleaning</span>
              </button>
            </div>

            {/* Room Features Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
                <span className="font-bold text-gray-500 uppercase text-[10px]">Room Occupants / Roommates</span>
                <div className="space-y-1 font-semibold text-gray-800">
                  <p className="text-blue-700">✓ {currentUser.name} (You - Age {currentUser.age})</p>
                  <p className="text-gray-600">✓ Muttappa Gowda (USN: 1BM22CS014)</p>
                </div>

                {hostelConfig.roommate_quiz_enabled && (
                  <div className="mt-2.5 p-2 rounded-xl bg-[#007AFF]/10 border border-[#007AFF]/20 text-[11px] text-[#007AFF] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        {calculateRoommateCompatibility(currentUser.roommateQuiz).score}% Compatibility Match
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowQuizModal(true)}
                        className="underline text-[10px] font-semibold hover:text-[#007AFF]/80"
                      >
                        Retake Quiz
                      </button>
                    </div>
                    <p className="text-[10px] text-[#007AFF]/80 leading-tight">
                      {calculateRoommateCompatibility(currentUser.roommateQuiz).summary}
                    </p>
                  </div>
                )}
              </div>

              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
                <span className="font-bold text-gray-500 uppercase text-[10px]">Hot Water / Geyser Status</span>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900 text-sm">{myFloorHw?.temperature || 18}°C</span>
                  <span className="text-[10px] font-bold bg-red-100 text-red-800 px-2 py-0.5 rounded">
                    {myFloorHw?.status.toUpperCase() || 'MAINTENANCE'}
                  </span>
                </div>
                <p className="text-gray-500 text-[11px]">
                  Scheduled: 06:00 AM - 09:30 AM & 06:00 PM - 08:30 PM
                </p>

                {myFloorHw?.status !== 'operational' && (
                  <button
                    type="button"
                    onClick={() => {
                      reportColdWater(myFloorHw?.id || 'hw_b_3', studentLiveLocation || undefined);
                      alert('🚨 Cold water report dispatched to Mr. Rajesh Kumar (Water Incharge) with your live GPS coordinates stamped!');
                    }}
                    className="w-full mt-2 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[10px] font-bold shadow-xs flex items-center justify-center gap-1 transition-all"
                  >
                    <Flame className="w-3 h-3" />
                    <span>Report Cold Water (Stamp Live GPS)</span>
                  </button>
                )}
              </div>

              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
                <span className="font-bold text-gray-500 uppercase text-[10px]">Cleanliness Status</span>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900 text-sm">Needs Attention</span>
                  <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded">
                    Sweep Due
                  </span>
                </div>
                <p className="text-gray-500 text-[11px]">Last mopped: 4 days ago</p>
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
              <h3 className="font-bold text-gray-800 text-xs mb-2">Cleaning Requests History for Room {currentUser.roomNumber}:</h3>
              <div className="space-y-2">
                {cleaningRequests.map(cr => (
                  <div key={cr.id} className="p-3 rounded-xl border border-gray-200 bg-gray-50/50 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-gray-900">{cr.timeSlot} on {cr.date}</span>
                      <p className="text-gray-500 text-[11px]">{cr.specialInstructions || 'Regular sweep & mop'}</p>
                    </div>
                    <span className="bg-cyan-100 text-cyan-800 font-bold px-2 py-0.5 rounded text-[10px] uppercase">
                      {cr.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 17-Point Verified Onboarding Profile Section */}
            <div className="p-5 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50/70 via-indigo-50/50 to-purple-50/70 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-blue-200/60 pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-xs sm:text-sm">
                      Verified Smart Online Admission Record
                    </h3>
                    <p className="text-[11px] text-gray-500">
                      Pre-verified USN record • Atomic concurrency bed lock allocated • Official payment receipt verified
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => alert(`Official Admission Receipt: RCP-2026-${currentUser.loginId || '0119'}\nStudent: ${currentUser.name}\nUSN: ${currentUser.loginId}\nRoom: ${currentUser.roomNumber}\nStatus: VERIFIED & ADMITTED`)}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 shadow-xs shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Admission Receipt (PDF)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="bg-white p-3 rounded-xl border border-gray-200 space-y-1">
                  <span className="text-gray-400 text-[10px] uppercase font-bold block">Parents Verification</span>
                  <p className="font-semibold text-gray-900">Father: {currentUser.fatherName || 'Mahesh Sharma'}</p>
                  <p className="text-gray-600">Mother: {currentUser.motherName || 'Kavita Sharma'}</p>
                  <p className="text-gray-500 font-mono text-[11px]">{currentUser.parentsContact || '+91 98765 11223'}</p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-gray-200 space-y-1">
                  <span className="text-gray-400 text-[10px] uppercase font-bold block">Local Guardian</span>
                  <p className="font-semibold text-gray-900">{currentUser.localGuardianName || 'Mr. Sanjay Sharma (Uncle)'}</p>
                  <p className="text-gray-500 font-mono text-[11px]">{currentUser.localGuardianContact || '+91 98220 44556'}</p>
                  <span className="text-[10px] text-emerald-700 font-medium block">✓ Verified for Outings</span>
                </div>

                <div className="bg-white p-3 rounded-xl border border-gray-200 space-y-1">
                  <span className="text-gray-400 text-[10px] uppercase font-bold block">Mother Tongue & Reg No</span>
                  <p className="font-bold text-gray-900">{currentUser.motherTongue || 'Hindi'}</p>
                  <p className="font-mono text-purple-700 font-bold">{currentUser.rollNumber || currentUser.collegeRollNumber || '2026-ENG-201'}</p>
                  <p className="text-gray-500 text-[10px]">{currentUser.course || 'B.Tech'}</p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-gray-200 space-y-1">
                  <span className="text-gray-400 text-[10px] uppercase font-bold block">ID Proof & Fee Payment</span>
                  <p className="font-bold text-gray-900">{currentUser.idProofType || 'Aadhaar Card'}</p>
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded inline-block">
                    ✓ Fee Paid via {currentUser.feePaymentMethod || 'Online (UPI / Net Banking)'}
                  </span>
                  <p className="text-[10px] text-gray-400">Verified by Accounts Incharge</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: COMPLAINTS & DIRECT INCHARGE ROUTING                              */}
      {/* ========================================================================= */}
      {activeTab === 'complaints' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
            <div>
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <span>Direct Incharge Grievance Routing</span>
                <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
                  Guaranteed SLA Countdown
                </span>
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Food complaints reach <strong>Mr. Ramesh Verma (Food Incharge)</strong>, cold water reaches <strong>Mr. Rajesh Kumar (Water Incharge)</strong>. 
                Other students can upvote to escalate priority!
              </p>
            </div>

            <button
              onClick={() => setShowNewComplaintModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 shadow-sm shadow-blue-500/20 transition-all shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Raise New Complaint</span>
            </button>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="text-gray-500 font-semibold uppercase tracking-wider text-[11px] mr-1">Filter:</span>
            {[
              { id: 'all', label: `All Tickets (${complaints.length})` },
              { id: 'mine', label: 'Filed by Me' },
              { id: 'breached', label: `⚠️ SLA Breached (${complaints.filter(c => c.isBreached && c.status !== 'resolved').length})` },
              { id: 'mess', label: 'Mess & Food' },
              { id: 'hotwater', label: 'Hot Water & Plumbing' },
              { id: 'cleaning', label: 'Room Cleanliness' }
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setComplaintFilter(f.id as any)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all shrink-0 ${
                  complaintFilter === f.id
                    ? 'bg-gray-900 text-white shadow-xs'
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Complaint Cards Grid */}
          <div className="space-y-4">
            {filteredComplaints.map(comp => {
              const isMyComplaint = comp.studentId === currentUser.id;
              const hasUpvoted = comp.upvotes.includes(currentUser.id);
              const isBreached = comp.isBreached && comp.status !== 'resolved';

              return (
                <div
                  key={comp.id}
                  className={`bg-white rounded-2xl p-5 border transition-all hover:shadow-md ${
                    isBreached ? 'border-red-300 ring-1 ring-red-200' : 'border-gray-200'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                          {comp.ticketNumber}
                        </span>
                        
                        <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full capitalize ${
                          comp.category === 'mess_food' ? 'bg-amber-100 text-amber-800' :
                          comp.category === 'room_cleaning' ? 'bg-cyan-100 text-cyan-800' :
                          comp.category === 'hot_water' ? 'bg-orange-100 text-orange-800' :
                          'bg-purple-100 text-purple-800'
                        }`}>
                          {comp.category.replace('_', ' ')}
                        </span>

                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                          comp.priority === 'critical' ? 'bg-red-600 text-white' :
                          comp.priority === 'high' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {comp.priority} priority
                        </span>

                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800">
                          {comp.status.replace('_', ' ')}
                        </span>

                        {isBreached && (
                          <span className="text-[11px] font-bold bg-red-600 text-white px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                            <AlertTriangle className="w-3 h-3" /> SLA BREACHED (Neglected)
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-gray-900">{comp.title}</h3>
                      <p className="text-sm text-gray-600 leading-relaxed">{comp.description}</p>

                      {/* Photo & GPS Tags if present */}
                      {(comp.photoUrl || comp.locationCoords) && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {comp.locationCoords && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-mono">
                              <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                              <span>GPS: {comp.locationCoords}</span>
                            </span>
                          )}
                          {comp.photoUrl && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold">
                              <Camera className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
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
                            className="w-32 h-24 object-cover rounded-xl border border-gray-200 shadow-xs"
                          />
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-y-2 gap-x-4 pt-2 text-xs text-gray-500 border-t border-gray-100">
                        <div>
                          <span className="text-gray-400">Assigned Incharge: </span>
                          <span className="font-semibold text-gray-800">{comp.assignedInchargeName}</span>
                        </div>
                        <div>
                          <span className="text-gray-400">Filed by: </span>
                          <span className="font-medium text-gray-700">{comp.studentName} (Room {comp.roomNumber})</span>
                        </div>
                        <div className="flex items-center gap-1 text-gray-400">
                          <Clock className="w-3.5 h-3.5" />
                          <span>SLA: {comp.slaHours}h response guarantee</span>
                        </div>
                      </div>

                      {/* Resolution details if fixed */}
                      {comp.status === 'resolved' && (
                        <div className="mt-3 p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs">
                          <p className="font-semibold text-emerald-900 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            Resolved by Incharge: {comp.resolutionNotes || 'Fixed and verified.'}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Upvote & Escalate */}
                    <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-gray-100">
                      <button
                        onClick={() => upvoteComplaint(comp.id)}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                          hasUpvoted ? 'bg-blue-600 text-white shadow-xs' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                        title="Show community solidarity"
                      >
                        <ThumbsUp className={`w-3.5 h-3.5 ${hasUpvoted ? 'fill-white' : ''}`} />
                        <span>{comp.upvotes.length} Facing This</span>
                      </button>

                      {comp.status !== 'resolved' && comp.status !== 'escalated_to_warden' && (
                        <button
                          onClick={() => {
                            const reason = prompt('Why escalate to Warden?');
                            if (reason) escalateToChiefWarden(comp.id, reason);
                          }}
                          className="text-xs text-purple-700 hover:text-purple-900 font-semibold px-2.5 py-1.5 rounded-lg border border-purple-200"
                        >
                          👑 Escalate to Warden
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: MESS OR MENU (Solving tasteless / bad food)                       */}
      {/* ========================================================================= */}
      {activeTab === 'mess' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-white p-6 rounded-2xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold">Weekly Diet Plan & Meal Quality System</span>
                <span className="bg-white/20 text-white text-xs px-2.5 py-0.5 rounded-full font-semibold">
                  Nutritional Transparency
                </span>
              </div>
              <p className="text-amber-100 text-xs mt-1 max-w-2xl">
                No more tasteless, mystery food. View balanced macronutrients, calories, and vote on meal quality. If food is tasteless or uneatable, your review alerts Mr. Ramesh Verma (Food Incharge).
              </p>
            </div>

            <button
              onClick={() => setShowMealFeedbackModal({ open: true, mealType: 'lunch', day: selectedDay })}
              className="bg-white text-amber-800 font-bold px-4 py-2 rounded-xl text-xs shadow-md hover:bg-amber-50 transition-all flex items-center gap-1.5 shrink-0"
            >
              <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
              <span>Rate Current Meal</span>
            </button>
          </div>

          {/* Democratic Student Majority Menu Voting */}
          <div className="bg-white rounded-2xl p-6 border-2 border-amber-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-gray-950 flex items-center gap-2">
                  <Vote className="w-5 h-5 text-amber-600" />
                  <span>Student Mess Menu Majority Voting (Democratic Food Choice)</span>
                </h3>
                <p className="text-xs text-gray-600 mt-0.5">
                  Vote for your favorite dishes. The dish with the highest student majority is adopted by the Mess Incharge &amp; AI into the weekly diet plan!
                </p>
              </div>
              <span className="bg-amber-100 text-amber-900 text-xs font-bold px-3 py-1 rounded-full self-start sm:self-auto">
                🗳️ {menuPolls.filter(p => p.status === 'active').length} Active Polls
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {menuPolls.map(poll => {
                const totalVotes = poll.totalVotes || 1;
                const winnerOption = [...poll.options].sort((a, b) => b.votesCount - a.votesCount)[0];

                return (
                  <div key={poll.id} className="bg-gradient-to-br from-amber-50/50 to-orange-50/40 p-4 rounded-xl border border-amber-200/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-amber-800 bg-amber-200/60 px-2 py-0.5 rounded">
                          {poll.day} • {poll.mealType.toUpperCase()}
                        </span>
                        <h4 className="font-bold text-gray-900 text-sm mt-1">{poll.title}</h4>
                      </div>
                      <span className="text-[11px] font-mono text-gray-500">
                        Total: <strong>{poll.totalVotes}</strong> votes
                      </span>
                    </div>

                    <p className="text-xs text-gray-600">{poll.description}</p>

                    <div className="space-y-2 pt-1">
                      {poll.options.map(opt => {
                        const pct = Math.round((opt.votesCount / totalVotes) * 100);
                        const isUserVoted = (opt.voters || []).includes(currentUser.id);
                        const isLeading = winnerOption && winnerOption.id === opt.id && opt.votesCount > 0;

                        return (
                          <div 
                            key={opt.id}
                            className={`p-3 rounded-xl border transition-all ${
                              isUserVoted ? 'bg-amber-100/80 border-amber-400 ring-1 ring-amber-300' : 'bg-white border-gray-200 hover:border-amber-300'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs mb-1.5">
                              <span className="font-bold text-gray-900 flex items-center gap-1.5">
                                {opt.dishName}
                                {isLeading && (
                                  <span className="bg-amber-500 text-slate-950 text-[10px] px-1.5 py-0.2 rounded font-bold">
                                    👑 Majority Leader
                                  </span>
                                )}
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold text-gray-700">{opt.votesCount} ({pct}%)</span>
                                <button
                                  type="button"
                                  onClick={() => voteMenuOption(poll.id, opt.id, currentUser.id)}
                                  className={`text-[11px] font-bold px-2.5 py-1 rounded-lg transition-all ${
                                    isUserVoted 
                                      ? 'bg-emerald-600 text-white' 
                                      : 'bg-amber-600 hover:bg-amber-700 text-white shadow-xs'
                                  }`}
                                >
                                  {isUserVoted ? '✓ Voted' : 'Vote'}
                                </button>
                              </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                              <div 
                                className={`h-full transition-all duration-500 ${isLeading ? 'bg-amber-500' : 'bg-blue-500'}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="text-[11px] text-gray-500 flex items-center justify-between pt-1 border-t border-amber-200/50">
                      <span>Deadline: {poll.votingDeadline}</span>
                      <span className="font-semibold text-amber-800">Winning choice prepares in mess</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Day of Week Selector */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 bg-white p-2 rounded-2xl border border-gray-200">
            {(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as DayOfWeek[]).map(day => (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`flex-1 min-w-[100px] py-2 px-3 rounded-xl text-xs font-bold transition-all text-center ${
                  selectedDay === day ? 'bg-amber-600 text-white shadow-xs' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {day}
              </button>
            ))}
          </div>

          {/* Meals of Selected Day */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(['breakfast', 'lunch', 'snacks', 'dinner'] as MealType[]).map(mealKey => {
              const meal = currentDayMenu[mealKey];
              const todayDateStr = new Date().toISOString().split('T')[0];
              const isSkipped = isMealSkipped(todayDateStr, mealKey);

              return (
                <div 
                  key={mealKey} 
                  className={`bg-white rounded-2xl p-5 border transition-all ${
                    isSkipped ? 'border-dashed border-gray-300 opacity-75 bg-gray-50/50' : 'border-gray-200 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 capitalize text-base">{mealKey}</span>
                        {meal.isSpecialDiet && (
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                            <HeartPulse className="w-3 h-3" /> Diet Plan
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3.5 h-3.5" /> {meal.time}
                      </span>
                    </div>

                    <span className="text-xs font-bold text-gray-800 bg-amber-50 border border-amber-200 px-2 py-1 rounded-lg">
                      {meal.calories} kcal • {meal.protein} Protein
                    </span>
                  </div>

                  <div className="py-3">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Today's Dishes:</p>
                    <ul className="space-y-1.5">
                      {meal.items.map((item, idx) => (
                        <li key={idx} className="text-sm font-medium text-gray-800 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-2">
                    <button
                      onClick={() => toggleMealSkip(todayDateStr, mealKey)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                        isSkipped ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {isSkipped ? '✓ Marked as Skipping' : 'Skip This Meal'}
                    </button>

                    <button
                      onClick={() => setShowMealFeedbackModal({ open: true, mealType: mealKey, day: selectedDay })}
                      className="text-xs font-semibold text-amber-700 hover:text-amber-900 flex items-center gap-1"
                    >
                      <Star className="w-3.5 h-3.5 text-amber-500" />
                      <span>Review Quality</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: FEES & RECEIPTS                                                   */}
      {/* ========================================================================= */}
      {activeTab === 'fees' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
              <div>
                <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-indigo-600" />
                  <span>Hostel & Mess Fee Statement</span>
                </h3>
                <p className="text-xs text-gray-500">
                  Student: {currentUser.name} ({currentUser.loginId}) • Room {currentUser.roomNumber}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  myFee?.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  Status: {myFee?.status || 'Active'}
                </span>
              </div>
            </div>

            {myFee ? (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <div>
                    <span className="text-gray-400 block uppercase font-bold text-[10px]">Hostel Room Rent:</span>
                    <span className="text-base font-bold text-gray-900">₹{myFee.hostelRent}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block uppercase font-bold text-[10px]">Mess Food Charges:</span>
                    <span className="text-base font-bold text-gray-900">₹{myFee.messFees}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block uppercase font-bold text-[10px]">Maintenance & Geyser:</span>
                    <span className="text-base font-bold text-gray-900">₹{myFee.maintenanceFee}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block uppercase font-bold text-[10px]">Total Amount:</span>
                    <span className="text-base font-bold text-indigo-700">₹{myFee.totalAmount}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-indigo-50/50 border border-indigo-100">
                  <div>
                    <p className="font-bold text-gray-900">Amount Paid: ₹{myFee.paidAmount}</p>
                    <p className="text-gray-500 text-[11px]">
                      Balance Due: ₹{myFee.totalAmount - myFee.paidAmount} (Due Date: {myFee.dueDate})
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {myFee.status !== 'paid' && (
                      <button
                        onClick={() => {
                          setPayFeeAmount(myFee.totalAmount - myFee.paidAmount);
                          setPayFeeRef(`UPI/2026/${Math.floor(1000000 + Math.random() * 9000000)}`);
                          setPayFeeSuccessMsg(null);
                          setShowPayFeeModal(true);
                        }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm shadow-indigo-600/20"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Pay Fee Online</span>
                      </button>
                    )}

                    {myFee.receiptNumber && (
                      <button
                        onClick={() => alert(`Official Payment Receipt: ${myFee.receiptNumber}\nStudent: ${myFee.studentName}\nTotal Paid: ₹${myFee.paidAmount}\nStatus: ${myFee.status.toUpperCase()}\nMethod: ${myFee.paymentMethod || 'Online'}`)}
                        className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Receipt ({myFee.receiptNumber})</span>
                      </button>
                    )}
                  </div>
                </div>

                {payFeeSuccessMsg && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{payFeeSuccessMsg}</span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-gray-500 py-3">No active fee balance record found.</p>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: GATEPASS GENERATOR                                                */}
      {/* ========================================================================= */}
      {activeTab === 'gatepass' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white p-6 rounded-2xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold">Resident Gatepass</span>
                <span className="bg-emerald-400 text-slate-900 text-xs px-2.5 py-0.5 rounded-full font-bold">
                  ✓ Self-Service Permitted
                </span>
              </div>
              <p className="text-emerald-100 text-xs mt-1 max-w-2xl">
                As you are <strong>21 years old</strong>, you do not need permission to leave hostel. You just need to register your gate pass to keep official records at the main security gate.
              </p>
            </div>

            <button
              onClick={() => setShowNewGatePassModal(true)}
              className="bg-white text-emerald-900 font-bold px-4 py-2.5 rounded-xl text-xs shadow-md hover:bg-emerald-50 transition-all flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Generate Instant Pass</span>
            </button>
          </div>

          {/* Active Pass Card */}
          {myActivePass ? (
            <div className="bg-white rounded-2xl border-2 border-emerald-300 p-6 shadow-md">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-3 flex-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="bg-emerald-100 text-emerald-800 font-mono font-bold text-sm px-3 py-1 rounded-lg">
                      {myActivePass.passCode}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 uppercase">
                      {myActivePass.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{myActivePass.destination}</h3>
                    <p className="text-gray-600 mt-0.5">{myActivePass.reason}</p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <div>
                      <span className="text-gray-400 block">Student:</span>
                      <span className="font-semibold text-gray-800">{myActivePass.studentName}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Room & Block:</span>
                      <span className="font-semibold text-gray-800">Rm {myActivePass.roomNumber}, {myActivePass.block}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Expected Out:</span>
                      <span className="font-semibold text-gray-800">{myActivePass.outTimeExpected}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Expected Return:</span>
                      <span className="font-semibold text-gray-800">{myActivePass.returnTimeExpected}</span>
                    </div>
                  </div>

                  {myActivePass.outLocationCoords && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <span className="font-bold text-[10px] uppercase block">Departure GPS Stamped:</span>
                        <span className="font-mono text-[11px]">{myActivePass.outLocationCoords}</span>
                      </div>
                    </div>
                  )}

                  {myActivePass.inLocationCoords && (
                    <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                      <div>
                        <span className="font-bold text-[10px] uppercase block">Return Gate GPS Stamped:</span>
                        <span className="font-mono text-[11px]">{myActivePass.inLocationCoords}</span>
                      </div>
                    </div>
                  )}

                  {/* Live Continuous GPS Movement Radar */}
                  <LocationBadge 
                    autoRequest={true}
                    watchMode={true}
                    label="Live Student Movement Radar (Real-Time Satellite Telemetry)"
                  />
                </div>

                {/* Digital High-Contrast Passcard (No QR Required) */}
                <div className="flex flex-col justify-between p-5 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl shrink-0 w-72 text-center border-2 border-emerald-400/50 shadow-xl">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-widest text-emerald-400 font-bold block">
                      OFFICIAL DIGITAL GATE PASS
                    </span>
                    <span className="text-[11px] text-gray-300">Fast Numeric Verification</span>
                  </div>

                  <div className="my-3 py-3 px-2 bg-white/10 rounded-xl border border-white/20">
                    <span className="text-[10px] text-gray-400 uppercase tracking-wider block font-semibold">Pass Identification Code</span>
                    <span className="text-xl font-mono font-black tracking-wider text-emerald-300 select-all block mt-0.5">
                      {myActivePass.passCode}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-[11px] text-left border-t border-white/10 pt-2.5">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Resident:</span>
                      <span className="font-semibold">{myActivePass.studentName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Age Status:</span>
                      <span className="text-emerald-300 font-bold">21+ Independent</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Verification:</span>
                      <span className="text-blue-300 font-mono">No QR • Direct Code</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-white/10 flex items-center justify-center gap-1.5 text-[10px] text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>State this Code to Gate Security</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 border border-gray-200 text-center space-y-3">
              <Ticket className="w-12 h-12 text-emerald-600 mx-auto" />
              <h3 className="font-bold text-gray-900 text-base">No Active Gate Pass</h3>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                Generate your 21+ adult gate outpass in 10 seconds without waiting for any approvals.
              </p>
              <button
                onClick={() => setShowNewGatePassModal(true)}
                className="bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl text-xs hover:bg-emerald-700"
              >
                + Register Gate Pass
              </button>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: NOTIFICATIONS & HOSTEL DIRECTIVES                                 */}
      {/* ========================================================================= */}
      {activeTab === 'notices' && (
        <div className="space-y-4">
          {announcements.map(ann => (
            <div key={ann.id} className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="bg-purple-100 text-purple-800 font-bold px-2 py-0.5 rounded text-[10px]">
                    {ann.badge || ann.category.toUpperCase()}
                  </span>
                  <h3 className="font-bold text-gray-900 text-sm">{ann.title}</h3>
                </div>
                <span className="text-gray-400 text-[11px]">{new Date(ann.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="text-gray-700 leading-relaxed">{ann.content}</p>
              <p className="text-[11px] text-gray-500 pt-1">
                From: <strong>{ann.authorName}</strong> ({ann.authorRole.replace('_', ' ')})
              </p>
            </div>
          ))}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 7: VIRTUAL HOSTEL ID CARD (Warden Configured)                        */}
      {/* ========================================================================= */}
      {activeTab === 'idcard' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-teal-800 via-cyan-900 to-slate-900 text-white p-6 rounded-2xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold">Official Digital Hostel Resident ID Card</span>
                <span className="bg-white/20 text-teal-200 text-xs px-2.5 py-0.5 rounded-full font-semibold">
                  Warden Verified • Double-Sided
                </span>
              </div>
              <p className="text-teal-100 text-xs mt-1 max-w-2xl">
                Configured and authorized by <strong>Chief Warden ({idCardConfig.wardenSignatureText})</strong>. Contains your official hostel room allotment, emergency contacts, and independent resident verification.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIdCardSide(prev => prev === 'front' ? 'back' : 'front')}
                className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Flip to {idCardSide === 'front' ? 'Back' : 'Front'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Download</span>
              </button>
            </div>
          </div>

          {/* Double Sided ID Card Display */}
          <div className="flex justify-center p-4">
            <div className="w-full max-w-md">
              {idCardSide === 'front' ? (
                /* FRONT SIDE */
                <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 shadow-2xl border-2 border-teal-500/40 relative overflow-hidden space-y-4">
                  {/* Watermark / Pattern */}
                  <div className="absolute -right-8 -top-8 w-40 h-40 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />

                  {/* Header */}
                  <div className="text-center border-b border-white/10 pb-3">
                    <span className="text-[10px] text-teal-300 font-bold uppercase tracking-widest block">
                      {idCardConfig.collegeName}
                    </span>
                    <h3 className="text-base font-black tracking-wide text-white mt-0.5">
                      {idCardConfig.hostelName}
                    </h3>
                    <span className="text-[9px] text-gray-400 block">
                      {idCardConfig.affiliationText}
                    </span>
                  </div>

                  {/* Photo & Main Resident Details */}
                  <div className="flex items-center gap-4">
                    <div className="relative shrink-0">
                      <div className={`w-24 h-28 rounded-2xl border-2 border-teal-400/60 shadow-lg flex items-center justify-center font-bold text-4xl ${getAlphabetBadgeColor(currentUser.name)}`}>
                        {getStartingAlphabet(currentUser.name)}
                      </div>
                      <span className="absolute -bottom-2 inset-x-0 mx-auto text-center bg-teal-500 text-slate-950 text-[8px] font-black uppercase px-1 py-0.2 rounded-full w-20 shadow-xs">
                        VERIFIED
                      </span>
                    </div>

                    <div className="space-y-1 text-xs flex-1">
                      <h4 className="text-base font-bold text-white leading-tight">{currentUser.name}</h4>
                      <p className="text-teal-300 font-mono text-[11px] font-bold">
                        Roll: {currentUser.rollNumber || 'BT22CSE042'}
                      </p>
                      <p className="text-gray-300 text-[11px]">
                        Login ID: <strong className="text-white font-mono">{currentUser.loginId}</strong>
                      </p>
                      <p className="text-gray-300 text-[11px]">
                        Room: <strong className="text-amber-400 font-bold">{myRoom ? `Room ${myRoom.roomNumber} (${myRoom.unitName})` : 'Room 304 (Unit 1)'}</strong>
                      </p>
                      <p className="text-emerald-300 text-[10px] font-bold">
                        ✓ Age 21+ Resident (DOB: {currentUser.dateOfBirth})
                      </p>
                      {idCardConfig.showBloodGroup && (
                        <p className="text-rose-300 text-[10px] font-bold">
                          Blood Group: {currentUser.bloodGroup || 'O+'}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Barcode & Warden Signature Seal */}
                  <div className="border-t border-white/10 pt-3 flex items-end justify-between">
                    <div>
                      {/* Barcode representation */}
                      <div className="h-6 flex items-end gap-1 opacity-80">
                        {Array.from({ length: 24 }).map((_, i) => (
                          <div 
                            key={i} 
                            className={`bg-white ${i % 3 === 0 ? 'w-1 h-6' : i % 2 === 0 ? 'w-0.5 h-5' : 'w-0.5 h-4'}`} 
                          />
                        ))}
                      </div>
                      <span className="text-[9px] font-mono text-gray-400 block mt-1">
                        ID: HV-{currentUser.loginId}-AUTH
                      </span>
                    </div>

                    {idCardConfig.showWardenSignature && (
                      <div className="text-right">
                        <span className="font-serif italic text-teal-300 text-xs block font-bold">
                          {idCardConfig.wardenSignatureText}
                        </span>
                        <span className="text-[9px] text-gray-400 uppercase tracking-wider block">
                          {idCardConfig.wardenTitle}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1 border-t border-white/5">
                    <span>Valid Until: <strong>{idCardConfig.validUntil}</strong></span>
                    <button 
                      onClick={() => setIdCardSide('back')}
                      className="text-teal-400 hover:text-teal-300 font-bold flex items-center gap-1"
                    >
                      <span>Show Card Back</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ) : (
                /* BACK SIDE */
                <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 text-white rounded-3xl p-6 shadow-2xl border-2 border-teal-500/40 space-y-4">
                  <div className="border-b border-white/10 pb-3 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-teal-400 font-bold uppercase tracking-wider">
                        HOSTEL RESIDENCE COMPLIANCE
                      </span>
                      <h4 className="text-sm font-bold text-white">Emergency & Terms of Stay</h4>
                    </div>
                    <span className="bg-teal-500/20 text-teal-300 text-[10px] px-2 py-0.5 rounded font-mono font-bold">
                      SIDE 2
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                      <span className="text-[10px] text-gray-400 uppercase font-bold block mb-1">
                        24x7 Emergency Contact Numbers:
                      </span>
                      <p className="font-mono text-amber-300 font-bold">
                        Helpline: {idCardConfig.emergencyHelpline}
                      </p>
                      {idCardConfig.showEmergencyContact && (
                        <>
                          <p className="font-mono text-gray-300 text-[11px] mt-0.5">
                            Guardian: {currentUser.guardianContact || '+91 98220 11223'}
                          </p>
                          <p className="font-mono text-gray-300 text-[11px]">
                            Student Phone: {currentUser.contactNumber || '+91 98765 43210'}
                          </p>
                        </>
                      )}
                    </div>

                    {idCardConfig.showAddress && (
                      <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                        <span className="text-[10px] text-gray-400 uppercase font-bold block mb-1">
                          Official Campus Address:
                        </span>
                        <p className="text-gray-200 text-[11px] leading-relaxed">
                          {idCardConfig.hostelName}, University Campus Enclave, Sector 4, Boulevard Road, Pin 400076.
                        </p>
                      </div>
                    )}

                    <div className="bg-teal-950/50 p-3 rounded-xl border border-teal-500/30">
                      <span className="text-[10px] text-teal-300 uppercase font-bold block mb-1">
                        Official Directives & Gate Policy:
                      </span>
                      <p className="text-teal-100 text-[11px] leading-relaxed">
                        {idCardConfig.rulesText}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-gray-400 pt-2 border-t border-white/10">
                    <span className="font-mono text-[9px] text-gray-500">Security Checkpoint Verified</span>
                    <button 
                      onClick={() => setIdCardSide('front')}
                      className="text-teal-400 hover:text-teal-300 font-bold flex items-center gap-1"
                    >
                      <RotateCw className="w-3 h-3" />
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
      {/* TAB 8: LAUNDRY FACILITY & DIGITAL SLOT BOOKING                            */}
      {/* ========================================================================= */}
      {activeTab === 'laundry' && (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="bg-white rounded-2xl p-6 border border-[rgba(0,0,0,0.06)] shadow-apple flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
                <WashingMachine className="w-6 h-6 stroke-[1.75]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-[18px] font-bold text-[#1D1D1F] tracking-tight">
                    Basement Laundry Facility
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#007AFF]/10 text-[#007AFF]">
                    {hostelConfig.total_washing_machines} Smart Machines
                  </span>
                </div>
                <p className="text-[13px] text-[#86868B]">
                  Reserve automated washing machines in advance. {hostelConfig.laundry_slot_minutes}-minute cycle per slot.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[12px] font-medium text-[#34C759] bg-[#34C759]/10 px-3 py-1 rounded-full flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#34C759] animate-pulse"></span>
                Water & Power Active
              </span>
            </div>
          </div>

          {laundrySuccessMsg && (
            <div className="p-4 rounded-2xl bg-[#34C759]/10 border border-[#34C759]/20 text-[#34C759] text-[13px] font-medium flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{laundrySuccessMsg}</span>
              </div>
              <button onClick={() => setLaundrySuccessMsg(null)} className="text-[#34C759] hover:opacity-75">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Two-Column Booking & History Split */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Left 2 Cols: Slot Booking Interface */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-5">
              <div className="flex items-center justify-between border-b border-[rgba(0,0,0,0.04)] pb-3">
                <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
                  1. Select Washing Machine
                </h3>
                <span className="text-[12px] text-[#86868B]">
                  Basement Laundry Bay
                </span>
              </div>

              {/* Washing Machines Visual Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {Array.from({ length: hostelConfig.total_washing_machines }).map((_, idx) => {
                  const machineNum = idx + 1;
                  const isSelected = selectedMachineId === machineNum;
                  const activeBooking = laundryBookings.find(
                    b => b.machineId === machineNum && (b.status === 'in_progress' || b.status === 'booked')
                  );
                  const isMyMachine = activeBooking?.studentId === currentUser.id;

                  return (
                    <button
                      key={machineNum}
                      type="button"
                      onClick={() => setSelectedMachineId(machineNum)}
                      className={`p-4 rounded-xl border text-center transition-all apple-press ${
                        isSelected
                          ? 'bg-[#007AFF]/10 border-[#007AFF] ring-2 ring-[#007AFF]/20 shadow-sm'
                          : 'bg-[#F5F5F7] border-transparent hover:bg-black/5'
                      }`}
                    >
                      <WashingMachine className={`w-6 h-6 mx-auto mb-1.5 ${
                        isSelected ? 'text-[#007AFF]' : 'text-[#86868B]'
                      }`} />
                      <div className="text-[13px] font-bold text-[#1D1D1F]">
                        Machine #{machineNum}
                      </div>
                      <div className="text-[11px] mt-0.5">
                        {isMyMachine ? (
                          <span className="text-[#007AFF] font-semibold">Your Slot</span>
                        ) : activeBooking ? (
                          <span className="text-[#FF9500] font-medium">In Use</span>
                        ) : (
                          <span className="text-[#34C759] font-medium">Available</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-[rgba(0,0,0,0.04)]">
                <h3 className="text-[15px] font-semibold text-[#1D1D1F] mb-3">
                  2. Choose Today's Slot ({hostelConfig.laundry_slot_minutes} mins)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[12px]">
                  {[
                    '08:00 AM - 08:45 AM',
                    '08:45 AM - 09:30 AM',
                    '09:30 AM - 10:15 AM',
                    '10:15 AM - 11:00 AM',
                    '11:00 AM - 11:45 AM',
                    '04:00 PM - 04:45 PM',
                    '04:45 PM - 05:30 PM',
                    '05:30 PM - 06:15 PM',
                    '06:15 PM - 07:00 PM'
                  ].map(slot => {
                    const isTaken = laundryBookings.some(
                      b => b.machineId === selectedMachineId && b.slotTime === slot && b.status !== 'cancelled'
                    );
                    const isChosen = selectedSlotTime === slot;

                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isTaken}
                        onClick={() => setSelectedSlotTime(slot)}
                        className={`p-2.5 rounded-xl border font-mono font-medium text-center transition-all ${
                          isTaken
                            ? 'bg-[#F5F5F7] text-[#86868B] border-transparent line-through cursor-not-allowed opacity-50'
                            : isChosen
                            ? 'bg-[#007AFF] text-white border-[#007AFF] shadow-sm font-semibold'
                            : 'bg-white text-[#1D1D1F] border-black/[0.08] hover:border-[#007AFF]'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  bookLaundrySlot({
                    studentId: currentUser.id,
                    studentName: currentUser.name,
                    roomNumber: currentUser.roomNumber || '101',
                    machineId: selectedMachineId,
                    slotTime: selectedSlotTime,
                    date: new Date().toISOString().slice(0, 10),
                    status: 'booked'
                  });
                  setLaundrySuccessMsg(`✓ Machine #${selectedMachineId} successfully reserved for ${selectedSlotTime}!`);
                }}
                className="w-full py-3.5 rounded-full bg-[#007AFF] hover:bg-[#0077ED] text-white font-semibold text-[14px] shadow-sm transition-all flex items-center justify-center gap-2 apple-press"
              >
                <Check className="w-4 h-4" />
                <span>Confirm Reservation for Machine #{selectedMachineId}</span>
              </button>
            </div>

            {/* Right 1 Col: Active Bookings & Rules */}
            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
                <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
                  My Laundry Bookings
                </h3>

                <div className="space-y-3">
                  {laundryBookings
                    .filter(b => b.studentId === currentUser.id || b.studentName === currentUser.name)
                    .map(b => (
                      <div key={b.id} className="p-3.5 rounded-xl bg-[#F5F5F7] border border-black/[0.04] space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[13px] text-[#1D1D1F]">
                            Machine #{b.machineId}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            b.status === 'in_progress' ? 'bg-[#FF9500]/10 text-[#FF9500]' :
                            b.status === 'booked' ? 'bg-[#34C759]/10 text-[#34C759]' :
                            'bg-gray-200 text-gray-700'
                          }`}>
                            {b.status.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-[12px] font-mono text-[#86868B] tabular-nums">
                          {b.slotTime} • {b.date}
                        </p>
                        {b.status === 'booked' && (
                          <button
                            type="button"
                            onClick={() => cancelLaundryBooking(b.id)}
                            className="text-[11px] font-semibold text-[#FF3B30] hover:underline"
                          >
                            Cancel Slot
                          </button>
                        )}
                      </div>
                    ))}

                  {laundryBookings.filter(b => b.studentId === currentUser.id).length === 0 && (
                    <p className="text-[12px] text-[#86868B] text-center py-4">
                      No active bookings. Choose a slot on the left.
                    </p>
                  )}
                </div>
              </div>

              {/* Guidelines Card */}
              <div className="p-4 rounded-2xl bg-[#F5F5F7] border border-black/[0.04] space-y-2 text-[12px] text-[#86868B]">
                <span className="font-semibold text-[#1D1D1F] block">
                  Laundry Guidelines
                </span>
                <ul className="list-disc pl-4 space-y-1">
                  <li>Please collect washed clothes promptly within 10 minutes of cycle completion.</li>
                  <li>Use liquid detergent pods to avoid clogging automated dispenser trays.</li>
                  <li>Max 2 slot bookings per week per resident.</li>
                </ul>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 9: CAMPUS P2P MARKETPLACE                                             */}
      {/* ========================================================================= */}
      {activeTab === 'marketplace' && (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="bg-white rounded-2xl p-6 border border-[rgba(0,0,0,0.06)] shadow-apple flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#34C759]/10 text-[#34C759] flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 stroke-[1.75]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-[18px] font-bold text-[#1D1D1F] tracking-tight">
                    Campus P2P Student Marketplace
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#34C759]/10 text-[#34C759]">
                    Verified Residents Only
                  </span>
                </div>
                <p className="text-[13px] text-[#86868B]">
                  Buy & sell study books, engineering graphics kits, electric kettles, and cycles inside campus.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowPostItemModal(true)}
              className="px-5 h-11 rounded-full bg-[#34C759] hover:bg-[#2FB34F] text-white font-semibold text-[13px] flex items-center gap-2 shadow-sm transition-all apple-press"
            >
              <Plus className="w-4 h-4" />
              <span>List Item for Sale</span>
            </button>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Books & Notes', 'Electronics', 'Hostel Essentials', 'Cycles & Travel'].map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setMarketCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all ${
                  marketCategoryFilter === cat
                    ? 'bg-[#1D1D1F] text-white shadow-xs font-semibold'
                    : 'bg-white text-[#1D1D1F] border border-black/[0.06] hover:bg-black/5'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Items Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {marketplaceItems
              .filter(item => marketCategoryFilter === 'All' || item.category === marketCategoryFilter)
              .map(item => {
                const isSold = item.status === 'sold';
                const isSeller = item.sellerId === currentUser.id;

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] shadow-apple overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {/* Item Image */}
                      {item.imageUrl && (
                        <div className="h-44 w-full bg-[#F5F5F7] overflow-hidden relative">
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/60 text-white backdrop-blur-md">
                            {item.condition}
                          </span>
                        </div>
                      )}

                      <div className="p-5 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-[15px] font-bold text-[#1D1D1F] leading-snug">
                            {item.title}
                          </h3>
                          <span className="text-[17px] font-bold text-[#34C759] tabular-nums shrink-0">
                            ₹{item.price.toLocaleString()}
                          </span>
                        </div>

                        <p className="text-[12px] text-[#86868B] line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>

                        <div className="pt-2 border-t border-[rgba(0,0,0,0.04)] text-[11px] text-[#86868B] space-y-0.5">
                          <div>Seller: <strong className="text-[#1D1D1F]">{item.sellerName}</strong></div>
                          <div>Location: <strong>{item.sellerRoom}</strong></div>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 pt-0">
                      {isSold ? (
                        <div className="w-full py-2 rounded-xl bg-gray-100 text-gray-500 font-semibold text-[12px] text-center">
                          Item Sold
                        </div>
                      ) : isSeller ? (
                        <div className="w-full py-2 rounded-xl bg-[#007AFF]/10 text-[#007AFF] font-semibold text-[12px] text-center">
                          Your Active Listing
                        </div>
                      ) : (
                        <a
                          href={`https://wa.me/${item.sellerPhone.replace(/[^0-9]/g, '')}?text=Hi%20${encodeURIComponent(item.sellerName)},%20I%20saw%20your%20listing%20"${encodeURIComponent(item.title)}"%20for%20₹${item.price}%20on%20HostelVoice.`}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full py-2.5 rounded-xl bg-[#34C759] hover:bg-[#2FB34F] text-white font-semibold text-[12px] flex items-center justify-center gap-1.5 transition-all shadow-xs"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>Contact Seller (WhatsApp / Call)</span>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}


          </div>
        </div>
      )}

      {/* MODAL: RAISE NEW COMPLAINT */}
      {showNewComplaintModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">Raise Grievance to Incharge</h3>
                <p className="text-xs text-gray-500">Automatically routes to the specific incharge with an SLA timer.</p>
              </div>
              <button onClick={() => setShowNewComplaintModal(false)} className="text-gray-400 hover:text-gray-700 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateComplaintSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  Category & Target Incharge:
                </label>
                <select
                  value={newCompCategory}
                  onChange={(e) => setNewCompCategory(e.target.value as ComplaintCategory)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white"
                >
                  <option value="mess_food">🍽️ Food & Mess (Reaches Mr. Ramesh Verma - Food Incharge)</option>
                  <option value="hot_water">🚿 Hot Water & Geysers (Reaches Mr. Rajesh Kumar - Water Incharge)</option>
                  <option value="room_cleaning">🧹 Room Cleaning (Reaches Mrs. Shanti Devi - Cleaning Incharge)</option>
                  <option value="plumbing">🚰 Washroom Plumbing (Reaches Mr. Rajesh Kumar - Maintenance Incharge)</option>
                  <option value="electrical">⚡ Electrical & Breakers (Reaches Mr. Rajesh Kumar - Maintenance Incharge)</option>
                  <option value="general">👑 General Neglect (Reaches Chief Warden Dr. Kulkarni)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">Issue Title:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tasteless watery dal in dinner or Cold water on 3rd floor"
                  value={newCompTitle}
                  onChange={(e) => setNewCompTitle(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-gray-700 uppercase text-xs">Incident Location / Room:</label>
                  <button
                    type="button"
                    onClick={() => handleAutofillLocationFor('complaint')}
                    className="text-[10px] font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-2 py-0.5 rounded flex items-center gap-1 transition-all"
                  >
                    <Navigation className="w-2.5 h-2.5" />
                    <span>Autofill Current Location</span>
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="e.g. Room 304, Unit 1 or Mess Hall Table 4"
                  value={compCustomLocation}
                  onChange={(e) => setCompCustomLocation(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-gray-700 uppercase">Description:</label>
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
                    className="text-[10px] text-purple-700 hover:text-purple-900 bg-purple-50 hover:bg-purple-100 px-2 py-0.5 rounded-lg flex items-center gap-1 font-semibold border border-purple-200 transition-colors shadow-2xs"
                  >
                    <Sparkles className="w-3 h-3 text-purple-600 animate-pulse" />
                    <span>{isAiPolishingComp ? 'Polishing...' : '✨ AI Polish Grievance'}</span>
                  </button>
                </div>
                <textarea
                  required
                  rows={4}
                  placeholder="Describe what is broken or needed... (or type rough notes and click ✨ AI Polish Grievance above)"
                  value={newCompDesc}
                  onChange={(e) => setNewCompDesc(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Camera & Geolocation Access Tools */}
              <div className="space-y-3 p-3 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="font-bold text-slate-700 uppercase text-[10px] block">
                  Evidence & Verification (Device Camera & Auto-Prompt Geolocation):
                </span>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCameraModal(true)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all ${
                      newCompPhoto 
                        ? 'bg-emerald-600 text-white' 
                        : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{newCompPhoto ? "✓ Photo Attached" : "📷 Take Live Camera Photo"}</span>
                  </button>
                </div>

                {/* Auto-Prompt Live GPS Location Badge */}
                <LocationBadge 
                  autoRequest={true}
                  label="Incident GPS Coordinates (Live Auto-Prompt)"
                  onLocationUpdate={(loc) => setCompLocation(loc)}
                />

                {/* Photo Preview Thumbnail */}
                {newCompPhoto && (
                  <div className="relative mt-2 inline-block">
                    <img 
                      src={newCompPhoto} 
                      alt="Complaint proof" 
                      className="w-24 h-24 object-cover rounded-xl border-2 border-emerald-500 shadow-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setNewCompPhoto('')}
                      className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full p-0.5 shadow-sm hover:bg-red-700"
                      title="Remove Photo"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewComplaintModal(false)}
                  className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2 rounded-xl shadow-md"
                >
                  Dispatch to Incharge
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: RATE MEAL */}
      {showMealFeedbackModal.open && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-gray-900 text-base">
              Rate {showMealFeedbackModal.day} {showMealFeedbackModal.mealType.toUpperCase()}
            </h3>
            <form onSubmit={handleMealFeedbackSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-2">Stars (1 to 5):</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setMealRatingVal(star)}
                      className="p-1"
                    >
                      <Star className={`w-7 h-7 ${star <= mealRatingVal ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase mb-2">Taste Quality:</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Delicious', 'Good', 'Average', 'Tasteless', 'Uneatable'] as TasteRating[]).map(t => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setMealTasteVal(t)}
                      className={`py-2 px-2 rounded-xl font-bold border ${
                        mealTasteVal === t ? 'bg-red-600 text-white border-red-600' : 'bg-white text-gray-700 border-gray-200'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">Feedback Comment:</label>
                <textarea
                  required
                  rows={2}
                  value={mealCommentVal}
                  onChange={(e) => setMealCommentVal(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-gray-700 uppercase text-xs">Dining Table / Mess Spot:</label>
                  <button
                    type="button"
                    onClick={() => handleAutofillLocationFor('mess')}
                    className="text-[10px] font-bold text-amber-700 hover:text-amber-900 bg-amber-50 px-2 py-0.5 rounded flex items-center gap-1 transition-all"
                  >
                    <Navigation className="w-2.5 h-2.5" />
                    <span>Autofill Current Location</span>
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="e.g. Mess Hall Table 5 or North Dining Wing"
                  value={mealCustomLocation}
                  onChange={(e) => setMealCustomLocation(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>

              {/* Mess Dining Live GPS Verification */}
              <LocationBadge 
                autoRequest={true}
                watchMode={true}
                label="Mess Dining Hall Live GPS Verification"
                onLocationUpdate={(loc) => setMealLocation(loc)}
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMealFeedbackModal({ open: false, mealType: 'lunch', day: 'Monday' })}
                  className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-amber-600 text-white font-bold px-4 py-2 rounded-xl shadow-md"
                >
                  Submit Food Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: 21+ GATE PASS */}
      {showNewGatePassModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-gray-900 text-base">Generate 21+ Gate Outpass</h3>
            <form onSubmit={handleGatePassSubmit} className="space-y-4 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-gray-700 uppercase">Destination:</label>
                  <button
                    type="button"
                    onClick={() => handleAutofillLocationFor('gatepass')}
                    className="text-[10px] font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1 transition-all"
                  >
                    <Navigation className="w-2.5 h-2.5" />
                    <span>Autofill Current Location</span>
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. City Central Library, Coaching, Market"
                  value={gpDestination}
                  onChange={(e) => setGpDestination(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-gray-700 uppercase">Reason:</label>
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
                    className="text-[10px] text-emerald-700 hover:text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1 font-semibold border border-emerald-200 transition-colors shadow-2xs"
                  >
                    <Sparkles className="w-3 h-3 text-emerald-600 animate-pulse" />
                    <span>{isAiDraftingPassReason ? 'Formalizing...' : '✨ AI Formalize Reason'}</span>
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="e.g. Project research books, evening groceries (or click ✨ AI Formalize Reason)"
                  value={gpReason}
                  onChange={(e) => setGpReason(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Live Geolocation Tag with Auto-Prompt for Gate Pass */}
              <LocationBadge 
                autoRequest={true}
                label="Departure Verification GPS (Live Auto-Prompt)"
                onLocationUpdate={(loc) => setGpLocation(loc)}
              />

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-emerald-900">
                <strong>✓ Auto-Approved:</strong> Age 21 verified. Instant digital pass code generated for Gate Security (No QR code required).
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewGatePassModal(false)}
                  className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl shadow-md"
                >
                  Issue Gate Pass
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CLEANING REQUEST */}
      {showCleaningModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-gray-900 text-base">Schedule Daily Room Cleaning</h3>
            <form onSubmit={handleCleaningSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">Preferred Time Slot:</label>
                <select
                  value={cleanTimeSlot}
                  onChange={(e) => setCleanTimeSlot(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white"
                >
                  <option value="09:00 AM - 11:00 AM">Morning (09:00 AM - 11:00 AM)</option>
                  <option value="11:00 AM - 01:00 PM">Noon (11:00 AM - 01:00 PM)</option>
                  <option value="02:00 PM - 04:00 PM">Afternoon (02:00 PM - 04:00 PM)</option>
                  <option value="04:00 PM - 06:00 PM">Evening (04:00 PM - 06:00 PM)</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-gray-700 uppercase">Room Spot / Balcony:</label>
                  <button
                    type="button"
                    onClick={() => handleAutofillLocationFor('clean')}
                    className="text-[10px] font-bold text-cyan-700 hover:text-cyan-900 bg-cyan-50 px-2 py-0.5 rounded flex items-center gap-1 transition-all"
                  >
                    <Navigation className="w-2.5 h-2.5" />
                    <span>Autofill Current Location</span>
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="e.g. Room 304, Unit 1"
                  value={cleanCustomLocation}
                  onChange={(e) => setCleanCustomLocation(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">Special Instructions:</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Mop balcony floor, sweep under beds, wipe desk dust..."
                  value={cleanNotes}
                  onChange={(e) => setCleanNotes(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>

              {/* Room Live GPS Verification */}
              <LocationBadge 
                autoRequest={true}
                watchMode={true}
                label="Room Location Live GPS Verification"
                onLocationUpdate={(loc) => setCleanLocation(loc)}
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCleaningModal(false)}
                  className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-cyan-600 text-white font-bold px-4 py-2 rounded-xl shadow-md"
                >
                  Schedule Cleaning
                </button>
              </div>
            </form>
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

      {/* ONLINE FEE PAYMENT MODAL */}
      {showPayFeeModal && myFee && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Hostel Fee Payment Portal</h3>
                  <p className="text-[11px] text-gray-500">Student: {currentUser.name} • Room {currentUser.roomNumber}</p>
                </div>
              </div>
              <button
                onClick={() => setShowPayFeeModal(false)}
                className="text-gray-400 hover:text-gray-700 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Fee summary card */}
            <div className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-4 text-xs space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>Total Semester Fee:</span>
                <span className="font-bold text-gray-900 font-mono">₹{myFee.totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Already Paid:</span>
                <span className="font-bold text-emerald-700 font-mono">₹{myFee.paidAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-indigo-900 font-bold border-t border-indigo-200/60 pt-2 text-sm">
                <span>Remaining Balance Due:</span>
                <span className="font-mono text-indigo-700">₹{(myFee.totalAmount - myFee.paidAmount).toLocaleString()}</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase">Payment Method:</label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { id: 'Online', label: '⚡ Online UPI / QR', desc: 'GPay, PhonePe, Paytm' },
                  { id: 'Net Banking', label: '🏦 Net Banking', desc: 'SBI, HDFC, ICICI, Axis' },
                  { id: 'Cash', label: '💵 Cash Counter', desc: 'Deposit at Accounts Desk' },
                  { id: 'Cheque or DD', label: '📜 Cheque / DD', desc: 'Aryabhata Hostel Trust' }
                ].map(m => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setPayFeeMethod(m.id as any);
                      if (m.id === 'Online') {
                        launchUpiAppRedirect(payFeeAmount || 1, `HostelFee_${currentUser.loginId}`);
                      }
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      payFeeMethod === m.id
                        ? 'border-indigo-600 bg-indigo-50/60 text-indigo-950 ring-2 ring-indigo-500/20'
                        : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <div className="font-bold text-xs">{m.label}</div>
                    <div className="text-[10px] text-gray-500">{m.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* UPI ID & App Redirect */}
            {payFeeMethod === 'Online' && (
              <div className="bg-emerald-50/70 p-3.5 rounded-2xl border border-emerald-200 text-xs space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold uppercase text-emerald-800">Hostel UPI ID:</span>
                    <div className="font-mono font-bold text-emerald-950 text-sm">{HOSTEL_PAYMENT_DETAILS.upiId}</div>
                    <div className="text-[10px] text-gray-500">{HOSTEL_PAYMENT_DETAILS.beneficiaryName}</div>
                  </div>
                  <a
                    href={buildUpiDeepLink(payFeeAmount || 1, `HostelFee_${currentUser.loginId}`)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold px-3 py-2 rounded-xl inline-flex items-center gap-1 shrink-0"
                  >
                    <span>Open UPI App</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="grid grid-cols-4 gap-1.5 pt-1 border-t border-emerald-200/70">
                  {UPI_APPS.map(app => (
                    <a
                      key={app.key}
                      href={buildUpiDeepLink(payFeeAmount || 1, `HostelFee_${currentUser.loginId}`, app.key)}
                      className="py-1.5 px-1.5 rounded-lg bg-white hover:bg-emerald-600 hover:text-white border border-emerald-200 text-emerald-900 font-bold text-[10px] text-center transition-colors inline-flex items-center justify-center gap-1"
                    >
                      <span>{app.label}</span>
                      <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Net Banking Hostel Account + Bank Website Redirect */}
            {payFeeMethod === 'Net Banking' && (
              <div className="bg-blue-50/70 p-3.5 rounded-2xl border border-blue-200 text-xs space-y-2.5">
                <div className="grid grid-cols-2 gap-2 text-[11px] border-b border-blue-200/70 pb-2">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Hostel Account Name</span>
                    <span className="font-bold text-slate-900">{HOSTEL_PAYMENT_DETAILS.beneficiaryName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Bank &amp; Branch</span>
                    <span className="font-semibold text-slate-900">{HOSTEL_PAYMENT_DETAILS.bankName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Account Number</span>
                    <span className="font-mono font-bold text-slate-900">{HOSTEL_PAYMENT_DETAILS.accountNumber}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">IFSC Code</span>
                    <span className="font-mono font-bold text-slate-900">{HOSTEL_PAYMENT_DETAILS.ifscCode}</span>
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-700 block mb-1.5">Click bank to open Net Banking portal:</span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {NET_BANKING_BANKS.map(bank => (
                      <button
                        key={bank.id}
                        type="button"
                        onClick={() => redirectToBankNetBanking(bank)}
                        className="p-1.5 rounded-lg bg-white hover:bg-blue-600 hover:text-white border border-blue-200 text-slate-800 font-bold text-[10px] text-center transition-colors inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>{bank.code}</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Amount input */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-gray-700 uppercase">
                Payment Amount (₹):
              </label>
              <input
                type="number"
                min="100"
                max={myFee.totalAmount - myFee.paidAmount}
                value={payFeeAmount}
                onChange={(e) => setPayFeeAmount(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-xl px-3.5 py-2 text-sm font-mono font-bold text-indigo-700 focus:ring-2 focus:ring-indigo-500 bg-white"
              />
              <span className="text-[10px] text-gray-500">
                You can pay full balance or make a partial instalment.
              </span>
            </div>

            {/* Transaction Ref Input */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-gray-700 uppercase">
                Transaction Reference / UTR Number:
              </label>
              <input
                type="text"
                required
                value={payFeeRef}
                onChange={(e) => setPayFeeRef(e.target.value)}
                placeholder="e.g. UPI/2026/8941235 or Chq #4401"
                className="w-full border border-gray-300 rounded-xl px-3.5 py-2 text-xs font-mono focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShowPayFeeModal(false)}
                className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl"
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
                  payStudentFee(myFee.id, payFeeAmount, payFeeMethod, payFeeRef);
                  setPayFeeSuccessMsg(`Payment of ₹${payFeeAmount.toLocaleString()} via ${payFeeMethod} recorded successfully! Receipt generated.`);
                  setShowPayFeeModal(false);
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2 rounded-xl text-xs shadow-md shadow-indigo-600/30 flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Confirm & Pay ₹{payFeeAmount.toLocaleString()}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ROOMMATE DNA QUIZ MODAL */}
      {showQuizModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#0071E3]" />
                <div>
                  <h3 className="font-bold text-gray-900 text-base">Roommate DNA Lifestyle Quiz</h3>
                  <p className="text-xs text-gray-500">60-second questionnaire for roommate compatibility</p>
                </div>
              </div>
              <button onClick={() => setShowQuizModal(false)} className="text-gray-400 hover:text-gray-700 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Sleep */}
              <div>
                <label className="font-bold text-gray-700 block mb-1">Sleep Schedule:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setLocalQuizAnswers((prev: any) => ({ ...prev, sleepSchedule: 'night_owl' }))}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      localQuizAnswers.sleepSchedule === 'night_owl'
                        ? 'bg-[#007AFF] text-white font-bold'
                        : 'bg-gray-50 text-gray-700'
                    }`}
                  >
                    🌙 Night Owl (Late Night)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocalQuizAnswers((prev: any) => ({ ...prev, sleepSchedule: 'early_riser' }))}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      localQuizAnswers.sleepSchedule === 'early_riser'
                        ? 'bg-[#007AFF] text-white font-bold'
                        : 'bg-gray-50 text-gray-700'
                    }`}
                  >
                    ☀️ Early Bird (Morning Person)
                  </button>
                </div>
              </div>

              {/* Study */}
              <div>
                <label className="font-bold text-gray-700 block mb-1">Study Environment:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setLocalQuizAnswers((prev: any) => ({ ...prev, studyEnvironment: 'silence' }))}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      localQuizAnswers.studyEnvironment === 'silence'
                        ? 'bg-[#007AFF] text-white font-bold'
                        : 'bg-gray-50 text-gray-700'
                    }`}
                  >
                    🤫 Absolute Silence
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocalQuizAnswers((prev: any) => ({ ...prev, studyEnvironment: 'light_music' }))}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      localQuizAnswers.studyEnvironment === 'light_music'
                        ? 'bg-[#007AFF] text-white font-bold'
                        : 'bg-gray-50 text-gray-700'
                    }`}
                  >
                    🎧 Music / Lo-Fi OK
                  </button>
                </div>
              </div>

              {/* AC */}
              <div>
                <label className="font-bold text-gray-700 block mb-1">Temperature Preference:</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['cool', 'moderate', 'fan_only'] as const).map(pref => (
                    <button
                      key={pref}
                      type="button"
                      onClick={() => setLocalQuizAnswers((prev: any) => ({ ...prev, acPreference: pref }))}
                      className={`p-2 rounded-xl border text-center capitalize transition-all ${
                        localQuizAnswers.acPreference === pref
                          ? 'bg-[#007AFF] text-white font-bold'
                          : 'bg-gray-50 text-gray-700'
                      }`}
                    >
                      {pref === 'cool' ? '❄️ Cool 20°C' : pref === 'moderate' ? '🍃 Mild 24°C' : '🌀 Fan Only'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cleanliness */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-bold text-gray-700">Cleanliness Standard:</label>
                  <span className="font-bold text-[#007AFF]">{localQuizAnswers.cleanlinessRating || 4}/5</span>
                </div>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map(r => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setLocalQuizAnswers((prev: any) => ({ ...prev, cleanlinessRating: r }))}
                      className={`flex-1 py-2 rounded-xl text-sm font-bold ${
                        (localQuizAnswers.cleanlinessRating || 4) >= r
                          ? 'bg-[#007AFF] text-white'
                          : 'bg-gray-100 text-gray-400'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowQuizModal(false)}
                  className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    saveRoommateQuiz(currentUser.id, localQuizAnswers);
                    setShowQuizModal(false);
                    alert('✓ Roommate DNA answers updated successfully!');
                  }}
                  className="px-5 py-2 rounded-xl bg-[#007AFF] text-white font-bold shadow-sm"
                >
                  Save & Update Match
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* POST MARKETPLACE ITEM MODAL */}
      {showPostItemModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#34C759]" />
                <div>
                  <h3 className="font-bold text-gray-900 text-base">List Item on P2P Marketplace</h3>
                  <p className="text-xs text-gray-500">Sell used books, drafters, kettles, and cycles to residents</p>
                </div>
              </div>
              <button onClick={() => setShowPostItemModal(false)} className="text-gray-400 hover:text-gray-700 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                addMarketplaceItem({
                  title: newPostTitle,
                  description: newPostDesc,
                  price: parseInt(newPostPrice, 10) || 500,
                  category: newPostCategory,
                  condition: newPostCondition,
                  sellerId: currentUser.id,
                  sellerName: currentUser.name,
                  sellerRoom: `Room ${currentUser.roomNumber || '101'} • ${currentUser.block || 'Block-A'}`,
                  sellerPhone: newPostPhone,
                  imageUrl: newPostCategory === 'Books & Notes' 
                    ? 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&auto=format&fit=crop&q=80'
                    : newPostCategory === 'Electronics'
                    ? 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=400&auto=format&fit=crop&q=80'
                    : newPostCategory === 'Cycles & Travel'
                    ? 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=400&auto=format&fit=crop&q=80'
                    : 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=400&auto=format&fit=crop&q=80'
                });
                setShowPostItemModal(false);
                setNewPostTitle('');
                setNewPostDesc('');
                setNewPostPrice('');
                alert('✓ Item successfully listed on Campus Marketplace!');
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="font-bold text-gray-700 block mb-1">Item Title:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Engineering Graphics Mini Drafter"
                  value={newPostTitle}
                  onChange={e => setNewPostTitle(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-[#34C759]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category:</label>
                  <select
                    value={newPostCategory}
                    onChange={e => setNewPostCategory(e.target.value as any)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-[#34C759]"
                  >
                    <option value="Books & Notes">Books & Notes</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Hostel Essentials">Hostel Essentials</option>
                    <option value="Cycles & Travel">Cycles & Travel</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Condition:</label>
                  <select
                    value={newPostCondition}
                    onChange={e => setNewPostCondition(e.target.value as any)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-[#34C759]"
                  >
                    <option value="Like New">Like New</option>
                    <option value="Gently Used">Gently Used</option>
                    <option value="Functional">Functional</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Price (₹):</label>
                  <input
                    type="number"
                    required
                    min={10}
                    placeholder="e.g. 450"
                    value={newPostPrice}
                    onChange={e => setNewPostPrice(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-[#34C759]"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Contact Phone (WhatsApp):</label>
                  <input
                    type="tel"
                    required
                    value={newPostPhone}
                    onChange={e => setNewPostPhone(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-[#34C759]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Description:</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Mention working condition, accessories included, reason for selling..."
                  value={newPostDesc}
                  onChange={e => setNewPostDesc(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-[#34C759]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowPostItemModal(false)}
                  className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#34C759] hover:bg-[#2FB34F] text-white font-bold shadow-sm"
                >
                  Post Item Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
