'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Building2, 
  Utensils, 
  Users, 
  CreditCard, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Search, 
  Moon, 
  Sun, 
  Printer, 
  Download, 
  Eye, 
  RefreshCw, 
  FileText, 
  ChevronDown, 
  LogOut, 
  Plus, 
  Sliders, 
  UserCheck, 
  ShieldCheck, 
  Wrench, 
  Sparkles, 
  RotateCw, 
  CalendarCheck, 
  Package, 
  Star, 
  ChevronRight,
  Shield,
  Layers,
  Check,
  X,
  Droplets,
  Flame,
  Bed,
  Tag,
  ShoppingBag,
  WashingMachine,
  Vote,
  Ticket,
  ExternalLink,
  MessageSquare,
  Send,
  ThumbsUp,
  Award,
  ChevronLeft,
  Image as ImageIcon
} from 'lucide-react';
import { 
  MealType, 
  DayOfWeek, 
  TasteRating, 
  ComplaintCategory, 
  ComplaintPriority,
  RoommateQuizAnswers,
  MarketplaceItem,
  MarketplaceItemStatus,
  FacilityPhoto,
  FacilityPhotoCategory
} from '@/types';
import { SmartMenuVoting } from './SmartMenuVoting';
import { MarketplaceInquiryModal } from './MarketplaceInquiryModal';
import { BrandedFeeReceiptModal } from './BrandedFeeReceiptModal';
import { StudentSelfServiceHub } from './StudentSelfServiceHub';
import { parseNaturalLanguageComplaint, triageComplaintPhoto } from '@/lib/aiService';
import { Camera, Bot } from 'lucide-react';
import { DateInput } from './ui/DateInput';
import { downloadApplicationSlipPdf } from '@/lib/pdfGenerator';
import { getStartingAlphabet } from '@/lib/avatar';
import {
  HOSTEL_PAYMENT_DETAILS,
  NET_BANKING_BANKS,
  UPI_APPS,
  buildUpiDeepLink,
  launchUpiAppRedirect,
  redirectToBankNetBanking
} from '@/lib/paymentConfig';

interface Props {
  onOpenAdmission?: () => void;
}

export function CleanStudentDashboard({ onOpenAdmission }: Props) {
  const { 
    currentUser, 
    users, 
    switchUser, 
    logout, 
    hostel, 
    rooms, 
    fees, 
    weeklyMenu, 
    mealFeedbacks, 
    addMealFeedback,
    complaints, 
    cleaningRequests, 
    hotWaterStatus, 
    gatePasses, 
    announcements, 
    skippedMeals, 
    toggleMealSkip, 
    isMealSkipped, 
    payStudentFee, 
    addComplaint, 
    upvoteComplaint, 
    escalateToChiefWarden, 
    createGatePass, 
    cancelGatePass, 
    menuPolls, 
    voteMenuOption, 
    hostelConfig, 
    laundryBookings, 
    bookLaundrySlot, 
    cancelLaundryBooking, 
    marketplaceItems, 
    addMarketplaceItem, 
    buyMarketplaceItem, 
    saveRoommateQuiz, 
    calculateRoommateCompatibility,
    openSettings,
    requestCleaning,
    googleDocForms,
    facilityPhotos,
    isDarkMode,
    toggleDarkMode
  } = useApp();

  // Navigation State
  const [activeNav, setActiveNav] = useState<string>('dashboard');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Filter Tabs
  const [selectedBlockFilter, setSelectedBlockFilter] = useState<'all' | 'block_a' | 'block_b'>('all');

  // Profile Popover
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  // 3D Flip Card state
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // Find My Room
  const myRoom = rooms.find(r => r.allocatedStudentIds.includes(currentUser.id) || r.roomNumber === currentUser.roomNumber) || rooms[0];

  // Robust Single Source of Truth Fee Record
  const cleanCurrentLogin = currentUser.loginId.replace(/^STU-/i, '').toUpperCase();
  const myFee = fees.find(f => {
    const cleanFeeLogin = (f.studentLoginId || '').replace(/^STU-/i, '').toUpperCase();
    return f.studentId === currentUser.id || cleanFeeLogin === cleanCurrentLogin;
  }) || {
    id: `fee_${currentUser.id}`,
    studentId: currentUser.id,
    studentName: currentUser.name,
    studentLoginId: currentUser.loginId,
    roomNumber: currentUser.roomNumber || '101',
    academicYear: '2026-27',
    semester: '4th Sem',
    hostelFee: 25000,
    messFee: 15000,
    amenitiesFee: 2500,
    totalAmount: 42500,
    paidAmount: 0,
    dueAmount: 42500,
    status: 'unpaid',
    dueDate: '2026-08-30'
  };

  const myDueAmount = myFee.dueAmount !== undefined ? myFee.dueAmount : Math.max(0, myFee.totalAmount - (myFee.paidAmount || 0));

  // Find My Active Gate Pass
  const myPass = gatePasses.find(g => (g.studentId === currentUser.id || g.studentName.toLowerCase() === currentUser.name.toLowerCase()) && g.status !== 'cancelled') || gatePasses[0];

  // Roommate Quiz State
  const [quizAnswers, setQuizAnswers] = useState<RoommateQuizAnswers>(currentUser.roommateQuiz || {
    sleepSchedule: 'night_owl',
    studyEnvironment: 'silence',
    acPreference: 'cool',
    cleanlinessRating: 4,
    dietaryPreference: 'non_veg',
    guestPolicy: 'moderate'
  });

  // Complaint Form State
  const [complaintTitle, setComplaintTitle] = useState('');
  const [complaintDesc, setComplaintDesc] = useState('');
  const [complaintCat, setComplaintCat] = useState<ComplaintCategory>('electrical');
  const [complaintPrio, setComplaintPrio] = useState<ComplaintPriority>('medium');

  // Natural Language & Photo Triage State
  const [nlInputText, setNlInputText] = useState('');
  const [isNlParsing, setIsNlParsing] = useState(false);
  const [nlSuccessNotice, setNlSuccessNotice] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const handleNlAutoFill = async () => {
    if (!nlInputText.trim()) return;
    setIsNlParsing(true);
    try {
      const parsed = await parseNaturalLanguageComplaint(nlInputText, {
        name: currentUser.name,
        roomNumber: currentUser.roomNumber,
        block: currentUser.block
      });
      setComplaintTitle(parsed.title);
      setComplaintDesc(parsed.description);
      setComplaintCat(parsed.category as ComplaintCategory);
      setComplaintPrio(parsed.urgency as ComplaintPriority);
      setNlSuccessNotice(`✨ AI diagnosed: "${parsed.title}" (${parsed.category}) under ${parsed.estimatedSlaHours}h SLA.`);
      setTimeout(() => setNlSuccessNotice(null), 5000);
    } catch (err) {
      console.error('AI NL Complaint parse error:', err);
    } finally {
      setIsNlParsing(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = async () => {
        setIsNlParsing(true);
        try {
          const base64 = (reader.result as string).split(',')[1];
          const parsed = await triageComplaintPhoto(base64, {
            name: currentUser.name,
            roomNumber: currentUser.roomNumber,
            block: currentUser.block
          });
          setComplaintTitle(parsed.title);
          setComplaintDesc(parsed.description);
          setComplaintCat(parsed.category as ComplaintCategory);
          setComplaintPrio(parsed.urgency as ComplaintPriority);
          setNlSuccessNotice(`✨ Visual AI diagnosed ${parsed.fixtureIdentified || 'fixture damage'} from photo!`);
          setTimeout(() => setNlSuccessNotice(null), 5000);
        } catch (err) {
          console.error('Visual AI triage error:', err);
        } finally {
          setIsNlParsing(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Marketplace Form State
  const [marketTitle, setMarketTitle] = useState('');
  const [marketPrice, setMarketPrice] = useState('');
  const [marketCat, setMarketCat] = useState<'electronics' | 'books' | 'appliances' | 'furniture'>('electronics');
  const [selectedMarketItem, setSelectedMarketItem] = useState<MarketplaceItem | null>(null);
  const [marketStatusFilter, setMarketStatusFilter] = useState<'all' | 'available' | 'reserved' | 'sold'>('all');

  // Official Branded Fee Receipt Modal
  const [showFeeReceiptModal, setShowFeeReceiptModal] = useState(false);

  // Food Feedback Form State
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackMealSlot, setFeedbackMealSlot] = useState<MealType>('lunch');
  const [feedbackDay, setFeedbackDay] = useState<DayOfWeek>('Monday');
  const [feedbackDate, setFeedbackDate] = useState('2026-11-30');
  const [feedbackTaste, setFeedbackTaste] = useState<TasteRating>('Good');
  const [feedbackHygiene, setFeedbackHygiene] = useState<number>(5);
  const [feedbackTags, setFeedbackTags] = useState<string[]>(['Fresh & Hot', 'Balanced Diet']);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackSuccessMsg, setFeedbackSuccessMsg] = useState<string | null>(null);

  const handleFoodFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addMealFeedback({
      day: feedbackDay,
      mealType: feedbackMealSlot,
      date: feedbackDate,
      rating: feedbackRating,
      taste: feedbackTaste,
      hygieneRating: feedbackHygiene,
      tags: feedbackTags,
      comment: feedbackComment.trim() || `${feedbackTaste} food quality rating.`
    });
    setFeedbackSuccessMsg(`✓ Thank you ${currentUser.name}! Your ${feedbackMealSlot.toUpperCase()} review (${feedbackRating}★) was submitted.`);
    setFeedbackComment('');
    setTimeout(() => setFeedbackSuccessMsg(null), 6000);
  };

  const toggleFeedbackTag = (tag: string) => {
    setFeedbackTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  // Dynamic Weekly Date Engine for Meal Attendance
  const getWeekDates = () => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const distanceToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + distanceToMonday);

    const week = [];
    const dayNames: ('Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday')[] = 
      ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const isoDate = d.toISOString().split('T')[0];
      week.push({
        day: dayNames[i],
        dateStr: isoDate,
        displayDate: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        isToday: d.toDateString() === now.toDateString()
      });
    }
    return week;
  };

  const currentWeekDates = getWeekDates();
  const [selectedAttendanceDate, setSelectedAttendanceDate] = useState<string>(
    currentWeekDates.find(w => w.isToday)?.dateStr || currentWeekDates[0].dateStr
  );

  // 7-Day Menu Selector
  const [selectedMenuDay, setSelectedMenuDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'>('Monday');
  const [expandFullWeeklyMenu, setExpandFullWeeklyMenu] = useState(false);

  // Multi-Mode Fee Payment Modal State
  const [showPayFeeModal, setShowPayFeeModal] = useState(false);
  const [feePaymentMode, setFeePaymentMode] = useState<'upi' | 'net_banking' | 'card'>('upi');
  const [upiIdInput, setUpiIdInput] = useState(`${currentUser.loginId.toLowerCase()}@oksbi`);
  const [upiStep, setUpiStep] = useState<'input' | 'waiting' | 'success'>('input');
  const [upiTimer, setUpiTimer] = useState(180);
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState(currentUser.name);
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvv, setCardCvv] = useState('');
  const [cardOtp, setCardOtp] = useState('');
  const [cardStep, setCardStep] = useState<'input' | 'otp' | 'success'>('input');
  const [selectedBank, setSelectedBank] = useState<string | null>(null);
  const [netBankingTxnRef, setNetBankingTxnRef] = useState('');
  const [copiedBankField, setCopiedBankField] = useState<string | null>(null);
  const [paymentSuccessToast, setPaymentSuccessToast] = useState<{ amount: number; txnId: string; mode: string } | null>(null);

  useEffect(() => {
    let interval: any;
    if (showPayFeeModal && feePaymentMode === 'upi' && upiStep === 'waiting' && upiTimer > 0) {
      interval = setInterval(() => {
        setUpiTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showPayFeeModal, feePaymentMode, upiStep, upiTimer]);

  // Gatepass, Cleaning & Complaint Date Picker State (Item 8)
  const [outpassDest, setOutpassDest] = useState('Central Library & Tech Hub');
  const [outpassReason, setOutpassReason] = useState('Semester Examination Preparation');
  const [outpassDays, setOutpassDays] = useState(1);
  const [outpassFromDate, setOutpassFromDate] = useState('2026-11-30');
  const [outpassReturnDate, setOutpassReturnDate] = useState('2026-12-01');
  const [cleaningRequestDate, setCleaningRequestDate] = useState('2026-11-30');
  const [complaintIssueDate, setComplaintIssueDate] = useState('2026-11-30');
  const [slipDownloadMsg, setSlipDownloadMsg] = useState<string | null>(null);

  // Student Facility Gallery Preview State
  const [studentGalleryCategory, setStudentGalleryCategory] = useState<'All' | FacilityPhotoCategory>('All');
  const [lightboxPhotoIndex, setLightboxPhotoIndex] = useState<number | null>(null);

  const myAppRecord = googleDocForms.find(
    f =>
      (f.collegeRegisterNumber || '').toUpperCase() === cleanCurrentLogin ||
      (f.generatedLoginId || '').toUpperCase() === currentUser.loginId.toUpperCase() ||
      (f.studentName || '').toLowerCase() === currentUser.name.toLowerCase()
  );

  const renderFacilityGallerySection = (title: string, subtitle: string) => {
    const photos = facilityPhotos.filter(
      p => studentGalleryCategory === 'All' || p.category === studentGalleryCategory
    );

    return (
      <div className="pt-6 border-t border-slate-100 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{title}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {subtitle}
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1 rounded-full self-start sm:self-auto">
            {photos.length} Photos in {studentGalleryCategory}
          </span>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-50 rounded-xl border border-slate-200">
          {(['All', 'Sample Rooms', 'Washrooms / Bathrooms', 'Living Units / Corridors', 'Study & Common Areas', 'Dining / Mess Hall'] as const).map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setStudentGalleryCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                studentGalleryCategory === cat
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {photos.length === 0 ? (
            <div className="col-span-full py-8 text-center text-slate-400 bg-slate-50 rounded-xl border border-slate-200">
              <ImageIcon className="w-8 h-8 mx-auto text-slate-300 mb-2" />
              <p className="text-xs font-semibold text-slate-600">No facility photos uploaded in this category yet.</p>
            </div>
          ) : (
            photos.map((photo, pIdx) => (
              <div
                key={photo.id}
                onClick={() => setLightboxPhotoIndex(pIdx)}
                className="group bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col"
              >
                <div className="relative aspect-video bg-slate-100 overflow-hidden">
                  <img
                    src={photo.url}
                    alt={photo.caption}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={e => {
                      (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80';
                    }}
                  />
                  <div className="absolute top-2 left-2 flex gap-1">
                    <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold">
                      {photo.category}
                    </span>
                    {photo.roomType && (
                      <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold">
                        {photo.roomType} Sharing
                      </span>
                    )}
                  </div>
                  <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="px-3 py-1.5 rounded-full bg-white/95 text-slate-900 text-xs font-bold shadow-md flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-blue-600" />
                      Inspect Full Screen
                    </span>
                  </div>
                </div>
                <div className="p-3 flex-1 flex flex-col justify-between">
                  <p className="text-xs font-semibold text-slate-800 line-clamp-2">
                    {photo.caption}
                  </p>
                  <span className="text-[10px] text-blue-600 font-semibold mt-1 inline-flex items-center gap-1">
                    Click to view full-screen lightbox &rarr;
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  // Print & PDF Handlers
  const handlePrintCard = () => window.print();
  const handleDownloadPdf = () => alert(`Downloading official Student Resident ID Card for ${currentUser.name} (${currentUser.loginId}.pdf)...`);

  const handleSaveQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    saveRoommateQuiz(currentUser.id, quizAnswers);
    alert('✓ Roommate DNA answers updated successfully!');
  };

  const handleCreateComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintTitle.trim() || !complaintDesc.trim()) return;
    addComplaint({
      title: complaintTitle,
      description: `${complaintDesc} (Observed on: ${complaintIssueDate})`,
      category: complaintCat,
      priority: complaintPrio
    });
    setComplaintTitle('');
    setComplaintDesc('');
    alert('✓ Grievance submitted directly to assigned incharge with SLA clock started!');
  };

  const handleCreateOutpass = (e: React.FormEvent) => {
    e.preventDefault();
    createGatePass({
      destination: outpassDest,
      reason: `${outpassReason} (${outpassFromDate} → ${outpassReturnDate})`,
      passType: 'adult_day_outing',
      outTimeExpected: `${outpassFromDate} 09:00`,
      returnTimeExpected: `${outpassReturnDate} 21:30`
    });
    alert(`✓ Gatepass approved for ${outpassFromDate} to ${outpassReturnDate} and QR code generated!`);
  };

  const handleCreateMarketItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!marketTitle.trim() || !marketPrice.trim()) return;
    addMarketplaceItem({
      title: marketTitle,
      description: 'Listed by resident student',
      condition: 'Gently Used',
      price: Number(marketPrice),
      category: marketCat,
      sellerId: currentUser.id,
      sellerName: currentUser.name,
      sellerRoom: currentUser.roomNumber || '101',
      roomNumber: currentUser.roomNumber || '101',
      sellerPhone: currentUser.phone || '+91 98765 43210'
    });
    setMarketTitle('');
    setMarketPrice('');
    alert('✓ Item listed on Campus Marketplace!');
  };

  // Starting alphabet for avatar badge
  const initials = getStartingAlphabet(currentUser.name);

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-800 font-apple antialiased">
      {/* ========================================================================= */}
      {/* 1. LEFT SIDEBAR NAVIGATION (Matching Warden's Clean Design)                */}
      {/* ========================================================================= */}
      <aside className="w-64 bg-white border-r border-slate-200/90 flex flex-col shrink-0 h-screen sticky top-0 z-40 select-none">
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-slate-100 flex items-center gap-3">
          <img 
            src={hostel.emblemLogoUrl || '/sirmvit_emblem.png'} 
            alt="Emblem" 
            className="w-9 h-9 object-contain drop-shadow-xs" 
          />
          <div className="overflow-hidden">
            <span className="font-bold text-slate-900 tracking-tight text-[13px] block leading-tight truncate">
              {hostel.name ? hostel.name.replace(' Hostel', '') : 'Sir MVIT'}
            </span>
            <span className="text-[10px] text-slate-400 font-medium tracking-wide uppercase block truncate">
              Resident Portal
            </span>
          </div>
        </div>

        {/* Sidebar Nav Items */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 text-[13px] font-medium">
          {/* Section: MY ACADEMIC RESIDENCE */}
          <div>
            <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              MY ACADEMIC RESIDENCE
            </div>
            <nav className="space-y-0.5">
              {/* 1. Dashboard */}
              <button
                onClick={() => setActiveNav('dashboard')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'dashboard'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={`w-4 h-4 flex items-center justify-center ${activeNav === 'dashboard' ? 'text-blue-600' : 'text-slate-400'}`}>
                    ⊞
                  </span>
                  <span>1. Dashboard</span>
                </div>
              </button>

              {/* 2. Online Admission */}
              <button
                onClick={() => setActiveNav('admission_status')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'admission_status'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>2. Online Admission</span>
                </div>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  ADMITTED
                </span>
              </button>

              {/* 3. My Room & Facilities */}
              <button
                onClick={() => setActiveNav('room_facilities')}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'room_facilities'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Bed className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>3. My Room & Geyser</span>
                </div>
              </button>

              {/* 4. Grievance & SLA Tickets */}
              <button
                onClick={() => setActiveNav('complaints')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'complaints'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>4. Grievance & SLA</span>
                </div>
                {complaints.filter(c => c.status !== 'resolved').length > 0 && (
                  <span className="w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {complaints.filter(c => c.status !== 'resolved').length}
                  </span>
                )}
              </button>

              {/* 5. Gatepass */}
              <button
                onClick={() => setActiveNav('gatepass')}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'gatepass'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Ticket className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>5. Gatepass</span>
                </div>
              </button>
            </nav>
          </div>

          {/* Section: DINING & CAMPUS LIFE */}
          <div>
            <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              DINING & CAMPUS LIFE
            </div>
            <nav className="space-y-0.5">
              {/* 6. Mess & Daily Menu */}
              <button
                onClick={() => setActiveNav('mess_menu')}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'mess_menu'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Utensils className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>6. Mess & Daily Menu</span>
                </div>
              </button>

              {/* 7. Food Feedback */}
              <button
                onClick={() => setActiveNav('food_feedback')}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'food_feedback'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Star className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>7. Food Feedback</span>
                </div>
              </button>

              {/* 8. Laundry Slot Booking */}
              {hostelConfig.has_laundry && (
                <button
                  onClick={() => setActiveNav('laundry')}
                  className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                    activeNav === 'laundry'
                      ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <WashingMachine className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                    <span>8. Laundry Booking</span>
                  </div>
                </button>
              )}

              {/* 9. P2P Campus Marketplace */}
              {hostelConfig.p2p_marketplace_enabled && (
                <button
                  onClick={() => setActiveNav('marketplace')}
                  className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                    activeNav === 'marketplace'
                      ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <ShoppingBag className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                    <span>9. Campus Marketplace</span>
                  </div>
                </button>
              )}

              {/* 10. Hostel Fees & Receipts */}
              <button
                onClick={() => setActiveNav('fees')}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'fees'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <CreditCard className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>10. Fees & Receipts</span>
                </div>
              </button>

              {/* 11. Notices & Circulars */}
              <button
                onClick={() => setActiveNav('notices')}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'notices'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>11. Notices & Directives</span>
                </div>
              </button>

              {/* 12. Student Self-Service & Govt Hub */}
              <button
                onClick={() => setActiveNav('self_service')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'self_service'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Award className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>12. Self-Service & Govt Hub</span>
                </div>
                <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded-full">
                  NSP/SSP
                </span>
              </button>

              {/* 13. Virtual ID */}
              <button
                onClick={() => setActiveNav('virtual_id')}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'virtual_id'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>13. Virtual ID</span>
                </div>
              </button>
            </nav>
          </div>
        </div>

        {/* Sidebar Footer: New Admission Trigger */}
        <div className="p-3 border-t border-slate-100">
          <button
            onClick={onOpenAdmission}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 font-semibold text-xs transition-colors"
          >
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>Smart Admission Flow</span>
          </button>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 2. MAIN VIEW AREA (Top Header + Content Area)                             */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200/90 px-6 sm:px-8 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
          {/* Left: Campus / Block Status */}
          <div className="flex items-center gap-2">
            <span className="text-xs px-3.5 py-1.5 rounded-full font-semibold bg-slate-100 text-slate-900 border border-slate-200/60 shadow-2xs">
              Central Campus
            </span>
            <span className="text-xs px-3.5 py-1.5 rounded-full font-medium text-slate-600 bg-white border border-slate-200/60">
              {currentUser.block || 'Block-A'} • Room {currentUser.roomNumber || '101'}
            </span>
          </div>

          {/* Right: Search, Dark Mode, Profile */}
          <div className="flex items-center gap-3">
            {/* Search ⌘K */}
            <div 
              onClick={() => {
                const event = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true });
                window.dispatchEvent(event);
              }}
              className="bg-slate-100/90 hover:bg-slate-150 text-slate-500 text-xs px-3 py-1.5 rounded-full flex items-center gap-2 cursor-pointer border border-slate-200/50 transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <span>Search</span>
              <kbd className="font-mono text-[10px] bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-500">
                ⌘K
              </kbd>
            </div>

            {/* Dark Mode Moon Icon */}
            <button
              onClick={toggleDarkMode}
              className="p-2 text-slate-500 hover:text-slate-900 rounded-full hover:bg-slate-100 transition-colors"
              title="Toggle theme"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* User Profile Avatar Pill */}
            <div className="relative">
              <button
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                className="flex items-center gap-2.5 p-1 rounded-full hover:bg-slate-50 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                  {initials}
                </div>
                <span className="text-xs font-semibold text-slate-800 hidden md:inline">
                  {currentUser.name}
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {/* Profile & Persona Switcher Popover */}
              {showProfileDropdown && (
                <>
                  <div 
                    className="fixed inset-0 z-40"
                    onClick={() => setShowProfileDropdown(false)} 
                  />
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50 animate-in fade-in zoom-in-95 duration-150 text-xs">
                    <div className="p-2 border-b border-slate-100">
                      <p className="font-bold text-slate-900 text-[13px]">{currentUser.name}</p>
                      <p className="text-[11px] text-slate-500">USN: {currentUser.loginId}</p>
                      <span className="inline-block mt-1 bg-emerald-50 text-emerald-600 font-mono text-[10px] px-2 py-0.5 rounded font-semibold">
                        Resident • Room {currentUser.roomNumber || '101'}
                      </span>
                    </div>

                    {/* Switch Persona */}
                    <div className="py-2 border-b border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 block mb-1">
                        Switch Persona
                      </span>
                      <div className="space-y-0.5 max-h-48 overflow-y-auto">
                        {users.map(u => (
                          <button
                            key={u.id}
                            onClick={() => {
                              switchUser(u.id);
                              setShowProfileDropdown(false);
                            }}
                            className={`w-full text-left px-2 py-1.5 rounded-lg flex items-center justify-between text-xs transition-colors ${
                              u.id === currentUser.id ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <span>{u.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{u.role}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-2 space-y-1">
                      <button
                        onClick={() => {
                          setShowProfileDropdown(false);
                          openSettings();
                        }}
                        className="w-full text-left px-2 py-1.5 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
                      >
                        Settings & Preferences
                      </button>
                      <button
                        onClick={() => {
                          setShowProfileDropdown(false);
                          logout();
                        }}
                        className="w-full text-left px-2 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 font-semibold transition-colors flex items-center gap-1.5"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Body */}
        <main className="flex-1 p-6 sm:p-8 space-y-6">
          {/* ================================================================= */}
          {/* VIEW 1: DASHBOARD (Clean Modern Student Dashboard)                 */}
          {/* ================================================================= */}
          {activeNav === 'dashboard' && (
            <div className="space-y-6">
              {/* Row 1: 4 Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. My Room & Bed */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600">My Room & Bed</span>
                    <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md flex items-center gap-1">
                      <span>👥</span> Residence
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-blue-600 mt-2 tracking-tight">
                    Room {currentUser.roomNumber || '101'}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Bed 1 • 2-Sharing ({currentUser.block || 'Block-A'})
                  </div>
                </div>

                {/* 2. Today's Meals Confirmed */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600">Today&apos;s Meals Confirmed</span>
                    <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md flex items-center gap-1">
                      <span>✓</span> Active
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-emerald-600 mt-2 tracking-tight">
                    3 Meals
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Breakfast • Lunch • Dinner
                  </div>
                </div>

                {/* 3. Fee Balance Due */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600">Fee Balance Due</span>
                    <span className="text-[11px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                      Ledger
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-blue-600 mt-2 tracking-tight tabular-nums">
                    ₹{myFee?.dueAmount ? myFee.dueAmount.toLocaleString('en-IN') : '0'} Due
                  </div>
                  <div className="text-xs text-slate-500 mt-1 tabular-nums">
                    Paid: ₹{myFee?.paidAmount ? myFee.paidAmount.toLocaleString('en-IN') : '42,500'} • {myFee?.receiptNumber || 'RCP-2026-0119'}
                  </div>
                </div>

                {/* 4. Active Grievances & SLA */}
                <div 
                  onClick={() => setActiveNav('complaints')}
                  className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600 group-hover:text-blue-600 transition-colors">Active Grievances</span>
                    <span className="text-[11px] font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
                      SLA Clock
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-slate-900 mt-2 tracking-tight">
                    {complaints.filter(c => c.status !== 'resolved').length} Active
                  </div>
                  <div className="text-xs text-slate-500 mt-1 flex items-center gap-1 text-blue-600 font-medium">
                    <span>Gatepass: {myPass?.passCode || 'Active'} • Tickets →</span>
                  </div>
                </div>
              </div>

              {/* Row 2: "My Official Student Resident ID Card" Card */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
                {/* Header & Action Buttons */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="bg-emerald-600 text-white text-[11px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                        Official Active ID
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        SH-ID-STU-{currentUser.loginId}-2026
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 mt-1.5 tracking-tight">
                      My Official Student Resident ID Card
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Official institutional student resident identity proof with tamper-resistant QR verification.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsCardFlipped(!isCardFlipped)}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View & Flip ID Card</span>
                    </button>

                    <button
                      onClick={handleDownloadPdf}
                      className="border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF</span>
                    </button>

                    <button
                      onClick={handlePrintCard}
                      className="border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print Card</span>
                    </button>
                  </div>
                </div>

                {/* 3D Flip Student ID Card Component */}
                <div className="py-4">
                  <div 
                    onClick={() => setIsCardFlipped(!isCardFlipped)}
                    className="max-w-md w-full mx-auto cursor-pointer group"
                    style={{ perspective: '1000px' }}
                  >
                    <div 
                      className={`relative w-full rounded-2xl border border-slate-200 shadow-md bg-white transition-transform duration-500 ease-in-out`}
                      style={{ 
                        transformStyle: 'preserve-3d',
                        transform: isCardFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
                      }}
                    >
                      {/* --- FRONT OF STUDENT ID CARD --- */}
                      <div 
                        className={`w-full overflow-hidden rounded-2xl ${isCardFlipped ? 'hidden' : 'block'}`}
                        style={{ backfaceVisibility: 'hidden' }}
                      >
                        {/* Dark Header */}
                        <div className="bg-[#1E293B] text-white px-4 py-2 flex items-center justify-between text-[11px] font-bold tracking-wider uppercase">
                          <div>
                            <span className="block text-[9px] text-slate-300 font-normal">{hostel.trustName || 'SRI KRISHNADEVARAYA EDUCATIONAL TRUST'}</span>
                            <span className="text-[11px] font-semibold text-white">{hostel.name ? hostel.name.toUpperCase() : 'SIR MVIT HOSTEL'}</span>
                          </div>
                          <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2 py-0.5 rounded text-[10px]">
                            OFFICIAL
                          </span>
                        </div>

                        {/* Card Body */}
                        <div className="p-5 flex items-center justify-between gap-4 bg-white">
                          {/* Student Initials Avatar */}
                          <div className="w-16 h-16 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-2xl shadow-xs shrink-0">
                            {initials}
                          </div>

                          {/* Student Details */}
                          <div className="flex-1 space-y-0.5 text-xs text-slate-600">
                            <h3 className="font-bold text-slate-900 text-[15px] leading-tight">
                              {currentUser.name}
                            </h3>
                            <div className="pt-0.5">
                              <span className="font-mono text-[11px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                                USN: {currentUser.loginId}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 pt-0.5">
                              Role: <strong className="text-slate-800">STUDENT RESIDENT</strong>
                            </p>
                            <p className="text-[11px] text-slate-600">
                              Hostel: <span className="text-slate-800 font-medium">Central Campus ({currentUser.block || 'Block-A'})</span>
                            </p>
                            <p className="text-[11px] text-slate-600">
                              Room: <span className="text-slate-800 font-medium">{currentUser.roomNumber || '101'} (Bed 1)</span>
                            </p>
                            <p className="text-[11px] text-slate-600">
                              Valid: <span className="text-slate-800 font-semibold">2026 - 2027</span>
                            </p>
                          </div>

                          {/* Tamper-Resistant QR Code */}
                          <div className="shrink-0 flex flex-col items-center">
                            <div className="w-14 h-14 bg-white p-1 rounded-lg border border-slate-200 flex items-center justify-center">
                              <svg className="w-full h-full text-slate-900" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M2 2h8v8H2V2zm2 2v4h4V4H4zm10-2h8v8h-8V2zm2 2v4h4V4h-4zM2 14h8v8H2v-8zm2 2v4h4v-4H4zm14 0h4v4h-4v-4zm-4 4h4v4h-4v-4zm4-4h-4v-4h4v4zm-8-6h2v2h-2v-2zm4 0h2v2h-2v-2zm-2 2h2v2h-2v-2zm4 0h2v2h-2v-2z" />
                              </svg>
                            </div>
                            <span className="text-[9px] font-mono text-slate-400 mt-1 uppercase">VERIFY</span>
                          </div>
                        </div>

                        {/* Card Footer */}
                        <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                          <span>Card No: SH-ID-STU-{currentUser.loginId}-2026</span>
                          <span className="font-sans font-medium text-slate-600">Chief Warden & Superintendent</span>
                        </div>
                      </div>

                      {/* --- BACK OF STUDENT ID CARD --- */}
                      <div 
                        className={`w-full overflow-hidden rounded-2xl bg-white ${isCardFlipped ? 'block' : 'hidden'}`}
                        style={{ 
                          backfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg)'
                        }}
                      >
                        <div className="bg-[#1E293B] text-white px-4 py-2 text-[11px] font-bold tracking-wider uppercase">
                          {hostel.name ? hostel.name.toUpperCase() : 'SIR MVIT HOSTEL'} • EMERGENCY & CAMPUS RULES
                        </div>
                        <div className="p-5 space-y-2 text-xs text-slate-600 bg-white">
                          <div>
                            <span className="font-bold text-slate-800 block text-[11px]">Emergency Warden Helpline:</span>
                            <span className="font-mono text-slate-600">+91 98555 66778</span>
                          </div>
                          <div>
                            <span className="font-bold text-slate-800 block text-[11px]">Main Security Gate Desk:</span>
                            <span className="font-mono text-slate-600">+91 80 2846 7248 (Ext 102)</span>
                          </div>
                          <div>
                            <span className="font-bold text-slate-800 block text-[11px]">Student Residence Address:</span>
                            <span className="text-slate-600">Room {currentUser.roomNumber || '101'}, {currentUser.block || 'Block-A'}, Central Campus</span>
                          </div>
                          <div className="pt-1 text-[10px] text-slate-400 border-t border-slate-100">
                            Possession of this credential authorizes access to assigned residence quarters, mess, and laundry.
                          </div>
                        </div>
                        <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                          <span>Status: ACTIVE RESIDENT</span>
                          <span>Security Seal: VERIFIED</span>
                        </div>
                      </div>
                    </div>

                    {/* Helper text below card */}
                    <div className="text-center mt-3 text-xs text-slate-400 group-hover:text-blue-600 flex items-center justify-center gap-1.5 transition-colors">
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Click card or click here to flip Front / Back</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 3: Analytics Row (2 columns: Meal Attendance + Roommate DNA) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left (2 cols): Weekly Meal Confirmation & 1-Tap Skip */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">
                        My Weekly Mess & Meal Attendance
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Track daily check-ins (Breakfast, Lunch, Snacks, Dinner) or skip ahead to prevent food waste.
                      </p>
                    </div>
                    {(() => {
                      const mealTypes: ('breakfast' | 'lunch' | 'snacks' | 'dinner')[] = ['breakfast', 'lunch', 'snacks', 'dinner'];
                      const skippedCount = currentWeekDates.reduce((acc, d) => {
                        return acc + mealTypes.filter(m => isMealSkipped(d.dateStr, m)).length;
                      }, 0);
                      const totalSlots = 28;
                      const diningCount = totalSlots - skippedCount;
                      const attRate = Math.round((diningCount / totalSlots) * 100);
                      return (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                            ✓ {diningCount}/28 Meals Active ({attRate}%)
                          </span>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Day Tabs */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {currentWeekDates.map((d) => {
                      const isSelected = d.dateStr === selectedAttendanceDate;
                      return (
                        <button
                          key={d.dateStr}
                          type="button"
                          onClick={() => setSelectedAttendanceDate(d.dateStr)}
                          className={`px-3 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                            isSelected
                              ? 'bg-blue-600 text-white shadow-xs'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/70'
                          }`}
                        >
                          <div className="flex items-center gap-1">
                            <span>{d.day.slice(0, 3)}</span>
                            {d.isToday && (
                              <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-blue-600'}`} />
                            )}
                          </div>
                          <span className={`text-[10px] font-mono ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                            {d.displayDate}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Day 4 Meal Slots Grid */}
                  {(() => {
                    const selDayObj = currentWeekDates.find(w => w.dateStr === selectedAttendanceDate) || currentWeekDates[0];
                    const dayMenuObj = weeklyMenu.find(m => m.day === selDayObj.day) || weeklyMenu[0];
                    const slots: { key: 'breakfast' | 'lunch' | 'snacks' | 'dinner'; label: string; icon: string; time: string; items: string[] }[] = [
                      { key: 'breakfast', label: 'Breakfast', icon: '🌅', time: dayMenuObj?.breakfast?.time || '07:30 - 09:30 AM', items: dayMenuObj?.breakfast?.items || ['Poha', 'Boiled Eggs', 'Tea'] },
                      { key: 'lunch', label: 'Lunch', icon: '☀️', time: dayMenuObj?.lunch?.time || '12:30 - 02:30 PM', items: dayMenuObj?.lunch?.items || ['Rice', 'Dal', 'Paneer Sabzi', 'Curd'] },
                      { key: 'snacks', label: 'Evening Snacks', icon: '☕', time: dayMenuObj?.snacks?.time || '05:00 - 06:15 PM', items: dayMenuObj?.snacks?.items || ['Sprouts Chaat', 'Ginger Tea'] },
                      { key: 'dinner', label: 'Dinner', icon: '🌙', time: dayMenuObj?.dinner?.time || '07:30 - 09:45 PM', items: dayMenuObj?.dinner?.items || ['Chapati', 'Paneer Curry', 'Jeera Rice'] },
                    ];

                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                        {slots.map(s => {
                          const skipped = isMealSkipped(selDayObj.dateStr, s.key);
                          return (
                            <div key={s.key} className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl flex flex-col justify-between space-y-2.5">
                              <div>
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                                    <span>{s.icon}</span>
                                    <span>{s.label}</span>
                                  </span>
                                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                    skipped 
                                      ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                                      : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  }`}>
                                    {skipped ? 'Skipped' : 'Attended'}
                                  </span>
                                </div>
                                <p className="text-[10px] text-slate-400 font-mono mt-0.5">{s.time}</p>
                                <p className="text-[11px] text-slate-600 line-clamp-2 mt-1 leading-snug">
                                  {s.items.join(', ')}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => toggleMealSkip(selDayObj.dateStr, s.key)}
                                className={`w-full py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 shadow-2xs ${
                                  skipped
                                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                    : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-300'
                                }`}
                              >
                                {skipped ? '✓ Confirm Attendance' : '✕ Skip This Meal'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>

                {/* Right (1 col): Active Grievances & SLA Card */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-slate-900 text-base">Direct Incharge Grievance</h3>
                        <p className="text-xs text-slate-500 mt-0.5">SLA-Guaranteed Issue Resolution</p>
                      </div>
                      <button
                        onClick={() => setActiveNav('complaints')}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>New</span>
                      </button>
                    </div>

                    {/* Active Grievances List */}
                    <div className="py-4 space-y-2.5">
                      {complaints.filter(c => c.status !== 'resolved').length === 0 ? (
                        <div className="py-6 text-center text-xs text-slate-400">
                          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-1.5 opacity-80" />
                          <span className="font-semibold text-slate-700 block">All Facilities Operational</span>
                          <span>Zero pending grievances reported.</span>
                        </div>
                      ) : (
                        complaints
                          .slice(0, 2)
                          .map(c => (
                            <div key={c.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 text-xs space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-slate-900 truncate max-w-[160px]">{c.title}</span>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  c.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' :
                                  c.status === 'escalated_to_warden' ? 'bg-rose-100 text-rose-700' :
                                  'bg-blue-100 text-blue-700'
                                }`}>
                                  {c.status.toUpperCase()}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-[11px] text-slate-500">
                                <span>Ticket #{c.ticketNumber}</span>
                                <span className="font-medium text-slate-700">{c.assignedInchargeName}</span>
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  </div>

                  {/* CTA Footer */}
                  <div className="pt-3 border-t border-slate-100">
                    <button
                      onClick={() => setActiveNav('complaints')}
                      className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-2xs transition-colors"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Lodge Direct Complaint</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 2: ONLINE ADMISSION & SLIP DOWNLOAD (Item 2)                 */}
          {/* ================================================================= */}
          {activeNav === 'admission_status' && (() => {
            const slipAppId = myAppRecord?.applicationNumber || myAppRecord?.id || `ADM-2026-${currentUser.loginId}`;
            const slipUsn = myAppRecord?.collegeRegisterNumber || currentUser.usn || currentUser.loginId;
            const slipRoomPref = myAppRecord
              ? `Room ${myAppRecord.allocatedRoomNumber} (${myAppRecord.allocatedBlock || 'Block-A'})${myAppRecord.bedNumber ? ` • Bed #${myAppRecord.bedNumber}` : ''}`
              : `Room ${currentUser.roomNumber || '101'} (${currentUser.block || 'Block-A'})`;
            const slipDate = (myAppRecord?.submittedAt || myAppRecord?.sentAt || myFee.paidAt || '2026-08-01').slice(0, 10);
            const slipFeeStatus = (myAppRecord?.feeStatus || myFee.status || 'PAID').toUpperCase();
            const slipFeeAmt = myAppRecord?.feeAmount || myFee.paidAmount || myFee.totalAmount || 37000;
            const slipTxnRef = myAppRecord?.transactionRef || myAppRecord?.feePaymentProof || myFee.receiptNumber || 'RCP-2026-0119';
            const appBadgeStatus = myAppRecord?.status === 'rejected'
              ? 'REJECTED'
              : myAppRecord?.status === 'submitted' || myAppRecord?.status === 'submitted_pending_audit'
              ? 'PENDING AUDIT'
              : 'APPROVED';

            return (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                      Smart Online Admission Record &amp; Application Slip
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Pre-verified academic credentials, room/bed preference, submission record, and instant PDF slip download.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const res = downloadApplicationSlipPdf({
                          applicationId: slipAppId,
                          studentName: myAppRecord?.studentName || currentUser.name,
                          usn: slipUsn,
                          roomPreference: slipRoomPref,
                          submissionDate: slipDate,
                          feeStatus: slipFeeStatus,
                          feeAmount: slipFeeAmt,
                          transactionRef: slipTxnRef,
                          paymentMethod: myAppRecord?.feePaymentMethod || myFee.paymentMethod || 'Online',
                          course: myAppRecord?.course || currentUser.course || 'B.E. Engineering',
                          guardianName: myAppRecord?.fatherName || currentUser.fatherName || 'Parent / Guardian',
                          guardianPhone: myAppRecord?.parentsMobileNumber || currentUser.guardianContact || '+91 98450 00000',
                          hostelName: hostel.name || 'Sir M. Visvesvaraya Institute of Technology Hostel',
                          officialEmail: hostel.officialEmail || 'office@hostelvoice.edu',
                          officialWhatsapp: hostel.officialWhatsappNumber || '+91 98450 56210'
                        });
                        setSlipDownloadMsg(`✓ Downloaded ${res.filename} successfully!`);
                        setTimeout(() => setSlipDownloadMsg(null), 5000);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Application Slip (PDF)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowFeeReceiptModal(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Official Fee Receipt</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenAdmission}
                      className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs px-3.5 py-2 rounded-xl"
                    >
                      Admission Wizard
                    </button>
                  </div>
                </div>

                {slipDownloadMsg && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center justify-between">
                    <span>{slipDownloadMsg}</span>
                    <button type="button" onClick={() => setSlipDownloadMsg(null)} className="text-emerald-700 hover:text-emerald-950">✕</button>
                  </div>
                )}

                {/* Admission Verification Card */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Application No &amp; USN</span>
                    <span className="text-base font-bold text-slate-900 font-mono block truncate">{slipAppId}</span>
                    <p className="text-slate-500 text-[11px] mt-1">
                      USN: <strong className="font-mono text-slate-700">{slipUsn}</strong> •{' '}
                      <strong className={appBadgeStatus === 'APPROVED' ? 'text-emerald-600' : 'text-amber-600'}>{appBadgeStatus}</strong>
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Room &amp; Bed Preference</span>
                    <span className="text-base font-bold text-blue-600 block">{slipRoomPref}</span>
                    <p className="text-slate-500 text-[11px] mt-1">Lock &amp; Roommate Match Verified</p>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Fee Status &amp; Reference</span>
                    <span className="text-base font-bold text-slate-900 font-mono block">{slipTxnRef}</span>
                    <p className="text-slate-500 text-[11px] mt-1">
                      Status: <strong className="text-emerald-600">{slipFeeStatus}</strong> (₹{slipFeeAmt.toLocaleString()})
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Submission Date</span>
                    <span className="text-base font-bold text-slate-900 font-mono block">{slipDate}</span>
                    <p className="text-slate-500 text-[11px] mt-1">Reporting: August 1, 2026</p>
                  </div>
                </div>

                {renderFacilityGallerySection(
                  'Explore Hostel Rooms & Facilities Standards',
                  'Inspect verified facility photos, living units, sanitised washrooms, study lounges, and mess dining before reporting to campus.'
                )}
              </div>
            );
          })()}

          {/* ================================================================= */}
          {/* VIEW 3: MY ROOM & FACILITIES                                      */}
          {/* ================================================================= */}
          {activeNav === 'room_facilities' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                My Room & Facilities Telemetry
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-xl border border-slate-200">
                  <h4 className="font-bold text-slate-900 text-sm">Room {myRoom?.roomNumber || '101'}</h4>
                  <p className="text-slate-500">{myRoom?.unitName || 'Block-A Junior Wing'}</p>
                  <p className="text-slate-600 mt-2">Capacity: {myRoom?.capacity}-Sharing • Attached Washroom: {myRoom?.hasAttachedBathroom ? 'Yes' : 'No'}</p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200">
                  <h4 className="font-bold text-slate-900 text-sm">Geyser Hot Water Status</h4>
                  <div className="flex items-center gap-2 mt-2">
                    <Flame className="w-5 h-5 text-amber-500" />
                    <span className="font-bold text-slate-800 text-sm">48°C Optimal</span>
                  </div>
                  <p className="text-emerald-600 font-semibold text-[11px] mt-1">Operational • Incharge Rajesh Kumar</p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 flex flex-col justify-between space-y-3">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Housekeeping Service</h4>
                    <p className="text-slate-500 text-[11px] mt-1 mb-2">Last Cleaned: Today 08:30 AM</p>
                    <DateInput
                      label="Preferred Service Date"
                      value={cleaningRequestDate}
                      onChange={setCleaningRequestDate}
                      labelClassName="text-[11px] font-semibold text-slate-600 mb-1"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      requestCleaning({
                        date: cleaningRequestDate || new Date().toISOString().slice(0, 10),
                        timeSlot: 'Morning (09:00 - 11:00)',
                        specialInstructions: 'Regular room sweep & bathroom sanitation'
                      });
                      alert(`✓ Housekeeping request sent for ${cleaningRequestDate} to Mrs. Shanti Devi!`);
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-3 rounded-lg text-xs"
                  >
                    Request Room Cleaning
                  </button>
                </div>
              </div>

              {renderFacilityGallerySection(
                'Hostel Room & Living Environment Gallery',
                'Browse sample photos of Single/Double/Triple sharing rooms, washrooms, study lounges, and common living facilities.'
              )}
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 4: GRIEVANCE & DIRECT INCHARGE SLA TICKETS                     */}
          {/* ================================================================= */}
          {activeNav === 'complaints' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                    <span>Direct Incharge SLA & Grievance Tickets</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tickets route directly to incharge dashboards with automated SLA clocks. Escalate to Chief Warden if unresolved.
                  </p>
                </div>
                <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-3 py-1.5 rounded-full">
                  {complaints.filter(c => c.status !== 'resolved').length} Active Issues Across Hostel
                </span>
              </div>

              {/* Raise Direct Complaint Form */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-4">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-blue-600" />
                  <span>Lodge New Grievance Ticket</span>
                </h3>

                {/* Quick Intake: Natural Language & Photo Triage */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      Quick Issue Description & Auto-Fill
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={nlInputText}
                      onChange={e => setNlInputText(e.target.value)}
                      placeholder="e.g. My study table tube light is flickering and sparking when switched on..."
                      className="flex-1 text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleNlAutoFill}
                        disabled={isNlParsing || !nlInputText.trim()}
                        className="text-xs font-semibold bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-3.5 py-2 rounded-lg transition flex items-center gap-1 shadow-2xs shrink-0"
                      >
                        {isNlParsing ? 'Filling...' : 'Auto-Fill Form'}
                      </button>

                      <input
                        ref={photoInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        title="Upload photo of broken fixture for visual AI triage"
                        className="text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-indigo-200 px-3 py-2 rounded-lg transition flex items-center gap-1 shrink-0"
                      >
                        <Camera className="w-3.5 h-3.5 text-indigo-600" />
                        Photo Triage
                      </button>
                    </div>
                  </div>

                  {nlSuccessNotice && (
                    <div className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 p-2 rounded-lg flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{nlSuccessNotice}</span>
                    </div>
                  )}
                </div>

                <form onSubmit={handleCreateComplaint} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Target Incharge Department:
                    </label>
                    <select
                      value={complaintCat}
                      onChange={(e) => setComplaintCat(e.target.value as ComplaintCategory)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20"
                    >
                      <option value="electrical">⚡ Electrical & Lighting (Facilities - 4h SLA)</option>
                      <option value="hot_water">🚿 Hot Water & Plumbing (Facilities - 2h SLA)</option>
                      <option value="room_cleaning">🧹 Housekeeping & Sanitization (Cleaning - 2h SLA)</option>
                      <option value="mess_food">🍲 Mess Food Quality & Hygiene (Mess Incharge - 2h SLA)</option>
                      <option value="security_access">🛡️ Gate Security & Access (Security Guard - 1h SLA)</option>
                      <option value="fee_dispute">💰 Fee & Accounts Dispute (Admission Incharge - 24h SLA)</option>
                      <option value="other">📝 General Campus Concern (Warden Desk - 12h SLA)</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Urgency / Priority:
                    </label>
                    <select
                      value={complaintPrio}
                      onChange={(e) => setComplaintPrio(e.target.value as ComplaintPriority)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20"
                    >
                      <option value="low">Low Priority (Standard maintenance)</option>
                      <option value="medium">Medium Priority (Needs attention today)</option>
                      <option value="high">High Priority (Urgent room issue)</option>
                      <option value="critical">Critical (Immediate safety / service outage)</option>
                    </select>
                  </div>

                  <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="font-semibold text-slate-700 block mb-1">
                        Issue Summary Title:
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Room 201 geyser not heating water or bathroom faucet leaking"
                        value={complaintTitle}
                        onChange={(e) => setComplaintTitle(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20"
                        required
                      />
                    </div>
                    <div>
                      <DateInput
                        label="Issue Observed Date:"
                        value={complaintIssueDate}
                        onChange={setComplaintIssueDate}
                        labelClassName="font-semibold text-slate-700 mb-1"
                        inputClassName="rounded-xl py-2.5 text-xs bg-white"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="font-semibold text-slate-700 block mb-1">
                      Detailed Description:
                    </label>
                    <textarea
                      placeholder="Describe the problem, specific room/bed location, and how long the issue has persisted..."
                      value={complaintDesc}
                      onChange={(e) => setComplaintDesc(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-medium h-20 focus:ring-2 focus:ring-blue-500/20"
                      required
                    />
                  </div>

                  <div className="md:col-span-2 flex items-center justify-between pt-1">
                    <span className="text-[11px] text-slate-500">
                      Auto-routes to assigned staff with transparent audit logs.
                    </span>
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-5 rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Grievance Ticket</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Active & Historical Tickets */}
              <div className="space-y-4">
                <h3 className="font-bold text-slate-900 text-sm">
                  Active Hostel Grievance Tickets ({complaints.length})
                </h3>

                <div className="space-y-3">
                  {complaints.map(c => {
                    const isMyComplaint = c.studentId === currentUser.id;
                    const isResolved = c.status === 'resolved';
                    const isEscalated = c.status === 'escalated_to_warden';

                    return (
                      <div 
                        key={c.id} 
                        className={`p-4 rounded-xl border transition-all text-xs space-y-3 ${
                          isResolved 
                            ? 'bg-emerald-50/30 border-emerald-200/70' 
                            : isEscalated
                            ? 'bg-rose-50/30 border-rose-200/70'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 text-sm">{c.title}</span>
                              <span className="font-mono text-[11px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                                #{c.ticketNumber}
                              </span>
                              {isMyComplaint && (
                                <span className="bg-slate-100 text-slate-600 text-[10px] font-semibold px-2 py-0.5 rounded">
                                  My Ticket
                                </span>
                              )}
                            </div>
                            <p className="text-slate-600 mt-1">{c.description}</p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`font-bold px-2.5 py-1 rounded-full text-[10px] uppercase ${
                              isResolved 
                                ? 'bg-emerald-100 text-emerald-700' 
                                : isEscalated
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}>
                              {c.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                        </div>

                        {/* Metadata row */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                          <div className="flex flex-wrap items-center gap-4">
                            <span>Category: <strong className="text-slate-700">{c.category}</strong></span>
                            <span>Assigned: <strong className="text-slate-700">{c.assignedInchargeName}</strong></span>
                            <span>Room: <strong className="text-slate-700">{c.roomNumber} ({c.block})</strong></span>
                            <span>SLA: <strong className="text-slate-700">{c.slaHours}h clock</strong></span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => upvoteComplaint(c.id)}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 flex items-center gap-1 font-medium transition-colors"
                            >
                              <ThumbsUp className="w-3 h-3 text-blue-600" />
                              <span>{c.upvotes?.length || 1} Upvotes</span>
                            </button>

                            {!isResolved && !isEscalated && (
                              <button
                                onClick={() => {
                                  escalateToChiefWarden(c.id, 'SLA clock exceeded / persistent issue.');
                                  alert('✓ Escalated directly to Chief Warden (Dr. Vikram Malhotra)!');
                                }}
                                className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold transition-colors"
                              >
                                Escalate to Warden
                              </button>
                            )}
                          </div>
                        </div>

                        {c.resolutionNotes && (
                          <div className="p-2.5 bg-emerald-50 rounded-lg text-emerald-800 text-[11px] font-medium border border-emerald-200/50">
                            ✓ Resolution: {c.resolutionNotes}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 5: GATEPASS                                                  */}
          {/* ================================================================= */}
          {activeNav === 'gatepass' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                    Gatepass & Geofencing Monitor
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Adult residents (Age 21+) receive 10-second instant outpass authorization with dynamic QR code.
                  </p>
                </div>
              </div>

              {/* Active Outpass Card */}
              {myPass && (
                <div className="p-5 rounded-xl border border-emerald-200 bg-emerald-50/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
                  <div>
                    <span className="bg-emerald-600 text-white font-bold px-2 py-0.5 rounded text-[10px]">
                      {myPass.status.toUpperCase()}
                    </span>
                    <h4 className="font-bold text-slate-900 text-base mt-1">Pass Code: {myPass.passCode}</h4>
                    <p className="text-slate-600 mt-0.5">Destination: {myPass.destination} • Valid for 1 Day</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 bg-white p-1 rounded-xl border border-emerald-200 flex items-center justify-center">
                      <svg className="w-full h-full text-slate-900" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M2 2h8v8H2V2zm2 2v4h4V4H4zm10-2h8v8h-8V2zm2 2v4h4V4h-4zM2 14h8v8H2v-8zm2 2v4h4v-4H4zm14 0h4v4h-4v-4zm-4 4h4v4h-4v-4zm4-4h-4v-4h4v4zm-8-6h2v2h-2v-2zm4 0h2v2h-2v-2zm-2 2h2v2h-2v-2zm4 0h2v2h-2v-2z" />
                      </svg>
                    </div>
                    <button
                      onClick={() => cancelGatePass(myPass.id)}
                      className="border border-rose-200 hover:bg-rose-50 text-rose-600 font-semibold px-3 py-1.5 rounded-lg text-xs"
                    >
                      Check-In / Close
                    </button>
                  </div>
                </div>
              )}

              {/* Request New Outpass */}
              <form onSubmit={handleCreateOutpass} className="space-y-4 max-w-xl text-xs pt-4 border-t border-slate-100">
                <h4 className="font-bold text-slate-800 text-sm">Request New Gate Outpass:</h4>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Destination:</label>
                  <input
                    type="text"
                    required
                    value={outpassDest}
                    onChange={(e) => setOutpassDest(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <DateInput
                    label="Departure Date:"
                    required
                    value={outpassFromDate}
                    onChange={setOutpassFromDate}
                    labelClassName="font-semibold text-slate-700 mb-1"
                    inputClassName="rounded-xl py-2.5 bg-slate-50"
                  />
                  <DateInput
                    label="Expected Return Date:"
                    required
                    value={outpassReturnDate}
                    onChange={setOutpassReturnDate}
                    labelClassName="font-semibold text-slate-700 mb-1"
                    inputClassName="rounded-xl py-2.5 bg-slate-50"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Reason:</label>
                  <input
                    type="text"
                    required
                    value={outpassReason}
                    onChange={(e) => setOutpassReason(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-5 rounded-xl shadow-2xs"
                >
                  Generate 10s Instant Pass
                </button>
              </form>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 6: MESS & DAILY MENU                                         */}
          {/* ================================================================= */}
          {activeNav === 'mess_menu' && (
            <div className="space-y-6">
              {/* Smart Student Food Menu Voting Module */}
              <SmartMenuVoting />

              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                      Official 7-Day Meal Timetable & Nutritional Breakdown
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Audited 4-meal daily menu (Breakfast, Lunch, Evening Snacks, Dinner) with macro nutrition and timings.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpandFullWeeklyMenu(!expandFullWeeklyMenu)}
                    className="self-start sm:self-auto text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer"
                  >
                    {expandFullWeeklyMenu ? 'View Selected Day Only' : 'Expand Full 7-Day Matrix'}
                  </button>
                </div>

                {/* Day-Selector Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const).map(dName => {
                    const isSelected = selectedMenuDay === dName;
                    const isToday = new Date().toLocaleDateString('en-US', { weekday: 'long' }) === dName;
                    return (
                      <button
                        key={dName}
                        type="button"
                        onClick={() => setSelectedMenuDay(dName)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/80'
                        }`}
                      >
                        <span>{dName}</span>
                        {isToday && (
                          <span className={`text-[9px] px-1.5 py-0.2 rounded-full uppercase font-bold ${
                            isSelected ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            Today
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Selected Day View: 4 Slots */}
                {!expandFullWeeklyMenu ? (
                  (() => {
                    const dayObj = weeklyMenu.find(m => m.day === selectedMenuDay) || weeklyMenu[0];
                    const nowHour = new Date().getHours();
                    const isBreakfastActive = nowHour >= 6 && nowHour < 11;
                    const isLunchActive = nowHour >= 11 && nowHour < 16;
                    const isSnacksActive = nowHour >= 16 && nowHour < 19;
                    const isDinnerActive = nowHour >= 19 || nowHour < 2;

                    const slots = [
                      { 
                        title: 'Breakfast', 
                        icon: '🌅', 
                        data: dayObj?.breakfast, 
                        active: isBreakfastActive,
                        fallbackItems: ['Aloo Paratha', 'Boiled Eggs', 'Mint Chutney', 'Tea & Coffee'],
                        fallbackTime: '07:30 AM - 09:30 AM' 
                      },
                      { 
                        title: 'Lunch', 
                        icon: '☀️', 
                        data: dayObj?.lunch, 
                        active: isLunchActive,
                        fallbackItems: ['Jeera Rice', 'Tadka Dal', 'Paneer Bhurji / Soya', 'Tandoori Chapati', 'Salad'],
                        fallbackTime: '12:30 PM - 02:30 PM' 
                      },
                      { 
                        title: 'Evening Snacks & Tea', 
                        icon: '☕', 
                        data: dayObj?.snacks, 
                        active: isSnacksActive,
                        fallbackItems: ['Sprouts Chaat with Lemon', 'Biscuits', 'Ginger Lemon Tea'],
                        fallbackTime: '05:00 PM - 06:15 PM' 
                      },
                      { 
                        title: 'Dinner', 
                        icon: '🌙', 
                        data: dayObj?.dinner, 
                        active: isDinnerActive,
                        fallbackItems: ['Phulka Chapati', 'Paneer Butter Masala', 'Jeera Rice', 'Gulab Jamun'],
                        fallbackTime: '07:30 PM - 09:45 PM' 
                      },
                    ];

                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {slots.map(s => {
                          const items = (s.data?.items && s.data.items.length > 0) ? s.data.items : s.fallbackItems;
                          const time = s.data?.time || s.fallbackTime;
                          return (
                            <div 
                              key={s.title}
                              className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                                s.active 
                                  ? 'bg-blue-50/40 border-blue-300 shadow-xs ring-1 ring-blue-500/20' 
                                  : 'bg-slate-50/60 border-slate-200'
                              }`}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                                    <span className="text-base">{s.icon}</span>
                                    <span>{s.title}</span>
                                  </span>
                                  {s.active && (
                                    <span className="bg-blue-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                                      Active Slot
                                    </span>
                                  )}
                                </div>
                                <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-slate-400" />
                                  <span>{time}</span>
                                </span>

                                <ul className="space-y-1 text-xs text-slate-700 pt-1">
                                  {items.map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-1.5">
                                      <span className="text-emerald-600 font-bold">•</span>
                                      <span className="leading-snug">{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {s.data && (
                                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                                  <span>{s.data.calories ? `${s.data.calories} kcal` : 'Balanced'}</span>
                                  <span>{s.data.protein ? `Protein: ${s.data.protein}` : 'Nutritious'}</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()
                ) : (
                  /* Full 7-Day Matrix */
                  <div className="space-y-4">
                    {weeklyMenu.map(m => (
                      <div key={m.day} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                        <span className="font-bold text-slate-900 text-sm block border-b border-slate-200 pb-1.5">{m.day}</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                          <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                            <span className="font-bold text-slate-800 block text-[11px]">🌅 Breakfast ({m.breakfast.time})</span>
                            <span className="text-slate-600 text-[11px] mt-1 block">{m.breakfast.items.join(', ')}</span>
                          </div>
                          <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                            <span className="font-bold text-slate-800 block text-[11px]">☀️ Lunch ({m.lunch.time})</span>
                            <span className="text-slate-600 text-[11px] mt-1 block">{m.lunch.items.join(', ')}</span>
                          </div>
                          <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                            <span className="font-bold text-slate-800 block text-[11px]">☕ Snacks ({m.snacks.time})</span>
                            <span className="text-slate-600 text-[11px] mt-1 block">{m.snacks.items.join(', ')}</span>
                          </div>
                          <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                            <span className="font-bold text-slate-800 block text-[11px]">🌙 Dinner ({m.dinner.time})</span>
                            <span className="text-slate-600 text-[11px] mt-1 block">{m.dinner.items.join(', ')}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
          </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 7: FOOD FEEDBACK & DINING INSPECTION RATINGS                */}
          {/* ================================================================= */}
          {activeNav === 'food_feedback' && (
            <div className="space-y-6">
              {/* Header */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                      <Utensils className="w-5 h-5 text-amber-500" />
                      <span>Mess Food Feedback & Inspection Ratings</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Your meal ratings directly influence catering vendor reviews, dietary adjustments, and weekly menus.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="bg-amber-50 text-amber-800 font-bold text-xs px-3 py-1.5 rounded-xl border border-amber-200 flex items-center gap-1.5 shadow-2xs">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <span>
                        {mealFeedbacks.length > 0 
                          ? (mealFeedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / mealFeedbacks.length).toFixed(1)
                          : '4.8'} / 5.0
                      </span>
                      <span className="text-amber-600 font-normal">({mealFeedbacks.length} Reviews)</span>
                    </span>
                  </div>
                </div>

                {/* KPI Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                    <span className="text-[11px] text-slate-400 font-medium block">Overall Quality</span>
                    <span className="text-lg font-bold text-slate-900 mt-0.5 block">
                      {mealFeedbacks.length > 0 
                        ? `${(mealFeedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / mealFeedbacks.length).toFixed(1)} ★` 
                        : '4.8 ★'}
                    </span>
                    <span className="text-[10px] text-emerald-600 font-semibold">Institutional Standard</span>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                    <span className="text-[11px] text-slate-400 font-medium block">Total Reviews</span>
                    <span className="text-lg font-bold text-slate-900 mt-0.5 block">{mealFeedbacks.length} Reviews</span>
                    <span className="text-[10px] text-slate-500">Live Campus Feed</span>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                    <span className="text-[11px] text-slate-400 font-medium block">My Submissions</span>
                    <span className="text-lg font-bold text-blue-600 mt-0.5 block">
                      {mealFeedbacks.filter(f => f.studentId === currentUser.id).length} Submissions
                    </span>
                    <span className="text-[10px] text-blue-600 font-medium">Room {currentUser.roomNumber || '101'}</span>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                    <span className="text-[11px] text-slate-400 font-medium block">Catering SLA</span>
                    <span className="text-lg font-bold text-emerald-600 mt-0.5 block">100% Monitored</span>
                    <span className="text-[10px] text-slate-500">Auto-Escalation on &le;2★</span>
                  </div>
                </div>
              </div>

              {/* Feedback Submission Form */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
                <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-500" />
                    <span>Rate a Campus Meal</span>
                  </h3>
                  <span className="text-[11px] text-slate-400">All submissions digitally timestamped</span>
                </div>

                {feedbackSuccessMsg && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{feedbackSuccessMsg}</span>
                  </div>
                )}

                <form onSubmit={handleFoodFeedbackSubmit} className="space-y-4 text-xs">
                  {/* Row 1: Meal Slot & Date */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1.5">Meal Slot *</label>
                      <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
                        {(['breakfast', 'lunch', 'snacks', 'dinner'] as const).map(slot => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setFeedbackMealSlot(slot)}
                            className={`py-1.5 px-2 rounded-lg text-center font-bold text-[11px] capitalize transition-all cursor-pointer ${
                              feedbackMealSlot === slot
                                ? 'bg-white text-blue-700 shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1.5">Day of Week</label>
                      <select
                        value={feedbackDay}
                        onChange={(e) => setFeedbackDay(e.target.value as DayOfWeek)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:border-blue-500 outline-none text-xs"
                      >
                        {(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const).map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1.5">Date</label>
                      <input
                        type="date"
                        value={feedbackDate}
                        onChange={(e) => setFeedbackDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:border-blue-500 outline-none text-xs font-mono"
                      />
                    </div>
                  </div>

                  {/* Row 2: Star Rating & Taste Rating */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50/70 border border-slate-200/80">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1.5">
                        Overall Rating (Click Stars) *
                      </label>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map(star => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setFeedbackRating(star)}
                            className="p-1 hover:scale-110 transition-transform cursor-pointer"
                            title={`${star} Star${star > 1 ? 's' : ''}`}
                          >
                            <Star 
                              className={`w-7 h-7 transition-colors ${
                                star <= feedbackRating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-300'
                              }`} 
                            />
                          </button>
                        ))}
                        <span className="font-bold text-slate-900 text-sm ml-2">
                          {feedbackRating} / 5 Stars
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1.5">Taste Assessment *</label>
                      <div className="flex flex-wrap gap-1.5">
                        {(['Delicious', 'Good', 'Average', 'Tasteless', 'Uneatable'] as TasteRating[]).map(t => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setFeedbackTaste(t)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                              feedbackTaste === t
                                ? 'bg-amber-500 text-white shadow-2xs font-bold'
                                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Row 3: Quality Tags */}
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">Quality Factors (Select all that apply)</label>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        'Fresh & Hot',
                        'Clean Cutlery',
                        'Balanced Diet',
                        'Crispy & Warm',
                        'Needs Less Oil',
                        'Low Salt',
                        'Quick Serving',
                        'Portion Size Great',
                        'Chilled Drinking Water',
                        'Friendly Mess Staff'
                      ].map(tag => {
                        const isSelected = feedbackTags.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => toggleFeedbackTag(tag)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1 ${
                              isSelected
                                ? 'bg-blue-600 text-white shadow-2xs font-semibold'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            <span>{tag}</span>
                            {isSelected && <Check className="w-3 h-3" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Row 4: Detailed Comments */}
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Detailed Remarks or Improvement Suggestions (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={feedbackComment}
                      onChange={(e) => setFeedbackComment(e.target.value)}
                      placeholder="e.g. Sambar was excellent today, but rotis could be a little softer. Overall very good..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-xs"
                    />
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-semibold px-5 py-2.5 rounded-xl shadow-2xs transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Submit Food Review</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Food Feedback History */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="font-bold text-slate-900 text-sm">
                    Recent Meal Reviews &amp; History
                  </h3>
                  <span className="text-xs text-slate-400">
                    Showing {mealFeedbacks.length} recorded reviews
                  </span>
                </div>

                <div className="space-y-3">
                  {mealFeedbacks.map(fb => {
                    const isMy = fb.studentId === currentUser.id;
                    return (
                      <div 
                        key={fb.id} 
                        className={`p-4 rounded-xl border transition-all text-xs space-y-2 ${
                          isMy 
                            ? 'bg-blue-50/30 border-blue-200 shadow-2xs' 
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-slate-900 text-sm">{fb.studentName}</span>
                            <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                              Room {fb.roomNumber}
                            </span>
                            <span className="font-semibold text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded capitalize">
                              {fb.day} • {fb.mealType}
                            </span>
                            {isMy && (
                              <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                                My Review
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="font-bold text-amber-600 flex items-center gap-1 text-sm">
                              {fb.rating} <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            </span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                              {fb.taste}
                            </span>
                            <span className="text-[11px] font-mono text-slate-400">
                              {fb.date || (fb.createdAt ? fb.createdAt.slice(0, 10) : '2026-11-30')}
                            </span>
                          </div>
                        </div>

                        {fb.comment && (
                          <p className="text-slate-600 italic">
                            &ldquo;{fb.comment}&rdquo;
                          </p>
                        )}

                        {fb.tags && fb.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {fb.tags.map(t => (
                              <span key={t} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 8: LAUNDRY BOOKING                                           */}
          {/* ================================================================= */}
          {activeNav === 'laundry' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                Smart Washing Machine Laundry Slot Booking
              </h2>
              <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 text-xs text-blue-900 flex items-center justify-between">
                <span>Total 6 Washing Machines operational in Basement Utility Wing.</span>
                <button
                  onClick={() => {
                    bookLaundrySlot({
                      studentId: currentUser.id,
                      studentName: currentUser.name,
                      roomNumber: currentUser.roomNumber || '101',
                      machineId: 2,
                      machineNumber: 2,
                      slotTime: '18:00 - 18:45',
                      date: '2026-11-29',
                      status: 'booked'
                    });
                    alert('✓ Machine #2 booked for 18:00 - 18:45!');
                  }}
                  className="bg-blue-600 text-white font-semibold px-3 py-1.5 rounded-lg"
                >
                  Book 45m Slot
                </button>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 9: P2P CAMPUS MARKETPLACE                                    */}
          {/* ================================================================= */}
          {activeNav === 'marketplace' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-blue-600" />
                    P2P Campus Marketplace
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Verified resident peer-to-peer buy & sell with direct messaging & WhatsApp connect.
                  </p>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-1.5 p-1 bg-slate-100/80 rounded-xl border border-slate-200 text-xs font-semibold">
                  {(['all', 'available', 'reserved', 'sold'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setMarketStatusFilter(tab)}
                      className={`px-3 py-1.5 rounded-lg capitalize transition-all ${
                        marketStatusFilter === tab
                          ? 'bg-white text-blue-700 shadow-2xs font-bold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {/* Items Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                {marketplaceItems
                  .filter(item => {
                    if (marketStatusFilter === 'all') return true;
                    return (item.status || 'available') === marketStatusFilter;
                  })
                  .map(item => {
                    const itemStatus: MarketplaceItemStatus = (item.status as MarketplaceItemStatus) || 'available';
                    const isSold = itemStatus === 'sold';
                    const isReserved = itemStatus === 'reserved';
                    const isMyItem = item.sellerId === currentUser.id;

                    return (
                      <div 
                        key={item.id} 
                        className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                          isSold 
                            ? 'bg-slate-50/70 border-slate-200 opacity-75' 
                            : 'bg-white border-slate-200 hover:border-blue-300 hover:shadow-xs'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="font-bold text-slate-900 text-sm block leading-snug">
                                {item.title}
                              </span>
                              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                {item.category} • {item.condition || 'Good Condition'}
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="font-bold text-blue-600 font-mono text-sm block">
                                ₹{item.price.toLocaleString('en-IN')}
                              </span>
                              <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold border mt-0.5 uppercase ${
                                isSold
                                  ? 'bg-slate-100 text-slate-500 border-slate-200'
                                  : isReserved
                                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              }`}>
                                {item.status || 'available'}
                              </span>
                            </div>
                          </div>

                          <p className="text-slate-500 text-xs">
                            Seller: <span className="font-medium text-slate-700">{item.sellerName}</span>{' '}
                            (Room {item.sellerRoom || item.roomNumber || '101'})
                          </p>

                          {isMyItem && (
                            <span className="inline-block text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                              Your Listing
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => setSelectedMarketItem(item)}
                          disabled={isSold && !isMyItem}
                          className={`w-full py-2 px-3 rounded-lg font-semibold mt-4 transition-all flex items-center justify-center gap-1.5 text-xs ${
                            isSold && !isMyItem
                              ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                              : isMyItem
                              ? 'bg-slate-800 hover:bg-slate-900 text-white shadow-2xs'
                              : 'bg-blue-600 hover:bg-blue-700 text-white shadow-2xs'
                          }`}
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          {isMyItem ? 'Manage Status & Chats' : isSold ? 'Sold Out' : 'Contact Seller'}
                        </button>
                      </div>
                    );
                  })}
              </div>

              {/* Inquiry Modal */}
              {selectedMarketItem && (
                <MarketplaceInquiryModal
                  isOpen={!!selectedMarketItem}
                  onClose={() => setSelectedMarketItem(null)}
                  item={selectedMarketItem}
                />
              )}

              {/* List Item Form */}
              <form onSubmit={handleCreateMarketItem} className="p-5 rounded-xl border border-slate-200 max-w-xl space-y-3 text-xs bg-slate-50/70">
                <h4 className="font-bold text-slate-900 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-blue-600" />
                  List an Item for Sale:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Item Title (e.g. Engineering Mathematics Vol 2)"
                    value={marketTitle}
                    onChange={(e) => setMarketTitle(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 outline-hidden"
                    required
                  />
                  <input
                    type="number"
                    placeholder="Price in ₹"
                    value={marketPrice}
                    onChange={(e) => setMarketPrice(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 outline-hidden"
                    required
                  />
                </div>
                <div className="flex items-center gap-3">
                  <select
                    value={marketCat}
                    onChange={(e) => setMarketCat(e.target.value as any)}
                    className="p-2.5 rounded-lg border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 outline-hidden"
                  >
                    <option value="electronics">Electronics</option>
                    <option value="books">Books & Notes</option>
                    <option value="appliances">Appliances</option>
                    <option value="furniture">Furniture & Decor</option>
                  </select>
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-5 rounded-lg shadow-2xs transition-all"
                  >
                    Publish Listing
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 10: HOSTEL FEES & RECEIPTS                                   */}
          {/* ================================================================= */}
          {activeNav === 'fees' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-blue-600" />
                    Hostel & Mess Fee Accounts
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Itemized institutional breakdown with digitally signed printable receipt & QR verification.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {myDueAmount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setUpiStep('input');
                        setCardStep('input');
                        setShowPayFeeModal(true);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Pay Fees Online (₹{myDueAmount.toLocaleString('en-IN')})</span>
                    </button>
                  )}

                  {myFee.paidAmount > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowFeeReceiptModal(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>View Official Branded Receipt</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Payment Success Toast */}
              {paymentSuccessToast && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between animate-in fade-in duration-200">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div>
                      <p className="font-bold">Payment of ₹{paymentSuccessToast.amount.toLocaleString('en-IN')} Received Successfully!</p>
                      <p className="text-[11px] text-emerald-700 font-mono mt-0.5">Transaction ID: {paymentSuccessToast.txnId} • Method: {paymentSuccessToast.mode}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowFeeReceiptModal(true)}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
                  >
                    View Receipt
                  </button>
                </div>
              )}

              {/* Dynamic Fee Accounts Breakdown Card */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-xs font-semibold text-slate-500 block">Total Semester Dues</span>
                  <span className="text-2xl font-black text-slate-900 font-mono block">
                    ₹{myFee.totalAmount.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[11px] text-slate-400 block">Hostel Rent + Mess + Amenities</span>
                </div>

                <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-1">
                  <span className="text-xs font-semibold text-emerald-800 block">Total Amount Settled</span>
                  <span className="text-2xl font-black text-emerald-700 font-mono block">
                    ₹{myFee.paidAmount.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[11px] text-emerald-600 block">Digitally Reconciled by Accounts</span>
                </div>

                <div className={`p-5 rounded-2xl border space-y-1 ${
                  myDueAmount > 0 
                    ? 'bg-rose-50/60 border-rose-200' 
                    : 'bg-blue-50/60 border-blue-200'
                }`}>
                  <span className={`text-xs font-semibold block ${myDueAmount > 0 ? 'text-rose-800' : 'text-blue-800'}`}>
                    Outstanding Due Balance
                  </span>
                  <span className={`text-2xl font-black font-mono block ${myDueAmount > 0 ? 'text-rose-700' : 'text-blue-700'}`}>
                    ₹{myDueAmount.toLocaleString('en-IN')}
                  </span>
                  <span className={`text-[11px] block ${myDueAmount > 0 ? 'text-rose-600' : 'text-blue-600'}`}>
                    {myDueAmount > 0 ? 'Immediate Clearance Advised' : 'No Overdue Dues'}
                  </span>
                </div>
              </div>

              {/* Itemized Institutional Fee Ledger */}
              <div className="p-5 rounded-xl border border-slate-200 bg-white text-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 font-bold text-slate-800">
                  <span>Fee Category / Account Head</span>
                  <span>Amount (INR)</span>
                </div>

                <div className="flex items-center justify-between text-slate-600">
                  <span>Room Accommodation & Furniture (Annual):</span>
                  <span className="font-mono font-semibold text-slate-900">₹{myFee.hostelFee ? myFee.hostelFee.toLocaleString('en-IN') : '25,000'}</span>
                </div>

                <div className="flex items-center justify-between text-slate-600">
                  <span>Mess & Central Kitchen Boarding (Prepaid):</span>
                  <span className="font-mono font-semibold text-slate-900">₹{myFee.messFee ? myFee.messFee.toLocaleString('en-IN') : '15,000'}</span>
                </div>

                <div className="flex items-center justify-between text-slate-600">
                  <span>Electricity, Hot Water & Wi-Fi Amenities:</span>
                  <span className="font-mono font-semibold text-slate-900">₹{myFee.amenitiesFee ? myFee.amenitiesFee.toLocaleString('en-IN') : '2,500'}</span>
                </div>

                <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-mono text-slate-500 block">
                      Receipt Ref: <strong>{myFee.receiptNumber || 'SIRMVIT/REC/PENDING'}</strong>
                    </span>
                    <span className="text-[11px] text-slate-400 block">
                      Due Date: {myFee.dueDate || '30 August 2026'}
                    </span>
                  </div>

                  {/* Dynamic Non-Hardcoded Status Badge */}
                  <div>
                    {myDueAmount === 0 || myFee.status === 'paid' ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>FULLY PAID & VERIFIED</span>
                      </span>
                    ) : myFee.status === 'partial' ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        <span>PARTIALLY PAID (₹{myDueAmount.toLocaleString('en-IN')} DUE)</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                        <span>FEE PAYMENT PENDING</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 12: NOTICES & CIRCULARS                                      */}
          {/* ================================================================= */}
          {activeNav === 'notices' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                Warden Directives & Campus Notices
              </h2>
              <div className="space-y-3 text-xs">
                {announcements.map(a => (
                  <div key={a.id} className="p-4 rounded-xl border border-slate-200">
                    <span className="bg-blue-50 text-blue-600 font-bold px-2 py-0.5 rounded text-[10px] uppercase">
                      {a.badge}
                    </span>
                    <h4 className="font-bold text-slate-900 text-sm mt-1">{a.title}</h4>
                    <p className="text-slate-600 mt-1">{a.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 12: STUDENT SELF-SERVICE & GOVT PORTAL HUB                  */}
          {/* ================================================================= */}
          {activeNav === 'self_service' && (
            <StudentSelfServiceHub />
          )}

          {/* ================================================================= */}
          {/* VIEW 13: VIRTUAL DIGITAL ID                                       */}
          {/* ================================================================= */}
          {activeNav === 'virtual_id' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5 text-center">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                Virtual ID
              </h2>
              <p className="text-xs text-slate-500">
                Official institutional resident identity proof. Present your digital QR code at the main security gate or scan at checkpoints.
              </p>
              <div className="max-w-xs mx-auto p-5 bg-gradient-to-tr from-slate-900 to-blue-900 text-white rounded-2xl shadow-xl space-y-3 text-left text-xs">
                <span className="text-[10px] font-mono text-blue-300">CENTRAL CAMPUS RESIDENCE</span>
                <h3 className="font-bold text-lg text-white">{currentUser.name}</h3>
                <p className="font-mono text-xs text-slate-300">USN: {currentUser.loginId}</p>
                <div className="pt-2 border-t border-white/20 flex items-center justify-between text-[11px]">
                  <span>Room {currentUser.roomNumber || '101'}</span>
                  <span>VALID 2026-27</span>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ========================================================================= */}
      {/* MULTI-MODE FEE PAYMENT CHECKOUT MODAL                                      */}
      {/* ========================================================================= */}
      {showPayFeeModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-150 max-h-[92vh] overflow-y-auto text-slate-800">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base leading-tight">Hostel Fee Checkout Gateway</h3>
                  <p className="text-[11px] text-slate-500 font-medium">Sir M. Visvesvaraya Institute of Technology Hostel Trust</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPayFeeModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Bill Summary Banner */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase block">Resident Student USN:</span>
                <span className="font-bold text-sm text-slate-100 block">{currentUser.name} ({currentUser.loginId})</span>
                <span className="text-[11px] text-slate-400 block mt-0.5">Room {currentUser.roomNumber || '101'} • AY 2026-27</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono tracking-wider text-emerald-400 uppercase block">Payable Balance</span>
                <span className="text-2xl font-black text-white font-mono block">₹{myDueAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Payment Mode Selector Tabs */}
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setFeePaymentMode('upi');
                  setUpiStep('input');
                  launchUpiAppRedirect(myDueAmount, `HostelFee_${currentUser.loginId}`);
                }}
                className={`py-2 px-2 rounded-lg transition-all text-center cursor-pointer ${
                  feePaymentMode === 'upi' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                📱 UPI / QR
              </button>
              <button
                type="button"
                onClick={() => setFeePaymentMode('net_banking')}
                className={`py-2 px-2 rounded-lg transition-all text-center cursor-pointer ${
                  feePaymentMode === 'net_banking' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🏛 Net Banking
              </button>
              <button
                type="button"
                onClick={() => { setFeePaymentMode('card'); setCardStep('input'); }}
                className={`py-2 px-2 rounded-lg transition-all text-center cursor-pointer ${
                  feePaymentMode === 'card' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                💳 Debit / Credit
              </button>
            </div>

            {/* TAB 1: UPI OPTION */}
            {feePaymentMode === 'upi' && (
              <div className="space-y-4 text-xs">
                {upiStep === 'input' ? (
                  <div className="space-y-3">
                    {/* Hostel Official UPI ID Box */}
                    <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-2xl space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-bold text-emerald-800 uppercase block">Hostel Merchant UPI ID:</span>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-emerald-950 text-sm">{HOSTEL_PAYMENT_DETAILS.upiId}</span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(HOSTEL_PAYMENT_DETAILS.upiId);
                                setCopiedBankField('upi');
                                setTimeout(() => setCopiedBankField(null), 2000);
                              }}
                              className="text-[10px] font-bold text-emerald-700 bg-white border border-emerald-200 px-2 py-0.5 rounded-md hover:bg-emerald-100 cursor-pointer"
                            >
                              {copiedBankField === 'upi' ? 'Copied!' : 'Copy UPI ID'}
                            </button>
                          </div>
                          <span className="text-[10px] text-slate-500 block">
                            Beneficiary: {HOSTEL_PAYMENT_DETAILS.beneficiaryName} • Zero convenience fee
                          </span>
                        </div>
                        <a
                          href={buildUpiDeepLink(myDueAmount, `HostelFee_${currentUser.loginId}`)}
                          onClick={() => {
                            setUpiStep('waiting');
                            setUpiTimer(180);
                          }}
                          className="bg-slate-900 hover:bg-black text-white text-[11px] font-bold px-3.5 py-2 rounded-xl transition-colors inline-flex items-center gap-1 shrink-0"
                        >
                          <span>Redirect to UPI App</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>

                      {/* Quick UPI App Redirect Chips */}
                      <div className="pt-2 border-t border-emerald-200/70">
                        <span className="text-[10px] font-semibold text-emerald-900 block mb-1.5">
                          Tap any UPI app to open &amp; pay ₹{myDueAmount.toLocaleString('en-IN')}:
                        </span>
                        <div className="grid grid-cols-4 gap-1.5">
                          {UPI_APPS.map(app => (
                            <a
                              key={app.key}
                              href={buildUpiDeepLink(myDueAmount, `HostelFee_${currentUser.loginId}`, app.key)}
                              onClick={() => {
                                setUpiStep('waiting');
                                setUpiTimer(180);
                              }}
                              className="py-1.5 px-2 rounded-lg bg-white hover:bg-emerald-600 hover:text-white border border-emerald-200 text-emerald-900 font-bold text-[11px] text-center transition-colors inline-flex items-center justify-center gap-1"
                            >
                              <span>{app.label}</span>
                              <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Your UPI ID (Virtual Payment Address)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          placeholder="e.g. yourname@okhdfcbank or 9845011223@upi"
                          value={upiIdInput}
                          onChange={(e) => setUpiIdInput(e.target.value)}
                          className="flex-1 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!upiIdInput.includes('@')) {
                              alert('Please enter a valid UPI ID (e.g. name@bank)');
                              return;
                            }
                            launchUpiAppRedirect(myDueAmount, `HostelFee_${currentUser.loginId}`);
                            setUpiStep('waiting');
                            setUpiTimer(180);
                          }}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer shrink-0 inline-flex items-center gap-1"
                        >
                          <span>Pay via UPI</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Redirects directly to Google Pay, PhonePe, Paytm, BHIM, or your installed UPI app.
                      </p>
                    </div>
                  </div>
                ) : (
                  /* Waiting for UPI approval countdown */
                  <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 border border-emerald-300 mx-auto flex items-center justify-center animate-pulse">
                      <Clock className="w-6 h-6 text-emerald-700" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">UPI App Redirect &amp; Collect Dispatched</h4>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        Approve the ₹{myDueAmount.toLocaleString('en-IN')} transfer to <strong className="font-mono">{HOSTEL_PAYMENT_DETAILS.upiId}</strong> in your UPI app ({upiIdInput}).
                      </p>
                    </div>
                    <div className="font-mono text-xl font-black text-emerald-800">
                      {Math.floor(upiTimer / 60)}:{(upiTimer % 60).toString().padStart(2, '0')}
                    </div>
                    <div className="flex gap-2">
                      <a
                        href={buildUpiDeepLink(myDueAmount, `HostelFee_${currentUser.loginId}`)}
                        className="flex-1 bg-white hover:bg-slate-50 text-emerald-800 border border-emerald-300 font-bold py-2.5 rounded-xl transition-all inline-flex items-center justify-center gap-1"
                      >
                        <span>Re-open UPI App</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          const txnId = `UPI_${Date.now().toString().slice(-8)}`;
                          payStudentFee(myFee.id, myDueAmount, 'UPI', txnId);
                          setPaymentSuccessToast({ amount: myDueAmount, txnId, mode: 'BHIM UPI' });
                          setShowPayFeeModal(false);
                          setShowFeeReceiptModal(true);
                        }}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
                      >
                        ✓ Confirm UPI Payment
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: NET BANKING OPTION */}
            {feePaymentMode === 'net_banking' && (
              <div className="space-y-4 text-xs">
                {/* Official Hostel Bank Account Box */}
                <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200 space-y-2">
                  <div className="flex items-center justify-between border-b border-blue-200/60 pb-2">
                    <span className="font-bold text-blue-950 text-xs">Official Hostel Bank Account (NEFT / RTGS / IMPS)</span>
                    <span className="text-[10px] font-bold bg-blue-200/60 text-blue-900 px-2 py-0.5 rounded">VERIFIED</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Beneficiary Account Name:</span>
                      <span className="font-semibold text-slate-900 block truncate">{HOSTEL_PAYMENT_DETAILS.beneficiaryName}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Bank &amp; Branch:</span>
                      <span className="font-semibold text-slate-900 block truncate">{HOSTEL_PAYMENT_DETAILS.bankName} — {HOSTEL_PAYMENT_DETAILS.branch}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Account Number:</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-slate-900">{HOSTEL_PAYMENT_DETAILS.accountNumber}</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(HOSTEL_PAYMENT_DETAILS.accountNumber);
                            setCopiedBankField('ac');
                            setTimeout(() => setCopiedBankField(null), 2000);
                          }}
                          className="text-[10px] text-blue-600 hover:underline cursor-pointer"
                        >
                          {copiedBankField === 'ac' ? 'Copied!' : 'Copy'}
                        </button>
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">IFSC Code:</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-slate-900">{HOSTEL_PAYMENT_DETAILS.ifscCode}</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(HOSTEL_PAYMENT_DETAILS.ifscCode);
                            setCopiedBankField('ifsc');
                            setTimeout(() => setCopiedBankField(null), 2000);
                          }}
                          className="text-[10px] text-blue-600 hover:underline cursor-pointer"
                        >
                          {copiedBankField === 'ifsc' ? 'Copied!' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Major Indian Banks Grid — Clicking opens that Bank's Net Banking Portal */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Click Your Bank to Open Official Net Banking Portal:
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {NET_BANKING_BANKS.map(bank => (
                      <button
                        key={bank.id}
                        type="button"
                        onClick={() => {
                          setSelectedBank(bank.name);
                          redirectToBankNetBanking(bank);
                        }}
                        className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                          selectedBank === bank.name
                            ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                            : 'bg-slate-50 hover:bg-blue-50 text-slate-700 border-slate-200 hover:border-blue-300'
                        }`}
                        title={`Open ${bank.name} Net Banking`}
                      >
                        <span className="font-bold text-xs flex items-center justify-center gap-1 leading-tight">
                          <span>{bank.code}</span>
                          <ExternalLink className="w-2.5 h-2.5 opacity-80" />
                        </span>
                        <span className="text-[9px] block truncate opacity-80">{bank.shortName}</span>
                      </button>
                    ))}
                  </div>
                  {selectedBank && (() => {
                    const activeBank = NET_BANKING_BANKS.find(b => b.name === selectedBank);
                    if (!activeBank) return null;
                    return (
                      <div className="mt-2 flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                        <span className="text-[11px] text-slate-600">
                          Redirected to <strong>{activeBank.name}</strong> portal
                        </span>
                        <a
                          href={activeBank.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-bold text-blue-600 hover:underline inline-flex items-center gap-1"
                        >
                          <span>Open {activeBank.code} Login</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    );
                  })()}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Bank Transaction / UTR Reference Number:
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. UTR/2026/8941235 or IMPS84729103"
                    value={netBankingTxnRef}
                    onChange={(e) => setNetBankingTxnRef(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-mono uppercase focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const ref = netBankingTxnRef.trim() || `IMPS_${Date.now().toString().slice(-8)}`;
                    payStudentFee(myFee.id, myDueAmount, 'Net Banking', ref);
                    setPaymentSuccessToast({ amount: myDueAmount, txnId: ref, mode: selectedBank ? `${selectedBank} Net Banking` : 'Net Banking' });
                    setShowPayFeeModal(false);
                    setShowFeeReceiptModal(true);
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
                >
                  ✓ Confirm Net Banking Transfer & Clear Dues
                </button>
              </div>
            )}

            {/* TAB 3: DEBIT / CREDIT CARD OPTION */}
            {feePaymentMode === 'card' && (
              <div className="space-y-4 text-xs">
                {cardStep === 'input' ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setCardStep('otp');
                      setCardOtp('784920');
                    }}
                    className="space-y-3"
                  >
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Card Number
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          maxLength={19}
                          placeholder="4532 •••• •••• ••••"
                          value={cardNumber}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, '').slice(0, 16);
                            const formatted = val.replace(/(\d{4})(?=\d)/g, '$1 ');
                            setCardNumber(formatted);
                          }}
                          className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono tracking-wider focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded">
                          {cardNumber.startsWith('4') ? 'VISA' : cardNumber.startsWith('5') ? 'MASTERCARD' : 'RUPAY'}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        required
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-semibold uppercase focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Expiry (MM/YY)</label>
                        <input
                          type="text"
                          required
                          maxLength={5}
                          placeholder="08/28"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-mono text-center focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">CVV / CVC</label>
                        <input
                          type="password"
                          required
                          maxLength={4}
                          placeholder="•••"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                          className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-mono text-center tracking-widest focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl shadow-md transition-all cursor-pointer mt-2"
                    >
                      Proceed to 3D Secure OTP (₹{myDueAmount.toLocaleString('en-IN')})
                    </button>
                  </form>
                ) : (
                  /* OTP Step */
                  <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 text-center space-y-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 border border-indigo-300 mx-auto flex items-center justify-center">
                      <ShieldCheck className="w-5 h-5 text-indigo-700" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Enter 3D Secure Card OTP</h4>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        Test SMS OTP sent to registered mobile linked with card ending in {cardNumber.slice(-4) || '8492'}.
                      </p>
                    </div>

                    <div className="max-w-[200px] mx-auto">
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={cardOtp}
                        onChange={(e) => setCardOtp(e.target.value)}
                        className="w-full border border-indigo-300 bg-white rounded-xl p-2.5 text-center font-mono font-bold text-lg tracking-widest text-slate-900"
                      />
                      <span className="text-[10px] text-slate-400 block mt-1">Pre-filled verification test code</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const txnId = `CARD_${Date.now().toString().slice(-8)}`;
                        payStudentFee(myFee.id, myDueAmount, 'Debit/Credit Card', txnId);
                        setPaymentSuccessToast({ amount: myDueAmount, txnId, mode: 'Credit/Debit Card (3D Secure)' });
                        setShowPayFeeModal(false);
                        setShowFeeReceiptModal(true);
                      }}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
                    >
                      ✓ Authorize Payment & Unlock Official Receipt
                    </button>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      )}

      {/* Official Branded Fee Receipt Modal */}
      <BrandedFeeReceiptModal
        isOpen={showFeeReceiptModal}
        onClose={() => setShowFeeReceiptModal(false)}
        student={{
          name: currentUser.name,
          loginId: currentUser.loginId,
          roomNumber: currentUser.roomNumber,
          block: currentUser.block,
          department: 'B.E. Computer Science',
          semester: 5
        }}
        feeRecord={{
          receiptNumber: myFee?.receiptNumber || `SIRMVIT/HSTL/2026/REC-${currentUser.loginId.slice(-5) || '84729'}`,
          paidAmount: myFee?.paidAmount || 42500,
          dueAmount: myFee?.dueAmount || 0,
          paymentDate: myFee?.paidAt ? new Date(myFee.paidAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '15-Aug-2026',
          transactionId: myFee?.transactionRef || 'PAY_9918274119',
          paymentMode: myFee?.paymentMethod || 'Online NetBanking / UPI'
        }}
      />

      {/* Facility Gallery Full-Screen Lightbox Modal */}
      {lightboxPhotoIndex !== null && (() => {
        const photos = facilityPhotos.filter(
          p => studentGalleryCategory === 'All' || p.category === studentGalleryCategory
        );
        const currentPhoto = photos[lightboxPhotoIndex];
        if (!currentPhoto) return null;

        const handlePrev = () => {
          setLightboxPhotoIndex(prev => (prev !== null && prev > 0 ? prev - 1 : photos.length - 1));
        };

        const handleNext = () => {
          setLightboxPhotoIndex(prev => (prev !== null && prev < photos.length - 1 ? prev + 1 : 0));
        };

        return (
          <div
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in select-none"
            onClick={() => setLightboxPhotoIndex(null)}
          >
            <div
              className="relative max-w-4xl w-full bg-slate-950 rounded-2xl overflow-hidden border border-white/10 shadow-2xl flex flex-col"
              onClick={e => e.stopPropagation()}
            >
              {/* Top Bar */}
              <div className="flex items-center justify-between px-4 py-3 bg-slate-900/80 border-b border-white/10 text-white text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white font-bold text-[10px]">
                    {currentPhoto.category}
                  </span>
                  {currentPhoto.roomType && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500 text-black font-bold text-[10px]">
                      {currentPhoto.roomType} Sharing
                    </span>
                  )}
                  <span className="text-slate-400 text-[11px] font-mono">
                    Photo {lightboxPhotoIndex + 1} of {photos.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxPhotoIndex(null)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Image with Left/Right Arrows */}
              <div className="relative aspect-video sm:aspect-16/9 bg-black flex items-center justify-center overflow-hidden">
                <img
                  src={currentPhoto.url}
                  alt={currentPhoto.caption}
                  className="w-full h-full object-contain"
                />

                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrev}
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 shadow-lg cursor-pointer transition-all"
                      title="Previous photo"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 shadow-lg cursor-pointer transition-all"
                      title="Next photo"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Caption Footer */}
              <div className="px-5 py-4 bg-slate-900/90 border-t border-white/10 text-white">
                <h4 className="font-bold text-sm text-slate-100">{currentPhoto.caption}</h4>
                <p className="text-[11px] text-slate-400 mt-1">
                  Official hostel facility documentation verified by Sir MVIT Hostel Administration • Category: {currentPhoto.category}
                </p>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
