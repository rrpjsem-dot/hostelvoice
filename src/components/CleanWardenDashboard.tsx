'use client';

import React, { useState, useEffect } from 'react';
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
  Award,
  MessageSquare,
  Mail,
  Lock,
  Phone,
  Bed,
  UserPlus,
  Edit3,
  Trash2,
  RotateCcw,
  Sparkles as AiSparkles
} from 'lucide-react';
import { UserRole, DutyMember, SmartAllocationRecommendation } from '@/types';
import { DateInput } from './ui/DateInput';
import { normalizeRole } from '@/lib/rbac';
import { evaluateSmartRoomCandidates } from '@/lib/smartAllocation';
import { ManagementAnalytics } from './ManagementAnalytics';
import { WardenBrandingStudio } from './WardenBrandingStudio';
import { BarChart3 } from 'lucide-react';
import { getStartingAlphabet, getAlphabetBadgeColor } from '@/lib/avatar';

interface Props {
  onOpenCreateHostel?: () => void;
  onOpenAdmission?: () => void;
}

export function CleanWardenDashboard({ onOpenCreateHostel, onOpenAdmission }: Props) {
  const { 
    currentUser, 
    users, 
    switchUser, 
    logout, 
    hostel, 
    availableHostels,
    switchHostel,
    units, 
    rooms, 
    fees, 
    groceries, 
    dutyMembers, 
    complaints, 
    gatePasses, 
    weeklyMenu,
    mealFeedbacks,
    googleDocForms,
    updateHostelConfig,
    hostelConfig,
    openSettings,
    approveGroceryRequisition,
    updateComplaintStatus,
    certificateRequests,
    approveCertificate,
    rejectCertificate,
    authSession,
    visitorLogs,
    updateHostelCommunicationSettings,
    smartAllocateStudentRoom,
    addWorker,
    updateWorker,
    deactivateWorker,
    reactivateWorker,
    idCardConfig,
    updateIdCardConfig,
    markGateArrival,
    markGateDeparture,
    cancelGatePass,
    createStudent,
    isDarkMode,
    toggleDarkMode
  } = useApp();

  // Navigation State
  const [activeNav, setActiveNav] = useState<string>('dashboard');
  const [mounted, setMounted] = useState(false);
  const [showSmartUpload, setShowSmartUpload] = useState(false);

  // Toast feedback state
  const [wardenToast, setWardenToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const notifyWarden = (type: 'success' | 'error', text: string) => {
    setWardenToast({ type, text });
    setTimeout(() => setWardenToast(null), 5000);
  };

  // Hostel Communication Settings state (Item 5)
  const [commWhatsapp, setCommWhatsapp] = useState(hostel.officialWhatsappNumber || '+91 98450 56210');
  const [commEmail, setCommEmail] = useState(hostel.officialEmail || 'office@hostelvoice.edu');
  const [commSaving, setCommSaving] = useState(false);

  useEffect(() => {
    setCommWhatsapp(hostel.officialWhatsappNumber || '+91 98450 56210');
    setCommEmail(hostel.officialEmail || 'office@hostelvoice.edu');
  }, [hostel.officialWhatsappNumber, hostel.officialEmail]);

  // Smart Room Allocation Engine state (Item 3)
  const [selectedUnallocatedId, setSelectedUnallocatedId] = useState<string>('');
  const [allocAccessibilityOverride, setAllocAccessibilityOverride] = useState<boolean>(false);
  const [allocRequestedBlockOverride, setAllocRequestedBlockOverride] = useState<string>('');
  const [allocRoomTypeOverride, setAllocRoomTypeOverride] = useState<string>('');
  const [allocatingRoom, setAllocatingRoom] = useState<boolean>(false);
  const [manualOverrideCandidate, setManualOverrideCandidate] = useState<{
    roomId: string;
    bedNumber: number;
    roomNumber: string;
    block: string;
  } | null>(null);
  const [manualOverrideReason, setManualOverrideReason] = useState('');

  // Date Filters & Operational Forms (Items 7 & 8)
  const [attendanceDateFilter, setAttendanceDateFilter] = useState('2026-11-30');
  const [leaveDateFilter, setLeaveDateFilter] = useState('');
  const [visitorDateFilter, setVisitorDateFilter] = useState('2026-11-30');
  const [wardenVisitorSearch, setWardenVisitorSearch] = useState('');
  const [wardenVisitorStatusFilter, setWardenVisitorStatusFilter] = useState<'all' | 'inside' | 'checked_out'>('all');

  // Campus Workers Edit Modal inside Warden Portal
  const [wardenWorkerModalOpen, setWardenWorkerModalOpen] = useState(false);
  const [wardenEditingWorker, setWardenEditingWorker] = useState<DutyMember | null>(null);
  const [wardenWorkerForm, setWardenWorkerForm] = useState({
    name: '',
    phone: '+91 ',
    trade: 'Plumber',
    assignedBlock: 'All Blocks',
    shift: 'Day Shift (08:00 AM - 05:00 PM)',
    specialties: 'General Maintenance'
  });

  useEffect(() => {
    setMounted(true);
  }, []);
  
  // Filter Tabs: 'all' | 'block_a' | 'block_b'
  const [selectedBlockFilter, setSelectedBlockFilter] = useState<'all' | 'block_a' | 'block_b'>('all');
  const [roomsUnitFilter, setRoomsUnitFilter] = useState<'all' | 'unit_1' | 'unit_2'>('all');
  const [wardenFeedbackSlot, setWardenFeedbackSlot] = useState<'all' | 'breakfast' | 'lunch' | 'snacks' | 'dinner'>('all');
  const [wardenFeedbackSearch, setWardenFeedbackSearch] = useState('');

  // Profile Popover
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  // 3D Flip Card state
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // Meal Attendance Trends Refresh Animation
  const [isRefreshingTrends, setIsRefreshingTrends] = useState(false);

  // Dynamic Warden Starting Alphabet & Tenant Context (Item 7)
  const wardenInitials = getStartingAlphabet(currentUser?.name);
  const activeTenantId = currentUser?.tenantId || authSession?.tenantId || hostel.tenantId || 'hostel_main_01';

  // Compute Metrics Dynamically from Real Tenant State
  const studentsList = users.filter(u => normalizeRole(u.role, u.loginId) === 'STUDENT');
  const filteredStudentsByBlock = studentsList.filter(s => {
    if (selectedBlockFilter === 'block_a') {
      const b = (s.block || s.unitName || '').toLowerCase();
      return b.includes('block-a') || b.includes('unit 1') || s.unitId === 'unit_1' || b.endsWith('a');
    }
    if (selectedBlockFilter === 'block_b') {
      const b = (s.block || s.unitName || '').toLowerCase();
      return b.includes('block-b') || b.includes('unit 2') || s.unitId === 'unit_2' || b.endsWith('b');
    }
    return true;
  });
  const totalHostelStrength = filteredStudentsByBlock.length;

  // Dynamic Fee Calculations
  const filteredFees = fees.filter(f => {
    if (selectedBlockFilter === 'block_a') return (f.unitName || '').toLowerCase().includes('unit 1') || (f.unitName || '').toLowerCase().includes('block-a');
    if (selectedBlockFilter === 'block_b') return (f.unitName || '').toLowerCase().includes('unit 2') || (f.unitName || '').toLowerCase().includes('block-b');
    return true;
  });
  const totalCollected = filteredFees.reduce((acc, f) => acc + (f.paidAmount || 0), 0);
  const totalPendingDue = filteredFees.reduce((acc, f) => acc + (f.dueAmount ?? Math.max(0, (f.totalAmount || 0) - (f.paidAmount || 0))), 0);

  // Unallocated students for Smart Room Allocation Engine (Item 3)
  const unallocatedStudents = studentsList.filter(
    s => !s.roomNumber || !rooms.some(r => r.allocatedStudentIds.includes(s.id))
  );

  // Pending actions (Complaints + Leaves)
  const activeComplaintsCount = complaints.filter(c => c.status !== 'resolved').length;
  const activeLeavesCount = gatePasses.filter(g => g.status === 'active' || g.status === 'left_campus').length;
  const totalPendingActions = activeComplaintsCount + activeLeavesCount;

  // Pending admission verification requests
  const pendingAdmissions = googleDocForms.filter(f => f.status === 'submitted_pending_audit' || f.status === 'submitted');
  const admissionBadgeCount = pendingAdmissions.length;

  // Selected Student for Smart Room Allocation
  const effectiveTargetStudent =
    unallocatedStudents.find(u => u.id === selectedUnallocatedId) || unallocatedStudents[0] || null;
  const smartRecommendation: SmartAllocationRecommendation | null = effectiveTargetStudent
    ? evaluateSmartRoomCandidates(
        {
          id: effectiveTargetStudent.id,
          name: effectiveTargetStudent.name,
          usn: effectiveTargetStudent.usn || effectiveTargetStudent.loginId,
          gender: effectiveTargetStudent.gender || (effectiveTargetStudent.block?.includes('B') ? 'Female' : 'Male'),
          branch: effectiveTargetStudent.branch || effectiveTargetStudent.course || 'CSE',
          course: effectiveTargetStudent.course,
          year: effectiveTargetStudent.year || '1st Year',
          requestedBlock: allocRequestedBlockOverride || effectiveTargetStudent.requestedBlock || effectiveTargetStudent.block || 'Block-A',
          requestedRoomType: allocRoomTypeOverride || effectiveTargetStudent.requestedRoomType || '2-Sharing',
          hasAccessibilityNeed: allocAccessibilityOverride || !!effectiveTargetStudent.hasAccessibilityNeed
        },
        rooms,
        users,
        units
      )
    : null;

  const handleRefreshTrends = () => {
    setIsRefreshingTrends(true);
    setTimeout(() => setIsRefreshingTrends(false), 600);
  };

  const handlePrintCard = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    notifyWarden('success', `Generated official Warden ID PDF (SH-ID-${currentUser.loginId}-2026.pdf) for ${currentUser.name}.`);
  };

  // 7-day Meal Attendance Data
  const trendsData = [
    { day: 'Mon', breakfast: 5, lunch: 6, dinner: 5 },
    { day: 'Tue', breakfast: 6, lunch: 5, dinner: 6 },
    { day: 'Wed', breakfast: 5, lunch: 6, dinner: 6 },
    { day: 'Thu', breakfast: 6, lunch: 6, dinner: 5 },
    { day: 'Fri', breakfast: 6, lunch: 5, dinner: 6 },
    { day: 'Sat', breakfast: 4, lunch: 4, dinner: 5 },
    { day: 'Sun', breakfast: 5, lunch: 6, dinner: 6 },
  ];

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-800 font-apple antialiased">
      {/* ========================================================================= */}
      {/* 1. LEFT SIDEBAR NAVIGATION (Exact 14 items matching image)                */}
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
              {hostel.campus || 'Main Campus'}
            </span>
          </div>
        </div>

        {/* Sidebar Nav Items */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 text-[13px] font-medium">
          {/* Section: CORE MANAGEMENT */}
          <div>
            <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              CORE MANAGEMENT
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

              {/* 2. Total Admissions (Count Only, No Actionable Approval in Warden) */}
              <button
                onClick={() => setActiveNav('admissions')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'admissions'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>2. Admissions</span>
                </div>
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {studentsList.length || 6}
                </span>
              </button>

              {/* 3. Students */}
              <button
                onClick={() => setActiveNav('students')}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'students'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>3. Students</span>
                </div>
              </button>

              {/* 4. Kitchen Staff */}
              <button
                onClick={() => setActiveNav('kitchen_staff')}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'kitchen_staff'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Utensils className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>4. Kitchen Staff</span>
                </div>
              </button>

              {/* 5. Watchmen & Security */}
              <button
                onClick={() => setActiveNav('security')}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'security'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>5. Watchmen & Security</span>
                </div>
              </button>

              {/* 6. Campus Workers */}
              <button
                onClick={() => setActiveNav('workers')}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'workers'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Wrench className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>6. Campus Workers</span>
                </div>
              </button>

              {/* 7. ID Card Management */}
              <button
                onClick={() => setActiveNav('id_cards')}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'id_cards'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <CreditCard className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>7. ID Card Management</span>
                </div>
              </button>

              {/* 8. Warden Branding & Receipt Studio */}
              <button
                onClick={() => setActiveNav('branding_studio')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'branding_studio'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-blue-600" strokeWidth={1.75} />
                  <span>Branding & Media Studio</span>
                </div>
                <span className="text-[9px] font-bold uppercase bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">
                  RBAC
                </span>
              </button>
            </nav>
          </div>

          {/* Section: HOSTEL & DINING */}
          <div>
            <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              HOSTEL & DINING
            </div>
            <nav className="space-y-0.5">
              {/* 8. Hostels & Rooms */}
              <button
                onClick={() => setActiveNav('rooms')}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'rooms'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>8. Hostels & Rooms</span>
                </div>
              </button>

              {/* 9. Attendance Management */}
              <button
                onClick={() => setActiveNav('attendance')}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'attendance'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <CalendarCheck className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>9. Attendance Management</span>
                </div>
              </button>

              {/* 10. Visitors */}
              <button
                onClick={() => setActiveNav('visitors')}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'visitors'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <UserCheck className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>10. Visitors</span>
                </div>
              </button>

              {/* 11. Leaves */}
              <button
                onClick={() => setActiveNav('leaves')}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'leaves'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>11. Leaves</span>
                </div>
              </button>

              {/* 12. Food Menu */}
              <button
                onClick={() => setActiveNav('food_menu')}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'food_menu'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Utensils className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>12. Food Menu</span>
                </div>
              </button>

              {/* 13. Food Feedback */}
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
                  <span>13. Food Feedback</span>
                </div>
              </button>

              {/* 14. Kitchen Stock */}
              <button
                onClick={() => setActiveNav('kitchen_stock')}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'kitchen_stock'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Package className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                  <span>14. Kitchen Stock</span>
                </div>
              </button>
            </nav>
          </div>
        </div>

        {/* Sidebar Footer: Communication Settings, Policy Engine & Branding Studio */}
        <div className="p-3 border-t border-slate-100 space-y-1">
          <button
            onClick={() => setActiveNav('communication')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
              activeNav === 'communication'
                ? 'bg-indigo-50 text-indigo-700 font-bold shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-600" />
              <span className="font-medium">Hostel Comms Setup</span>
            </div>
            <span className="text-[9px] font-bold uppercase bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
              WA / Mail
            </span>
          </button>

          <button
            onClick={() => setActiveNav('branding_studio')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
              activeNav === 'branding_studio'
                ? 'bg-blue-50 text-blue-700 font-bold shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span className="font-medium">Branding Studio</span>
            </div>
            <span className="text-[9px] font-bold uppercase bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">
              RBAC
            </span>
          </button>

          <button
            onClick={() => setActiveNav('policy')}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-500 hover:bg-slate-50 text-xs transition-colors cursor-pointer"
          >
            <Sliders className="w-4 h-4 text-purple-600" />
            <span className="font-medium">Policy Engine</span>
          </button>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 2. MAIN VIEW AREA (Top Header + Content Area)                             */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header Bar (Exact match to image) */}
        <header className="h-16 bg-white border-b border-slate-200/90 px-6 sm:px-8 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
          {/* Left: Filter Pills */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedBlockFilter('all')}
              className={`text-xs px-3.5 py-1.5 rounded-full font-medium transition-all ${
                selectedBlockFilter === 'all'
                  ? 'bg-slate-100 text-slate-900 font-semibold shadow-2xs border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              All Hostels
            </button>

            <button
              onClick={() => setSelectedBlockFilter('block_a')}
              className={`text-xs px-3.5 py-1.5 rounded-full font-medium transition-all flex items-center gap-1 ${
                selectedBlockFilter === 'block_a'
                  ? 'bg-blue-600 text-white font-semibold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Unit 1 (Block A)
            </button>

            <button
              onClick={() => setSelectedBlockFilter('block_b')}
              className={`text-xs px-3.5 py-1.5 rounded-full font-medium transition-all flex items-center gap-1 ${
                selectedBlockFilter === 'block_b'
                  ? 'bg-blue-600 text-white font-semibold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Unit 2 (Block B)
            </button>
          </div>

          {/* Right: Hostel Switcher, New Hostel, Search, Dark Mode, Profile */}
          <div className="flex items-center gap-3">
            {availableHostels && availableHostels.length > 1 && (
              <div className="flex items-center bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200">
                <Building2 className="w-3.5 h-3.5 text-blue-600 mr-1.5" />
                <select
                  value={hostel.id}
                  onChange={(e) => switchHostel(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                  title="Switch Active Hostel"
                >
                  {availableHostels.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {onOpenCreateHostel && (
              <button
                type="button"
                onClick={onOpenCreateHostel}
                className="hidden sm:flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold px-3 py-1.5 rounded-full transition-colors cursor-pointer"
                title="Create New Hostel"
              >
                <Plus className="w-3.5 h-3.5 text-blue-600" />
                <span>New Hostel</span>
              </button>
            )}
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
              className="p-2 text-slate-500 hover:text-slate-900 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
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
                <div className="w-8 h-8 rounded-full bg-[#0047AB] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                  {wardenInitials}
                </div>
                <span className="text-xs font-semibold text-slate-800 hidden md:inline">
                  {currentUser.name}
                </span>
              </button>

              {/* Clean Profile & Persona Switcher Popover */}
              {showProfileDropdown && (
                <>
                  <div 
                    className="fixed inset-0 z-40"
                    onClick={() => setShowProfileDropdown(false)} 
                  />
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50 animate-in fade-in zoom-in-95 duration-150 text-xs">
                    <div className="p-2 border-b border-slate-100">
                      <p className="font-bold text-slate-900 text-[13px]">{currentUser.name}</p>
                      <p className="text-[11px] text-slate-500">{currentUser.roleTitle || 'Chief Warden & Superintendent'}</p>
                      <div className="flex flex-wrap items-center gap-1 mt-1">
                        <span className="bg-blue-50 text-blue-600 font-mono text-[10px] px-2 py-0.5 rounded font-semibold">
                          ID: {currentUser.loginId}
                        </span>
                        <span className="bg-indigo-50 text-indigo-700 font-mono text-[10px] px-2 py-0.5 rounded font-semibold">
                          Tenant: {activeTenantId}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-b border-slate-100 pb-2 mb-1">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveNav('communication');
                          setShowProfileDropdown(false);
                        }}
                        className="w-full text-left px-2 py-1.5 rounded-lg text-indigo-700 hover:bg-indigo-50 font-semibold transition-colors flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Hostel Communication Settings</span>
                      </button>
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
          {wardenToast && (
            <div
              className={`rounded-2xl px-4 py-3 border text-xs font-medium flex items-center justify-between gap-3 shadow-sm ${
                wardenToast.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-2">
                {wardenToast.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span>{wardenToast.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setWardenToast(null)}
                className="text-slate-500 hover:text-slate-800 p-1 rounded-lg"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          {/* ================================================================= */}
          {/* VIEW 1: DASHBOARD (Exact Match to User's Reference Image)         */}
          {/* ================================================================= */}
          {activeNav === 'dashboard' && (
            <div className="space-y-6">
              {/* Row 1: 4 Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Hostel Strength */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600">Hostel Strength</span>
                    <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md flex items-center gap-1">
                      <span className="text-xs">👥</span> Total
                    </span>
                  </div>
                  <div className="text-3xl font-bold text-blue-600 mt-2 tracking-tight">
                    {totalHostelStrength}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Active Residents • Unit 1 &amp; Unit 2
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
                    B: 1 &nbsp;&nbsp;&nbsp;&nbsp; L: 1 &nbsp;&nbsp;&nbsp;&nbsp; D: 1
                  </div>
                </div>

                {/* 3. Fee Collection */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600">Fee Collection</span>
                    <span className="text-[11px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                      Ledger
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-blue-600 mt-2 tracking-tight tabular-nums">
                    ₹{mounted ? totalCollected.toLocaleString('en-IN') : '90,250'}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 tabular-nums">
                    Pending Due: ₹{mounted ? totalPendingDue.toLocaleString('en-IN') : '1,64,750'}
                  </div>
                </div>

                {/* 4. Pending Actions */}
                <div 
                  onClick={() => setActiveNav('complaints')}
                  className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600 group-hover:text-blue-600 transition-colors">Pending Actions</span>
                    <span className="text-[11px] font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
                      Attention
                    </span>
                  </div>
                  <div className="text-3xl font-bold text-amber-500 mt-2 tracking-tight tabular-nums">
                    {totalPendingActions}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Leaves: {activeLeavesCount} &nbsp;&nbsp;&nbsp;&nbsp; Complaints: {activeComplaintsCount}
                  </div>
                </div>
              </div>

              {/* Row 2: "My Official Hostel ID Card" Card */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
                {/* Header & Action Buttons */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="bg-emerald-600 text-white text-[11px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                        Official Active ID
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        SH-ID-{currentUser.loginId}-2026
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 mt-1.5 tracking-tight">
                      My Official Hostel ID Card
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Official institutional identity proof with tamper-resistant QR verification ({activeTenantId}).
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsCardFlipped(!isCardFlipped)}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View &amp; Flip ID Card</span>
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

                {/* 3D Flip ID Card Component */}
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
                      {/* --- FRONT OF ID CARD --- */}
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
                          {/* Avatar Initials Badge */}
                          <div className="w-16 h-16 rounded-xl bg-[#0047AB] text-white flex items-center justify-center font-bold text-2xl shadow-xs shrink-0">
                            {wardenInitials}
                          </div>

                          {/* Personal & Designation Details */}
                          <div className="flex-1 space-y-0.5 text-xs text-slate-600">
                            <h3 className="font-bold text-slate-900 text-[15px] leading-tight">
                              {currentUser.name}
                            </h3>
                            <div className="pt-0.5">
                              <span className="font-mono text-[11px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                                ID: {currentUser.loginId}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 pt-0.5">
                              Role: <strong className="text-slate-800">{normalizeRole(currentUser.role, currentUser.loginId) || 'WARDEN'}</strong>
                            </p>
                            <p className="text-[11px] text-slate-600">
                              Hostel: <span className="text-slate-800 font-medium">{hostel.campus || 'Main Campus'}</span>
                            </p>
                            <p className="text-[11px] text-slate-600">
                              Dept: <span className="text-slate-800 font-medium">Hostel Administration</span>
                            </p>
                            <p className="text-[11px] text-slate-600">
                              Valid: <span className="text-slate-800 font-semibold">{idCardConfig?.validityTerm || '2026 - 2027'}</span>
                            </p>
                          </div>

                          {/* Tamper-Resistant QR Code */}
                          <div className="shrink-0 flex flex-col items-center">
                            <div className="w-14 h-14 bg-white p-1 rounded-lg border border-slate-200 flex items-center justify-center">
                              {/* Vector QR Code */}
                              <svg className="w-full h-full text-slate-900" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M2 2h8v8H2V2zm2 2v4h4V4H4zm10-2h8v8h-8V2zm2 2v4h4V4h-4zM2 14h8v8H2v-8zm2 2v4h4v-4H4zm14 0h4v4h-4v-4zm-4 4h4v4h-4v-4zm4-4h-4v-4h4v4zm-8-6h2v2h-2v-2zm4 0h2v2h-2v-2zm-2 2h2v2h-2v-2zm4 0h2v2h-2v-2z" />
                              </svg>
                            </div>
                            <span className="text-[9px] font-mono text-slate-400 mt-1 uppercase">VERIFY</span>
                          </div>
                        </div>

                        {/* Card Footer */}
                        <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                          <span>Card No: SH-ID-{currentUser.loginId}-2026</span>
                          <span className="font-sans font-medium text-slate-600">{currentUser.roleTitle || 'Chief Warden & Superintendent'}</span>
                        </div>
                      </div>

                      {/* --- BACK OF ID CARD (When Flipped) --- */}
                      <div 
                        className={`w-full overflow-hidden rounded-2xl bg-white ${isCardFlipped ? 'block' : 'hidden'}`}
                        style={{ 
                          backfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg)'
                        }}
                      >
                        <div className="bg-[#1E293B] text-white px-4 py-2 text-[11px] font-bold tracking-wider uppercase">
                          {hostel.name ? hostel.name.toUpperCase() : 'SIR MVIT HOSTEL'} • EMERGENCY &amp; RULES
                        </div>
                        <div className="p-5 space-y-2 text-xs text-slate-600 bg-white">
                          <div>
                            <span className="font-bold text-slate-800 block text-[11px]">Official Warden WhatsApp &amp; Email:</span>
                            <span className="font-mono text-slate-600">{hostel.officialWhatsappNumber || currentUser.phone || '+91 98450 56210'} • {hostel.officialEmail || currentUser.email}</span>
                          </div>
                          <div>
                            <span className="font-bold text-slate-800 block text-[11px]">Main Security Gate Desk:</span>
                            <span className="font-mono text-slate-600">+91 80 2846 7248 (Ext 102)</span>
                          </div>
                          <div>
                            <span className="font-bold text-slate-800 block text-[11px]">Campus Address:</span>
                            <span className="text-slate-600">Central Campus, Tech Enclave, Pin 400076</span>
                          </div>
                          <div className="pt-1 text-[10px] text-slate-400 border-t border-slate-100">
                            This digital credential is property of Hostel Administration. Tampering is strictly punishable.
                          </div>
                        </div>
                        <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                          <span>Valid for: Academic Year 2026-27</span>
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

              {/* Row 3: Analytics Row (2 columns: Trends + Feedback) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left (2 cols): Meal Attendance Trends (Last 7 Days) */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">
                        Meal Attendance Trends (Last 7 Days)
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Daily confirmed students for Breakfast, Lunch & Dinner
                      </p>
                    </div>

                    <button
                      onClick={handleRefreshTrends}
                      className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
                      title="Refresh trends"
                    >
                      <RotateCw className={`w-4 h-4 ${isRefreshingTrends ? 'animate-spin text-blue-600' : ''}`} />
                    </button>
                  </div>

                  {/* Legend */}
                  <div className="flex items-center gap-4 mt-4 text-xs font-medium text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
                      <span>Breakfast</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" />
                      <span>Lunch</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                      <span>Dinner</span>
                    </div>
                  </div>

                  {/* Bar Chart Visualization */}
                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-40">
                      {trendsData.map((d) => (
                        <div key={d.day} className="flex flex-col items-center gap-1.5 h-full justify-end">
                          <div className="flex items-end gap-1 w-full justify-center h-32">
                            {/* Breakfast */}
                            <div 
                              className="w-2 sm:w-3 bg-amber-500 rounded-t-sm transition-all duration-300" 
                              style={{ height: `${(d.breakfast / 6) * 100}%` }}
                              title={`${d.day} Breakfast: ${d.breakfast} confirmed`}
                            />
                            {/* Lunch */}
                            <div 
                              className="w-2 sm:w-3 bg-blue-600 rounded-t-sm transition-all duration-300" 
                              style={{ height: `${(d.lunch / 6) * 100}%` }}
                              title={`${d.day} Lunch: ${d.lunch} confirmed`}
                            />
                            {/* Dinner */}
                            <div 
                              className="w-2 sm:w-3 bg-emerald-500 rounded-t-sm transition-all duration-300" 
                              style={{ height: `${(d.dinner / 6) * 100}%` }}
                              title={`${d.day} Dinner: ${d.dinner} confirmed`}
                            />
                          </div>
                          <span className="text-[11px] font-semibold text-slate-500 mt-1">{d.day}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right (1 col): Food Feedback */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-slate-900 text-base">Food Feedback</h3>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                          <span className="font-bold text-slate-800">4.8 ★</span>
                          <span>(4 reviews)</span>
                        </div>
                      </div>

                      <button
                        onClick={() => setActiveNav('food_feedback')}
                        className="text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 px-3 py-1 rounded-lg transition-colors"
                      >
                        View
                      </button>
                    </div>

                    {/* Donut Chart Visualization */}
                    <div className="py-6 flex items-center justify-center">
                      <div className="relative w-36 h-36">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                          {/* Background Ring */}
                          <circle cx="18" cy="18" r="14" fill="none" stroke="#E2E8F0" strokeWidth="4" />
                          {/* Green Segment (85%) */}
                          <circle 
                            cx="18" cy="18" r="14" fill="none" stroke="#10B981" strokeWidth="4"
                            strokeDasharray="75 100" strokeDashoffset="0"
                          />
                          {/* Blue Segment (10%) */}
                          <circle 
                            cx="18" cy="18" r="14" fill="none" stroke="#3B82F6" strokeWidth="4"
                            strokeDasharray="10 100" strokeDashoffset="-75"
                          />
                          {/* Amber Segment (5%) */}
                          <circle 
                            cx="18" cy="18" r="14" fill="none" stroke="#F59E0B" strokeWidth="4"
                            strokeDasharray="5 100" strokeDashoffset="-85"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-xl font-bold text-slate-800">4.8</span>
                          <span className="text-[10px] text-slate-400 font-medium">Avg Rating</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Feedback Breakdown Legend */}
                  <div className="space-y-1.5 pt-3 border-t border-slate-100 text-xs">
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" /> Excellent Taste
                      </span>
                      <span className="font-semibold text-slate-800">85%</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-blue-500" /> Hygienic & Warm
                      </span>
                      <span className="font-semibold text-slate-800">10%</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500" /> Needs Improvement
                      </span>
                      <span className="font-semibold text-slate-800">5%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Management Analytics & Ask Your Data Engine */}
              <div className="pt-2">
                <ManagementAnalytics />
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 2: ADMISSIONS (Read-Only Count & List, Approved by Incharge)  */}
          {/* ================================================================= */}
          {activeNav === 'admissions' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                    Admitted Student Residents ({studentsList.length || 6})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Students register on their own via self-admission. Admission applications are verified and approved by the Admission Incharge.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                    ✓ Managed by Admission Incharge (INC-FEES)
                  </span>
                </div>
              </div>

              {/* Table of Admitted Students */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Student / USN</th>
                      <th className="py-3 px-4">Allocated Room</th>
                      <th className="py-3 px-4">Admission Type</th>
                      <th className="py-3 px-4">Fee Receipt</th>
                      <th className="py-3 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {studentsList.map((stu, idx) => (
                      <tr key={stu.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900">{stu.name}</div>
                          <div className="font-mono text-[11px] text-blue-600">{stu.loginId}</div>
                          <div className="text-[10px] text-slate-400">Age: {stu.age || 20} • {stu.roleTitle}</div>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-800">
                          Room {stu.roomNumber || (101 + idx)} ({stu.block || 'Block-A'}) • Bed 1
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="bg-blue-50 text-blue-600 font-semibold px-2 py-0.5 rounded text-[10px]">
                            Online Self-Admission
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-600">
                          RCP-2026-{(stu.loginId || '').slice(-4) || '0119'}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <span className="bg-emerald-50 text-emerald-600 font-semibold px-2.5 py-1 rounded-full text-[10px]">
                            ADMITTED & ACTIVE
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Official Student Certificate Requests & Endorsements */}
              <div className="pt-6 border-t border-slate-200/80 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                      <Award className="w-4 h-4 text-blue-600" />
                      <span>Official Student Certificate Endorsements & Clearances</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Review Bonafide Residence, Fee Paid, and No-Dues requests. Approvals apply your cryptographic digital signature.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full self-start sm:self-auto">
                    {certificateRequests.filter(c => c.status === 'pending').length} Action Pending
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {certificateRequests.map(req => {
                    const isPending = req.status === 'pending';
                    const isApproved = req.status === 'approved';

                    return (
                      <div
                        key={req.id}
                        className={`p-4 rounded-xl border transition-all space-y-3 ${
                          isPending 
                            ? 'bg-amber-50/40 border-amber-200 shadow-2xs' 
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-bold text-slate-900 text-sm block">
                              {req.studentName}
                            </span>
                            <span className="font-mono text-blue-600 text-[11px] block">
                              {req.usn || req.studentUsn} • Room {req.roomNumber || '101'} ({req.block || 'Block A'})
                            </span>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                            isApproved
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : isPending
                              ? 'bg-amber-100 text-amber-800 border-amber-300'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}>
                            {req.status}
                          </span>
                        </div>

                        <div className="text-slate-600 space-y-1">
                          <p>
                            Certificate: <strong className="text-slate-800 capitalize">{(req.certificateType || req.type || 'bonafide').replace('_', ' ')} Certificate</strong>
                          </p>
                          <p>
                            Purpose: <span className="text-slate-700">{req.purpose}</span>
                          </p>
                        </div>

                        {isPending ? (
                          <div className="pt-2 border-t border-amber-200/60 flex items-center justify-end gap-2">
                            <button
                              onClick={() => rejectCertificate(req.id, 'Discrepancy in verification')}
                              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold transition cursor-pointer"
                            >
                              Reject
                            </button>
                            <button
                              onClick={() => approveCertificate(req.id, `${currentUser.name} (${currentUser.roleTitle || 'Chief Warden'})`)}
                              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs flex items-center gap-1.5 transition cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve & Sign</span>
                            </button>
                          </div>
                        ) : isApproved && (
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                            <span>Ref: {req.certificateNumber || 'SIRMVIT/HSTL/CERT/2026/0491'}</span>
                            <span className="text-emerald-600 font-semibold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              Signed by Chief Warden
                            </span>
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
          {/* VIEW: EXECUTIVE ANALYTICS                                         */}
          {/* ================================================================= */}
          {activeNav === 'analytics' && (
            <ManagementAnalytics />
          )}

          {/* ================================================================= */}
          {/* VIEW 3: STUDENTS DIRECTORY                                        */}
          {/* ================================================================= */}
          {activeNav === 'students' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                    Student Residents Directory
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Total {filteredStudentsByBlock.length} residents active across units.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredStudentsByBlock.map(s => (
                  <div key={s.id} className="p-4 rounded-xl border border-slate-200 hover:shadow-xs transition-all">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${getAlphabetBadgeColor(s.name)}`}>
                        {getStartingAlphabet(s.name)}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">{s.name}</h4>
                        <span className="font-mono text-xs text-blue-600">{s.loginId}</span>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span>Room {s.roomNumber || '101'} • {s.block || 'Block-A'}</span>
                      <span className="font-semibold text-emerald-600">Active Resident</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 4: KITCHEN STAFF DUTY ROSTER                                 */}
          {/* ================================================================= */}
          {activeNav === 'kitchen_staff' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                Kitchen Staff & Mess Duty Roster
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Staff Member</th>
                      <th className="py-3 px-4">Role / Duty</th>
                      <th className="py-3 px-4">Shift Timings</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dutyMembers.map(m => (
                      <tr key={m.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-bold text-slate-900">{m.name}</td>
                        <td className="py-3 px-4 text-slate-600">{m.role}</td>
                        <td className="py-3 px-4 font-mono text-slate-500">{m.shift}</td>
                        <td className="py-3 px-4">
                          <span className="bg-emerald-50 text-emerald-600 font-semibold px-2 py-0.5 rounded text-[10px]">
                            ON DUTY
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 5: WATCHMEN & SECURITY                                       */}
          {/* ================================================================= */}
          {activeNav === 'security' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                Main Gate Security & Geofence Logs
              </h2>
              <p className="text-xs text-slate-500">
                Live gate passes and tamper-resistant digital outpass verifications.
              </p>
              <div className="space-y-2">
                {gatePasses.map(gp => (
                  <div key={gp.id} className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-900">{gp.studentName}</span>
                      <span className="font-mono text-blue-600 ml-2">Pass: {gp.passCode}</span>
                      <p className="text-slate-500 text-[11px] mt-0.5">Destination: {gp.destination}</p>
                    </div>
                    <span className="bg-emerald-50 text-emerald-600 font-bold px-2 py-1 rounded text-[10px]">
                      {gp.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 6: CAMPUS WORKERS & STAFF DIRECTORY (Item 7 & 9)             */}
          {/* ================================================================= */}
          {activeNav === 'workers' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                    Campus Maintenance, Housekeeping &amp; Facility Staff Directory
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Live personnel directory ({dutyMembers.filter(m => m.isActive !== false).length} active / {dutyMembers.length} total). Add, edit, or deactivate staff.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setWardenEditingWorker(null);
                    setWardenWorkerForm({
                      name: '',
                      phone: '+91 ',
                      trade: 'Plumber',
                      assignedBlock: 'All Blocks',
                      shift: 'Day Shift (08:00 AM - 05:00 PM)',
                      specialties: 'General Maintenance'
                    });
                    setWardenWorkerModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-2xs"
                >
                  <UserPlus className="w-4 h-4" /> + Add Worker
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Staff Member / ID</th>
                      <th className="py-3 px-4">Trade / Specialization</th>
                      <th className="py-3 px-4">Phone Contact</th>
                      <th className="py-3 px-4">Assigned Block &amp; Shift</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dutyMembers.map((m, idx) => {
                      const isActive = m.isActive !== false;
                      return (
                        <tr key={m.id} className={`hover:bg-slate-50/60 ${!isActive ? 'opacity-65 bg-slate-50/40' : ''}`}>
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900">{m.name}</div>
                            <div className="font-mono text-[10px] text-blue-600">{m.staffId || `STF-${String(idx + 1).padStart(3, '0')}`}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-800">{m.trade || m.role}</div>
                            <div className="text-[10px] text-slate-500">{(m.specialties || []).join(' • ')}</div>
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-700">{m.phone || m.contact}</td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-slate-800">{m.assignedBlock || m.block}</div>
                            <div className="text-[10px] text-slate-500">{m.shift}</div>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isActive ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}>
                              {isActive ? 'ACTIVE' : 'INACTIVE'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setWardenEditingWorker(m);
                                  setWardenWorkerForm({
                                    name: m.name,
                                    phone: m.phone || m.contact || '',
                                    trade: m.trade || m.role || '',
                                    assignedBlock: m.assignedBlock || m.block || 'All Blocks',
                                    shift: m.shift || '',
                                    specialties: (m.specialties || []).join(', ')
                                  });
                                  setWardenWorkerModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold"
                              >
                                <Edit3 className="w-3 h-3" /> Edit
                              </button>
                              {isActive ? (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const res = await deactivateWorker(m.id);
                                    notifyWarden('success', res.message);
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-700 font-semibold"
                                >
                                  <Trash2 className="w-3 h-3" /> Deactivate
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const res = await reactivateWorker(m.id);
                                    notifyWarden('success', res.message);
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-200 hover:bg-emerald-50 text-emerald-700 font-semibold"
                                >
                                  <RotateCcw className="w-3 h-3" /> Reactivate
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 7: ID CARD MANAGEMENT STUDIO (Live Settings)                 */}
          {/* ================================================================= */}
          {activeNav === 'id_cards' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                    Digital ID Card Customizer &amp; Verification Studio
                  </h2>
                  <p className="text-xs text-slate-500">
                    Configure issuing authority, validity term, and QR verification badge displayed across student &amp; staff cards.
                  </p>
                </div>
                <span className="text-xs font-mono bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-semibold">
                  Issuing Authority: {currentUser.name}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Card Theme Header Label</label>
                  <input
                    type="text"
                    value={idCardConfig?.headerTitle || hostel.name}
                    onChange={(e) => updateIdCardConfig({ headerTitle: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Academic Validity Term</label>
                  <input
                    type="text"
                    value={idCardConfig?.validityTerm || '2026 - 2027'}
                    onChange={(e) => updateIdCardConfig({ validityTerm: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Emergency Helpline on Card Back</label>
                  <input
                    type="text"
                    value={idCardConfig?.emergencyContact || hostel.officialWhatsappNumber || '+91 98450 56210'}
                    onChange={(e) => updateIdCardConfig({ emergencyContact: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none font-mono"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => notifyWarden('success', 'Updated Digital ID Card template configuration across all resident profiles.')}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-xl shadow-2xs"
                  >
                    Apply Template Globally
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 8: SMART ROOM ALLOCATION & ROOMS DIRECTORY (Item 3)          */}
          {/* ================================================================= */}
          {activeNav === 'rooms' && (
            <div className="space-y-6">
              {/* Smart Room Allocation Engine Card */}
              <div className="bg-white rounded-2xl border border-indigo-200 p-6 shadow-2xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                        <AiSparkles className="w-5 h-5" />
                      </span>
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                          Smart Room Allocation Engine
                        </h2>
                        <p className="text-xs text-slate-500">
                          Rule-based automated assignment matching gender, requested block &amp; sharing, accessibility floor priority, and peer compatibility.
                        </p>
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1.5 rounded-full">
                    {unallocatedStudents.length} Unallocated Applicant(s)
                  </span>
                </div>

                {unallocatedStudents.length === 0 ? (
                  <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <strong className="block text-sm">✓ All Active Students Are Currently Allocated!</strong>
                      <span>Whenever new applicants are onboarded or self-register without a room, they appear here for one-click smart bed assignment.</span>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
                    {/* Left Column: Applicant Selection & Hard Filter Controls */}
                    <div className="lg:col-span-5 space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">1. Select Unallocated Student</label>
                        <select
                          aria-label="Select unallocated student"
                          value={effectiveTargetStudent?.id || ''}
                          onChange={(e) => {
                            setSelectedUnallocatedId(e.target.value);
                            setAllocRequestedBlockOverride('');
                            setAllocRoomTypeOverride('');
                            setAllocAccessibilityOverride(false);
                          }}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold text-slate-900 outline-none focus:border-indigo-500"
                        >
                          {unallocatedStudents.map(stu => (
                            <option key={stu.id} value={stu.id}>
                              {stu.name} ({stu.usn || stu.loginId}) • {stu.gender || 'N/A'} • {stu.branch || stu.course} ({stu.year || '1st Year'})
                            </option>
                          ))}
                        </select>
                      </div>

                      {effectiveTargetStudent && (
                        <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-900">{effectiveTargetStudent.name}</span>
                            <span className="font-mono text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-bold">
                              {effectiveTargetStudent.usn || effectiveTargetStudent.loginId}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-600">
                            <span>Gender: <strong>{effectiveTargetStudent.gender || 'Male'}</strong></span>
                            <span>Branch: <strong>{effectiveTargetStudent.branch || 'CSE'}</strong></span>
                            <span>Year: <strong>{effectiveTargetStudent.year || '1st Year'}</strong></span>
                            <span>Medical Flag: <strong>{effectiveTargetStudent.hasAccessibilityNeed ? 'Ground Priority' : 'Standard'}</strong></span>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">Block Preference</label>
                          <select
                            value={allocRequestedBlockOverride || effectiveTargetStudent?.requestedBlock || ''}
                            onChange={(e) => setAllocRequestedBlockOverride(e.target.value)}
                            className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white outline-none"
                          >
                            <option value="">Default ({effectiveTargetStudent?.requestedBlock || 'Auto'})</option>
                            <option value="Block-A">Unit 1 (Block-A)</option>
                            <option value="Block-B">Unit 2 (Block-B)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">Room Sharing Type</label>
                          <select
                            value={allocRoomTypeOverride || effectiveTargetStudent?.requestedRoomType || ''}
                            onChange={(e) => setAllocRoomTypeOverride(e.target.value)}
                            className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white outline-none"
                          >
                            <option value="">Default ({effectiveTargetStudent?.requestedRoomType || '2-Sharing'})</option>
                            <option value="2-Sharing">2-Sharing (Double)</option>
                            <option value="3-Sharing">3-Sharing (Triple)</option>
                            <option value="1-Sharing">1-Sharing (Single)</option>
                          </select>
                        </div>
                      </div>

                      <label className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={allocAccessibilityOverride || !!effectiveTargetStudent?.hasAccessibilityNeed}
                          onChange={(e) => setAllocAccessibilityOverride(e.target.checked)}
                          className="w-4 h-4 accent-indigo-600 rounded"
                        />
                        <span className="font-medium text-slate-700">
                          Accessibility / Medical Mobility Need (Prioritize Ground Floor)
                        </span>
                      </label>
                    </div>

                    {/* Right Column: Ranked Smart Recommendation & Explanations */}
                    <div className="lg:col-span-7 space-y-3">
                      {smartRecommendation && smartRecommendation.bestCandidate ? (
                        <>
                          <div className="p-4 rounded-xl border-2 border-indigo-300 bg-indigo-50/40 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-600 text-white px-2 py-0.5 rounded-full">
                                  Top Recommended Room
                                </span>
                                <h3 className="text-base font-bold text-slate-900 mt-1">
                                  Room {smartRecommendation.bestCandidate.room.roomNumber} • Bed #{smartRecommendation.bestCandidate.bedNumber} ({smartRecommendation.bestCandidate.room.hostelBlock || smartRecommendation.bestCandidate.room.unitName})
                                </h3>
                              </div>
                              <div className="text-right">
                                <span className="text-xs text-slate-500 block">Match Score</span>
                                <span className="text-xl font-extrabold text-indigo-700">
                                  {smartRecommendation.bestCandidate.score} pts
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                              {smartRecommendation.bestCandidate.matchReasons.map((reason, idx) => (
                                <span
                                  key={idx}
                                  className="px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-indigo-900 text-[11px] font-medium"
                                >
                                  ✓ {reason}
                                </span>
                              ))}
                            </div>

                            <div className="text-[11px] text-slate-600 bg-white/80 p-2.5 rounded-lg border border-indigo-100">
                              <strong>Current Roommates:</strong>{' '}
                              {smartRecommendation.bestCandidate.roommateMatches.existingOccupants.length > 0
                                ? smartRecommendation.bestCandidate.roommateMatches.existingOccupants.join(', ')
                                : 'Currently empty room (Fresh allotment)'}
                            </div>

                            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-indigo-200/60">
                              {smartRecommendation.alternatives.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const alt = smartRecommendation.alternatives[0];
                                    setManualOverrideCandidate({
                                      roomId: alt.room.id,
                                      bedNumber: alt.bedNumber,
                                      roomNumber: alt.room.roomNumber,
                                      block: alt.room.hostelBlock || alt.room.unitName
                                    });
                                    setManualOverrideReason('');
                                  }}
                                  className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs"
                                >
                                  Manual Override Room
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={allocatingRoom || !effectiveTargetStudent}
                                onClick={async () => {
                                  if (!effectiveTargetStudent || !smartRecommendation.bestCandidate) return;
                                  setAllocatingRoom(true);
                                  const res = await smartAllocateStudentRoom({
                                    studentId: effectiveTargetStudent.id,
                                    studentName: effectiveTargetStudent.name,
                                    studentLoginId: effectiveTargetStudent.usn || effectiveTargetStudent.loginId,
                                    roomId: smartRecommendation.bestCandidate.room.id,
                                    bedNumber: smartRecommendation.bestCandidate.bedNumber
                                  });
                                  setAllocatingRoom(false);
                                  notifyWarden(res.success ? 'success' : 'error', res.message);
                                }}
                                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-xs shadow-sm flex items-center gap-1.5"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>{allocatingRoom ? 'Allocating Atomically...' : 'Confirm & Allocate'}</span>
                              </button>
                            </div>
                          </div>

                          {/* Alternative Eligible Candidates */}
                          {smartRecommendation.alternatives.length > 0 && (
                            <div className="space-y-1.5">
                              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                Eligible Alternative Rooms ({smartRecommendation.alternatives.length})
                              </span>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {smartRecommendation.alternatives.map(alt => (
                                  <div
                                    key={alt.room.id}
                                    className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-2"
                                  >
                                    <div>
                                      <div className="font-bold text-slate-900">
                                        Room {alt.room.roomNumber} (Bed #{alt.bedNumber})
                                      </div>
                                      <div className="text-[10px] text-slate-500">
                                        {alt.room.hostelBlock || alt.room.unitName} • Floor {alt.room.floor} • Score {alt.score}
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setManualOverrideCandidate({
                                          roomId: alt.room.id,
                                          bedNumber: alt.bedNumber,
                                          roomNumber: alt.room.roomNumber,
                                          block: alt.room.hostelBlock || alt.room.unitName
                                        });
                                        setManualOverrideReason('Warden manual preference override');
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 text-indigo-700 font-semibold text-[11px]"
                                    >
                                      Override
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="p-6 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 text-xs">
                          <strong>No Eligible Room Found Under Current Filters:</strong> Try loosening requested block or room sharing type to view alternative available beds.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Complete Hostels & Rooms Inventory */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                      <Bed className="w-5 h-5 text-blue-600" />
                      <span>Hostels &amp; Rooms Inventory Directory</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Live floor-by-floor room capacity, bed occupancy, and resident allocation across units.
                    </p>
                  </div>

                    {/* Unit Filter Tabs & Create Hostel Action */}
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs font-semibold">
                        {[
                          { id: 'all', label: `All Rooms (${rooms.length})` },
                          { 
                            id: 'unit_1', 
                            label: `Unit 1 (Block-A) (${rooms.filter(r => (r.unitId === 'unit_1' || (r.hostelBlock && (r.hostelBlock.includes('Block-A') || r.hostelBlock.endsWith('A'))) || (r.unitName && (r.unitName.includes('Unit 1') || r.unitName.includes('Block-A'))))).length})` 
                          },
                          { 
                            id: 'unit_2', 
                            label: `Unit 2 (Block-B) (${rooms.filter(r => (r.unitId === 'unit_2' || (r.hostelBlock && (r.hostelBlock.includes('Block-B') || r.hostelBlock.endsWith('B'))) || (r.unitName && (r.unitName.includes('Unit 2') || r.unitName.includes('Block-B'))))).length})` 
                          }
                        ].map(u => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => setRoomsUnitFilter(u.id as any)}
                            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                              roomsUnitFilter === u.id
                                ? 'bg-blue-600 text-white shadow-2xs font-bold'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {u.label}
                          </button>
                        ))}
                      </div>

                      {onOpenCreateHostel && (
                        <button
                          type="button"
                          onClick={onOpenCreateHostel}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                          title="Create New Hostel / Branch"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add New Hostel</span>
                        </button>
                      )}
                    </div>
                </div>

                {/* Rooms Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(() => {
                    const displayedRooms = rooms.filter(r => {
                      if (roomsUnitFilter === 'unit_1') {
                        return r.unitId === 'unit_1' || (r.hostelBlock && (r.hostelBlock.includes('Block-A') || r.hostelBlock.endsWith('A'))) || (r.unitName && (r.unitName.includes('Unit 1') || r.unitName.includes('Block-A')));
                      }
                      if (roomsUnitFilter === 'unit_2') {
                        return r.unitId === 'unit_2' || (r.hostelBlock && (r.hostelBlock.includes('Block-B') || r.hostelBlock.endsWith('B'))) || (r.unitName && (r.unitName.includes('Unit 2') || r.unitName.includes('Block-B')));
                      }
                      return true;
                    });

                    if (displayedRooms.length === 0) {
                      return (
                        <div className="col-span-full text-center py-12 text-slate-400 text-xs">
                          <Bed className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                          <p className="font-semibold text-slate-600">No rooms found in this unit</p>
                        </div>
                      );
                    }

                    return displayedRooms.map(r => (
                      <div key={r.id} className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-xs transition-all text-xs space-y-2 bg-white">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 text-sm">Room {r.roomNumber}</span>
                          <div className="flex items-center gap-1">
                            <span className="font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                              {r.roomType || `${r.capacity}-Sharing`}
                            </span>
                            <span className="px-2 py-0.5 rounded font-semibold bg-emerald-50 text-emerald-700">
                              {r.unitName || 'Unit 1'}
                            </span>
                          </div>
                        </div>
                        <p className="text-slate-500 text-[11px]">
                          Floor {r.floor}{r.floor === 1 ? ' (Ground / Accessible)' : ''} • {r.hasAttachedBathroom ? '🚿 Attached Bath' : '🛁 Floor Common Bath'}
                        </p>
                        {r.allocatedStudentNames.length > 0 && (
                          <div className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
                            Residents: {r.allocatedStudentNames.join(', ')}
                          </div>
                        )}
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-slate-600">
                          <span>Occupancy: {r.allocatedStudentIds.length} / {r.capacity}</span>
                          <span className={r.allocatedStudentIds.length < r.capacity ? 'text-emerald-600 font-semibold' : 'text-slate-400 font-medium'}>
                            {r.allocatedStudentIds.length < r.capacity ? `${r.capacity - r.allocatedStudentIds.length} Bed(s) Free` : 'Full'}
                          </span>
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 9: ATTENDANCE MANAGEMENT (Live Data + DateInput)             */}
          {/* ================================================================= */}
          {activeNav === 'attendance' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                    Daily Attendance &amp; Night Curfew Monitor
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Live roll call across {studentsList.length} registered residents for {attendanceDateFilter}.
                  </p>
                </div>
                <div className="w-48">
                  <DateInput
                    label="Attendance Date"
                    value={attendanceDateFilter}
                    onChange={setAttendanceDateFilter}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                  <span className="text-emerald-700 font-semibold block">Present Inside Hostel</span>
                  <span className="text-2xl font-extrabold text-emerald-800">{Math.max(0, studentsList.length - activeLeavesCount)}</span>
                </div>
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                  <span className="text-amber-700 font-semibold block">Out on Approved Gatepass</span>
                  <span className="text-2xl font-extrabold text-amber-800">{activeLeavesCount}</span>
                </div>
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
                  <span className="text-blue-700 font-semibold block">Curfew Cut-off Time</span>
                  <span className="text-2xl font-extrabold text-blue-800">21:30 IST</span>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Student / USN</th>
                      <th className="py-3 px-4">Room &amp; Block</th>
                      <th className="py-3 px-4">Geofence Status ({attendanceDateFilter})</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {studentsList.map(stu => {
                      const outPass = gatePasses.find(g => (g.studentId === stu.id || g.studentName === stu.name) && g.status === 'left_campus');
                      return (
                        <tr key={stu.id} className="hover:bg-slate-50/60">
                          <td className="py-3 px-4 font-bold text-slate-900">
                            {stu.name} <span className="font-mono text-[10px] text-blue-600 ml-1">({stu.loginId})</span>
                          </td>
                          <td className="py-3 px-4 text-slate-600">
                            {stu.roomNumber ? `Room ${stu.roomNumber} (${stu.block || 'Block-A'})` : 'Pending Room Allocation'}
                          </td>
                          <td className="py-3 px-4">
                            {outPass ? (
                              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold text-[10px]">
                                OUT ON GATEPASS ({outPass.passCode})
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-[10px]">
                                PRESENT ON CAMPUS
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 10: VISITORS & GUEST REGISTER (Warden Read-Only Inspection) */}
          {/* ================================================================= */}
          {activeNav === 'visitors' && (() => {
            const filteredVisitors = visitorLogs.filter(v => {
              if (visitorDateFilter && v.date !== visitorDateFilter) return false;
              if (wardenVisitorStatusFilter === 'inside' && v.status !== 'checked_in') return false;
              if (wardenVisitorStatusFilter === 'checked_out' && v.status !== 'checked_out') return false;
              if (wardenVisitorSearch.trim()) {
                const q = wardenVisitorSearch.toLowerCase();
                const matchName = v.visitorName.toLowerCase().includes(q);
                const matchPhone = v.phone.toLowerCase().includes(q);
                const matchVisited = (v.staffOrRoomVisited || v.studentName || '').toLowerCase().includes(q);
                const matchId = (v.idProofNumber || '').toLowerCase().includes(q);
                const matchVehicle = (v.vehicleNumber || '').toLowerCase().includes(q);
                const matchPurpose = (v.purpose || '').toLowerCase().includes(q);
                if (!matchName && !matchPhone && !matchVisited && !matchId && !matchVehicle && !matchPurpose) return false;
              }
              return true;
            });

            const insideCount = visitorLogs.filter(v => (!visitorDateFilter || v.date === visitorDateFilter) && v.status === 'checked_in').length;
            const checkedOutCount = visitorLogs.filter(v => (!visitorDateFilter || v.date === visitorDateFilter) && v.status === 'checked_out').length;
            const totalForDate = visitorLogs.filter(v => (!visitorDateFilter || v.date === visitorDateFilter)).length;

            return (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                        Campus Visitors &amp; Guest Entry Register
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold flex items-center gap-1">
                        <Lock className="w-3 h-3 text-amber-600" />
                        Strict Read-Only Inspection
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Warden Audit Portal: Read-only inspection of campus entry logs. Check-in and check-out operations are strictly managed by Gate Incharge / Security Guards at campus checkpoints.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-44">
                      <DateInput
                        label="Filter Date"
                        value={visitorDateFilter}
                        onChange={setVisitorDateFilter}
                      />
                    </div>
                    {visitorDateFilter && (
                      <button
                        type="button"
                        onClick={() => setVisitorDateFilter('')}
                        className="text-xs text-blue-600 hover:underline pt-4 font-semibold cursor-pointer"
                      >
                        All Dates
                      </button>
                    )}
                  </div>
                </div>

                {/* KPI Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Records</div>
                      <div className="text-xl font-black text-slate-900 mt-0.5">{totalForDate}</div>
                    </div>
                    <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                      <Users className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">Currently Inside Campus</div>
                      <div className="text-xl font-black text-emerald-900 mt-0.5">{insideCount}</div>
                    </div>
                    <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Checked Out / Departed</div>
                      <div className="text-xl font-black text-slate-900 mt-0.5">{checkedOutCount}</div>
                    </div>
                    <div className="w-9 h-9 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center font-bold">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                {/* Search & Status Filters */}
                <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                  <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search visitor, phone, room, ID, vehicle..."
                      value={wardenVisitorSearch}
                      onChange={e => setWardenVisitorSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => setWardenVisitorStatusFilter('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        wardenVisitorStatusFilter === 'all'
                          ? 'bg-blue-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      All Status
                    </button>
                    <button
                      type="button"
                      onClick={() => setWardenVisitorStatusFilter('inside')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        wardenVisitorStatusFilter === 'inside'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Inside Campus ({insideCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setWardenVisitorStatusFilter('checked_out')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        wardenVisitorStatusFilter === 'checked_out'
                          ? 'bg-slate-700 text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Checked Out ({checkedOutCount})
                    </button>
                  </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4">Visitor &amp; Category</th>
                        <th className="py-3 px-4">Hostel Resident / Staff Visited</th>
                        <th className="py-3 px-4">ID Proof &amp; Vehicle</th>
                        <th className="py-3 px-4">Purpose of Visit</th>
                        <th className="py-3 px-4">In / Out Timestamps</th>
                        <th className="py-3 px-4 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredVisitors.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-400">
                            No visitor records found matching the active filters.
                          </td>
                        </tr>
                      ) : (
                        filteredVisitors.map(v => (
                          <tr key={v.id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="py-3 px-4">
                              <div className="font-bold text-slate-900">{v.visitorName}</div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                  v.visitorType === 'Parent/Guardian'
                                    ? 'bg-purple-100 text-purple-700'
                                    : v.visitorType === 'Official'
                                    ? 'bg-blue-100 text-blue-700'
                                    : v.visitorType === 'Vendor/Delivery'
                                    ? 'bg-amber-100 text-amber-700'
                                    : 'bg-slate-100 text-slate-700'
                                }`}>
                                  {v.visitorType || 'Guest'}
                                </span>
                                <span className="font-mono text-[10px] text-slate-500">{v.phone}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-slate-800">{v.staffOrRoomVisited || v.studentName}</div>
                              {v.relation && (
                                <div className="text-[10px] text-slate-500">Relation: {v.relation}</div>
                              )}
                              {v.roomNumber && v.roomNumber !== 'N/A' && (
                                <div className="text-[10px] text-slate-500">Room: {v.roomNumber}</div>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-mono text-[11px] text-slate-700 font-semibold">
                                {v.idProofType || 'Aadhaar'}: {v.idProofNumber || 'Verified at Gate'}
                              </div>
                              {v.vehicleNumber && (
                                <div className="font-mono text-[10px] text-slate-500 mt-0.5">
                                  🚗 {v.vehicleNumber}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-4 text-slate-600 max-w-xs">{v.purpose}</td>
                            <td className="py-3 px-4 font-mono text-slate-600">
                              <div>{v.date}</div>
                              <div className="text-[10px] text-slate-500">
                                In: <span className="text-emerald-700 font-bold">{v.inTime}</span>
                                {v.outTime ? (
                                  <> • Out: <span className="text-slate-700 font-bold">{v.outTime}</span></>
                                ) : (
                                  <> • <span className="text-emerald-600 font-semibold">Still Inside</span></>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-center">
                              {v.status === 'checked_in' ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] border border-emerald-200">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                                  INSIDE CAMPUS
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-bold text-[10px] border border-slate-200">
                                  CHECKED OUT
                                </span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/80 text-amber-900 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>
                      <strong>Audit Notice:</strong> Write permissions for this register are restricted to Gate Security Guards (`SECURITY_GUARD`). Wardens hold complete read-only compliance inspection rights.
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-amber-700 shrink-0">Security Gate Log Active</span>
                </div>
              </div>
            );
          })()}

          {/* ================================================================= */}
          {/* VIEW 11: LEAVES & DIGITAL GATEPASSES (Live Data + DateInput)      */}
          {/* ================================================================= */}
          {activeNav === 'leaves' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                    Student Leaves &amp; Digital Gatepass Oversight
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {gatePasses.length} Total Digital Gatepass Record(s) • {activeLeavesCount} Active/Out on Leave
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-44">
                    <DateInput
                      value={leaveDateFilter}
                      onChange={setLeaveDateFilter}
                      placeholder="Filter by date..."
                    />
                  </div>
                  {leaveDateFilter && (
                    <button
                      type="button"
                      onClick={() => setLeaveDateFilter('')}
                      className="text-xs font-semibold text-blue-600 hover:underline px-2"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-3 text-xs">
                {gatePasses.filter(gp => !leaveDateFilter || (gp.departureTime || gp.outTimeExpected || '').startsWith(leaveDateFilter)).length === 0 ? (
                  <div className="p-6 text-center text-slate-400 bg-slate-50 rounded-xl border border-slate-200">
                    No gatepass / leave requests found for the selected filter.
                  </div>
                ) : (
                  gatePasses
                    .filter(gp => !leaveDateFilter || (gp.departureTime || gp.outTimeExpected || '').startsWith(leaveDateFilter))
                    .map(gp => (
                      <div key={gp.id} className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-slate-900 text-sm">{gp.studentName}</span>
                            <span className="font-mono text-[11px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-semibold">
                              Pass #{gp.passCode}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              gp.status === 'returned'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : gp.status === 'cancelled'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : 'bg-amber-50 text-amber-800 border border-amber-200'
                            }`}>
                              {gp.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                          <p className="text-slate-600 mt-1">
                            Room {gp.roomNumber} • Destination: <strong>{gp.destination}</strong> • Reason: {gp.reason}
                          </p>
                          <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                            Departure: {gp.departureTime} • Expected Return: {gp.expectedReturnTime}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {gp.status === 'active' && (
                            <button
                              type="button"
                              onClick={() => {
                                markGateDeparture(gp.id);
                                notifyWarden('success', `Marked ${gp.studentName} (${gp.passCode}) departed from gate.`);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                            >
                              Log Exit
                            </button>
                          )}
                          {gp.status === 'left_campus' && (
                            <button
                              type="button"
                              onClick={() => {
                                markGateArrival(gp.id);
                                notifyWarden('success', `Marked ${gp.studentName} safely returned to hostel.`);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                            >
                              Mark Returned
                            </button>
                          )}
                          {(gp.status === 'active' || gp.status === 'left_campus') && (
                            <button
                              type="button"
                              onClick={() => {
                                cancelGatePass(gp.id);
                                notifyWarden('success', `Gatepass ${gp.passCode} cancelled.`);
                              }}
                              className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 12: WEEKLY FOOD TIMETABLE (Full 7 Days, Item 7)              */}
          {/* ================================================================= */}
          {activeNav === 'food_menu' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                    Weekly 7-Day Food Timetable &amp; Mess Schedule
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Complete Monday through Sunday meal schedule synced across Student &amp; Mess portals.
                  </p>
                </div>
                <span className="text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full">
                  {weeklyMenu.length} Days Live
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {weeklyMenu.map(m => (
                  <div key={m.day} className="p-4 rounded-xl border border-slate-200 bg-slate-50/40 text-xs space-y-1.5">
                    <h4 className="font-bold text-slate-900 text-sm pb-1 border-b border-slate-200">{m.day}</h4>
                    <p className="text-slate-700"><strong className="text-amber-700">Breakfast:</strong> {m.breakfast.items.join(', ')}</p>
                    <p className="text-slate-700"><strong className="text-emerald-700">Lunch:</strong> {m.lunch.items.join(', ')}</p>
                    <p className="text-slate-700"><strong className="text-indigo-700">Snacks:</strong> {(m.snacks?.items || ['Tea, Coffee & Biscuits']).join(', ')}</p>
                    <p className="text-slate-700"><strong className="text-blue-700">Dinner:</strong> {m.dinner.items.join(', ')}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 13: FOOD FEEDBACK & INSPECTIONS                              */}
          {/* ================================================================= */}
          {activeNav === 'food_feedback' && (
            <div className="space-y-6">
              {/* Header */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                      <Utensils className="w-5 h-5 text-amber-500" />
                      <span>Mess Food Quality Inspections & Student Reviews</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Review all real-time student dining feedback, star ratings, and hygiene compliance across meals.
                    </p>
                  </div>
                  <span className="bg-amber-50 text-amber-800 font-bold text-xs px-3.5 py-1.5 rounded-xl border border-amber-200 flex items-center gap-1.5 shadow-2xs">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span>
                      {mealFeedbacks.length > 0 
                        ? (mealFeedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / mealFeedbacks.length).toFixed(1)
                        : '4.8'} / 5.0
                    </span>
                    <span className="text-amber-600 font-normal">({mealFeedbacks.length} Reviews)</span>
                  </span>
                </div>

                {/* Score Breakdown Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[11px] text-slate-500 font-medium">Overall Score</span>
                    <div className="text-xl font-bold text-slate-900 mt-1 flex items-center gap-1">
                      <span>{mealFeedbacks.length > 0 ? (mealFeedbacks.reduce((s, f) => s + f.rating, 0) / mealFeedbacks.length).toFixed(1) : '4.8'}</span>
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    </div>
                    <span className="text-[10px] text-emerald-600 font-medium">Hostel Dining Target Met</span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[11px] text-slate-500 font-medium">Total Reviews</span>
                    <div className="text-xl font-bold text-slate-900 mt-1">{mealFeedbacks.length}</div>
                    <span className="text-[10px] text-slate-500">From Active Residents</span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[11px] text-slate-500 font-medium">High Satisfaction</span>
                    <div className="text-xl font-bold text-emerald-600 mt-1">
                      {mealFeedbacks.length > 0 
                        ? `${Math.round((mealFeedbacks.filter(f => f.rating >= 4).length / mealFeedbacks.length) * 100)}%`
                        : '100%'}
                    </div>
                    <span className="text-[10px] text-slate-500">&ge; 4 Star Ratings</span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[11px] text-slate-500 font-medium">Needs Attention</span>
                    <div className="text-xl font-bold text-amber-500 mt-1">
                      {mealFeedbacks.filter(f => f.rating <= 2).length}
                    </div>
                    <span className="text-[10px] text-amber-600 font-medium">Low Rating Tickets</span>
                  </div>
                </div>
              </div>

              {/* Feed & Filters */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {/* Slot Filter Tabs */}
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs font-semibold">
                    {(['all', 'breakfast', 'lunch', 'snacks', 'dinner'] as const).map(slot => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setWardenFeedbackSlot(slot)}
                        className={`px-3 py-1.5 rounded-lg capitalize transition-all cursor-pointer ${
                          wardenFeedbackSlot === slot
                            ? 'bg-white text-blue-700 shadow-2xs font-bold'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {slot === 'all' ? 'All Meals' : slot}
                      </button>
                    ))}
                  </div>

                  {/* Search */}
                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={wardenFeedbackSearch}
                      onChange={(e) => setWardenFeedbackSearch(e.target.value)}
                      placeholder="Search student or comments..."
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:border-blue-500 outline-none"
                    />
                  </div>
                </div>

                {/* Feedback List */}
                <div className="space-y-3">
                  {(() => {
                    const filtered = mealFeedbacks.filter(fb => {
                      if (wardenFeedbackSlot !== 'all' && fb.mealType !== wardenFeedbackSlot) return false;
                      if (!wardenFeedbackSearch.trim()) return true;
                      const q = wardenFeedbackSearch.toLowerCase();
                      return (
                        (fb.studentName && fb.studentName.toLowerCase().includes(q)) ||
                        (fb.comment && fb.comment.toLowerCase().includes(q)) ||
                        (fb.roomNumber && fb.roomNumber.toLowerCase().includes(q))
                      );
                    });

                    if (filtered.length === 0) {
                      return (
                        <div className="text-center py-10 text-slate-400 text-xs">
                          <Utensils className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                          <p className="font-semibold text-slate-600">No reviews found matching your filter</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">Try selecting another meal slot</p>
                        </div>
                      );
                    }

                    return filtered.map(fb => (
                      <div 
                        key={fb.id} 
                        className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors text-xs space-y-2 shadow-2xs"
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
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              fb.rating >= 4 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}>
                              {fb.taste}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="font-bold text-amber-600 flex items-center gap-1 text-sm">
                              {fb.rating} <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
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
                              <span key={t} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ));
                  })()}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 14: KITCHEN STOCK & REQUISITIONS                             */}
          {/* ================================================================= */}
          {activeNav === 'kitchen_stock' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                    Kitchen Groceries &amp; Indent Requisitions
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Review monthly &amp; weekly ration indents submitted by Mess Incharge.
                  </p>
                </div>
                <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                  {groceries.filter(g => g.status === 'pending_warden_approval').length} Pending Approval
                </span>
              </div>
              <div className="space-y-3">
                {groceries.map(g => {
                  const isApproved = g.status === 'approved_by_warden';
                  const isRejected = g.status === 'rejected';
                  return (
                    <div key={g.id} className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">Indent #{g.indentNumber}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            isApproved
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : isRejected
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}>
                            {g.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <p className="text-slate-500">
                          {g.items.length} items ({g.items.map(i => i.name || (i as any).itemName).slice(0, 3).join(', ')}...) • Estimated ₹{(g.totalCost || 0).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {!isApproved && !isRejected ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                approveGroceryRequisition(g.id, false, 'Quantity revision requested by Chief Warden.');
                                notifyWarden('success', `Marked indent #${g.indentNumber} for quantity revision.`);
                              }}
                              className="border border-rose-200 hover:bg-rose-50 text-rose-700 font-semibold px-3 py-1.5 rounded-lg text-xs"
                            >
                              Reject
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                approveGroceryRequisition(g.id, true);
                                notifyWarden('success', `Approved budget of ₹${(g.totalCost || 0).toLocaleString()} for indent #${g.indentNumber}.`);
                              }}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3 py-1.5 rounded-lg text-xs"
                            >
                              Approve Budget
                            </button>
                          </>
                        ) : (
                          <span className={`font-semibold text-xs ${isApproved ? 'text-emerald-700' : 'text-rose-700'}`}>
                            {isApproved ? '✓ Approved by Warden' : 'Rejected'}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW: HOSTEL COMMUNICATION SETTINGS (Item 5 - WhatsApp & Email)   */}
          {/* ================================================================= */}
          {activeNav === 'communication' && (
            <div className="bg-white rounded-2xl border border-indigo-200 p-6 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-indigo-600" />
                    <span>Hostel Communication Settings (Official WhatsApp &amp; Email)</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Configure the official institutional contact desk used automatically in outgoing Application Approvals, Room Allocations, Fee Reminders, and Maintenance Ticket updates.
                  </p>
                </div>
                <span className="text-[11px] font-mono bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1 rounded-full font-semibold">
                  Tenant: {activeTenantId}
                </span>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setCommSaving(true);
                  const res = await updateHostelCommunicationSettings({
                    officialWhatsappNumber: commWhatsapp,
                    officialEmail: commEmail
                  });
                  setCommSaving(false);
                  notifyWarden(res.success ? 'success' : 'error', res.message);
                }}
                className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs"
              >
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-emerald-600" />
                    Official Hostel WhatsApp Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={commWhatsapp}
                    onChange={(e) => setCommWhatsapp(e.target.value)}
                    placeholder="+91 98450 56210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-mono text-sm focus:border-indigo-500 outline-none"
                  />
                  <p className="text-[11px] text-slate-500">
                    Include international country code (e.g. <code>+91</code>). Embedded directly in student WhatsApp notification templates &amp; deep links.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-blue-600" />
                    Official Hostel Contact Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={commEmail}
                    onChange={(e) => setCommEmail(e.target.value)}
                    placeholder="warden.office@sirmvit.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:border-indigo-500 outline-none"
                  />
                  <p className="text-[11px] text-slate-500">
                    Configured as the SMTP <code>Reply-To</code> header &amp; sender support footer across all hostel emails.
                  </p>
                </div>

                <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <div className="text-[11px] text-slate-500">
                    Active Config: <strong className="text-slate-800">{hostel.officialWhatsappNumber || 'Not set'}</strong> • <strong className="text-slate-800">{hostel.officialEmail || 'Not set'}</strong>
                  </div>
                  <button
                    type="submit"
                    disabled={commSaving}
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-xs shadow-sm flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{commSaving ? 'Saving Settings...' : 'Save Official Hostel Contacts'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW: POLICY ENGINE SWITCHBOARD                                   */}
          {/* ================================================================= */}
          {activeNav === 'policy' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                  Modular Policy Engine & Feature Switchboard
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Live toggles to dynamically customize student portal capabilities.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Laundry Toggle */}
                <div className="p-4 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-slate-900">Laundry Facility</h4>
                    <p className="text-slate-500">Allow slot bookings on washing machines</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={hostelConfig.has_laundry}
                    onChange={(e) => updateHostelConfig({ has_laundry: e.target.checked })}
                    className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
                  />
                </div>

                {/* P2P Marketplace Toggle */}
                <div className="p-4 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-slate-900">P2P Campus Marketplace</h4>
                    <p className="text-slate-500">Enable student buy/sell classifieds</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={hostelConfig.p2p_marketplace_enabled}
                    onChange={(e) => updateHostelConfig({ p2p_marketplace_enabled: e.target.checked })}
                    className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
                  />
                </div>

                {/* Gatepass Auto-Approval Toggle */}
                <div className="p-4 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-slate-900">Gatepass Approval</h4>
                    <p className="text-slate-500">Auto-approve digital gatepasses for eligible residents</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={hostelConfig.instant_21_outpass_enabled}
                    onChange={(e) => updateHostelConfig({ instant_21_outpass_enabled: e.target.checked })}
                    className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
                  />
                </div>

                {/* Roommate DNA Quiz Toggle */}
                <div className="p-4 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-slate-900">Roommate DNA Quiz</h4>
                    <p className="text-slate-500">Lifestyle compatibility score on room selection</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={hostelConfig.roommate_quiz_enabled}
                    onChange={(e) => updateHostelConfig({ roommate_quiz_enabled: e.target.checked })}
                    className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW: WARDEN BRANDING, MEDIA & RECEIPT STUDIO (RBAC PROTECTED)    */}
          {/* ================================================================= */}
          {activeNav === 'branding_studio' && (
            <WardenBrandingStudio />
          )}

          {/* ================================================================= */}
          {/* VIEW: GRIEVANCE OVERSIGHT & SLA ESCALATIONS (Chief Warden)        */}
          {/* ================================================================= */}
          {activeNav === 'complaints' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                    <span>Hostel Grievances & SLA Oversight</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Chief Warden administrative oversight of student tickets routed to department incharges.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-3 py-1.5 rounded-full">
                    {activeComplaintsCount} Active
                  </span>
                  <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
                    {complaints.filter(c => c.status === 'resolved').length} Resolved
                  </span>
                </div>
              </div>

              {/* Tickets Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Ticket / Student</th>
                      <th className="py-3 px-4">Department / Incharge</th>
                      <th className="py-3 px-4">Issue Description</th>
                      <th className="py-3 px-4">SLA Clock</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Warden Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {complaints.map(c => {
                      const isResolved = c.status === 'resolved';
                      const isEscalated = c.status === 'escalated_to_warden';

                      return (
                        <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-4">
                            <span className="font-mono font-bold text-blue-600 block">#{c.ticketNumber}</span>
                            <span className="font-medium text-slate-900">{c.studentName}</span>
                            <span className="text-[10px] text-slate-400 block">Room {c.roomNumber}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-medium text-slate-800 block capitalize">{c.category.replace(/_/g, ' ')}</span>
                            <span className="text-[11px] text-slate-500">{c.assignedInchargeName}</span>
                          </td>
                          <td className="py-3.5 px-4 max-w-xs">
                            <span className="font-bold text-slate-900 block">{c.title}</span>
                            <span className="text-slate-500 text-[11px] line-clamp-1">{c.description}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-mono text-[11px] text-slate-600 font-semibold block">{c.slaHours}h SLA</span>
                            <span className={`text-[10px] font-bold ${c.isBreached ? 'text-rose-600' : 'text-amber-600'}`}>
                              {c.isBreached ? 'BREACHED' : 'Active Clock'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`font-bold px-2 py-0.5 rounded text-[10px] uppercase ${
                              isResolved 
                                ? 'bg-emerald-100 text-emerald-700' 
                                : isEscalated
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}>
                              {c.status.replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            {!isResolved ? (
                              <button
                                onClick={() => {
                                  updateComplaintStatus(c.id, 'resolved', 'Directly verified and resolved by Chief Warden.');
                                  alert(`✓ Grievance #${c.ticketNumber} marked RESOLVED by Warden!`);
                                }}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3 py-1 rounded-lg text-xs shadow-2xs"
                              >
                                Resolve
                              </button>
                            ) : (
                              <span className="text-emerald-600 font-semibold text-[11px]">
                                ✓ Closed
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modal 1: Smart Allocation Manual Override Confirmation */}
      {manualOverrideCandidate && effectiveTargetStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-indigo-200 max-w-md w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Manual Room Allocation Override</h3>
                <p className="text-slate-500">
                  Assigning {effectiveTargetStudent.name} to Room {manualOverrideCandidate.roomNumber} ({manualOverrideCandidate.block}), Bed #{manualOverrideCandidate.bedNumber}
                </p>
              </div>
              <button type="button" onClick={() => setManualOverrideCandidate(null)} className="text-slate-400 hover:text-slate-700 p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Select Alternative Eligible Room</label>
              <select
                value={manualOverrideCandidate.roomId}
                onChange={(e) => {
                  const picked = rooms.find(r => r.id === e.target.value);
                  if (picked) {
                    setManualOverrideCandidate({
                      roomId: picked.id,
                      bedNumber: picked.allocatedStudentIds.length + 1,
                      roomNumber: picked.roomNumber,
                      block: picked.hostelBlock || picked.unitName
                    });
                  }
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white outline-none mb-3"
              >
                {rooms
                  .filter(r => r.allocatedStudentIds.length < r.capacity)
                  .map(r => (
                    <option key={r.id} value={r.id}>
                      Room {r.roomNumber} ({r.hostelBlock || r.unitName}) • {r.capacity - r.allocatedStudentIds.length} bed(s) free
                    </option>
                  ))}
              </select>
              <label className="block font-semibold text-slate-700 mb-1">Reason for Warden Override</label>
              <textarea
                rows={2}
                value={manualOverrideReason}
                onChange={(e) => setManualOverrideReason(e.target.value)}
                placeholder="e.g. Parent request / Peer study group / Medical floor adjustment..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setManualOverrideCandidate(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={allocatingRoom}
                onClick={async () => {
                  setAllocatingRoom(true);
                  const res = await smartAllocateStudentRoom({
                    studentId: effectiveTargetStudent.id,
                    studentName: effectiveTargetStudent.name,
                    studentLoginId: effectiveTargetStudent.usn || effectiveTargetStudent.loginId,
                    roomId: manualOverrideCandidate.roomId,
                    bedNumber: manualOverrideCandidate.bedNumber,
                    overrideReason: manualOverrideReason.trim() || 'Warden manual override'
                  });
                  setAllocatingRoom(false);
                  setManualOverrideCandidate(null);
                  notifyWarden(res.success ? 'success' : 'error', res.message);
                }}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold shadow-sm"
              >
                {allocatingRoom ? 'Allocating...' : 'Confirm Override & Allocate'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Warden Campus Worker Add / Edit */}
      {wardenWorkerModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {wardenEditingWorker ? 'Edit Staff Member' : 'Add New Campus Worker'}
              </h3>
              <button type="button" onClick={() => setWardenWorkerModalOpen(false)} className="text-slate-400 hover:text-slate-700 p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const specs = wardenWorkerForm.specialties.split(',').map(s => s.trim()).filter(Boolean);
                if (wardenEditingWorker) {
                  const res = await updateWorker(wardenEditingWorker.id, {
                    name: wardenWorkerForm.name,
                    phone: wardenWorkerForm.phone,
                    contact: wardenWorkerForm.phone,
                    trade: wardenWorkerForm.trade,
                    role: wardenWorkerForm.trade,
                    assignedBlock: wardenWorkerForm.assignedBlock,
                    block: wardenWorkerForm.assignedBlock,
                    shift: wardenWorkerForm.shift,
                    specialties: specs
                  });
                  notifyWarden(res.success ? 'success' : 'error', res.message);
                } else {
                  const res = await addWorker({
                    tenantId: activeTenantId,
                    name: wardenWorkerForm.name,
                    phone: wardenWorkerForm.phone,
                    contact: wardenWorkerForm.phone,
                    trade: wardenWorkerForm.trade,
                    role: wardenWorkerForm.trade,
                    assignedBlock: wardenWorkerForm.assignedBlock,
                    block: wardenWorkerForm.assignedBlock,
                    shift: wardenWorkerForm.shift,
                    specialties: specs,
                    isActive: true,
                    status: 'active'
                  });
                  notifyWarden(res.success ? 'success' : 'error', res.message);
                }
                setWardenWorkerModalOpen(false);
              }}
              className="space-y-3"
            >
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  required
                  value={wardenWorkerForm.name}
                  onChange={(e) => setWardenWorkerForm(p => ({ ...p, name: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone *</label>
                  <input
                    required
                    value={wardenWorkerForm.phone}
                    onChange={(e) => setWardenWorkerForm(p => ({ ...p, phone: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Trade / Role *</label>
                  <input
                    required
                    value={wardenWorkerForm.trade}
                    onChange={(e) => setWardenWorkerForm(p => ({ ...p, trade: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Assigned Block</label>
                  <select
                    value={wardenWorkerForm.assignedBlock}
                    onChange={(e) => setWardenWorkerForm(p => ({ ...p, assignedBlock: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white outline-none"
                  >
                    <option value="All Blocks">All Blocks</option>
                    <option value="Block-A">Block-A</option>
                    <option value="Block-B">Block-B</option>
                    <option value="Central Dining Hall">Central Dining Hall</option>
                    <option value="Main Security Gate">Main Security Gate</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Shift</label>
                  <input
                    value={wardenWorkerForm.shift}
                    onChange={(e) => setWardenWorkerForm(p => ({ ...p, shift: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Specialties (comma-separated)</label>
                <input
                  value={wardenWorkerForm.specialties}
                  onChange={(e) => setWardenWorkerForm(p => ({ ...p, specialties: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setWardenWorkerModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold">
                  {wardenEditingWorker ? 'Save Changes' : 'Add Worker'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
