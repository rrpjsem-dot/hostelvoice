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
  Droplets,
  Flame,
  Bed,
  Mail,
  Send,
  ExternalLink,
  MessageSquare,
  QrCode,
  Scan,
  TrendingUp,
  SlidersHorizontal,
  Phone,
  Zap,
  Coffee,
  Lock,
  Camera,
  Save,
  User as UserIcon,
  UserPlus,
  Edit3,
  Trash2,
  RotateCcw,
  MessageCircle,
  BadgeCheck,
  ArrowUp,
  ArrowDown,
  Image as ImageIcon
} from 'lucide-react';
import { 
  UserRole, 
  GoogleDocVerificationForm, 
  DutyMember,
  VisitorLogEntry,
  VisitorType,
  FacilityPhoto,
  FacilityPhotoCategory,
  DayOfWeek,
  MealType
} from '@/types';
import { buildAuthHeaders, normalizeRole } from '@/lib/rbac';
import { getStartingAlphabet, getAlphabetBadgeColor } from '@/lib/avatar';
import { DateInput } from './ui/DateInput';
import { BrandedFeeReceiptModal } from './BrandedFeeReceiptModal';

export function CleanInchargeDashboard() {
  const { 
    currentUser, 
    users, 
    switchUser, 
    logout, 
    hostel, 
    rooms, 
    fees, 
    groceries, 
    dutyMembers, 
    complaints, 
    gatePasses, 
    weeklyMenu, 
    updateMealItem,
    mealFeedbacks, 
    googleDocForms, 
    updateComplaintStatus, 
    addComplaintComment, 
    submitGroceryRequisition, 
    addDutyMember, 
    recordFoodInspection, 
    openSettings,
    verifyAndApproveGoogleDocForm,
    rejectGoogleDocForm,
    markGateArrival,
    markGateDeparture,
    payStudentFee,
    updateUserProfile,
    addWorker,
    updateWorker,
    deactivateWorker,
    reactivateWorker,
    assignWorkerToComplaint,
    sendFeeReminderNotification,
    refreshApplicationsFromServer,
    visitorLogs,
    addVisitorLog,
    checkoutVisitorLog,
    facilityPhotos,
    addFacilityPhoto,
    updateFacilityPhoto,
    deleteFacilityPhoto,
    reorderFacilityPhotos,
    isDarkMode,
    toggleDarkMode
  } = useApp();

  const [activeNav, setActiveNav] = useState<string>('dashboard');
  const [mounted, setMounted] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // Profile state for Incharge Staff
  const [profileName, setProfileName] = useState(currentUser.name || '');
  const [profileEmail, setProfileEmail] = useState(currentUser.email || '');
  const [profilePhone, setProfilePhone] = useState(currentUser.phone || '');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');
  const [profileErrorMsg, setProfileErrorMsg] = useState('');

  // Keep state synchronized when currentUser changes
  useEffect(() => {
    if (currentUser) {
      setProfileName(currentUser.name || '');
      setProfileEmail(currentUser.email || '');
      setProfilePhone(currentUser.phone || '');
    }
  }, [currentUser]);

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccessMsg('');
    setProfileErrorMsg('');

    if (!profileName.trim()) {
      setProfileErrorMsg('Full Name cannot be empty.');
      return;
    }

    const payload: Partial<typeof currentUser> = {
      name: profileName.trim(),
      email: profileEmail.trim(),
      phone: profilePhone.trim(),
      avatar: ''
    };

    if (newPassword.trim()) {
      if (newPassword.length < 6) {
        setProfileErrorMsg('Password must be at least 6 characters.');
        return;
      }
      payload.password = newPassword.trim();
    }

    const result = updateUserProfile(currentUser.id, payload);
    if (result.success) {
      setProfileSuccessMsg('Profile and credentials updated successfully!');
      setNewPassword('');
      setTimeout(() => setProfileSuccessMsg(''), 4500);
    } else {
      setProfileErrorMsg(result.message || 'Failed to update profile.');
    }
  };

  // Indent feedback
  const [indentSentToast, setIndentSentToast] = useState(false);

  // Local state for Kitchen Staff Roster
  const [rosterStaff, setRosterStaff] = useState([
    { id: 'st_1', name: 'Suresh Nayak', role: 'Head Chef & Master Caterer', shift: 'Morning (05:30 - 13:30)', status: 'On Duty', contact: '+91 98451 22334' },
    { id: 'st_2', name: 'Ramesh Gowda', role: 'Assistant Cook (South Indian)', shift: 'Morning (05:30 - 13:30)', status: 'On Duty', contact: '+91 98451 33445' },
    { id: 'st_3', name: 'Santosh Kumar', role: 'Assistant Cook (North Indian & Tandoor)', shift: 'Evening (13:30 - 21:30)', status: 'Standby', contact: '+91 98451 44556' },
    { id: 'st_4', name: 'Mani K.', role: 'Dishwasher & Pot Sanitizer', shift: 'Full Day (Two Shifts)', status: 'On Duty', contact: '+91 98451 55667' },
    { id: 'st_5', name: 'Raju Basappa', role: 'Dining Hall Server & Cleaning', shift: 'Full Day (Two Shifts)', status: 'On Duty', contact: '+91 98451 66778' },
  ]);

  // Local state for Housekeeping Tasks
  const [housekeepingTasks, setHousekeepingTasks] = useState([
    { id: 'hk_1', room: 'Room 101 (Block-A)', student: 'Rahul Sharma', time: '10:00 AM - 11:00 AM', status: 'Pending', cleaner: 'Mani K.', note: 'Deep dust & mop attached bathroom' },
    { id: 'hk_2', room: 'Room 204 (Block-A)', student: 'Amit Patil', time: '02:00 PM - 03:00 PM', status: 'In Progress', cleaner: 'Raju B.', note: 'Balcony glass wipe' },
    { id: 'hk_3', room: 'Room 304 (Block-B)', student: 'Priya Iyer', time: '04:00 PM - 05:00 PM', status: 'Completed', cleaner: 'Mani K.', note: 'Routine bi-weekly sanitize' },
  ]);

  // Local state for Sanitization Logs
  const [sanitizationLogs, setSanitizationLogs] = useState([
    { id: 'san_1', zone: 'Block-A Ground Floor & Foyer', time: 'Today 08:30 AM', agent: 'Sodium Hypochlorite Fogging (0.1%)', staff: 'Raju B.', status: 'Verified & Certified' },
    { id: 'san_2', zone: 'Block-A 1st & 2nd Floor Corridors', time: 'Today 09:15 AM', agent: 'Anti-Microbial Floor Wash', staff: 'Mani K.', status: 'Verified & Certified' },
    { id: 'san_3', zone: 'Central Dining Hall & Kitchen Pantry', time: 'Today 02:30 PM', agent: 'Food-Grade Quat Sanitizer', staff: 'Chef Suresh', status: 'Verified & Certified' },
    { id: 'san_4', zone: 'Common Washrooms & Shower Stalls', time: 'Today 04:00 PM', agent: 'Steam Scrub & Bleach Disinfectant', staff: 'Raju B.', status: 'Verified & Certified' },
  ]);

  // Local state for Geyser Telemetry
  const [geyserTelemetry, setGeyserTelemetry] = useState({
    solarTemp: 48,
    electricTemp: 52,
    mode: 'auto',
    flowRate: '18.4 L/min',
    pressure: '2.8 Bar'
  });

  // Local state for Work Orders / Repairs
  const [repairOrders, setRepairOrders] = useState([
    { id: 'rep_1', title: 'Ceiling Fan Regulator Stuck at Max Speed', room: 'Room 204 (Block-A)', priority: 'High', technician: 'Govind (Electrician)', status: 'In Progress' },
    { id: 'rep_2', title: 'Bathroom Washbasin Tap Slow Drip', room: 'Room 102 (Block-A)', priority: 'Medium', technician: 'Somanna (Plumber)', status: 'Pending' },
    { id: 'rep_3', title: 'Corridor LED Tube Light Flicker', room: 'Block-B 2nd Floor Wing', priority: 'Low', technician: 'Govind (Electrician)', status: 'Resolved' },
  ]);

  // Local state for Curfew Logs
  const [curfewList, setCurfewList] = useState([
    { id: 'cur_1', student: 'Rahul Sharma', usn: '1MV24CS119', room: '101', inTime: '20:45', status: 'Checked In', pass: 'Regular Check-In' },
    { id: 'cur_2', student: 'Kiran Rao', usn: '1MV24EC054', room: '205', inTime: '21:15', status: 'Checked In', pass: 'College Library Clearance' },
    { id: 'cur_3', student: 'Deepak V.', usn: '1MV24ME088', room: '302', inTime: 'Pending', status: 'Approved Gate Pass (ETA 21:30)', pass: 'GP-2026-904' },
    { id: 'cur_4', student: 'Rajendra Prasad S', usn: '1MV24CS119', room: '101', inTime: '21:05', status: 'Checked In', pass: 'Campus Access ID' },
  ]);

  // Track local approved admission IDs
  const [approvedAdmissionIds, setApprovedAdmissionIds] = useState<string[]>([]);
  const [selectedReceiptFee, setSelectedReceiptFee] = useState<any | null>(null);

  // Fee Staff Applications & Ledger Filters / Modals
  const [feeApplicationsTab, setFeeApplicationsTab] = useState<'all' | 'pending' | 'verified' | 'rejected'>('all');
  const [feeAppSearch, setFeeAppSearch] = useState('');
  const [selectedAppForDetails, setSelectedAppForDetails] = useState<GoogleDocVerificationForm | null>(null);
  const [feeDeadlineDate, setFeeDeadlineDate] = useState('2026-12-31');
  const [actionToast, setActionToast] = useState<{ type: 'success' | 'error'; text: string; waLink?: string } | null>(null);

  // Mess Incharge Food Feedback State
  const [messFeedbackSlot, setMessFeedbackSlot] = useState<'all' | 'breakfast' | 'lunch' | 'snacks' | 'dinner'>('all');
  const [messFeedbackSearch, setMessFeedbackSearch] = useState('');

  // Mess Incharge Menu Preparing State
  const [prepDay, setPrepDay] = useState<DayOfWeek>('Monday');
  const [prepMealSlot, setPrepMealSlot] = useState<MealType>('breakfast');
  const [prepItemsText, setPrepItemsText] = useState('');
  const [prepTime, setPrepTime] = useState('07:30 AM - 09:30 AM');
  const [prepCalories, setPrepCalories] = useState(550);
  const [prepProtein, setPrepProtein] = useState('18g');
  const [prepCarbs, setPrepCarbs] = useState('68g');
  const [prepDietTags, setPrepDietTags] = useState('Vegetarian, Freshly Prepared');
  const [prepDescription, setPrepDescription] = useState('');
  const [prepSpecialDiet, setPrepSpecialDiet] = useState(false);
  const [prepSavedMsg, setPrepSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    const dayObj = weeklyMenu.find(m => m.day === prepDay) || weeklyMenu[0];
    if (!dayObj) return;
    const meal = dayObj[prepMealSlot];
    if (meal) {
      setPrepItemsText((meal.items || []).join('\n'));
      setPrepTime(meal.time || '');
      setPrepCalories(meal.calories || 500);
      setPrepProtein(meal.protein || '15g');
      setPrepCarbs(meal.carbs || '60g');
      setPrepDietTags((meal.dietTags || []).join(', '));
      setPrepDescription(meal.description || '');
      setPrepSpecialDiet(Boolean(meal.isSpecialDiet));
    }
  }, [prepDay, prepMealSlot, weeklyMenu]);

  const handleSavePreparedMenu = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedItems = prepItemsText
      .split(/\n|,/)
      .map(s => s.trim())
      .filter(Boolean);
    if (parsedItems.length === 0) {
      setPrepSavedMsg('Please enter at least one menu dish item.');
      return;
    }
    const parsedTags = prepDietTags
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    updateMealItem(prepDay, prepMealSlot, {
      items: parsedItems,
      time: prepTime.trim() || '07:30 AM - 09:30 AM',
      calories: Number(prepCalories) || 500,
      protein: prepProtein.trim() || '16g',
      carbs: prepCarbs.trim() || '65g',
      isSpecialDiet: prepSpecialDiet,
      dietTags: parsedTags.length > 0 ? parsedTags : ['Freshly Prepared'],
      description: prepDescription.trim() || `Prepared by Mess Incharge for ${prepDay} ${prepMealSlot}.`,
    });
    setPrepSavedMsg(`✓ ${prepDay} ${prepMealSlot.toUpperCase()} menu saved & published to Student and Warden portals!`);
    setTimeout(() => setPrepSavedMsg(null), 4000);
  };

  // Security Guard Visitor & Gatepass State
  const [gatePassSearch, setGatePassSearch] = useState('');
  const [visitorSearch, setVisitorSearch] = useState('');
  const [visitorDateFilter, setVisitorDateFilter] = useState('2026-11-30');
  const [visitorStatusFilter, setVisitorStatusFilter] = useState<'all' | 'inside' | 'checked_out'>('all');
  const [visitorSuccessMsg, setVisitorSuccessMsg] = useState<string | null>(null);
  const [newVisitor, setNewVisitor] = useState({
    visitorName: '',
    visitorType: 'Guest' as VisitorType,
    phone: '',
    idProofType: 'Aadhaar Card' as const,
    idProofNumber: '',
    purpose: '',
    staffOrRoomVisited: '',
    vehicleNumber: ''
  });

  // Admission Incharge Facility Gallery State
  const [galleryCategoryFilter, setGalleryCategoryFilter] = useState<'All' | FacilityPhotoCategory>('All');
  const [newPhotoModalOpen, setNewPhotoModalOpen] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<FacilityPhoto | null>(null);
  const [newPhotoForm, setNewPhotoForm] = useState({
    url: '',
    caption: '',
    category: 'Sample Rooms' as FacilityPhotoCategory,
    roomType: 'Double' as 'Single' | 'Double' | 'Triple' | ''
  });
  const [galleryToast, setGalleryToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Maintenance / Cleaning Date & Worker Directory Modals
  const [maintenanceScheduleDate, setMaintenanceScheduleDate] = useState('2026-11-30');
  const [sanitizationRoundDate, setSanitizationRoundDate] = useState('2026-11-30');
  const [workerFilterMode, setWorkerFilterMode] = useState<'active' | 'all' | 'inactive'>('active');
  const [workerSearch, setWorkerSearch] = useState('');
  const [showAddWorkerModal, setShowAddWorkerModal] = useState(false);
  const [editingWorker, setEditingWorker] = useState<DutyMember | null>(null);
  const [deactivatingWorker, setDeactivatingWorker] = useState<DutyMember | null>(null);
  const [workerSubmitting, setWorkerSubmitting] = useState(false);
  const [workerForm, setWorkerForm] = useState({
    name: '',
    phone: '',
    trade: 'Plumber',
    assignedBlock: 'Block-A',
    shift: 'Day Shift (08:00 AM - 05:00 PM)',
    specialtiesText: 'Pipe & Valve Repair'
  });

  const showToast = (type: 'success' | 'error', text: string, waLink?: string) => {
    setActionToast({ type, text, waLink });
    setTimeout(() => setActionToast(null), 5500);
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset active nav when switching staff persona
  useEffect(() => {
    setActiveNav('dashboard');
  }, [currentUser.id]);

  // Department-specific state (role-normalized)
  const role = currentUser.role;
  const normRole = normalizeRole(currentUser.role, currentUser.loginId);
  const isAdmissionStaff = normRole === 'FEE_STAFF';
  const isMess = normRole === 'MESS_INCHARGE';
  const isCleaning = normRole === 'CLEANING_INCHARGE';
  const isMaintenance = normRole === 'MAINTENANCE_INCHARGE';
  const isSecurity = normRole === 'SECURITY_GUARD';
  const hasWorkerManagementAccess = isMaintenance || isCleaning || isMess || isSecurity || normRole === 'WARDEN';

  // Fetch tenant-scoped applications when Fee Staff logs in
  useEffect(() => {
    if (mounted && isAdmissionStaff) {
      refreshApplicationsFromServer();
    }
  }, [mounted, isAdmissionStaff]);

  const activeTenantId = currentUser.tenantId || hostel.tenantId || 'hostel_main_01';
  const tenantScopedApplications = googleDocForms.filter(
    f => !f.tenantId || f.tenantId === activeTenantId
  );
  const activeWorkersList = dutyMembers.filter(w => w.isActive !== false);
  const getWorkerOpenTicketCount = (worker: DutyMember) => {
    const liveCount = complaints.filter(
      c =>
        c.status !== 'resolved' &&
        (c.assignedWorkerId === worker.id ||
          (c.assignedWorkerName && c.assignedWorkerName.toLowerCase().includes(worker.name.toLowerCase())))
    ).length;
    return liveCount || worker.openTicketsCount || 0;
  };

  const handleOpenAddWorker = () => {
    setWorkerForm({
      name: '',
      phone: '+91 ',
      trade: isCleaning ? 'Housekeeper' : isMess ? 'Head Cook' : 'Plumber',
      assignedBlock: 'All Blocks',
      shift: 'Day Shift (08:00 AM - 05:00 PM)',
      specialtiesText: ''
    });
    setShowAddWorkerModal(true);
  };

  const handleOpenEditWorker = (worker: DutyMember) => {
    setWorkerForm({
      name: worker.name,
      phone: worker.phone || worker.contact || '',
      trade: worker.trade || worker.role || 'Maintenance Technician',
      assignedBlock: worker.assignedBlock || worker.block || 'All Blocks',
      shift: worker.shift || 'Day Shift (08:00 AM - 05:00 PM)',
      specialtiesText: (worker.specialties || []).join(', ')
    });
    setEditingWorker(worker);
  };

  const handleSaveNewWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    setWorkerSubmitting(true);
    const specialties = workerForm.specialtiesText
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    const res = await addWorker({
      tenantId: activeTenantId,
      name: workerForm.name.trim(),
      role: workerForm.trade.trim(),
      trade: workerForm.trade.trim(),
      block: workerForm.assignedBlock,
      assignedBlock: workerForm.assignedBlock,
      contact: workerForm.phone.trim(),
      phone: workerForm.phone.trim(),
      shift: workerForm.shift,
      specialties: specialties.length > 0 ? specialties : [workerForm.trade],
      isActive: true,
      status: 'active'
    });
    setWorkerSubmitting(false);
    if (res.success) {
      setShowAddWorkerModal(false);
      showToast('success', res.message);
    } else {
      showToast('error', res.message);
    }
  };

  const handleSaveEditedWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWorker) return;
    setWorkerSubmitting(true);
    const specialties = workerForm.specialtiesText
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    const res = await updateWorker(editingWorker.id, {
      name: workerForm.name.trim(),
      phone: workerForm.phone.trim(),
      contact: workerForm.phone.trim(),
      trade: workerForm.trade.trim(),
      role: workerForm.trade.trim(),
      assignedBlock: workerForm.assignedBlock,
      block: workerForm.assignedBlock,
      shift: workerForm.shift,
      specialties: specialties.length > 0 ? specialties : editingWorker.specialties
    });
    setWorkerSubmitting(false);
    if (res.success) {
      setEditingWorker(null);
      showToast('success', res.message);
    } else {
      showToast('error', res.message);
    }
  };

  const handleConfirmDeactivateWorker = async () => {
    if (!deactivatingWorker) return;
    setWorkerSubmitting(true);
    const res = await deactivateWorker(deactivatingWorker.id);
    setWorkerSubmitting(false);
    setDeactivatingWorker(null);
    showToast(res.success ? 'success' : 'error', res.message);
  };

  // Admission / Fee Incharge Data
  const pendingAdmissions = tenantScopedApplications.filter(f => f.status === 'submitted_pending_audit' || f.status === 'submitted');
  const verifiedAdmissions = tenantScopedApplications.filter(f => f.status === 'verified');
  const totalCollected = fees.reduce((acc, f) => acc + (f.paidAmount || 0), 0) || 90250;
  const totalPendingFee = fees.reduce((acc, f) => acc + (f.dueAmount || 0), 0) || 164750;

  // Mess Data
  const pendingGroceries = groceries.filter(g => g.status === 'pending_warden_approval');
  const expectedDinersCount = 418;
  const mealSkipsCount = 44;

  // Complaints for this department
  const myComplaints = complaints.filter(c => 
    isAdmissionStaff ? c.category === 'fee_dispute' || c.category === 'other' :
    isMess ? c.category === 'mess_food' :
    isCleaning ? c.category === 'room_cleaning' :
    isMaintenance ? c.category === 'hot_water' || c.category === 'plumbing' || c.category === 'electrical' :
    c.category === 'security_access' || c.category === 'other'
  );

  // Handlers for Admission Staff Approvals
  const handleApproveAdmission = async (appId: string, studentName: string) => {
    setApprovedAdmissionIds(prev => [...prev, appId]);
    const res = await verifyAndApproveGoogleDocForm(appId, 37000);
    setSelectedAppForDetails(null);
    showToast(
      res.success ? 'success' : 'error',
      res.success
        ? `Admission approved for ${studentName}! Official receipt & login credentials dispatched (Reply-To: ${hostel.officialEmail || 'office@hostelvoice.edu'}).`
        : res.message,
      res.waLink
    );
  };

  const handleRejectAdmission = async (appId: string) => {
    const reason = prompt('Please state reason for admission rejection or correction request:', 'Fee transaction receipt unverified with banking gateway.');
    if (reason) {
      rejectGoogleDocForm(appId, reason);
      try {
        await fetch('/api/applications', {
          method: 'PATCH',
          headers: buildAuthHeaders(currentUser, hostel),
          body: JSON.stringify({ id: appId, status: 'rejected', rejectionReason: reason })
        });
      } catch {}
      setSelectedAppForDetails(null);
      showToast('success', 'Application marked as Rejected / Correction Required.');
    }
  };

  // Get department title
  const getDeptTitle = () => {
    if (isAdmissionStaff) return 'Admission & Accounts Portal';
    if (isMess) return 'Mess & Catering Portal';
    if (isCleaning) return 'Housekeeping & Sanitization Portal';
    if (isMaintenance) return 'Facilities & Maintenance Portal';
    return 'Main Gate Security Portal';
  };

  // Starting alphabet for avatar badge
  const initials = getStartingAlphabet(currentUser.name);

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-800 font-apple antialiased">
      {/* ========================================================================= */}
      {/* 1. LEFT SIDEBAR NAVIGATION                                                */}
      {/* ========================================================================= */}
      <aside className="w-64 bg-white border-r border-slate-200/90 flex flex-col shrink-0 h-screen sticky top-0 z-40 select-none">
        
        {/* Brand Header with Institutional Emblem & Name */}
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
              {getDeptTitle()}
            </span>
          </div>
        </div>

        {/* Sidebar Nav Items */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 text-[13px] font-medium">
          <div>
            <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              CORE OPERATIONS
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

              {/* ADMISSION STAFF (FEES INCHARGE) ITEMS */}
              {isAdmissionStaff && (
                <>
                  <button
                    onClick={() => setActiveNav('fee_ledger')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                      activeNav === 'fee_ledger'
                        ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <CreditCard className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                      <span>2. Fee Collection Ledger</span>
                    </div>
                  </button>

                  <button
                    onClick={() => setActiveNav('admission_approvals')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                      activeNav === 'admission_approvals'
                        ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <UserCheck className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                      <span>3. Student Applications</span>
                    </div>
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                      {pendingAdmissions.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveNav('receipts')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                      activeNav === 'receipts'
                        ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                      <span>4. Payment Receipts</span>
                    </div>
                  </button>

                  <button
                    onClick={() => setActiveNav('facility_gallery')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                      activeNav === 'facility_gallery'
                        ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-amber-500" strokeWidth={1.75} />
                      <span>5. Facility &amp; Room Photos</span>
                    </div>
                    <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {facilityPhotos.length}
                    </span>
                  </button>
                </>
              )}

              {/* MESS INCHARGE ITEMS */}
              {isMess && (
                <>
                  <button
                    onClick={() => setActiveNav('diner_gauge')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                      activeNav === 'diner_gauge'
                        ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Utensils className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                      <span>2. Live Diner Gauge</span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      418 Diners
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveNav('groceries')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                      activeNav === 'groceries'
                        ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Package className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                      <span>3. Grocery Indents</span>
                    </div>
                    <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {pendingGroceries.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveNav('kitchen_duty')}
                    className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                      activeNav === 'kitchen_duty'
                        ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Users className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                      <span>4. Kitchen Staff Roster</span>
                    </div>
                  </button>

                  <button
                    onClick={() => setActiveNav('food_feedback')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                      activeNav === 'food_feedback'
                        ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Star className="w-4 h-4 text-amber-500" strokeWidth={1.75} />
                      <span>5. Food Feedback & Reviews</span>
                    </div>
                    <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold flex items-center justify-center">
                      {mealFeedbacks.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveNav('menu_preparing')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                      activeNav === 'menu_preparing'
                        ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Edit3 className="w-4 h-4 text-emerald-600" strokeWidth={1.75} />
                      <span>6. Menu Preparing</span>
                    </div>
                    <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                      7 Days
                    </span>
                  </button>
                </>
              )}

              {/* CLEANING INCHARGE ITEMS */}
              {isCleaning && (
                <>
                  <button
                    onClick={() => setActiveNav('cleaning_requests')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                      activeNav === 'cleaning_requests'
                        ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                      <span>2. Housekeeping Requests</span>
                    </div>
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                      {housekeepingTasks.filter(t => t.status !== 'Completed').length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveNav('sanitization')}
                    className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                      activeNav === 'sanitization'
                        ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                      <span>3. Floor Sanitization Log</span>
                    </div>
                  </button>
                </>
              )}

              {/* MAINTENANCE INCHARGE ITEMS */}
              {isMaintenance && (
                <>
                  <button
                    onClick={() => setActiveNav('geysers')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                      activeNav === 'geysers'
                        ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Flame className="w-4 h-4 text-amber-500" strokeWidth={1.75} />
                      <span>2. Geyser & Hot Water</span>
                    </div>
                    <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                      {geyserTelemetry.solarTemp}°C Optimal
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveNav('repairs')}
                    className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                      activeNav === 'repairs'
                        ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Wrench className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                      <span>3. Plumbing & Electrical</span>
                    </div>
                  </button>
                </>
              )}

              {/* SECURITY GUARD ITEMS */}
              {isSecurity && (
                <>
                  <button
                    onClick={() => setActiveNav('gate_scanner')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                      activeNav === 'gate_scanner'
                        ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" strokeWidth={1.75} />
                      <span>2. Gate Pass Scanner</span>
                    </div>
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center">
                      {gatePasses.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveNav('curfew')}
                    className={`w-full flex items-center px-3 py-2.5 rounded-xl transition-all ${
                      activeNav === 'curfew'
                        ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                      <span>3. Night Curfew Monitor</span>
                    </div>
                  </button>

                  <button
                    onClick={() => setActiveNav('visitor_register')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                      activeNav === 'visitor_register'
                        ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Users className="w-4 h-4 text-blue-600" strokeWidth={1.75} />
                      <span>4. Visitor &amp; Guest Register</span>
                    </div>
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                      {visitorLogs.filter(v => v.status === 'checked_in').length}
                    </span>
                  </button>
                </>
              )}

              {/* Department Grievance Queue */}
              <button
                onClick={() => setActiveNav('dept_complaints')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'dept_complaints'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-500" strokeWidth={1.75} />
                  <span>SLA Grievance Queue</span>
                </div>
                <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                  {myComplaints.length}
                </span>
              </button>

              {/* Manage Workers & Staff Directory */}
              {hasWorkerManagementAccess && (
                <button
                  onClick={() => setActiveNav('workers')}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                    activeNav === 'workers'
                      ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Users className="w-4 h-4 text-emerald-600" strokeWidth={1.75} />
                    <span>Manage Workers & Staff</span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    {activeWorkersList.length} Active
                  </span>
                </button>
              )}

              {/* Staff Profile & Credentials */}
              <button
                onClick={() => setActiveNav('profile')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                  activeNav === 'profile'
                    ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <UserIcon className="w-4 h-4 text-blue-600" strokeWidth={1.75} />
                  <span>Profile & Credentials</span>
                </div>
                <span className="text-[10px] font-bold text-blue-600 bg-blue-100/60 px-1.5 py-0.5 rounded">
                  Edit
                </span>
              </button>
            </nav>
          </div>
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-100 bg-white">
          <div className="flex items-center justify-between px-2 py-1.5 rounded-xl bg-slate-50 border border-slate-100">
            <button
              onClick={() => setActiveNav('profile')}
              className="flex items-center gap-2 text-left flex-1 min-w-0 mr-1 hover:opacity-80 transition-opacity"
              title="View & Edit Staff Profile"
            >
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shadow-2xs shrink-0 ${getAlphabetBadgeColor(currentUser.name)}`}>
                {initials}
              </div>
              <div className="overflow-hidden">
                <span className="font-bold text-slate-900 text-xs block truncate leading-tight">
                  {currentUser.name}
                </span>
                <span className="text-[10px] text-slate-400 block truncate">
                  {currentUser.roleTitle}
                </span>
              </div>
            </button>
            <button
              onClick={logout}
              className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 2. MAIN CONTENT AREA                                                      */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-slate-200/80 px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <span className="text-slate-400 text-xs">Portal</span>
            <span className="text-slate-300">/</span>
            <span className="font-bold text-slate-800 text-xs capitalize">
              {activeNav.replace('_', ' ')}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors shadow-2xs flex items-center justify-center cursor-pointer"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            <button
              onClick={() => setActiveNav('profile')}
              className="text-right hover:opacity-80 transition-opacity"
              title="View & Edit Staff Profile"
            >
              <span className="font-semibold text-slate-800 text-xs block leading-tight">
                {currentUser.name}
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                ID: {currentUser.loginId}
              </span>
            </button>
            <button
              onClick={logout}
              className="border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-xl transition-colors shadow-2xs flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Dynamic Page Views Container */}
        <main className="p-8 space-y-6 flex-1">
          {actionToast && (
            <div
              className={`rounded-2xl px-4 py-3 border text-xs font-medium flex flex-wrap items-center justify-between gap-3 shadow-sm ${
                actionToast.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-2">
                {actionToast.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span>{actionToast.text}</span>
              </div>
              <div className="flex items-center gap-2">
                {actionToast.waLink && (
                  <a
                    href={actionToast.waLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded-lg font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Send WhatsApp
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActionToast(null)}
                  className="text-slate-500 hover:text-slate-800 p-1 rounded-lg"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW: DASHBOARD (Home summary for each Incharge role)             */}
          {/* ================================================================= */}
          {activeNav === 'dashboard' && (
            <div className="space-y-6">
              
              {/* Row 1: KPI Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                
                {/* Metric 1 */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
                  <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                    <span>
                      {isAdmissionStaff 
                        ? 'Submitted Applications' 
                        : isMess 
                        ? 'Active Diners Tonight' 
                        : isSecurity 
                        ? 'Active Gate Passes' 
                        : 'Active Facility Units'}
                    </span>
                    <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full text-[10px] font-semibold">
                      {isAdmissionStaff ? `Tenant: ${activeTenantId}` : isSecurity ? 'Gate Post' : 'Total'}
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-slate-900 mt-2 tracking-tight">
                    {isAdmissionStaff 
                      ? tenantScopedApplications.length 
                      : isMess 
                      ? '418 Diners' 
                      : isSecurity 
                      ? `${gatePasses.length} Passes` 
                      : '2 Units'}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {isAdmissionStaff
                      ? `${verifiedAdmissions.length} Verified • ${pendingAdmissions.length} Pending`
                      : isMess
                      ? 'Opted out: 44'
                      : isSecurity
                      ? `${gatePasses.filter(g => g.status === 'departed' || g.status === 'left_campus' || g.status === 'overdue').length} Outside • ${gatePasses.filter(g => g.status === 'active').length} Active Passes`
                      : `${activeWorkersList.length} Active Staff On Duty`}
                  </div>
                </div>

                {/* Metric 2 */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
                  <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                    <span>
                      {isAdmissionStaff 
                        ? 'Admission Queue' 
                        : isMess 
                        ? 'Grocery Stock Indents' 
                        : isSecurity 
                        ? 'Campus Visitors' 
                        : 'Daily Sanitization'}
                    </span>
                    <span className="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full text-[10px] font-semibold">
                      Live
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-slate-900 mt-2 tracking-tight">
                    {isAdmissionStaff 
                      ? `${pendingAdmissions.length} Pending` 
                      : isMess 
                      ? `${pendingGroceries.length} Indents` 
                      : isSecurity 
                      ? `${visitorLogs.filter(v => v.status === 'checked_in').length} Inside Campus` 
                      : '100% Certified'}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {isAdmissionStaff 
                      ? 'Awaiting Fee Staff verification' 
                      : isMess 
                      ? 'Approved by Warden' 
                      : isSecurity 
                      ? `${visitorLogs.length} Total Visits Recorded Today` 
                      : 'All floors disinfected'}
                  </div>
                </div>

                {/* Metric 3 */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
                  <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                    <span>
                      {isAdmissionStaff 
                        ? 'Total Fee Collected' 
                        : isMess 
                        ? 'Daily Diet Composition' 
                        : isSecurity 
                        ? 'Night Curfew Attendance' 
                        : 'Geyser Status'}
                    </span>
                    <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-[10px] font-semibold">
                      {isSecurity ? '21:30 IST' : 'System'}
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-slate-900 mt-2 tracking-tight">
                    {isAdmissionStaff 
                      ? `₹${totalCollected.toLocaleString()}` 
                      : isMess 
                      ? '260 Veg / 158 Non' 
                      : isSecurity 
                      ? `${curfewList.filter(c => c.status === 'Checked In').length} / ${curfewList.length} In` 
                      : `${geyserTelemetry.solarTemp}°C Optimal`}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {isAdmissionStaff 
                      ? `Pending: ₹${totalPendingFee.toLocaleString()}` 
                      : isMess 
                      ? 'Auto-requisition calculated' 
                      : isSecurity 
                      ? `${curfewList.filter(c => c.status !== 'Checked In').length} Out / Pending Verification` 
                      : 'Solar hot water active'}
                  </div>
                </div>

                {/* Metric 4 */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
                  <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                    <span>{isSecurity ? 'Main Security Post' : 'Department Grievances'}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      isSecurity ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                    }`}>
                      {isSecurity ? 'Live' : 'Attention'}
                    </span>
                  </div>
                  <div className={`text-2xl font-bold mt-2 tracking-tight ${isSecurity ? 'text-slate-900' : 'text-amber-500'}`}>
                    {isSecurity ? 'Online & Active' : (myComplaints.length || 0)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {isSecurity ? '24/7 Security Gate Monitoring' : 'SLA Clock Active'}
                  </div>
                </div>
              </div>

              {/* Row 2: Official Staff Identity Card */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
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
                      My Official Staff Identity Card
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Institutional administrative identity proof with tamper-resistant QR verification.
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
                      onClick={() => alert(`Downloading official ID Card for ${currentUser.name}...`)}
                      className="border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF</span>
                    </button>
                    <button
                      onClick={() => window.print()}
                      className="border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print Card</span>
                    </button>
                  </div>
                </div>

                {/* 3D Flip Staff Card */}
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
                      {/* FRONT */}
                      <div 
                        className={`w-full overflow-hidden rounded-2xl ${isCardFlipped ? 'hidden' : 'block'}`}
                        style={{ backfaceVisibility: 'hidden' }}
                      >
                        <div className="bg-[#1E293B] text-white px-4 py-2.5 flex items-center justify-between text-[11px] font-bold tracking-wider uppercase">
                          <div>
                            <span className="block text-[9px] text-slate-300 font-normal">
                              {hostel.trustName || 'SRI KRISHNADEVARAYA EDUCATIONAL TRUST'}
                            </span>
                            <span className="text-[11px] font-semibold text-white">
                              {hostel.name ? hostel.name.toUpperCase() : 'SIR MVIT HOSTEL'}
                            </span>
                          </div>
                          <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2 py-0.5 rounded text-[10px]">
                            OFFICIAL STAFF
                          </span>
                        </div>

                        <div className="p-5 flex items-center justify-between gap-4 bg-white">
                          <div className="w-16 h-16 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-2xl shadow-xs shrink-0">
                            {initials}
                          </div>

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
                              Role: <strong className="text-slate-800">{currentUser.roleTitle}</strong>
                            </p>
                            <p className="text-[11px] text-slate-600">
                              Hostel: <span className="text-slate-800 font-medium">{hostel.campus || 'Sir MVIT Main Campus'}</span>
                            </p>
                            <p className="text-[11px] text-slate-600">
                              Dept: <span className="text-slate-800 font-medium">{currentUser.inchargeDepartment || 'Administration'}</span>
                            </p>
                            <p className="text-[11px] text-slate-600">
                              Valid: <span className="text-slate-800 font-semibold">2026 - 2027</span>
                            </p>
                          </div>

                          <div className="shrink-0 flex flex-col items-center">
                            <div className="w-14 h-14 bg-white p-1 rounded-lg border border-slate-200 flex items-center justify-center">
                              <QrCode className="w-12 h-12 text-slate-900" />
                            </div>
                            <span className="text-[9px] font-mono text-slate-400 mt-1 uppercase">VERIFIED</span>
                          </div>
                        </div>

                        <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                          <span>Card No: SH-ID-{currentUser.loginId}-2026</span>
                          <span className="font-sans font-medium text-slate-600">{hostel.wardenName || 'Dr. Vikram Malhotra'} (Chief Warden)</span>
                        </div>
                      </div>

                      {/* BACK */}
                      <div 
                        className={`w-full overflow-hidden rounded-2xl bg-white ${isCardFlipped ? 'block' : 'hidden'}`}
                        style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                      >
                        <div className="bg-[#1E293B] text-white px-4 py-2.5 text-[11px] font-bold tracking-wider uppercase">
                          {hostel.name ? hostel.name.toUpperCase() : 'SIR MVIT HOSTEL'} • STAFF CREDENTIALS
                        </div>
                        <div className="p-5 space-y-2 text-xs text-slate-600 bg-white">
                          <div>
                            <span className="font-bold text-slate-800 block text-[11px]">Department Authority:</span>
                            <span>{currentUser.roleTitle}</span>
                          </div>
                          <div>
                            <span className="font-bold text-slate-800 block text-[11px]">Official Emergency Helpline:</span>
                            <span className="font-mono text-slate-600">{hostel.wardenContact || '+91 98555 66778'}</span>
                          </div>
                          <div className="pt-1 text-[10px] text-slate-400 border-t border-slate-100">
                            Authorized personnel for {hostel.name || 'Sir MVIT Hostel'} operations.
                          </div>
                        </div>
                        <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                          <span>Status: ACTIVE STAFF</span>
                          <span>Security Seal: VERIFIED</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-center mt-3 text-xs text-slate-400 group-hover:text-blue-600 flex items-center justify-center gap-1.5 transition-colors">
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Click card or click here to flip Front / Back</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}


          {/* ================================================================= */}
          {/* VIEW: LIVE DINER GAUGE (MESS INCHARGE)                            */}
          {/* ================================================================= */}
          {activeNav === 'diner_gauge' && isMess && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <Utensils className="w-5 h-5 text-emerald-600" />
                    <span>Live Diner Headcount Gauge & Auto-Requisition Scaler</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Real-time confirmed residents vs. 1-tap meal skips. Automatically scales kitchen raw materials.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIndentSentToast(true);
                    setTimeout(() => setIndentSentToast(false), 3500);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Indent to Chief Warden</span>
                </button>
              </div>

              {indentSentToast && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>✓ Live Requisition Indent (Rice: 83.6kg, Dal: 20.9kg, Veg: 52.3kg) dispatched to Chief Warden!</span>
                </div>
              )}

              {/* Headcount Stat Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-400 block text-[11px] font-semibold">Total Residents</span>
                  <span className="text-2xl font-extrabold text-slate-900 mt-1 block">462</span>
                  <span className="text-[10px] text-slate-500">Registered Students</span>
                </div>

                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                  <span className="text-emerald-700 block text-[11px] font-semibold">Confirmed Diners Tonight</span>
                  <span className="text-2xl font-extrabold text-emerald-700 mt-1 block">418 Diners</span>
                  <span className="text-[10px] text-emerald-600 font-medium">90.5% Attendance</span>
                </div>

                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                  <span className="text-amber-800 block text-[11px] font-semibold">Meal Skips / Opt-Outs</span>
                  <span className="text-2xl font-extrabold text-amber-800 mt-1 block">44 Skips</span>
                  <span className="text-[10px] text-amber-700 font-medium">Saved 8.8 kg Food Waste</span>
                </div>

                <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
                  <span className="text-blue-800 block text-[11px] font-semibold">Diet Preference Split</span>
                  <div className="text-base font-bold text-blue-900 mt-1">
                    🥗 260 Veg <span className="text-slate-400 text-xs">•</span> 🍗 158 Non
                  </div>
                  <span className="text-[10px] text-blue-700 font-medium">Clean Kitchen Segregation</span>
                </div>
              </div>

              {/* Auto-Requisition Scaler Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-blue-600" />
                    <span>Auto-Requisition Raw Materials (Scaled for 418 Confirmed Diners)</span>
                  </h3>
                  <span className="text-[11px] text-slate-500 font-medium">Standard Portion: 200g Carb + 50g Protein</span>
                </div>

                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-4">Commodity / Ingredient</th>
                        <th className="py-2.5 px-4">Standard Formula</th>
                        <th className="py-2.5 px-4">Full Capacity (462)</th>
                        <th className="py-2.5 px-4">Scaled for Confirmed (418)</th>
                        <th className="py-2.5 px-4 text-emerald-600 font-bold">Waste Saved</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-4 font-bold text-slate-900">Sona Masoori / Basmati Rice</td>
                        <td className="py-2.5 px-4 text-slate-500">200g / student</td>
                        <td className="py-2.5 px-4 font-mono">92.4 kg</td>
                        <td className="py-2.5 px-4 font-mono font-bold text-blue-700">83.6 kg</td>
                        <td className="py-2.5 px-4 font-bold text-emerald-600">8.8 kg saved</td>
                      </tr>
                      <tr className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-4 font-bold text-slate-900">Toor Dal / Pulses</td>
                        <td className="py-2.5 px-4 text-slate-500">50g / student</td>
                        <td className="py-2.5 px-4 font-mono">23.1 kg</td>
                        <td className="py-2.5 px-4 font-mono font-bold text-blue-700">20.9 kg</td>
                        <td className="py-2.5 px-4 font-bold text-emerald-600">2.2 kg saved</td>
                      </tr>
                      <tr className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-4 font-bold text-slate-900">Farm Fresh Vegetables & Paneer</td>
                        <td className="py-2.5 px-4 text-slate-500">125g / student</td>
                        <td className="py-2.5 px-4 font-mono">57.7 kg</td>
                        <td className="py-2.5 px-4 font-mono font-bold text-blue-700">52.3 kg</td>
                        <td className="py-2.5 px-4 font-bold text-emerald-600">5.4 kg saved</td>
                      </tr>
                      <tr className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-4 font-bold text-slate-900">Fresh Milk & Curd</td>
                        <td className="py-2.5 px-4 text-slate-500">150ml / student</td>
                        <td className="py-2.5 px-4 font-mono">69.3 Liters</td>
                        <td className="py-2.5 px-4 font-mono font-bold text-blue-700">62.7 Liters</td>
                        <td className="py-2.5 px-4 font-bold text-emerald-600">6.6 L saved</td>
                      </tr>
                      <tr className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-4 font-bold text-slate-900">Refined Sunflower Oil & Spices</td>
                        <td className="py-2.5 px-4 text-slate-500">30ml / student</td>
                        <td className="py-2.5 px-4 font-mono">13.8 Liters</td>
                        <td className="py-2.5 px-4 font-mono font-bold text-blue-700">12.5 Liters</td>
                        <td className="py-2.5 px-4 font-bold text-emerald-600">1.3 L saved</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>


            </div>
          )}


          {/* ================================================================= */}
          {/* VIEW: KITCHEN STAFF DUTY ROSTER (MESS INCHARGE)                   */}
          {/* ================================================================= */}
          {activeNav === 'kitchen_duty' && isMess && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-600" />
                    <span>Kitchen Staff Duty Roster & Food Safety Quality Score</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Duty shifts, culinary personnel attendance, and daily kitchen inspection rating.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="bg-emerald-50 text-emerald-700 font-bold text-xs px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
                    Hygiene Rating: 4.8 / 5.0
                  </span>
                </div>
              </div>

              {/* Staff Table */}
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Staff Member</th>
                      <th className="py-3 px-4">Designation</th>
                      <th className="py-3 px-4">Duty Shift</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rosterStaff.map(s => (
                      <tr key={s.id} className="hover:bg-slate-50/60">
                        <td className="py-3 px-4 font-bold text-slate-900">{s.name}</td>
                        <td className="py-3 px-4 text-slate-700">{s.role}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">{s.shift}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">{s.contact}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            s.status === 'On Duty' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}>
                            {s.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setRosterStaff(prev => prev.map(item => item.id === s.id ? { ...item, status: item.status === 'On Duty' ? 'Standby' : 'On Duty' } : item));
                            }}
                            className="text-xs text-blue-600 hover:text-blue-800 font-semibold"
                          >
                            Toggle Status
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}


          {/* ================================================================= */}
          {/* VIEW: FOOD FEEDBACK & STUDENT REVIEWS (MESS INCHARGE)             */}
          {/* ================================================================= */}
          {activeNav === 'food_feedback' && isMess && (
            <div className="space-y-6">
              {/* Header */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                      <Utensils className="w-5 h-5 text-amber-500" />
                      <span>Student Meal Feedback & Catering Quality Log</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Live student ratings, meal assessments, and daily dining feedback for kitchen operations.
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
                    <span className="text-[11px] text-slate-500 font-medium">Average Score</span>
                    <div className="text-xl font-bold text-slate-900 mt-1 flex items-center gap-1">
                      <span>{mealFeedbacks.length > 0 ? (mealFeedbacks.reduce((s, f) => s + f.rating, 0) / mealFeedbacks.length).toFixed(1) : '4.8'}</span>
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    </div>
                    <span className="text-[10px] text-emerald-600 font-medium">Target: &ge; 4.0 ★</span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[11px] text-slate-500 font-medium">Total Feedback</span>
                    <div className="text-xl font-bold text-slate-900 mt-1">{mealFeedbacks.length}</div>
                    <span className="text-[10px] text-slate-500">Live Resident Entries</span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[11px] text-slate-500 font-medium">Satisfaction Rate</span>
                    <div className="text-xl font-bold text-emerald-600 mt-1">
                      {mealFeedbacks.length > 0 
                        ? `${Math.round((mealFeedbacks.filter(f => f.rating >= 4).length / mealFeedbacks.length) * 100)}%`
                        : '100%'}
                    </div>
                    <span className="text-[10px] text-slate-500">Positive Ratings (&ge;4★)</span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[11px] text-slate-500 font-medium">Attention Required</span>
                    <div className="text-xl font-bold text-amber-500 mt-1">
                      {mealFeedbacks.filter(f => f.rating <= 2).length}
                    </div>
                    <span className="text-[10px] text-amber-600 font-medium">Low Score Tickets</span>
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
                        onClick={() => setMessFeedbackSlot(slot)}
                        className={`px-3 py-1.5 rounded-lg capitalize transition-all cursor-pointer ${
                          messFeedbackSlot === slot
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
                      value={messFeedbackSearch}
                      onChange={(e) => setMessFeedbackSearch(e.target.value)}
                      placeholder="Search student or comments..."
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:border-blue-500 outline-none"
                    />
                  </div>
                </div>

                {/* Feedback List */}
                <div className="space-y-3">
                  {(() => {
                    const filtered = mealFeedbacks.filter(fb => {
                      if (messFeedbackSlot !== 'all' && fb.mealType !== messFeedbackSlot) return false;
                      if (!messFeedbackSearch.trim()) return true;
                      const q = messFeedbackSearch.toLowerCase();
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
          {/* VIEW: MENU PREPARING & WEEKLY TIMETABLE EDITOR (MESS INCHARGE)    */}
          {/* ================================================================= */}
          {activeNav === 'menu_preparing' && isMess && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                      <Utensils className="w-5 h-5 text-emerald-600" />
                      <span>Menu Preparing & Weekly Timetable Studio</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Prepare and update daily Breakfast, Lunch, Evening Snacks &amp; Dinner menus. Saved updates sync live to Student &amp; Warden portals.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full self-start">
                    {prepDay} • {prepMealSlot.toUpperCase()}
                  </span>
                </div>

                {prepSavedMsg && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{prepSavedMsg}</span>
                  </div>
                )}

                {/* Day Selector Tabs */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                    1. Select Day of Week
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as DayOfWeek[]).map(day => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setPrepDay(day)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          prepDay === day
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                        }`}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Meal Slot Selector Tabs */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                    2. Select Meal Slot to Prepare
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {([
                      { key: 'breakfast', label: '🌅 Breakfast', defaultTime: '07:30 AM - 09:30 AM' },
                      { key: 'lunch', label: '☀️ Lunch', defaultTime: '12:30 PM - 02:30 PM' },
                      { key: 'snacks', label: '☕ Evening Snacks', defaultTime: '04:30 PM - 05:45 PM' },
                      { key: 'dinner', label: '🌙 Dinner', defaultTime: '07:30 PM - 09:45 PM' },
                    ] as Array<{ key: MealType; label: string; defaultTime: string }>).map(slot => (
                      <button
                        key={slot.key}
                        type="button"
                        onClick={() => setPrepMealSlot(slot.key)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          prepMealSlot === slot.key
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-500/20'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="font-bold text-xs">{slot.label}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{slot.defaultTime}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Menu Preparation Form */}
                <form onSubmit={handleSavePreparedMenu} className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
                  <div className="lg:col-span-7 space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Prepared Dish Items (one item per line or comma-separated)
                      </label>
                      <textarea
                        rows={5}
                        required
                        value={prepItemsText}
                        onChange={(e) => setPrepItemsText(e.target.value)}
                        placeholder={'Idli & Vada\nSambar & Coconut Chutney\nMasala Chai / Coffee'}
                        className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50/60 text-slate-900 text-xs font-medium focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none"
                      />
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-semibold text-slate-400">Quick Add Dish:</span>
                        {['Steamed Rice', 'Chapati / Phulka', 'Dal Tadka', 'Paneer Butter Masala', 'Curd & Pickle', 'Fresh Fruit Salad'].map(dish => (
                          <button
                            key={dish}
                            type="button"
                            onClick={() =>
                              setPrepItemsText(prev => (prev.trim() ? `${prev.trim()}\n${dish}` : dish))
                            }
                            className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-200 transition cursor-pointer"
                          >
                            + {dish}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Preparation Notes / Chef Description
                      </label>
                      <input
                        type="text"
                        value={prepDescription}
                        onChange={(e) => setPrepDescription(e.target.value)}
                        placeholder="e.g. Freshly steamed low-oil breakfast with sprouted salad"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 text-slate-900 text-xs focus:bg-white focus:border-emerald-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-4 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Serving Time</label>
                      <input
                        type="text"
                        value={prepTime}
                        onChange={(e) => setPrepTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Calories</label>
                        <input
                          type="number"
                          min={100}
                          max={2000}
                          value={prepCalories}
                          onChange={(e) => setPrepCalories(Number(e.target.value))}
                          className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono text-slate-900 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Protein</label>
                        <input
                          type="text"
                          value={prepProtein}
                          onChange={(e) => setPrepProtein(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono text-slate-900 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Carbs</label>
                        <input
                          type="text"
                          value={prepCarbs}
                          onChange={(e) => setPrepCarbs(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono text-slate-900 outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Diet Tags (comma-separated)</label>
                      <input
                        type="text"
                        value={prepDietTags}
                        onChange={(e) => setPrepDietTags(e.target.value)}
                        placeholder="High Protein, Low Oil, Jain Option"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 outline-none"
                      />
                    </div>

                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={prepSpecialDiet}
                        onChange={(e) => setPrepSpecialDiet(e.target.checked)}
                        className="w-4 h-4 accent-emerald-600 rounded"
                      />
                      <span>Mark as Chef&apos;s Special / High-Nutrition Meal</span>
                    </label>

                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Save &amp; Publish {prepDay} {prepMealSlot} Menu</span>
                    </button>
                  </div>
                </form>

                {/* Live Day Preview Grid */}
                <div className="pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                    Live Prepared Menu Preview — {prepDay}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {(() => {
                      const dayData = weeklyMenu.find(m => m.day === prepDay) || weeklyMenu[0];
                      if (!dayData) return null;
                      return (['breakfast', 'lunch', 'snacks', 'dinner'] as MealType[]).map(slot => {
                        const m = dayData[slot];
                        return (
                          <div
                            key={slot}
                            onClick={() => setPrepMealSlot(slot)}
                            className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                              prepMealSlot === slot
                                ? 'bg-emerald-50/70 border-emerald-400 shadow-2xs'
                                : 'bg-slate-50/60 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="font-bold text-xs text-slate-900 capitalize">{slot}</span>
                              <span className="text-[10px] font-mono text-slate-500">{m.calories} kcal</span>
                            </div>
                            <p className="text-[10px] text-slate-400 mb-2">{m.time}</p>
                            <ul className="space-y-1 text-xs text-slate-700">
                              {m.items.map((it, idx) => (
                                <li key={idx} className="truncate">• {it}</li>
                              ))}
                            </ul>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW: HOUSEKEEPING REQUESTS (CLEANING INCHARGE)                   */}
          {/* ================================================================= */}
          {activeNav === 'cleaning_requests' && isCleaning && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-blue-600" />
                    <span>Resident Housekeeping & Room Cleaning Requests</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Student-submitted room cleaning appointments and janitorial assignments.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Room / Unit</th>
                      <th className="py-3 px-4">Resident Student</th>
                      <th className="py-3 px-4">Scheduled Slot</th>
                      <th className="py-3 px-4">Special Instructions</th>
                      <th className="py-3 px-4">Assigned Janitor</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {housekeepingTasks.map(t => (
                      <tr key={t.id} className="hover:bg-slate-50/60">
                        <td className="py-3 px-4 font-bold text-slate-900">{t.room}</td>
                        <td className="py-3 px-4 text-slate-700">{t.student}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">{t.time}</td>
                        <td className="py-3 px-4 text-slate-500 italic">{t.note}</td>
                        <td className="py-3 px-4 font-semibold text-slate-800">{t.cleaner}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            t.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                            t.status === 'In Progress' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}>
                            {t.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {t.status !== 'Completed' ? (
                            <button
                              type="button"
                              onClick={() => {
                                setHousekeepingTasks(prev => prev.map(item => item.id === t.id ? { ...item, status: 'Completed' } : item));
                                alert(`✓ ${t.room} marked SANITIZED & COMPLETED!`);
                              }}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-3 py-1 rounded-lg"
                            >
                              Mark Done
                            </button>
                          ) : (
                            <span className="text-emerald-600 font-bold text-xs">✓ Done</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}


          {/* ================================================================= */}
          {/* VIEW: FLOOR SANITIZATION LOG (CLEANING INCHARGE)                  */}
          {/* ================================================================= */}
          {activeNav === 'sanitization' && isCleaning && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>Hostel Floor Sanitization & Disinfection Certification</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Hospital-grade disinfection tracking across blocks, corridors, and washroom clusters.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="w-40">
                    <DateInput
                      value={sanitizationRoundDate}
                      onChange={setSanitizationRoundDate}
                      placeholder="Select date"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const activeCleaner = activeWorkersList.find(w => (w.trade || w.role).toLowerCase().includes('house') || (w.trade || w.role).toLowerCase().includes('clean')) || activeWorkersList[0];
                      setSanitizationLogs(prev => [
                        {
                          id: `san_${Date.now()}`,
                          zone: 'All Hostels & Washroom Wings',
                          time: `${sanitizationRoundDate} • ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
                          agent: 'Sodium Hypochlorite Fogging (0.1%)',
                          staff: activeCleaner?.name || currentUser.name,
                          status: 'Verified & Certified'
                        },
                        ...prev
                      ]);
                      showToast('success', `Sanitization round logged for ${sanitizationRoundDate}.`);
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Log Round</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {sanitizationLogs.map(l => (
                  <div key={l.id} className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">{l.zone}</span>
                      <span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded text-[10px] border border-emerald-200">
                        {l.status}
                      </span>
                    </div>
                    <p className="text-slate-600">Disinfectant: <strong className="text-slate-800">{l.agent}</strong></p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-100">
                      <span>Certified by: <strong className="text-slate-700">{l.staff}</strong></span>
                      <span className="font-mono">{l.time}</span>
                    </div>
                  </div>
                ))}
              </div>


            </div>
          )}


          {/* ================================================================= */}
          {/* VIEW: GEYSER & HOT WATER TELEMETRY (MAINTENANCE INCHARGE)         */}
          {/* ================================================================= */}
          {activeNav === 'geysers' && isMaintenance && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <Flame className="w-5 h-5 text-amber-500" />
                    <span>Central Solar & Electric Geyser Telemetry</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Live temperature monitors, booster element controls, and hot water delivery schedules.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="bg-emerald-50 text-emerald-700 font-bold text-xs px-3 py-1 rounded-full border border-emerald-200">
                    System Pressure: 2.8 Bar (Nominal)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Solar Bank */}
                <div className="p-5 rounded-2xl border border-amber-200 bg-amber-50/30 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">Unit 1 (Block-A) Solar Collector Array</h3>
                      <p className="text-xs text-slate-500">Rooftop evacuated tube collectors (2,000 L/day)</p>
                    </div>
                    <span className="bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded text-[11px]">
                      SOLAR ACTIVE
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <span className="text-slate-500 text-xs block">Water Temperature</span>
                      <span className="text-3xl font-extrabold text-amber-700">{geyserTelemetry.solarTemp}°C</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setGeyserTelemetry(prev => ({ ...prev, solarTemp: prev.solarTemp + 2 }));
                        alert('✓ Booster element fired! Temperature raised by +2°C.');
                      }}
                      className="bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Boost +2°C</span>
                    </button>
                  </div>
                </div>

                {/* Electric Backup Bank */}
                <div className="p-5 rounded-2xl border border-blue-200 bg-blue-50/30 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">Unit 2 (Block-B) Electric Geyser Bank</h3>
                      <p className="text-xs text-slate-500">Thermostatic electric boilers with safety cut-off</p>
                    </div>
                    <span className="bg-blue-100 text-blue-900 font-bold px-2 py-0.5 rounded text-[11px]">
                      ELECTRIC STANDBY
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <span className="text-slate-500 text-xs block">Water Temperature</span>
                      <span className="text-3xl font-extrabold text-blue-700">{geyserTelemetry.electricTemp}°C</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setGeyserTelemetry(prev => ({ ...prev, electricTemp: prev.electricTemp + 2 }));
                        alert('✓ Electric thermostat setpoint adjusted.');
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Boost +2°C</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Delivery Schedule Banner */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">Scheduled Hot Water Pumping Hours:</span>
                  <span className="text-slate-600">Morning: 06:00 AM to 09:30 AM IST • Evening: 06:00 PM to 08:30 PM IST</span>
                </div>
                <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-full text-[11px]">
                  ✓ Active Pumping
                </span>
              </div>
            </div>
          )}


          {/* ================================================================= */}
          {/* VIEW: WORK ORDERS & REPAIRS (MAINTENANCE INCHARGE)                */}
          {/* ================================================================= */}
          {activeNav === 'repairs' && isMaintenance && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <Wrench className="w-5 h-5 text-blue-600" />
                    <span>Plumbing, Electrical & Civil Work Orders</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Direct maintenance dispatch and technician work orders (only active staff shown).
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="w-40">
                    <DateInput
                      value={maintenanceScheduleDate}
                      onChange={setMaintenanceScheduleDate}
                      placeholder="Service Date"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveNav('workers')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
                  >
                    <Users className="w-3.5 h-3.5" />
                    Staff Directory ({activeWorkersList.length})
                  </button>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                {repairOrders.map(r => (
                  <div key={r.id} className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-900 text-sm">{r.title}</span>
                        <span className="bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded text-[10px]">
                          {r.room}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          Scheduled: {maintenanceScheduleDate}
                        </span>
                      </div>
                      <p className="text-slate-500 mt-1">Assigned Technician: <strong className="text-slate-700">{r.technician}</strong></p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {r.status !== 'Resolved' && (
                        <select
                          aria-label={`Assign worker to ${r.title}`}
                          value=""
                          onChange={(e) => {
                            const selected = activeWorkersList.find(w => w.id === e.target.value);
                            if (selected) {
                              const label = `${selected.name} (${selected.trade || selected.role})`;
                              setRepairOrders(prev => prev.map(item => item.id === r.id ? { ...item, technician: label, status: 'In Progress' } : item));
                              showToast('success', `Reassigned "${r.title}" to ${label}.`);
                            }
                          }}
                          className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-white text-slate-700 font-medium"
                        >
                          <option value="">Assign Active Worker...</option>
                          {activeWorkersList.map(w => (
                            <option key={w.id} value={w.id}>
                              {w.name} — {w.trade || w.role} ({w.assignedBlock || w.block})
                            </option>
                          ))}
                        </select>
                      )}
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        r.status === 'Resolved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {r.status}
                      </span>
                      {r.status !== 'Resolved' && (
                        <button
                          type="button"
                          onClick={() => {
                            setRepairOrders(prev => prev.map(item => item.id === r.id ? { ...item, status: 'Resolved' } : item));
                            showToast('success', `Repair work order #${r.id} marked RESOLVED.`);
                          }}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg"
                        >
                          Resolve
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>


            </div>
          )}


          {/* ================================================================= */}
          {/* VIEW: NIGHT CURFEW MONITOR (SECURITY GUARD)                       */}
          {/* ================================================================= */}
          {activeNav === 'curfew' && isSecurity && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <Clock className="w-5 h-5 text-indigo-600" />
                    <span>Hostel Night Curfew Attendance & Gate Roster</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Institutional curfew deadline: 21:30 (9:30 PM IST). Real-time on-campus presence log.
                  </p>
                </div>
                <span className="bg-indigo-50 text-indigo-700 font-bold text-xs px-3 py-1 rounded-full border border-indigo-200">
                  Curfew Rule: 21:30 IST
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 block text-[11px] font-semibold">Total Residents</span>
                  <span className="text-2xl font-extrabold text-slate-900 mt-1 block">462</span>
                </div>
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                  <span className="text-emerald-700 block text-[11px] font-semibold">Checked In On Campus</span>
                  <span className="text-2xl font-extrabold text-emerald-700 mt-1 block">458 / 462</span>
                </div>
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                  <span className="text-amber-800 block text-[11px] font-semibold">Approved Outing Passes</span>
                  <span className="text-2xl font-extrabold text-amber-800 mt-1 block">4 Out</span>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Resident Student</th>
                      <th className="py-3 px-4">USN</th>
                      <th className="py-3 px-4">Room</th>
                      <th className="py-3 px-4">Gate In-Time</th>
                      <th className="py-3 px-4">Gate Pass Clearance</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {curfewList.map(c => (
                      <tr key={c.id} className="hover:bg-slate-50/60">
                        <td className="py-3 px-4 font-bold text-slate-900">{c.student}</td>
                        <td className="py-3 px-4 font-mono text-blue-600">{c.usn}</td>
                        <td className="py-3 px-4 text-slate-700">Room {c.room}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">{c.inTime}</td>
                        <td className="py-3 px-4 text-slate-500">{c.pass}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            c.status === 'Checked In' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}>
                            {c.status}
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
          {/* VIEW: CAMPUS VISITOR & GUEST REGISTER (SECURITY GUARD FULL ACCESS) */}
          {/* ================================================================= */}
          {activeNav === 'visitor_register' && isSecurity && (() => {
            const filteredVisitors = visitorLogs.filter(v => {
              if (visitorDateFilter && v.date !== visitorDateFilter) return false;
              if (visitorStatusFilter === 'inside' && v.status !== 'checked_in') return false;
              if (visitorStatusFilter === 'checked_out' && v.status !== 'checked_out') return false;
              if (visitorSearch.trim()) {
                const q = visitorSearch.toLowerCase();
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

            const handleCheckInSubmit = (e: React.FormEvent) => {
              e.preventDefault();
              if (!newVisitor.visitorName.trim() || !newVisitor.phone.trim() || !newVisitor.purpose.trim()) {
                alert('Please enter visitor name, phone number, and purpose of visit.');
                return;
              }
              const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              addVisitorLog({
                visitorName: newVisitor.visitorName.trim(),
                visitorType: newVisitor.visitorType,
                phone: newVisitor.phone.trim(),
                idProofType: newVisitor.idProofType,
                idProofNumber: newVisitor.idProofNumber.trim() || 'Verified at Gate',
                studentName: newVisitor.staffOrRoomVisited.trim() || 'Campus Guest',
                staffOrRoomVisited: newVisitor.staffOrRoomVisited.trim() || 'Campus Guest',
                relation: newVisitor.visitorType === 'Parent/Guardian' ? 'Parent / Guardian' : 'Visitor',
                roomNumber: newVisitor.staffOrRoomVisited.includes('Room') ? newVisitor.staffOrRoomVisited : 'N/A',
                purpose: newVisitor.purpose.trim(),
                vehicleNumber: newVisitor.vehicleNumber.trim() || undefined,
                inTime: nowTime,
                date: visitorDateFilter || '2026-11-30'
              });
              setVisitorSuccessMsg(`✓ Visitor ${newVisitor.visitorName} successfully logged in at ${nowTime}!`);
              setTimeout(() => setVisitorSuccessMsg(null), 4000);
              setNewVisitor({
                visitorName: '',
                visitorType: 'Guest',
                phone: '',
                idProofType: 'Aadhaar Card',
                idProofNumber: '',
                purpose: '',
                staffOrRoomVisited: '',
                vehicleNumber: ''
              });
            };

            const handleMarkExit = (id: string, name: string) => {
              checkoutVisitorLog(id);
              setVisitorSuccessMsg(`✓ Marked exit for ${name}. Status updated to CHECKED OUT.`);
              setTimeout(() => setVisitorSuccessMsg(null), 4000);
            };

            return (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                        <Users className="w-5 h-5 text-blue-600" />
                        <span>Campus Visitors &amp; Guest Entry Register</span>
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        Gate Checkpoint Active (Full Write Access)
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Main Gate Security checkpoint: Register incoming guests, record ID proof, log purpose of visit, and mark departure timestamps.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-44">
                      <DateInput
                        label="Log Date"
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

                {visitorSuccessMsg && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{visitorSuccessMsg}</span>
                  </div>
                )}

                {/* KPI Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Registered ({visitorDateFilter || 'All'})</div>
                      <div className="text-2xl font-black text-slate-900 mt-1">{totalForDate}</div>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                      <Users className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">Currently Inside Campus</div>
                      <div className="text-2xl font-black text-emerald-800 mt-1">{insideCount}</div>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Departed / Checked Out</div>
                      <div className="text-2xl font-black text-slate-700 mt-1">{checkedOutCount}</div>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center font-bold">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                {/* Check In Form (Gate Security Exclusive) */}
                <div className="bg-slate-50 rounded-xl border border-slate-200/90 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <UserPlus className="w-4 h-4 text-blue-600" />
                      <span>New Campus Visitor Check-In Form</span>
                    </h3>
                    <span className="text-[11px] text-slate-500 font-medium">Auto-records entry timestamp upon submission</span>
                  </div>

                  <form onSubmit={handleCheckInSubmit} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Visitor Full Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Ramesh Kumar"
                          value={newVisitor.visitorName}
                          onChange={e => setNewVisitor(p => ({ ...p, visitorName: e.target.value }))}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white font-medium text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Visitor Type *</label>
                        <select
                          value={newVisitor.visitorType}
                          onChange={e => setNewVisitor(p => ({ ...p, visitorType: e.target.value as VisitorType }))}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white font-medium text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        >
                          <option value="Parent/Guardian">Parent/Guardian</option>
                          <option value="Guest">Guest</option>
                          <option value="Vendor/Delivery">Vendor/Delivery</option>
                          <option value="Official">Official / Inspector</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Phone Number *</label>
                        <input
                          type="text"
                          required
                          placeholder="+91 98765 43210"
                          value={newVisitor.phone}
                          onChange={e => setNewVisitor(p => ({ ...p, phone: e.target.value }))}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white font-mono text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">ID Proof Type *</label>
                        <select
                          value={newVisitor.idProofType}
                          onChange={e => setNewVisitor(p => ({ ...p, idProofType: e.target.value as any }))}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white font-medium text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        >
                          <option value="Aadhaar Card">Aadhaar Card</option>
                          <option value="PAN Card">PAN Card</option>
                          <option value="Driving License">Driving License</option>
                          <option value="Passport">Passport</option>
                          <option value="Voter ID">Voter ID</option>
                          <option value="College / Official ID">College / Official ID</option>
                          <option value="Other">Other Official ID</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">ID Proof Number</label>
                        <input
                          type="text"
                          placeholder="e.g. XXXX-XXXX-1234"
                          value={newVisitor.idProofNumber}
                          onChange={e => setNewVisitor(p => ({ ...p, idProofNumber: e.target.value }))}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white font-mono text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Resident / Staff / Room Visited *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Aarav Verma (Room 101)"
                          value={newVisitor.staffOrRoomVisited}
                          onChange={e => setNewVisitor(p => ({ ...p, staffOrRoomVisited: e.target.value }))}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white font-medium text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Purpose of Visit *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Book Delivery, Parent Visit"
                          value={newVisitor.purpose}
                          onChange={e => setNewVisitor(p => ({ ...p, purpose: e.target.value }))}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white font-medium text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Vehicle Number (Optional)</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="e.g. KA-04-MB-1234"
                            value={newVisitor.vehicleNumber}
                            onChange={e => setNewVisitor(p => ({ ...p, vehicleNumber: e.target.value.toUpperCase() }))}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white font-mono text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                          <button
                            type="submit"
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-lg text-xs shrink-0 cursor-pointer shadow-xs transition-colors flex items-center gap-1.5"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Check In</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>

                {/* Filter and Search Bar */}
                <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                  <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search visitor, phone, room, ID, vehicle..."
                      value={visitorSearch}
                      onChange={e => setVisitorSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => setVisitorStatusFilter('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        visitorStatusFilter === 'all'
                          ? 'bg-blue-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      All ({totalForDate})
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisitorStatusFilter('inside')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        visitorStatusFilter === 'inside'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Inside ({insideCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisitorStatusFilter('checked_out')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        visitorStatusFilter === 'checked_out'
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
                        <th className="py-3 px-4">Visitor Details</th>
                        <th className="py-3 px-4">Visiting Resident / Staff</th>
                        <th className="py-3 px-4">ID Proof &amp; Vehicle</th>
                        <th className="py-3 px-4">Purpose</th>
                        <th className="py-3 px-4">In / Out Time</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-right">Gate Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredVisitors.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-slate-400">
                            No visitor records found for this view.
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
                                {v.outTime && (
                                  <> • Out: <span className="text-slate-700 font-bold">{v.outTime}</span></>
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
                            <td className="py-3 px-4 text-right">
                              {v.status === 'checked_in' ? (
                                <button
                                  type="button"
                                  onClick={() => handleMarkExit(v.id, v.visitorName)}
                                  className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold text-xs shadow-2xs transition-all cursor-pointer flex items-center gap-1 ml-auto"
                                >
                                  <LogOut className="w-3.5 h-3.5" />
                                  <span>Mark Exit</span>
                                </button>
                              ) : (
                                <span className="text-[11px] text-slate-400 font-mono italic">
                                  Exited at {v.outTime || 'Gate'}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}


          {/* ================================================================= */}
          {/* VIEW: FEE COLLECTION LEDGER (ADMISSION INCHARGE)                  */}
          {/* ================================================================= */}
          {activeNav === 'fee_ledger' && isAdmissionStaff && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-blue-600" />
                    <span>Hostel Fee Collection Ledger & Student Dues</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Official financial accounts ledger. Total Collected: ₹{totalCollected.toLocaleString()} • Pending: ₹{totalPendingFee.toLocaleString()} (Reply-To: {hostel.officialEmail || 'office@hostelvoice.edu'})
                  </p>
                </div>
                <div className="w-48">
                  <DateInput
                    label="Default Payment Deadline"
                    value={feeDeadlineDate}
                    onChange={setFeeDeadlineDate}
                  />
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Student</th>
                      <th className="py-3 px-4">Room / Unit</th>
                      <th className="py-3 px-4">Total Amount</th>
                      <th className="py-3 px-4">Paid</th>
                      <th className="py-3 px-4">Balance Due</th>
                      <th className="py-3 px-4">Due Date</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {fees.map(f => {
                      const balanceDue = f.dueAmount ?? Math.max(0, (f.totalAmount || 0) - (f.paidAmount || 0));
                      return (
                        <tr key={f.id} className="hover:bg-slate-50/60">
                          <td className="py-3 px-4 font-bold text-slate-900">
                            <div>{f.studentName}</div>
                            <div className="text-[10px] font-mono text-slate-400">{f.studentLoginId}</div>
                          </td>
                          <td className="py-3 px-4 text-slate-700">Room {f.roomNumber} ({f.unitName})</td>
                          <td className="py-3 px-4 font-mono font-bold">₹{(f.totalAmount || 0).toLocaleString()}</td>
                          <td className="py-3 px-4 font-mono text-emerald-600 font-bold">₹{(f.paidAmount || 0).toLocaleString()}</td>
                          <td className="py-3 px-4 font-mono text-rose-600 font-bold">₹{balanceDue.toLocaleString()}</td>
                          <td className="py-3 px-4 font-mono text-slate-600">{f.dueDate || feeDeadlineDate}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              f.status === 'paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}>
                              {f.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            {f.status !== 'paid' ? (
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await sendFeeReminderNotification(f.id);
                                  showToast(res.success ? 'success' : 'error', res.message, res.waLink);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold text-[11px]"
                              >
                                <Send className="w-3 h-3" />
                                Remind
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setSelectedReceiptFee(f)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-[11px]"
                              >
                                <Eye className="w-3 h-3" />
                                Receipt
                              </button>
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
          {/* VIEW: PAYMENT RECEIPTS (ADMISSION INCHARGE)                       */}
          {/* ================================================================= */}
          {activeNav === 'receipts' && isAdmissionStaff && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <span>Official Hostel Fee Payment Receipts Archive</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Printable institutional receipts with university watermark and stamp.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {fees.map(f => (
                  <div key={f.id} className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">{f.studentName}</span>
                      <span className="font-mono text-blue-600 font-bold text-xs">
                        {f.receiptNumber || `RCP-2026-${f.id.slice(-4)}`}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-slate-600">
                      <div>Room: <strong>Room {f.roomNumber}</strong></div>
                      <div>Amount: <strong className="text-emerald-600">₹{(f.paidAmount || f.totalAmount || 0).toLocaleString()}</strong></div>
                      <div>Date: <span className="font-mono">{f.paidAt || '2026-08-01'}</span></div>
                      <div>Mode: <span>{f.paymentMethod || 'Online'}</span></div>
                    </div>
                    <div className="pt-2 border-t border-slate-100 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setSelectedReceiptFee(f)}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>View & Print Official Receipt</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>


            </div>
          )}


          {/* ================================================================= */}
          {/* VIEW: ADMISSION APPROVALS (ADMISSION INCHARGE QUEUE)              */}
          {/* ================================================================= */}
          {activeNav === 'admission_approvals' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                      Student Hostel Applications & Fee Verification
                    </h2>
                    <span className="text-[10px] font-mono bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-full font-semibold">
                      Tenant: {activeTenantId}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Authorized Fee & Admission Staff read/audit queue across submitted student applications and fee statuses.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      refreshApplicationsFromServer();
                      showToast('success', 'Refreshed submitted hostel applications for this tenant.');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Refresh
                  </button>
                </div>
              </div>

              {/* Filter Tabs & Search */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl">
                  {[
                    { id: 'all', label: `All (${tenantScopedApplications.length})` },
                    { id: 'pending', label: `Pending (${pendingAdmissions.length})` },
                    { id: 'verified', label: `Verified (${verifiedAdmissions.length})` },
                    { id: 'rejected', label: `Rejected (${tenantScopedApplications.filter(f => f.status === 'rejected').length})` }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFeeApplicationsTab(tab.id as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        feeApplicationsTab === tab.id
                          ? 'bg-white text-blue-600 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={feeAppSearch}
                    onChange={(e) => setFeeAppSearch(e.target.value)}
                    placeholder="Search student, USN, app ID..."
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Applicant / USN / App ID</th>
                      <th className="py-3 px-4">Room / Block Preference</th>
                      <th className="py-3 px-4">Course & Guardian</th>
                      <th className="py-3 px-4">Fee Status & Receipt</th>
                      <th className="py-3 px-4">App Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(() => {
                      const q = feeAppSearch.trim().toLowerCase();
                      const filtered = tenantScopedApplications.filter(adm => {
                        const statusOk =
                          feeApplicationsTab === 'all' ||
                          (feeApplicationsTab === 'pending' && (adm.status === 'submitted' || adm.status === 'submitted_pending_audit')) ||
                          (feeApplicationsTab === 'verified' && adm.status === 'verified') ||
                          (feeApplicationsTab === 'rejected' && adm.status === 'rejected');
                        if (!statusOk) return false;
                        if (!q) return true;
                        return (
                          adm.studentName.toLowerCase().includes(q) ||
                          adm.collegeRegisterNumber.toLowerCase().includes(q) ||
                          (adm.applicationNumber || adm.id).toLowerCase().includes(q)
                        );
                      });

                      if (filtered.length === 0) {
                        return (
                          <tr>
                            <td colSpan={6} className="py-8 text-center text-slate-400">
                              No hostel applications match the selected filter.
                            </td>
                          </tr>
                        );
                      }

                      return filtered.map(adm => {
                        const isApproved = adm.status === 'verified' || approvedAdmissionIds.includes(adm.id);
                        const isRejected = adm.status === 'rejected';
                        const feePaid = adm.feeStatus === 'paid' || isApproved || (adm.feeAmount && adm.feeAmount > 0 && adm.feePaymentProof);
                        return (
                          <tr key={adm.id} className="hover:bg-slate-50/70">
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                {adm.studentPhoto && (
                                  <img src={adm.studentPhoto} alt={adm.studentName} className="w-9 h-9 rounded-full object-cover border border-slate-200" />
                                )}
                                <div>
                                  <div className="font-bold text-slate-900">{adm.studentName}</div>
                                  <div className="font-mono text-[11px] text-blue-600">{adm.collegeRegisterNumber}</div>
                                  <div className="font-mono text-[10px] text-slate-400">{adm.applicationNumber || adm.id}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 font-medium text-slate-800">
                              <div>Room {adm.allocatedRoomNumber} ({adm.allocatedBlock || adm.requestedBlock || 'Block-A'})</div>
                              <div className="text-[10px] text-slate-500">
                                {adm.requestedRoomType || adm.sharingType || '2-Sharing'}{adm.bedNumber ? ` • Bed #${adm.bedNumber}` : ''}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="text-slate-800 font-semibold block">{adm.course}</span>
                              <span className="text-slate-500 text-[10px]">Guardian: {adm.localGuardianName || adm.fatherName}</span>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase mb-1 ${
                                feePaid ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}>
                                Fee: {feePaid ? 'PAID' : 'PENDING'}
                              </span>
                              <div className="font-mono text-[11px] text-slate-600">
                                ₹{(adm.feeAmount || 37000).toLocaleString()} • {adm.transactionRef || adm.feePaymentProof || 'RCP-PENDING'}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              {isApproved ? (
                                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 font-bold px-2.5 py-1 rounded-full text-[10px] border border-emerald-200">
                                  <CheckCircle2 className="w-3 h-3" /> Verified
                                </span>
                              ) : isRejected ? (
                                <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 font-bold px-2.5 py-1 rounded-full text-[10px] border border-rose-200">
                                  Rejected
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 font-bold px-2.5 py-1 rounded-full text-[10px] border border-amber-200">
                                  Pending Audit
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() => setSelectedAppForDetails(adm)}
                                  className="inline-flex items-center gap-1 border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold px-2.5 py-1.5 rounded-lg text-xs"
                                >
                                  <Eye className="w-3 h-3" /> Details
                                </button>
                                {!isApproved && !isRejected && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleApproveAdmission(adm.id, adm.studentName)}
                                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3 py-1.5 rounded-lg text-xs shadow-2xs"
                                    >
                                      Verify & Approve
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleRejectAdmission(adm.id)}
                                      className="border border-rose-200 hover:bg-rose-50 text-rose-700 font-medium px-2.5 py-1.5 rounded-lg text-xs"
                                    >
                                      Reject
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW: HOSTEL FACILITY & SAMPLE PHOTOS (ADMISSION INCHARGE)        */}
          {/* ================================================================= */}
          {activeNav === 'facility_gallery' && isAdmissionStaff && (() => {
            const filteredPhotos = facilityPhotos
              .filter(p => galleryCategoryFilter === 'All' || p.category === galleryCategoryFilter)
              .sort((a, b) => a.order - b.order);

            const handleAddOrEditPhoto = (e: React.FormEvent) => {
              e.preventDefault();
              if (!newPhotoForm.url.trim() || !newPhotoForm.caption.trim()) {
                alert('Please provide a valid image URL and caption.');
                return;
              }

              if (editingPhoto) {
                const res = updateFacilityPhoto(editingPhoto.id, {
                  url: newPhotoForm.url.trim(),
                  caption: newPhotoForm.caption.trim(),
                  category: newPhotoForm.category,
                  roomType: newPhotoForm.category === 'Sample Rooms' ? (newPhotoForm.roomType || 'Double') : undefined
                });
                if (res.success) {
                  setGalleryToast({ type: 'success', message: res.message });
                  setTimeout(() => setGalleryToast(null), 3500);
                  setEditingPhoto(null);
                  setNewPhotoModalOpen(false);
                } else {
                  setGalleryToast({ type: 'error', message: res.message });
                }
              } else {
                const res = addFacilityPhoto({
                  url: newPhotoForm.url.trim(),
                  caption: newPhotoForm.caption.trim(),
                  category: newPhotoForm.category,
                  roomType: newPhotoForm.category === 'Sample Rooms' ? (newPhotoForm.roomType || 'Double') : undefined,
                  uploadedByName: currentUser.name || 'Admission Incharge',
                  uploadedAt: new Date().toISOString(),
                  order: facilityPhotos.length
                });
                if (res.success) {
                  setGalleryToast({ type: 'success', message: res.message });
                  setTimeout(() => setGalleryToast(null), 3500);
                  setNewPhotoModalOpen(false);
                  setNewPhotoForm({
                    url: '',
                    caption: '',
                    category: 'Sample Rooms',
                    roomType: 'Double'
                  });
                } else {
                  setGalleryToast({ type: 'error', message: res.message });
                }
              }
            };

            const handleDeletePhoto = (id: string, caption: string) => {
              if (window.confirm(`Delete photo "${caption}" from the facility gallery?`)) {
                const res = deleteFacilityPhoto(id);
                if (res.success) {
                  setGalleryToast({ type: 'success', message: res.message });
                  setTimeout(() => setGalleryToast(null), 3500);
                }
              }
            };

            const handleMove = (index: number, direction: 'up' | 'down') => {
              const targetIdx = direction === 'up' ? index - 1 : index + 1;
              if (targetIdx < 0 || targetIdx >= facilityPhotos.length) return;
              reorderFacilityPhotos(index, targetIdx);
            };

            const samplePresets = [
              { label: 'Single Room', url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80', cat: 'Sample Rooms' as const, rt: 'Single' as const, cap: 'Spacious Single Room with study desk and wardrobe' },
              { label: 'Double Room', url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80', cat: 'Sample Rooms' as const, rt: 'Double' as const, cap: 'Double Sharing Premium Room with dual desks' },
              { label: 'Triple Room', url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80', cat: 'Sample Rooms' as const, rt: 'Triple' as const, cap: 'Triple Sharing Student Room with individual storage' },
              { label: 'Washroom', url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80', cat: 'Washrooms / Bathrooms' as const, rt: '' as const, cap: 'Modern Sanitized Washroom with 24/7 hot water' },
              { label: 'Dining Hall', url: 'https://images.unsplash.com/photo-1567521464027-f127ff144326?auto=format&fit=crop&w=1200&q=80', cat: 'Dining / Mess Hall' as const, rt: '' as const, cap: 'Hygienic Mess Dining Hall with 400-seat capacity' },
              { label: 'Study Area', url: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=80', cat: 'Study & Common Areas' as const, rt: '' as const, cap: 'Quiet AC Study & Reading Lounge' }
            ];

            return (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-amber-500" />
                        <span>Hostel Facility &amp; Sample Photos Manager</span>
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                        Admission Incharge Access
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Upload, categorize, caption, and reorder sample photos of rooms, washrooms, corridors, and dining facilities. These appear live on student admission applications &amp; bed selection screens.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingPhoto(null);
                      setNewPhotoForm({
                        url: '',
                        caption: '',
                        category: 'Sample Rooms',
                        roomType: 'Double'
                      });
                      setNewPhotoModalOpen(true);
                    }}
                    className="bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-xs transition-all flex items-center gap-1.5 shrink-0 cursor-pointer self-start sm:self-auto"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Upload Facility Photo</span>
                  </button>
                </div>

                {galleryToast && (
                  <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in ${
                    galleryToast.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
                  }`}>
                    {galleryToast.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-red-600" />}
                    <span>{galleryToast.message}</span>
                  </div>
                )}

                {/* Category Filter Tabs */}
                <div className="flex flex-wrap gap-1.5 p-1 bg-slate-50 rounded-xl border border-slate-200">
                  {(['All', 'Sample Rooms', 'Washrooms / Bathrooms', 'Living Units / Corridors', 'Study & Common Areas', 'Dining / Mess Hall'] as const).map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setGalleryCategoryFilter(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        galleryCategoryFilter === cat
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                      }`}
                    >
                      {cat} {cat === 'All' ? `(${facilityPhotos.length})` : `(${facilityPhotos.filter(p => p.category === cat).length})`}
                    </button>
                  ))}
                </div>

                {/* Photos Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredPhotos.length === 0 ? (
                    <div className="col-span-full py-12 text-center text-slate-400 bg-slate-50 rounded-xl border border-slate-200">
                      <ImageIcon className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                      <p className="font-semibold text-xs text-slate-600">No photos found in this category.</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">Click "Upload Facility Photo" above to add the first sample photo.</p>
                    </div>
                  ) : (
                    filteredPhotos.map((photo, idx) => (
                      <div
                        key={photo.id}
                        className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-md transition-shadow flex flex-col group"
                      >
                        {/* Image Container */}
                        <div className="relative aspect-video bg-slate-100 overflow-hidden">
                          <img
                            src={photo.url}
                            alt={photo.caption}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={e => {
                              (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80';
                            }}
                          />
                          <div className="absolute top-2 left-2 flex gap-1.5">
                            <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold">
                              {photo.category}
                            </span>
                            {photo.roomType && (
                              <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold">
                                {photo.roomType} Sharing
                              </span>
                            )}
                          </div>

                          {/* Reorder Buttons Overlay */}
                          <div className="absolute top-2 right-2 flex gap-1 bg-black/50 backdrop-blur-xs p-1 rounded-lg opacity-90 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMove(idx, 'up')}
                              title="Move photo earlier"
                              className="p-1 text-white hover:text-amber-300 disabled:opacity-30 disabled:hover:text-white cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === filteredPhotos.length - 1}
                              onClick={() => handleMove(idx, 'down')}
                              title="Move photo later"
                              className="p-1 text-white hover:text-amber-300 disabled:opacity-30 disabled:hover:text-white cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Caption & Actions */}
                        <div className="p-3.5 flex-1 flex flex-col justify-between space-y-3">
                          <div>
                            <p className="text-xs font-semibold text-slate-800 line-clamp-2 leading-relaxed">
                              {photo.caption}
                            </p>
                            <span className="text-[10px] text-slate-400 mt-1 block">
                              Order #{idx + 1} • Uploaded by {photo.uploadedByName}
                            </span>
                          </div>

                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPhoto(photo);
                                setNewPhotoForm({
                                  url: photo.url,
                                  caption: photo.caption,
                                  category: photo.category,
                                  roomType: (photo.roomType as any) || 'Double'
                                });
                                setNewPhotoModalOpen(true);
                              }}
                              className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeletePhoto(photo.id, photo.caption)}
                              className="text-xs text-rose-600 hover:text-rose-800 font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Live Student Sync Banner */}
                <div className="p-3.5 bg-blue-50/70 rounded-xl border border-blue-200/80 text-blue-900 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0" />
                    <span>
                      <strong>Real-Time Synchronization:</strong> All photos saved here appear immediately inside the Student Admission application and the Bed Allocation Room Inspection view.
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-blue-700 font-bold shrink-0">{facilityPhotos.length} Photos Live</span>
                </div>

                {/* Upload / Edit Modal */}
                {newPhotoModalOpen && (
                  <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-amber-500" />
                          <h3 className="font-bold text-slate-900 text-sm">
                            {editingPhoto ? 'Edit Facility Photo' : 'Upload New Facility Photo'}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setNewPhotoModalOpen(false);
                            setEditingPhoto(null);
                          }}
                          className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Quick Presets */}
                      {!editingPhoto && (
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Quick Sample Presets:</label>
                          <div className="flex flex-wrap gap-1.5">
                            {samplePresets.map((preset, pIdx) => (
                              <button
                                key={pIdx}
                                type="button"
                                onClick={() => {
                                  setNewPhotoForm({
                                    url: preset.url,
                                    caption: preset.cap,
                                    category: preset.cat,
                                    roomType: (preset.rt as any) || 'Double'
                                  });
                                }}
                                className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700 border border-slate-200 transition-colors"
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      <form onSubmit={handleAddOrEditPhoto} className="space-y-3.5 text-xs">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Image URL *</label>
                          <input
                            type="url"
                            required
                            placeholder="https://images.unsplash.com/photo-..."
                            value={newPhotoForm.url}
                            onChange={e => setNewPhotoForm(p => ({ ...p, url: e.target.value }))}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>

                        {newPhotoForm.url && (
                          <div className="aspect-video w-full rounded-lg bg-slate-100 overflow-hidden border border-slate-200">
                            <img
                              src={newPhotoForm.url}
                              alt="Preview"
                              className="w-full h-full object-cover"
                              onError={e => {
                                (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80';
                              }}
                            />
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">Facility Category *</label>
                            <select
                              value={newPhotoForm.category}
                              onChange={e => setNewPhotoForm(p => ({ ...p, category: e.target.value as FacilityPhotoCategory }))}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            >
                              <option value="Sample Rooms">Sample Rooms</option>
                              <option value="Washrooms / Bathrooms">Washrooms / Bathrooms</option>
                              <option value="Living Units / Corridors">Living Units / Corridors</option>
                              <option value="Study & Common Areas">Study &amp; Common Areas</option>
                              <option value="Dining / Mess Hall">Dining / Mess Hall</option>
                            </select>
                          </div>

                          {newPhotoForm.category === 'Sample Rooms' && (
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">Room Sharing Type</label>
                              <select
                                value={newPhotoForm.roomType}
                                onChange={e => setNewPhotoForm(p => ({ ...p, roomType: e.target.value as any }))}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                              >
                                <option value="Single">Single Occupancy</option>
                                <option value="Double">Double Sharing</option>
                                <option value="Triple">Triple Sharing</option>
                              </select>
                            </div>
                          )}
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Caption / Description *</label>
                          <textarea
                            required
                            rows={2}
                            placeholder="e.g. Double sharing room with attached balcony and dual study tables."
                            value={newPhotoForm.caption}
                            onChange={e => setNewPhotoForm(p => ({ ...p, caption: e.target.value }))}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 font-medium text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                          />
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={() => {
                              setNewPhotoModalOpen(false);
                              setEditingPhoto(null);
                            }}
                            className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs transition-colors cursor-pointer"
                          >
                            {editingPhoto ? 'Save Changes' : 'Publish to Gallery'}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}


          {/* ================================================================= */}
          {/* VIEW: DEPARTMENT SLA GRIEVANCES                                   */}
          {/* ================================================================= */}
          {activeNav === 'dept_complaints' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                    Department SLA Grievance Tickets
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Direct student tickets assigned to {currentUser.roleTitle}. Resolve within SLA clock.
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                {myComplaints.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
                    <span className="font-semibold text-slate-700 block">No Pending Department Grievances</span>
                    <span>All tickets for your department have been resolved within SLA.</span>
                  </div>
                ) : (
                  myComplaints.map(c => {
                    const isResolved = c.status === 'resolved';
                    return (
                      <div key={c.id} className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-slate-900 text-sm">{c.title}</span>
                            <span className="font-mono text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                              #{c.ticketNumber}
                            </span>
                            {c.assignedWorkerName && (
                              <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                                Assigned: {c.assignedWorkerName}
                              </span>
                            )}
                          </div>
                          <p className="text-slate-500 mt-0.5">{c.description}</p>
                          <div className="flex items-center gap-3 text-[10px] text-slate-400 mt-1">
                            <span>Student: <strong className="text-slate-600">{c.studentName}</strong> (Room {c.roomNumber})</span>
                            <span>Priority: <strong className="text-slate-600 capitalize">{c.priority}</strong></span>
                            <span>SLA: <strong className="text-slate-600">{c.slaHours}h</strong></span>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {!isResolved && (
                            <select
                              aria-label={`Assign active worker to ${c.ticketNumber}`}
                              value={c.assignedWorkerId || ''}
                              onChange={async (e) => {
                                if (!e.target.value) return;
                                const res = await assignWorkerToComplaint(c.id, e.target.value);
                                showToast(res.success ? 'success' : 'error', res.message);
                              }}
                              className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-white text-slate-700 font-medium"
                            >
                              <option value="">Assign Active Worker...</option>
                              {activeWorkersList.map(w => (
                                <option key={w.id} value={w.id}>
                                  {w.name} ({w.trade || w.role}) — {w.assignedBlock || w.block}
                                </option>
                              ))}
                            </select>
                          )}
                          {isResolved ? (
                            <span className="bg-emerald-50 text-emerald-700 font-semibold px-3 py-1.5 rounded-lg border border-emerald-200 text-xs">
                              ✓ Resolved
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                updateComplaintStatus(c.id, 'resolved', `Resolved by ${currentUser.name} (${currentUser.roleTitle}).`);
                                showToast('success', `Grievance #${c.ticketNumber} marked RESOLVED.`);
                              }}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3 py-1.5 rounded-lg text-xs"
                            >
                              Mark Resolved
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}


          {/* ================================================================= */}
          {/* VIEW: MANAGE WORKERS & STAFF DIRECTORY                            */}
          {/* ================================================================= */}
          {activeNav === 'workers' && hasWorkerManagementAccess && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <Users className="w-5 h-5 text-emerald-600" />
                    <span>Manage Workers & Staff Directory</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add, edit, or deactivate technicians & facility staff. Deactivating preserves past ticket history cleanly while hiding inactive staff from active dispatch dropdowns.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenAddWorker}
                  className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-2xs transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>+ Add Worker</span>
                </button>
              </div>

              {/* Filter Tabs + Search */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl">
                  {[
                    { id: 'active', label: `Active Staff (${dutyMembers.filter(w => w.isActive !== false).length})` },
                    { id: 'all', label: `All Directory (${dutyMembers.length})` },
                    { id: 'inactive', label: `Deactivated (${dutyMembers.filter(w => w.isActive === false).length})` }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setWorkerFilterMode(tab.id as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        workerFilterMode === tab.id
                          ? 'bg-white text-blue-600 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={workerSearch}
                    onChange={(e) => setWorkerSearch(e.target.value)}
                    placeholder="Search name, staff ID, trade, block..."
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              {/* Structured Staff Directory Table */}
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Staff Member / ID</th>
                      <th className="py-3 px-4">Trade / Specialization</th>
                      <th className="py-3 px-4">Phone Contact</th>
                      <th className="py-3 px-4">Assigned Block & Shift</th>
                      <th className="py-3 px-4">Open Tickets</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(() => {
                      const q = workerSearch.trim().toLowerCase();
                      const filtered = dutyMembers.filter(w => {
                        const isActive = w.isActive !== false;
                        if (workerFilterMode === 'active' && !isActive) return false;
                        if (workerFilterMode === 'inactive' && isActive) return false;
                        if (!q) return true;
                        return (
                          w.name.toLowerCase().includes(q) ||
                          (w.staffId || '').toLowerCase().includes(q) ||
                          (w.trade || w.role || '').toLowerCase().includes(q) ||
                          (w.assignedBlock || w.block || '').toLowerCase().includes(q) ||
                          (w.phone || w.contact || '').toLowerCase().includes(q)
                        );
                      });

                      if (filtered.length === 0) {
                        return (
                          <tr>
                            <td colSpan={7} className="py-8 text-center text-slate-400">
                              No staff members found in this filter. Click &quot;+ Add Worker&quot; to register staff.
                            </td>
                          </tr>
                        );
                      }

                      return filtered.map((w, idx) => {
                        const isActive = w.isActive !== false;
                        const openTickets = getWorkerOpenTicketCount(w);
                        return (
                          <tr key={w.id} className={`hover:bg-slate-50/70 ${!isActive ? 'opacity-70 bg-slate-50/40' : ''}`}>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center border border-blue-200 shrink-0">
                                  {w.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-bold text-slate-900">{w.name}</div>
                                  <div className="font-mono text-[10px] text-blue-600">{w.staffId || `STF-${String(idx + 1).padStart(3, '0')}`}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-slate-800">{w.trade || w.role}</div>
                              <div className="text-[10px] text-slate-500">{(w.specialties || []).join(' • ')}</div>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-slate-700">
                              {w.phone || w.contact}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-slate-800">{w.assignedBlock || w.block}</div>
                              <div className="text-[10px] text-slate-500">{w.shift}</div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                openTickets > 0
                                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                  : 'bg-slate-100 text-slate-600'
                              }`}>
                                {openTickets} Open
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                isActive
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}>
                                {isActive ? 'ACTIVE' : 'DEACTIVATED'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditWorker(w)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-xs"
                                >
                                  <Edit3 className="w-3 h-3" /> Edit
                                </button>
                                {isActive ? (
                                  <button
                                    type="button"
                                    onClick={() => setDeactivatingWorker(w)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-700 font-semibold text-xs"
                                  >
                                    <Trash2 className="w-3 h-3" /> Remove
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const res = await reactivateWorker(w.id);
                                      showToast(res.success ? 'success' : 'error', res.message);
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-200 hover:bg-emerald-50 text-emerald-700 font-semibold text-xs"
                                  >
                                    <RotateCcw className="w-3 h-3" /> Reactivate
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          )}


          {/* ================================================================= */}
          {/* VIEW: MESS GROCERIES (MESS INCHARGE)                              */}
          {/* ================================================================= */}
          {activeNav === 'groceries' && isMess && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                Grocery Indents & Stock Approvals
              </h2>
              <div className="space-y-3 text-xs">
                {groceries.map(g => (
                  <div key={g.id} className="p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-900 text-sm">Indent #{g.indentNumber}</span>
                      <p className="text-slate-500">{g.items.length} items • Estimated ₹{(g.totalCost || 0).toLocaleString()}</p>
                    </div>
                    <span className="bg-amber-50 text-amber-600 font-bold px-2 py-0.5 rounded text-[10px]">
                      {g.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}


          {/* ================================================================= */}
          {/* VIEW: GATE PASS SCANNER (SECURITY GUARD)                          */}
          {/* ================================================================= */}
          {activeNav === 'gate_scanner' && isSecurity && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-indigo-600" />
                    <span>Live Gate Pass Scanner & Campus Entry/Exit</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Scan digital passes, verify passcode credentials, and register student departures and curfew check-ins.
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={gatePassSearch}
                    onChange={(e) => setGatePassSearch(e.target.value)}
                    placeholder="Search student, pass code, destination..."
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              {/* Gate Pass List */}
              <div className="space-y-3 text-xs">
                {(() => {
                  const filtered = gatePasses.filter(gp => {
                    if (!gatePassSearch.trim()) return true;
                    const q = gatePassSearch.toLowerCase();
                    return (
                      (gp.studentName && gp.studentName.toLowerCase().includes(q)) ||
                      (gp.passCode && gp.passCode.toLowerCase().includes(q)) ||
                      (gp.destination && gp.destination.toLowerCase().includes(q)) ||
                      (gp.reason && gp.reason.toLowerCase().includes(q))
                    );
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="text-center py-12 text-slate-400">
                        <ShieldCheck className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="font-medium text-slate-600">No gate passes match your query</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">Try searching by student name or code</p>
                      </div>
                    );
                  }

                  return filtered.map(gp => {
                    const isOut = gp.status === 'departed' || gp.status === 'left_campus' || gp.status === 'overdue';
                    const isApproved = gp.status === 'active';

                    return (
                      <div 
                        key={gp.id} 
                        className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-slate-900 text-sm">{gp.studentName}</span>
                            <span className="font-mono text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold">
                              {gp.passCode}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isOut 
                                ? 'bg-amber-100 text-amber-800 border border-amber-300' 
                                : isApproved 
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                                : 'bg-slate-100 text-slate-700'
                            }`}>
                              {isOut ? 'Outside Campus' : isApproved ? 'Approved for Exit' : 'Inside Hostel'}
                            </span>
                          </div>
                          <p className="text-slate-600">
                            <strong>Destination:</strong> {gp.destination} • <strong>Reason:</strong> {gp.reason || 'Personal'}
                          </p>
                          <div className="text-[11px] text-slate-400 flex items-center gap-3">
                            <span>Departure: {gp.departureTime || gp.outTimeExpected || 'Today'}</span>
                            <span>•</span>
                            <span>Expected Return: {gp.expectedReturnTime || gp.returnTimeExpected || '21:30'}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              markGateDeparture(gp.id);
                              showToast('success', `✓ Exit logged: ${gp.studentName} marked OUTSIDE campus at Main Gate.`);
                            }}
                            className={`font-semibold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer flex items-center gap-1 ${
                              isOut 
                                ? 'bg-slate-100 text-slate-400 hover:bg-slate-200 cursor-not-allowed' 
                                : 'bg-blue-600 hover:bg-blue-700 text-white shadow-2xs'
                            }`}
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Log Exit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              markGateArrival(gp.id);
                              showToast('success', `✓ Entry logged: ${gp.studentName} marked CHECKED-IN at Main Gate.`);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3 py-1.5 rounded-lg text-xs shadow-2xs transition cursor-pointer flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Log Entry</span>
                          </button>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          )}


          {/* ================================================================= */}
          {/* VIEW: STAFF PROFILE & CREDENTIALS                                 */}
          {/* ================================================================= */}
          {activeNav === 'profile' && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <UserIcon className="w-6 h-6 text-blue-600" />
                    <span>Staff Profile & Credentials</span>
                  </h1>
                  <p className="text-slate-500 text-sm mt-0.5">
                    Update your staff contact details, avatar photo, and account security credentials.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    Role: {currentUser.roleTitle || currentUser.role}
                  </span>
                  <span className="text-xs font-mono font-bold px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    ID: {currentUser.loginId}
                  </span>
                </div>
              </div>

              {/* Status Feedback Alerts */}
              {profileSuccessMsg && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-3 animate-in fade-in">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span className="text-sm font-semibold">{profileSuccessMsg}</span>
                </div>
              )}

              {profileErrorMsg && (
                <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl flex items-center gap-3 animate-in fade-in">
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span className="text-sm font-semibold">{profileErrorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Staff ID Card / Institutional Badge */}
                <div className="lg:col-span-4 space-y-6">
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
                    <div className="text-center pb-5 border-b border-slate-100">
                      <div className={`relative mx-auto w-24 h-24 rounded-2xl flex items-center justify-center font-bold text-4xl shadow-md mb-3 ${getAlphabetBadgeColor(currentUser.name)}`}>
                        {initials}
                      </div>
                      <h3 className="font-bold text-slate-900 text-lg">{currentUser.name}</h3>
                      <p className="text-xs font-semibold text-blue-600 mt-0.5">{currentUser.roleTitle || currentUser.role}</p>
                      <span className="inline-block mt-2 text-[11px] font-mono font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                        Staff ID: {currentUser.loginId}
                      </span>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="flex justify-between py-1.5 border-b border-slate-50">
                        <span className="text-slate-400">Hostel Organization</span>
                        <span className="font-semibold text-slate-800">{hostel.name}</span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-slate-50">
                        <span className="text-slate-400">System Role</span>
                        <span className="font-semibold text-slate-800">{currentUser.role}</span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-slate-50">
                        <span className="text-slate-400">Assigned Branch</span>
                        <span className="font-semibold text-slate-800">{hostel.campus || 'Main Campus'}</span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-slate-50">
                        <span className="text-slate-400">Contact Email</span>
                        <span className="font-semibold text-slate-800 truncate max-w-[160px]">{currentUser.email || 'staff@hostel.edu'}</span>
                      </div>
                      <div className="flex justify-between py-1.5">
                        <span className="text-slate-400">Official Phone</span>
                        <span className="font-semibold text-slate-800">{currentUser.phone || '+91 98451 00000'}</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100">
                      <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/60 text-[11px] text-amber-800 space-y-1">
                        <div className="flex items-center gap-1.5 font-bold text-amber-900">
                          <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                          <span>Institutional Security Note</span>
                        </div>
                        <p className="leading-relaxed">
                          Your Staff Login ID and institutional role assignments are managed by the Warden. Updates to your contact credentials will reflect across all shift logs and SLA records immediately.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Editable Profile & Credentials Form */}
                <div className="lg:col-span-8">
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-2xs space-y-6">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">Personal & Contact Information</h3>
                      <p className="text-xs text-slate-500 mt-1">Keep your staff directory details up to date for urgent campus notifications.</p>
                    </div>

                    <form onSubmit={handleUpdateProfile} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Full Name */}
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                            Full Name <span className="text-rose-500">*</span>
                          </label>
                          <div className="relative">
                            <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                              type="text"
                              value={profileName}
                              onChange={(e) => setProfileName(e.target.value)}
                              placeholder="e.g. Suresh Nayak"
                              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                              required
                            />
                          </div>
                        </div>

                        {/* Staff Email */}
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                            Staff Email Address
                          </label>
                          <div className="relative">
                            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                              type="email"
                              value={profileEmail}
                              onChange={(e) => setProfileEmail(e.target.value)}
                              placeholder="e.g. staff.catering@sirmvit.edu"
                              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                            />
                          </div>
                        </div>

                        {/* Phone Number */}
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                            Mobile / WhatsApp Contact
                          </label>
                          <div className="relative">
                            <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                              type="tel"
                              value={profilePhone}
                              onChange={(e) => setProfilePhone(e.target.value)}
                              placeholder="e.g. +91 98451 22334"
                              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                            />
                          </div>
                        </div>

                        {/* Avatar Badge Info (Starting Alphabet) */}
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                            Profile Badge
                          </label>
                          <div className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 bg-slate-50/50">
                            <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${getAlphabetBadgeColor(profileName || currentUser.name)}`}>
                              {getStartingAlphabet(profileName || currentUser.name)}
                            </div>
                            <span className="text-xs text-slate-600">
                              Displays the starting alphabet of your name across the portal.
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Password & Security Section */}
                      <div className="pt-6 border-t border-slate-100">
                        <div className="flex items-center gap-2 mb-3">
                          <Lock className="w-4 h-4 text-slate-600" />
                          <h4 className="font-bold text-slate-800 text-sm">Security & Password Update</h4>
                        </div>
                        <p className="text-xs text-slate-500 mb-4">
                          Leave this blank if you do not want to change your current password.
                        </p>

                        <div className="max-w-md">
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                            New Password
                          </label>
                          <div className="relative">
                            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                              type={showPassword ? 'text' : 'password'}
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="Minimum 6 characters"
                              className="w-full pl-10 pr-20 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-slate-700 px-1.5 py-0.5 rounded"
                            >
                              {showPassword ? 'Hide' : 'Show'}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Submit Actions */}
                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            setProfileName(currentUser.name || '');
                            setProfileEmail(currentUser.email || '');
                            setProfilePhone(currentUser.phone || '');
                            setNewPassword('');
                            setProfileErrorMsg('');
                            setProfileSuccessMsg('');
                          }}
                          className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
                        >
                          Discard Changes
                        </button>
                        <button
                          type="submit"
                          className="bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2"
                        >
                          <Save className="w-4 h-4" />
                          <span>Save Profile Changes</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* Official Branded Fee Receipt Modal */}
      {selectedReceiptFee && (
        <BrandedFeeReceiptModal
          isOpen={!!selectedReceiptFee}
          onClose={() => setSelectedReceiptFee(null)}
          student={{
            name: selectedReceiptFee.studentName || 'Student Resident',
            loginId: selectedReceiptFee.studentLoginId || '1MV22CS001',
            roomNumber: selectedReceiptFee.roomNumber,
            block: selectedReceiptFee.unitName,
            department: 'B.E. Engineering',
            semester: 5
          }}
          feeRecord={selectedReceiptFee}
        />
      )}

      {/* Modal 1: Add New Worker / Staff */}
      {showAddWorkerModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">Add New Hostel Worker / Staff</h3>
              </div>
              <button type="button" onClick={() => setShowAddWorkerModal(false)} className="text-slate-400 hover:text-slate-700 p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveNewWorker} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={workerForm.name}
                    onChange={(e) => setWorkerForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Mahesh Kumar"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone Number *</label>
                  <input
                    required
                    type="tel"
                    value={workerForm.phone}
                    onChange={(e) => setWorkerForm(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+91 98450 11223"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Trade / Role *</label>
                  <select
                    value={workerForm.trade}
                    onChange={(e) => setWorkerForm(prev => ({ ...prev, trade: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:border-blue-500 outline-none"
                  >
                    <option value="Plumber">Plumber</option>
                    <option value="Electrician">Electrician</option>
                    <option value="HVAC & Geyser Technician">HVAC &amp; Geyser Technician</option>
                    <option value="Carpenter & Civil">Carpenter &amp; Civil</option>
                    <option value="Housekeeper">Housekeeper</option>
                    <option value="Head Cook">Head Cook</option>
                    <option value="Security Officer">Security Officer</option>
                    <option value="General Maintenance">General Maintenance</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Assigned Block</label>
                  <select
                    value={workerForm.assignedBlock}
                    onChange={(e) => setWorkerForm(prev => ({ ...prev, assignedBlock: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:border-blue-500 outline-none"
                  >
                    <option value="All Blocks">All Blocks</option>
                    <option value="Block-A">Unit 1 (Block-A)</option>
                    <option value="Block-B">Unit 2 (Block-B)</option>
                    <option value="Central Dining Hall">Central Dining Hall</option>
                    <option value="Main Security Gate">Main Security Gate</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Duty Shift</label>
                  <select
                    value={workerForm.shift}
                    onChange={(e) => setWorkerForm(prev => ({ ...prev, shift: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:border-blue-500 outline-none"
                  >
                    <option value="Morning (06:00 AM - 02:00 PM)">Morning (06:00 AM - 02:00 PM)</option>
                    <option value="Day Shift (08:00 AM - 05:00 PM)">Day Shift (08:00 AM - 05:00 PM)</option>
                    <option value="Evening (02:00 PM - 10:00 PM)">Evening (02:00 PM - 10:00 PM)</option>
                    <option value="Night Shift (10:00 PM - 06:00 AM)">Night Shift (10:00 PM - 06:00 AM)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Specializations (comma-separated)</label>
                  <input
                    type="text"
                    value={workerForm.specialtiesText}
                    onChange={(e) => setWorkerForm(prev => ({ ...prev, specialtiesText: e.target.value }))}
                    placeholder="Geyser Thermostat, MCB Panel"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddWorkerModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={workerSubmitting}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold shadow-sm"
                >
                  {workerSubmitting ? 'Saving...' : 'Add Worker'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Edit Staff Member */}
      {editingWorker && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-blue-600" />
                  <span>Edit Staff Member Details</span>
                </h3>
                <p className="text-[11px] font-mono text-slate-500">Staff ID: {editingWorker.staffId || editingWorker.id}</p>
              </div>
              <button type="button" onClick={() => setEditingWorker(null)} className="text-slate-400 hover:text-slate-700 p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEditedWorker} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={workerForm.name}
                    onChange={(e) => setWorkerForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone Number *</label>
                  <input
                    required
                    type="tel"
                    value={workerForm.phone}
                    onChange={(e) => setWorkerForm(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Trade / Specialization</label>
                  <input
                    required
                    type="text"
                    value={workerForm.trade}
                    onChange={(e) => setWorkerForm(prev => ({ ...prev, trade: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Assigned Block</label>
                  <select
                    value={workerForm.assignedBlock}
                    onChange={(e) => setWorkerForm(prev => ({ ...prev, assignedBlock: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:border-blue-500 outline-none"
                  >
                    <option value="All Blocks">All Blocks</option>
                    <option value="Block-A">Unit 1 (Block-A)</option>
                    <option value="Block-B">Unit 2 (Block-B)</option>
                    <option value="Central Dining Hall">Central Dining Hall</option>
                    <option value="Main Security Gate">Main Security Gate</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Duty Shift</label>
                  <input
                    type="text"
                    value={workerForm.shift}
                    onChange={(e) => setWorkerForm(prev => ({ ...prev, shift: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Specialties</label>
                  <input
                    type="text"
                    value={workerForm.specialtiesText}
                    onChange={(e) => setWorkerForm(prev => ({ ...prev, specialtiesText: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingWorker(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={workerSubmitting}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold shadow-sm"
                >
                  {workerSubmitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Soft-Delete / Deactivate Confirmation */}
      {deactivatingWorker && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-rose-200 max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Deactivate Staff Member?</h3>
                <p className="text-xs text-slate-500">
                  {deactivatingWorker.name} ({deactivatingWorker.trade || deactivatingWorker.role})
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
              This will mark the worker as <strong>Inactive (Soft-Delete)</strong> and remove them from active ticket/repair assignment dropdowns. All historical tickets resolved by them remain safely preserved.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeactivatingWorker(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold text-xs hover:bg-slate-50"
              >
                Keep Active
              </button>
              <button
                type="button"
                disabled={workerSubmitting}
                onClick={handleConfirmDeactivateWorker}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-bold text-xs shadow-sm"
              >
                {workerSubmitting ? 'Deactivating...' : 'Confirm Deactivate'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 4: Fee Staff Student Application Details */}
      {selectedAppForDetails && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Student Hostel Application Audit Record
                </h3>
                <p className="text-xs font-mono text-blue-600">
                  {selectedAppForDetails.applicationNumber || selectedAppForDetails.id} • USN: {selectedAppForDetails.collegeRegisterNumber}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedAppForDetails(null)} className="text-slate-400 hover:text-slate-700 p-1">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div><span className="text-slate-500 block">Applicant Name</span><strong className="text-slate-900">{selectedAppForDetails.studentName}</strong></div>
              <div><span className="text-slate-500 block">Date of Birth / Gender</span><strong className="text-slate-900">{selectedAppForDetails.dateOfBirth} • {selectedAppForDetails.gender || 'N/A'}</strong></div>
              <div><span className="text-slate-500 block">Course &amp; Branch</span><strong className="text-slate-900">{selectedAppForDetails.course}</strong></div>
              <div><span className="text-slate-500 block">Mobile / Email</span><strong className="text-slate-900">{selectedAppForDetails.mobileNumber} • {selectedAppForDetails.email}</strong></div>
              <div><span className="text-slate-500 block">Room &amp; Block Preference</span><strong className="text-slate-900">Room {selectedAppForDetails.allocatedRoomNumber} ({selectedAppForDetails.allocatedBlock})</strong></div>
              <div><span className="text-slate-500 block">Fee Status &amp; Reference</span><strong className="text-emerald-700">₹{(selectedAppForDetails.feeAmount || 37000).toLocaleString()} ({selectedAppForDetails.feeStatus || selectedAppForDetails.feePaymentMethod}) • {selectedAppForDetails.transactionRef || selectedAppForDetails.feePaymentProof}</strong></div>
              <div><span className="text-slate-500 block">Parents / Guardian</span><strong className="text-slate-900">{selectedAppForDetails.fatherName} ({selectedAppForDetails.parentsMobileNumber})</strong></div>
              <div><span className="text-slate-500 block">Tenant Isolation Scope</span><strong className="font-mono text-indigo-700">{selectedAppForDetails.tenantId || activeTenantId}</strong></div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedAppForDetails(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold text-xs"
              >
                Close
              </button>
              {selectedAppForDetails.status !== 'verified' && selectedAppForDetails.status !== 'rejected' && (
                <>
                  <button
                    type="button"
                    onClick={() => handleRejectAdmission(selectedAppForDetails.id)}
                    className="px-4 py-2 rounded-xl border border-rose-200 text-rose-700 font-semibold text-xs hover:bg-rose-50"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApproveAdmission(selectedAppForDetails.id, selectedAppForDetails.studentName)}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm"
                  >
                    Verify Fee &amp; Approve Application
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
