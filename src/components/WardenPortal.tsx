'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Building2, 
  Utensils, 
  UserPlus, 
  Users, 
  CreditCard, 
  AlertTriangle, 
  Megaphone, 
  CheckCircle2, 
  X, 
  Plus, 
  Sparkles, 
  Wrench, 
  ShieldCheck, 
  Clock, 
  Key, 
  Home, 
  ShoppingCart, 
  Eye, 
  DollarSign, 
  FileText,
  MapPin,
  GraduationCap,
  Upload,
  FileSpreadsheet,
  Zap,
  RotateCw,
  Printer,
  Download,
  Check,
  Navigation,
  Layers,
  Settings,
  FileCheck,
  RefreshCw,
  Save,
  ExternalLink,
  Mail,
  Copy,
  MessageSquare,
  Phone,
  Sliders,
  WashingMachine,
  ToggleLeft,
  ToggleRight,
  Sun,
  Moon,
  Info
} from 'lucide-react';
import { UserRole, GoogleDocVerificationForm } from '@/types';
import { LocationBadge } from '@/components/LocationBadge';
import { GoogleDocModal } from '@/components/GoogleDocModal';

export function WardenPortal() {
  const { 
    currentUser,
    hostel, 
    units, 
    rooms, 
    fees, 
    groceries, 
    dutyMembers, 
    foodInspections, 
    users, 
    complaints, 
    announcements, 
    createStudent, 
    createIncharge, 
    allocateStudentToRoom, 
    approveGroceryRequisition, 
    updateComplaintStatus, 
    addComplaintComment, 
    addAnnouncement,
    sisStudents,
    syncCollegeSis,
    enrollStudentFromSis,
    parseAndIngestRoomRegisterDocument,
    idCardConfig,
    updateIdCardConfig,
    complaintClusters,
    resolveComplaintClusterWithAi,
    googleDocForms,
    switchUser,
    hostelConfig,
    updateHostelConfig
  } = useApp();

  const [activeView, setActiveView] = useState<'home' | 'units' | 'mess' | 'incharges' | 'students' | 'sis' | 'ai_ingest' | 'idcard_designer' | 'fees' | 'complaints' | 'policy'>('home');
  const [activeTab, setActiveTab] = useState<'units' | 'mess' | 'incharges' | 'students' | 'sis' | 'ai_ingest' | 'idcard_designer' | 'fees' | 'complaints' | 'policy'>('units');

  const openModule = (mod: 'units' | 'mess' | 'incharges' | 'students' | 'sis' | 'ai_ingest' | 'idcard_designer' | 'fees' | 'complaints' | 'policy') => {
    setActiveTab(mod);
    setActiveView(mod);
  };

  const getModuleTitle = (view: string) => {
    switch (view) {
      case 'units': return 'Units & Rooms Directory';
      case 'mess': return 'Mess & Grocery Approvals';
      case 'incharges': return 'Incharges Management';
      case 'students': return 'Students & Allocations';
      case 'sis': return 'College SIS Sync';
      case 'ai_ingest': return 'AI Register Ingestion';
      case 'idcard_designer': return 'Virtual ID Card Studio';
      case 'fees': return 'Fees & Accounts Overview';
      case 'complaints': return 'Incharge SLA & Grievances';
      case 'policy': return 'Hostel Policy & Feature Switchboard';
      default: return 'Warden Command Center';
    }
  };

  const getModuleIcon = (view: string) => {
    switch (view) {
      case 'units': return <Building2 className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />;
      case 'mess': return <Utensils className="w-4 h-4 text-[#FF9500]" strokeWidth={1.75} />;
      case 'incharges': return <ShieldCheck className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />;
      case 'students': return <Users className="w-4 h-4 text-[#34C759]" strokeWidth={1.75} />;
      case 'sis': return <GraduationCap className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />;
      case 'ai_ingest': return <Sparkles className="w-4 h-4 text-[#AF52DE]" strokeWidth={1.75} />;
      case 'idcard_designer': return <CreditCard className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />;
      case 'fees': return <CreditCard className="w-4 h-4 text-[#34C759]" strokeWidth={1.75} />;
      case 'complaints': return <AlertTriangle className="w-4 h-4 text-[#FF3B30]" strokeWidth={1.75} />;
      case 'policy': return <Sliders className="w-4 h-4 text-[#AF52DE]" strokeWidth={1.75} />;
      default: return <Building2 className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />;
    }
  };
  const [viewingDocForm, setViewingDocForm] = useState<GoogleDocVerificationForm | null>(null);

  // SIS state
  const [sisSearch, setSisSearch] = useState('');

  // AI Document Ingestion state
  const [docUploadText, setDocUploadText] = useState('');
  const [docFileName, setDocFileName] = useState('Room_Allotment_Register_2026.xlsx');
  const [isAiIngesting, setIsAiIngesting] = useState(false);
  const [ingestionResult, setIngestionResult] = useState<any | null>(null);

  // Virtual ID Card Customizer state
  const [cardHostelName, setCardHostelName] = useState(idCardConfig.hostelName);
  const [cardCollegeName, setCardCollegeName] = useState(idCardConfig.collegeName);
  const [cardAffiliation, setCardAffiliation] = useState(idCardConfig.affiliationText);
  const [cardTheme, setCardTheme] = useState(idCardConfig.themeColor);
  const [showBloodGroup, setShowBloodGroup] = useState(idCardConfig.showBloodGroup);
  const [showEmergencyContact, setShowEmergencyContact] = useState(idCardConfig.showEmergencyContact);
  const [showAddress, setShowAddress] = useState(idCardConfig.showAddress);
  const [showWardenSignature, setShowWardenSignature] = useState(idCardConfig.showWardenSignature);
  const [wardenSigText, setWardenSigText] = useState(idCardConfig.wardenSignatureText);
  const [wardenTitleText, setWardenTitleText] = useState(idCardConfig.wardenTitle);
  const [emergencyPhone, setEmergencyPhone] = useState(idCardConfig.emergencyHelpline);
  const [rulesPolicy, setRulesPolicy] = useState(idCardConfig.rulesText);
  const [previewCardSide, setPreviewCardSide] = useState<'front' | 'back'>('front');

  // Modals state
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [showInchargeModal, setShowInchargeModal] = useState(false);
  const [showNoticeModal, setShowNoticeModal] = useState(false);

  // New Student Form State
  const [stuName, setStuName] = useState('');
  const [stuId, setStuId] = useState('STU-301');
  const [stuDob, setStuDob] = useState('2005-06-18');
  const [stuAge, setStuAge] = useState(21);
  const [stuEmail, setStuEmail] = useState('');
  const [stuPhone, setStuPhone] = useState('+91 98765 00000');
  const [stuCourse, setStuCourse] = useState('B.Tech Mechanical');
  const [stuYear, setStuYear] = useState('4th Year');
  const [stuUnitId, setStuUnitId] = useState(units[0]?.id || 'unit_1');
  const [stuRoomId, setStuRoomId] = useState(rooms[0]?.id || 'rm_b_304');
  const [isAllocatingStudent, setIsAllocatingStudent] = useState(false);
  const [allocationSuccessResult, setAllocationSuccessResult] = useState<{
    user: any;
    docForm: any;
    emailDelivery?: any;
    waLink?: string;
    smsLink?: string;
  } | null>(null);
  const [copiedDocLink, setCopiedDocLink] = useState(false);

  // New Incharge Form State
  const [incName, setIncName] = useState('');
  const [incId, setIncId] = useState('INC-MESS-01');
  const [incDob, setIncDob] = useState('1983-07-22');
  const [incAge, setIncAge] = useState(43);
  const [incEmail, setIncEmail] = useState('');
  const [incPhone, setIncPhone] = useState('+91 98111 00000');
  const [incDept, setIncDept] = useState<'mess' | 'water_maintenance' | 'cleaning' | 'security' | 'fees'>('mess');

  // Client-side initialization for dynamic IDs (Next.js 16 compliant)
  useEffect(() => {
    setStuId(`STU-${Math.floor(300 + Math.random() * 200)}`);
    setIncId(`INC-MESS-${Math.floor(10 + Math.random() * 90)}`);
  }, []);

  // Notice Form State
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeContent, setNoticeContent] = useState('');
  const [noticeCategory, setNoticeCategory] = useState<'warden' | 'mess' | 'maintenance' | 'cleaning'>('warden');
  const [isDraftingAiNotice, setIsDraftingAiNotice] = useState(false);

  // Students list
  const studentsList = users.filter(u => u.role === 'student');
  const inchargesList = users.filter(u => u.role !== 'student' && u.role !== 'chief_warden');

  // Rooms filtered by unit
  const [selectedUnitFilter, setSelectedUnitFilter] = useState<string>('all');
  const filteredRooms = rooms.filter(r => selectedUnitFilter === 'all' || r.unitId === selectedUnitFilter);

  // Calculation metrics
  const totalBeds = rooms.reduce((acc, r) => acc + r.capacity, 0);
  const occupiedBeds = rooms.reduce((acc, r) => acc + r.allocatedStudentIds.length, 0);
  const vacantBeds = totalBeds - occupiedBeds;

  const totalFeeDue = fees.reduce((acc, f) => acc + f.totalAmount, 0);
  const totalFeeCollected = fees.reduce((acc, f) => acc + f.paidAmount, 0);

  const pendingGroceries = groceries.filter(g => g.status === 'pending_warden_approval');

  const handleCreateStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stuName.trim() || !stuId.trim() || !stuDob.trim() || !stuEmail.trim() || !stuPhone.trim()) {
      alert('Please fill in Student Name, Login ID, DOB, Registered Email ID, and Mobile Phone.');
      return;
    }

    setIsAllocatingStudent(true);
    try {
      const res = await createStudent({
        studentId: stuId,
        dateOfBirth: stuDob, // Password = DOB!
        name: stuName,
        email: stuEmail.trim(),
        phone: stuPhone.trim(),
        age: Number(stuAge),
        course: stuCourse,
        year: stuYear,
        unitId: stuUnitId,
        roomId: stuRoomId
      });

      setIsAllocatingStudent(false);
      setShowStudentModal(false);
      setAllocationSuccessResult(res);
      setStuName('');
      setStuEmail('');
      setStuId(`STU-${Math.floor(300 + Math.random() * 200)}`);
    } catch (err: any) {
      setIsAllocatingStudent(false);
      alert('Failed to allocate student: ' + (err?.message || 'Unknown error'));
    }
  };

  const handleCreateInchargeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incName.trim() || !incId.trim() || !incDob.trim()) return;

    let userRole: UserRole = 'mess_incharge';
    if (incDept === 'water_maintenance') userRole = 'maintenance_incharge';
    if (incDept === 'cleaning') userRole = 'cleaning_incharge';
    if (incDept === 'security') userRole = 'security_guard';
    if (incDept === 'fees') userRole = 'fees_incharge';

    createIncharge({
      inchargeId: incId,
      dateOfBirth: incDob, // Password = DOB!
      name: incName,
      email: incEmail || `${incId.toLowerCase()}@hostel.edu`,
      phone: incPhone,
      age: Number(incAge),
      department: incDept,
      role: userRole
    });

    alert(`Incharge ${incName} created for ${incDept.toUpperCase()}!\n\nLogin ID: ${incId}\nPassword (Date of Birth): ${incDob}`);
    setShowInchargeModal(false);
    setIncName('');
  };

  const handleCreateNoticeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeContent.trim()) return;

    addAnnouncement({
      title: noticeTitle,
      content: noticeContent,
      category: noticeCategory,
      badge: 'WARDEN DIRECTIVE',
      isPinned: true
    });

    setNoticeTitle('');
    setNoticeContent('');
    setShowNoticeModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Warden Profile & Campus Overview Card (Apple Elevated Card) */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[rgba(0,0,0,0.06)] shadow-apple text-[#1D1D1F] relative overflow-hidden transition-all duration-300">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#007AFF]/10 border border-[#007AFF]/20 flex items-center justify-center text-2xl shadow-apple-sm shrink-0">
              👑
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-[#1D1D1F]">{hostel.name}</h1>
                <span className="font-mono bg-[#E8E8ED] text-[#1D1D1F] text-xs px-2.5 py-0.5 rounded-full font-semibold tabular-nums">
                  ID: {hostel.wardenLoginId}
                </span>
                <span className="bg-[#007AFF]/10 text-[#007AFF] text-xs px-2.5 py-0.5 rounded-full font-semibold border border-[#007AFF]/20">
                  Chief Warden Command
                </span>
              </div>
              <p className="text-[#86868B] text-sm mt-1">
                Chief Rector: <strong className="text-[#1D1D1F]">{hostel.wardenName}</strong> • Password (DOB): <code className="font-mono text-xs bg-[#F2F2F7] px-1.5 py-0.5 rounded text-[#1D1D1F]">{hostel.wardenDob}</code>
              </p>
              <p className="text-xs text-[#86868B] mt-0.5">
                {hostel.campus} • {units.length} Units • {rooms.length} Rooms • <span className="font-semibold text-[#1D1D1F]">{totalBeds} Beds Capacity</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowStudentModal(true)}
              className="bg-[#34C759] hover:bg-[#30D158] text-white font-medium px-4 py-2 rounded-full text-xs flex items-center gap-1.5 shadow-apple-sm transition-all apple-press"
            >
              <UserPlus className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>+ Allocate Student</span>
            </button>

            <button
              onClick={() => setShowInchargeModal(true)}
              className="bg-[#007AFF] hover:bg-[#0062CC] text-white font-medium px-4 py-2 rounded-full text-xs flex items-center gap-1.5 shadow-apple-sm transition-all apple-press"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>+ Create Incharge ID</span>
            </button>

            <button
              onClick={() => setShowNoticeModal(true)}
              className="bg-[#F2F2F7] hover:bg-[#E8E8ED] text-[#1D1D1F] font-medium px-4 py-2 rounded-full text-xs flex items-center gap-1.5 border border-[rgba(0,0,0,0.06)] transition-all apple-press"
            >
              <Megaphone className="w-3.5 h-3.5 text-[#AF52DE]" strokeWidth={1.75} />
              <span>Post Notice</span>
            </button>
          </div>
        </div>

        {/* Quick Metric Tiles Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-[rgba(0,0,0,0.06)]">
          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} /> Bed Occupancy
              </span>
              <span className="text-[10px] bg-[#007AFF]/10 text-[#007AFF] px-1.5 py-0.5 rounded-full font-medium tabular-nums">
                {Math.round((occupiedBeds / totalBeds) * 100)}%
              </span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {occupiedBeds} / {totalBeds}
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">{vacantBeds} Beds Available</p>
          </div>

          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <Utensils className="w-3.5 h-3.5 text-[#FF9500]" strokeWidth={1.75} /> Mess Approvals
              </span>
              <span className={`w-2 h-2 rounded-full ${pendingGroceries.length > 0 ? 'bg-[#FF3B30] animate-ping' : 'bg-[#34C759]'}`}></span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {pendingGroceries.length} Pending
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">Kitchen Indents</p>
          </div>

          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} /> Fee Collection
              </span>
              <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-1.5 py-0.5 rounded-full font-medium tabular-nums">
                {Math.round((totalFeeCollected / totalFeeDue) * 100)}%
              </span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              ₹{(totalFeeCollected / 1000).toFixed(0)}k / ₹{(totalFeeDue / 1000).toFixed(0)}k
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">Hostel & Mess Accounts</p>
          </div>

          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-[#FF3B30]" strokeWidth={1.75} /> SLA Health
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                complaints.filter(c => c.isBreached).length > 0 ? 'bg-[#FF3B30]/15 text-[#FF3B30]' : 'bg-[#34C759]/15 text-[#34C759]'
              }`}>
                {complaints.filter(c => c.isBreached).length > 0 ? `${complaints.filter(c => c.isBreached).length} Breached` : 'Optimal'}
              </span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {complaints.filter(c => c.status !== 'resolved').length} Active Tickets
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">Assigned to Incharges</p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HOME VIEW: Warden Bento Grid (9 Modules)                                  */}
      {/* ========================================================================= */}
      {activeView === 'home' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[18px] font-bold text-[#1D1D1F] tracking-tight">Hostel Administration & Staff Modules</h2>
              <p className="text-[13px] text-[#86868B]">Tap any administrative module below to inspect live operations or manage workflows.</p>
            </div>
            <span className="text-[11px] font-semibold text-[#007AFF] bg-[#007AFF]/10 px-2.5 py-1 rounded-full border border-[#007AFF]/20">
              10 Active Modules
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 1. Units & Rooms */}
            <div 
              onClick={() => openModule('units')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
                    <Building2 className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#007AFF] bg-[#007AFF]/10 px-2 py-0.5 rounded-full">
                    {units.length} Units • {rooms.length} Rooms
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#007AFF] transition-colors">
                  Units & Rooms Directory
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Inspect campus wings, block occupancies, bed capacities, and real-time room allotments.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[11px] font-bold text-[#1D1D1F] tabular-nums">
                    {occupiedBeds} Beds Occupied
                  </span>
                  <span className="text-[10px] text-[#86868B]">
                    ({vacantBeds} Available)
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#007AFF]">
                <span>Manage Rooms & Units</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 2. Mess & Grocery Approvals */}
            <div 
              onClick={() => openModule('mess')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#FF9500]/10 text-[#FF9500] flex items-center justify-center">
                    <Utensils className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    pendingGroceries.length > 0 ? 'bg-[#FF3B30]/10 text-[#FF3B30]' : 'bg-[#34C759]/10 text-[#34C759]'
                  }`}>
                    {pendingGroceries.length} Pending Approval
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#FF9500] transition-colors">
                  Mess & Grocery Requisitions
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Review kitchen stock purchase indents submitted by the mess head, approve budget, and audit food hygiene.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#FF9500]/10 text-[#FF9500] px-2 py-0.5 rounded-full font-medium tabular-nums">
                    Est. ₹{pendingGroceries.reduce((s, g) => s + (g.totalCost || 0), 0).toLocaleString()} Requisitioned
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#FF9500]">
                <span>Review Requisitions</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 3. Incharges Management */}
            <div 
              onClick={() => openModule('incharges')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#007AFF] bg-[#007AFF]/10 px-2 py-0.5 rounded-full">
                    {inchargesList.length} Active Staff
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#007AFF] transition-colors">
                  Incharges & Staff Management
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Direct department heads across food, water facilities, housekeeping, security, and fee accounts with DOB credential access.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#E8E8ED] text-[#1D1D1F] px-2 py-0.5 rounded-full font-medium">
                    5 Departments Active
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#007AFF]">
                <span>Manage Incharge Staff</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 4. Students & Allocations */}
            <div 
              onClick={() => openModule('students')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#34C759]/10 text-[#34C759] flex items-center justify-center">
                    <Users className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#34C759] bg-[#34C759]/10 px-2 py-0.5 rounded-full">
                    {studentsList.length} Residents
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#34C759] transition-colors">
                  Students & Allocations
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Enrolled resident directory, automated WhatsApp / SMS dispatch, and instant room reassignment.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-2 py-0.5 rounded-full font-medium">
                    100% Resident Profiles Synced
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#34C759]">
                <span>View Resident List</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 5. College SIS Sync */}
            <div 
              onClick={() => openModule('sis')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
                    <GraduationCap className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#007AFF] bg-[#007AFF]/10 px-2 py-0.5 rounded-full">
                    {sisStudents.length} SIS Records
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#007AFF] transition-colors">
                  College SIS Database Sync
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Real-time bridge with college registrar database to instantly verify eligible hostel entrants and bulk auto-enroll.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#007AFF]/10 text-[#007AFF] px-2 py-0.5 rounded-full font-medium">
                    Registrar API Bridge Active
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#007AFF]">
                <span>Sync SIS Database</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 6. AI Register Ingestion */}
            <div 
              onClick={() => openModule('ai_ingest')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#AF52DE]/10 text-[#AF52DE] flex items-center justify-center">
                    <Sparkles className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#AF52DE] bg-[#AF52DE]/10 px-2 py-0.5 rounded-full">
                    Multimodal OCR
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#AF52DE] transition-colors">
                  AI Register Ingestion
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Upload physical allotment register images, PDF scans, or Excel sheets to automatically parse and populate rooms.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#AF52DE]/10 text-[#AF52DE] px-2 py-0.5 rounded-full font-medium">
                    Gemini AI Vision Ready
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#AF52DE]">
                <span>Upload & Ingest</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 7. Virtual ID Card Customizer */}
            <div 
              onClick={() => openModule('idcard_designer')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
                    <CreditCard className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#007AFF] bg-[#007AFF]/10 px-2 py-0.5 rounded-full">
                    Apple Wallet Style
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#007AFF] transition-colors">
                  Virtual Resident ID Studio
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Configure hostel logo, affiliation, digital signature, emergency helpline, and security QR code rules.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#E8E8ED] text-[#1D1D1F] px-2 py-0.5 rounded-full font-medium">
                    Live Interactive Studio
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#007AFF]">
                <span>Customize ID Cards</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 8. Fees & Accounts */}
            <div 
              onClick={() => openModule('fees')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#34C759]/10 text-[#34C759] flex items-center justify-center">
                    <CreditCard className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#34C759] bg-[#34C759]/10 px-2 py-0.5 rounded-full tabular-nums">
                    ₹{(totalFeeCollected / 1000).toFixed(0)}k Collected
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#34C759] transition-colors">
                  Hostel Fees & Accounts
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  High-level accounting oversight of collected rent, mess advances, unpaid balances, and receipts audit.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[11px] font-bold text-[#1D1D1F] tabular-nums">
                    ₹{totalFeeCollected.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-[#86868B] tabular-nums">
                    / ₹{totalFeeDue.toLocaleString()} Total
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#34C759]">
                <span>Inspect Fee Accounts</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 9. Incharge SLA & Complaints */}
            <div 
              onClick={() => openModule('complaints')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#FF3B30]/10 text-[#FF3B30] flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    complaints.filter(c => c.isBreached).length > 0 ? 'bg-[#FF3B30]/10 text-[#FF3B30]' : 'bg-[#34C759]/10 text-[#34C759]'
                  }`}>
                    {complaints.filter(c => c.isBreached).length} Breached SLA
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#FF3B30] transition-colors">
                  Incharge SLA & Grievances
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Cross-department grievance dashboard with strict SLA timers, auto-escalation, and AI majority clustering.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#FF3B30]/10 text-[#FF3B30] px-2 py-0.5 rounded-full font-medium tabular-nums">
                    {complaints.filter(c => c.status !== 'resolved').length} Open Tickets
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#FF3B30]">
                <span>Audit Grievances</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 10. Hostel Policy & Feature Switchboard */}
            <div 
              onClick={() => openModule('policy')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#AF52DE]/10 text-[#AF52DE] flex items-center justify-center">
                    <Sliders className="w-5 h-5 stroke-[1.75]" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#AF52DE] bg-[#AF52DE]/10 px-2 py-0.5 rounded-full">
                    Modular Policy Engine
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#AF52DE] transition-colors">
                  Hostel Policy & Feature Switchboard
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Toggle laundry facilities, dietary rules, Sunday voting eligibility, instant 21+ gate pass, and curfew timings.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#AF52DE]/10 text-[#AF52DE] px-2 py-0.5 rounded-full font-medium">
                    Curfew: {hostelConfig.curfew_time} • {hostelConfig.dietary_type.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#AF52DE]">
                <span>Configure Policies</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>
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
                {hostel.wardenLoginId}
              </span>
              <div className="w-9 h-9 rounded-full bg-[#007AFF]/10 border border-[#007AFF]/20 flex items-center justify-center text-sm shadow-2xs">
                👑
              </div>
            </div>
          </div>

          <div className="max-w-5xl mx-auto space-y-6">
            {/* Horizontal Apple Segmented Tab Switcher for In-Drill Switching */}
            <div className="bg-[#E8E8ED]/80 backdrop-blur-md rounded-2xl sm:rounded-full p-1.5 border border-[rgba(0,0,0,0.04)] flex flex-wrap gap-1 shadow-2xs">
              <button
                onClick={() => openModule('units')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'units' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>1. Units & Rooms ({units.length})</span>
              </button>

              <button
                onClick={() => openModule('mess')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'mess' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <Utensils className="w-3.5 h-3.5 text-[#FF9500]" strokeWidth={1.75} />
                <span>2. Mess Approvals</span>
                {pendingGroceries.length > 0 && (
                  <span className="bg-[#FF3B30] text-white px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums">
                    {pendingGroceries.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => openModule('incharges')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'incharges' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} />
                <span>3. Incharges ({inchargesList.length})</span>
              </button>

              <button
                onClick={() => openModule('students')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'students' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <Users className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} />
                <span>4. Students ({studentsList.length})</span>
              </button>

              <button
                onClick={() => openModule('sis')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'sis' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} />
                <span>5. SIS Sync</span>
              </button>

              <button
                onClick={() => openModule('ai_ingest')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'ai_ingest' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#AF52DE]" strokeWidth={1.75} />
                <span>6. AI Ingest</span>
              </button>

              <button
                onClick={() => openModule('idcard_designer')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'idcard_designer' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} />
                <span>7. ID Cards</span>
              </button>

              <button
                onClick={() => openModule('fees')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'fees' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} />
                <span>8. Fees</span>
              </button>

              <button
                onClick={() => openModule('complaints')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'complaints' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-[#FF3B30]" strokeWidth={1.75} />
                <span>9. SLA Oversight</span>
                {complaints.filter(c => c.isBreached).length > 0 && (
                  <span className="bg-[#FF3B30] text-white px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums">
                    {complaints.filter(c => c.isBreached).length}
                  </span>
                )}
              </button>

              <button
                onClick={() => openModule('policy')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'policy' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <Sliders className="w-3.5 h-3.5 text-[#AF52DE]" strokeWidth={1.75} />
                <span>10. Policy Switchboard</span>
              </button>
            </div>

      {/* ========================================================================= */}
      {/* TAB 1: UNITS & ROOMS                                                     */}
      {/* ========================================================================= */}
      {activeTab === 'units' && (
        <div className="space-y-6">
          {/* Hostel Campus GPS Telemetry & Active Incharge Presence */}
          <div className="space-y-3">
            <LocationBadge 
              autoRequest={true}
              watchMode={true}
              label="Hostel Campus Live Satellite & Geofence Telemetry"
            />

            <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-xs">
              <span className="font-bold text-gray-700 text-xs uppercase tracking-wider block mb-2">
                📍 Live On-Campus Staff & Zone Telemetry (Active Geofencing)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                  <div className="flex items-center gap-1 font-bold">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
                    <span>Mess Incharge</span>
                  </div>
                  <p className="text-[11px] text-gray-600 mt-1">Zone: Dining Hall & Kitchen</p>
                  <p className="text-[10px] text-emerald-700 font-mono">✓ On-Site Verified</p>
                </div>

                <div className="p-2.5 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-900">
                  <div className="flex items-center gap-1 font-bold">
                    <span className="w-2 h-2 rounded-full bg-cyan-500 animate-ping"></span>
                    <span>Cleaning Incharge</span>
                  </div>
                  <p className="text-[11px] text-gray-600 mt-1">Zone: Block B Corridors</p>
                  <p className="text-[10px] text-emerald-700 font-mono">✓ On-Site Verified</p>
                </div>

                <div className="p-2.5 rounded-xl bg-orange-50 border border-orange-200 text-orange-900">
                  <div className="flex items-center gap-1 font-bold">
                    <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping"></span>
                    <span>Maintenance Incharge</span>
                  </div>
                  <p className="text-[11px] text-gray-600 mt-1">Zone: Geyser Substation</p>
                  <p className="text-[10px] text-emerald-700 font-mono">✓ On-Site Verified</p>
                </div>

                <div className="p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900">
                  <div className="flex items-center gap-1 font-bold">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>
                    <span>Gate Security Guard</span>
                  </div>
                  <p className="text-[11px] text-gray-600 mt-1">Zone: Main Gate Post</p>
                  <p className="text-[10px] text-emerald-700 font-mono">✓ On-Site Verified</p>
                </div>
              </div>
            </div>
          </div>

          {/* Units Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {units.map((unit, idx) => {
              const unitRooms = rooms.filter(r => r.unitId === unit.id);
              const unitOccupied = unitRooms.reduce((acc, r) => acc + r.allocatedStudentIds.length, 0);
              const unitTotalBeds = unitRooms.reduce((acc, r) => acc + r.capacity, 0);

              return (
                <div key={unit.id} className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg">
                      {unit.code}
                    </span>
                    <span className="text-xs text-gray-400">{unit.totalFloors} Floors</span>
                  </div>

                  <h3 className="font-bold text-gray-900 text-base">{unit.name}</h3>
                  <div className="text-xs text-gray-500 space-y-1">
                    <p>Total Rooms: <strong>{unitRooms.length} Rooms</strong></p>
                    <p>Occupancy: <strong>{unitOccupied} / {unitTotalBeds} Beds Filled</strong></p>
                  </div>

                  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-purple-600 h-full rounded-full transition-all"
                      style={{ width: `${unitTotalBeds > 0 ? (unitOccupied / unitTotalBeds) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Rooms Grid in Selected Unit */}
          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-gray-900 text-base">Hostel Rooms Inventory</h3>
                <p className="text-xs text-gray-500">Filter rooms by unit to inspect cleanliness, geysers, and student allocations.</p>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-gray-500 font-semibold">Select Unit:</span>
                <select
                  value={selectedUnitFilter}
                  onChange={(e) => setSelectedUnitFilter(e.target.value)}
                  className="border border-gray-300 rounded-xl px-3 py-1.5 bg-white font-medium"
                >
                  <option value="all">All Units ({rooms.length} Rooms)</option>
                  {units.map(u => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredRooms.map(rm => {
                const isFull = rm.allocatedStudentIds.length >= rm.capacity;
                const isPartiallyFilled = rm.allocatedStudentIds.length > 0 && !isFull;

                return (
                  <div 
                    key={rm.id} 
                    className={`p-4 rounded-xl border text-xs space-y-2 transition-all ${
                      isFull ? 'bg-gray-50 border-gray-200' :
                      isPartiallyFilled ? 'bg-blue-50/40 border-blue-200' :
                      'bg-emerald-50/30 border-emerald-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gray-900 text-sm">
                        Room {rm.roomNumber} ({rm.unitName.split(' ')[0]})
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        isFull ? 'bg-gray-200 text-gray-700' :
                        isPartiallyFilled ? 'bg-blue-100 text-blue-800' :
                        'bg-emerald-100 text-emerald-800'
                      }`}>
                        {isFull ? 'Occupied' : `${rm.capacity - rm.allocatedStudentIds.length} Beds Free`}
                      </span>
                    </div>

                    <p className="text-gray-500">Floor: {rm.floor} • Capacity: {rm.capacity} Beds</p>

                    <div>
                      <span className="text-gray-400 block text-[10px] uppercase font-bold">Occupants:</span>
                      {rm.allocatedStudentNames.length > 0 ? (
                        <div className="font-medium text-gray-800 space-y-0.5 mt-0.5">
                          {rm.allocatedStudentNames.map((name, i) => (
                            <div key={i} className="flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                              <span>{name}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-400 italic">No students allocated yet</span>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-[11px]">
                      <span className={rm.geyserStatus === 'operational' ? 'text-emerald-700 font-medium' : 'text-red-600 font-semibold'}>
                        Geyser: {rm.geyserStatus}
                      </span>
                      <span className="text-gray-500">
                        {rm.cleanlinessStatus.replace('_', ' ')}
                      </span>
                    </div>

                    {!isFull && (
                      <button
                        type="button"
                        onClick={() => {
                          setStuUnitId(rm.unitId);
                          setStuRoomId(rm.id);
                          setShowStudentModal(true);
                        }}
                        className="mt-1 w-full py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-[11px] flex items-center justify-center gap-1.5 shadow-2xs transition-all"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>+ Allocate Bed to Student</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: MESS & GROCERY APPROVALS                                          */}
      {/* ========================================================================= */}
      {activeTab === 'mess' && (
        <div className="space-y-6">
          {/* Grocery Approvals (Mess Incharge Indents) */}
          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-amber-600" />
                  <span>Mess Grocery Indents & Warden Approval Gateway</span>
                </h3>
                <p className="text-xs text-gray-500">
                  Mess Incharge submits grocery requirements (sprouts, milk, paneer, wheat). Warden grants official budget clearance.
                </p>
              </div>
              <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
                {pendingGroceries.length} Pending Approvals
              </span>
            </div>

            <div className="space-y-4">
              {groceries.map(indent => {
                const isPending = indent.status === 'pending_warden_approval';

                return (
                  <div 
                    key={indent.id} 
                    className={`p-5 rounded-2xl border transition-all ${
                      isPending ? 'bg-amber-50/30 border-amber-300 ring-1 ring-amber-200' : 'bg-white border-gray-200'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-bold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded">
                            {indent.indentNumber}
                          </span>
                          <span className="text-gray-500">Requested by: <strong>{indent.requestedByInchargeName}</strong></span>
                          <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                            indent.status === 'approved_by_warden' ? 'bg-emerald-100 text-emerald-800' :
                            indent.status === 'rejected' ? 'bg-red-100 text-red-800' :
                            'bg-amber-200 text-amber-900 animate-pulse'
                          }`}>
                            {indent.status.replace(/_/g, ' ')}
                          </span>
                        </div>

                        {/* Items breakdown */}
                        <div className="bg-white p-3 rounded-xl border border-gray-200 text-xs">
                          <p className="font-bold text-gray-700 mb-1.5 uppercase text-[10px]">Grocery Requisition Items:</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {indent.items.map(item => (
                              <div key={item.id} className="flex items-center justify-between p-1.5 rounded bg-gray-50 text-gray-800">
                                <span>{item.name} ({item.quantity})</span>
                                <span className="font-mono font-bold text-gray-900">₹{item.estimatedCost}</span>
                              </div>
                            ))}
                          </div>
                          <div className="mt-2 pt-2 border-t flex justify-between font-bold text-gray-900">
                            <span>Total Estimated Cost:</span>
                            <span className="text-amber-800">₹{indent.totalCost}</span>
                          </div>
                        </div>

                        {indent.wardenNotes && (
                          <p className="text-xs text-gray-600">
                            <strong>Warden Note:</strong> {indent.wardenNotes}
                          </p>
                        )}
                      </div>

                      {/* Approval Actions */}
                      {isPending && (
                        <div className="flex flex-col gap-2 shrink-0 pt-2 md:pt-0">
                          <button
                            onClick={() => {
                              approveGroceryRequisition(indent.id, true, 'Approved by Chief Warden Dr. Kulkarni. Release PO to supplier.');
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve Grocery Indent</span>
                          </button>
                          <button
                            onClick={() => {
                              const reason = prompt('Reason for rejection:');
                              if (reason) approveGroceryRequisition(indent.id, false, reason);
                            }}
                            className="bg-red-100 hover:bg-red-200 text-red-700 font-semibold px-4 py-2 rounded-xl text-xs"
                          >
                            Reject Indent
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Food Quality Inspections Log */}
          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-3">
            <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
              <Eye className="w-4 h-4 text-purple-600" />
              <span>Mess Food Inspections Audit Log</span>
            </h3>
            <div className="space-y-2">
              {foodInspections.map(fi => (
                <div key={fi.id} className="p-3.5 rounded-xl border border-gray-200 bg-gray-50/50 flex flex-col sm:flex-row justify-between gap-2 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900 capitalize">{fi.mealType} ({fi.inspectionDate})</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        fi.isHygienePassed ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {fi.isHygienePassed ? 'Hygiene Passed' : 'Hygiene Warning'}
                      </span>
                    </div>
                    <p className="text-gray-600 mt-1">{fi.remarks}</p>
                    <p className="text-gray-400 text-[11px]">Inspected by: {fi.inspectedByName}</p>
                  </div>

                  <div className="text-right text-gray-600">
                    <p>Oil Quality: <strong>{fi.oilQualityScore} / 5</strong></p>
                    <p>Food Temp: <strong>{fi.foodTemperatureC}°C</strong></p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: INCHARGES MANAGEMENT (Create Incharge ID with password = DOB)     */}
      {/* ========================================================================= */}
      {activeTab === 'incharges' && (
        <div className="space-y-6">
          {/* Department Quick Access Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              {
                id: 'fees',
                name: 'Mr. Satish Chandra',
                code: 'INC-FEES',
                title: 'Chief Accounts & Fees',
                dob: '1980-04-10',
                color: 'border-teal-500/40 bg-gradient-to-br from-teal-950 to-slate-900 text-teal-200',
                badge: 'bg-teal-500/20 text-teal-300 border-teal-400/30',
                btnColor: 'bg-teal-500 hover:bg-teal-400 text-slate-950',
                icon: '💳'
              },
              {
                id: 'mess',
                name: 'Mr. Ramesh Verma',
                code: 'INC-MESS',
                title: 'Mess & Food Catering',
                dob: '1982-08-14',
                color: 'border-amber-500/40 bg-gradient-to-br from-amber-950 to-slate-900 text-amber-200',
                badge: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
                btnColor: 'bg-amber-500 hover:bg-amber-400 text-slate-950',
                icon: '🍽️'
              },
              {
                id: 'water_maintenance',
                name: 'Mr. Rajesh Kumar',
                code: 'INC-WATER',
                title: 'Hot Water & Facilities',
                dob: '1985-03-30',
                color: 'border-orange-500/40 bg-gradient-to-br from-orange-950 to-slate-900 text-orange-200',
                badge: 'bg-orange-500/20 text-orange-300 border-orange-400/30',
                btnColor: 'bg-orange-500 hover:bg-orange-400 text-slate-950',
                icon: '🚿'
              },
              {
                id: 'cleaning',
                name: 'Mrs. Shanti Devi',
                code: 'INC-CLEAN',
                title: 'Housekeeping & Hygiene',
                dob: '1978-11-25',
                color: 'border-cyan-500/40 bg-gradient-to-br from-cyan-950 to-slate-900 text-cyan-200',
                badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30',
                btnColor: 'bg-cyan-500 hover:bg-cyan-400 text-slate-950',
                icon: '🧹'
              },
              {
                id: 'security',
                name: 'Officer Bahadur Singh',
                code: 'INC-GATE',
                title: 'Main Gate Security',
                dob: '1976-12-10',
                color: 'border-indigo-500/40 bg-gradient-to-br from-indigo-950 to-slate-900 text-indigo-200',
                badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30',
                btnColor: 'bg-indigo-500 hover:bg-indigo-400 text-slate-950',
                icon: '🛡️'
              }
            ].map(dept => {
              const matchedUser = users.find(u => u.loginId === dept.code || u.inchargeDepartment === dept.id);
              return (
                <div key={dept.id} className={`p-4 rounded-2xl border shadow-md flex flex-col justify-between ${dept.color}`}>
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xl">{dept.icon}</span>
                      <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${dept.badge}`}>
                        {dept.code}
                      </span>
                    </div>
                    <h4 className="font-bold text-white text-xs mt-2">{matchedUser ? matchedUser.name : dept.name}</h4>
                    <p className="text-[10px] opacity-80">{dept.title}</p>
                    <p className="text-[9px] font-mono opacity-60 mt-1">Pass: {matchedUser ? matchedUser.dateOfBirth : dept.dob}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (matchedUser) {
                        switchUser(matchedUser.id);
                      } else {
                        const fallbackUser = users.find(u => u.role === `${dept.id === 'water_maintenance' ? 'maintenance' : dept.id}_incharge` as any);
                        if (fallbackUser) switchUser(fallbackUser.id);
                      }
                    }}
                    className={`mt-3 w-full py-1.5 px-2 rounded-xl text-[11px] font-bold shadow-xs transition-all flex items-center justify-center gap-1 ${dept.btnColor}`}
                  >
                    <span>⚡ Switch Portal</span>
                  </button>
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>Hostel Incharges Roster & Credential Generator</span>
                </h3>
                <p className="text-xs text-gray-500">
                  Hostel operations are split under 5 specific departments: <strong>Accounts & Fees</strong>, <strong>Mess & Food Quality</strong>, <strong>Hot Water & Maintenance</strong>, <strong>Housekeeping</strong>, and <strong>Main Gate Security</strong>.
                  <strong> Each Incharge ID logs in using their Date of Birth (DOB) as password.</strong>
                </p>
              </div>

              <button
                onClick={() => setShowInchargeModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>+ Create Incharge ID</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-200">
                  <tr>
                    <th className="py-2.5 px-3">Incharge ID (Login)</th>
                    <th className="py-2.5 px-3">Full Name</th>
                    <th className="py-2.5 px-3">Department Role</th>
                    <th className="py-2.5 px-3">Password (Date of Birth)</th>
                    <th className="py-2.5 px-3">Contact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {inchargesList.map(inc => (
                    <tr key={inc.id} className="hover:bg-gray-50">
                      <td className="py-2.5 px-3 font-mono font-bold text-blue-700 bg-blue-50/50">
                        {inc.loginId}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-gray-900">{inc.name}</td>
                      <td className="py-2.5 px-3">
                        <span className="bg-gray-100 text-gray-800 px-2 py-0.5 rounded font-semibold capitalize">
                          {inc.roleTitle}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-emerald-700 font-bold">
                        {inc.dateOfBirth}
                      </td>
                      <td className="py-2.5 px-3 text-gray-600">{inc.phone}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: STUDENTS MANAGEMENT & ROOM ALLOCATION (Password = DOB)            */}
      {/* ========================================================================= */}
      {activeTab === 'students' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-600" />
                  <span>Student Enrollment & Room Allocation</span>
                </h3>
                <p className="text-xs text-gray-500">
                  Warden creates student ID after allocating room. 
                  <strong> Student logs in using Student ID and their Date of Birth (DOB) as password.</strong>
                </p>
              </div>

              <button
                onClick={() => setShowStudentModal(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs"
              >
                <UserPlus className="w-4 h-4" />
                <span>+ Allocate New Student</span>
              </button>
            </div>

            {studentsList.length === 0 ? (
              <div className="p-8 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-300 space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-800 mx-auto flex items-center justify-center text-2xl shadow-xs">
                  🎓
                </div>
                <h4 className="font-bold text-gray-900 text-base">All Mock Student Data Cleared</h4>
                <p className="text-xs text-gray-500 max-w-lg mx-auto">
                  The hostel roster currently has 0 registered students. When you allocate a student to a room, you provide their <strong>Registered Email ID</strong> and <strong>WhatsApp Number</strong>. A real 17-point onboarding Google Document will be automatically dispatched to them!
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    onClick={() => setShowStudentModal(true)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>+ Allocate First Student</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('sis')}
                    className="bg-sky-600 hover:bg-sky-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md"
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>Sync from College SIS ERP</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-200">
                    <tr>
                      <th className="py-2.5 px-3">Student ID</th>
                      <th className="py-2.5 px-3">Name</th>
                      <th className="py-2.5 px-3">Allocated Room</th>
                      <th className="py-2.5 px-3">Registered Email</th>
                      <th className="py-2.5 px-3">Phone / WhatsApp</th>
                      <th className="py-2.5 px-3">Password (DOB)</th>
                      <th className="py-2.5 px-3">17-Pt Google Doc</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {studentsList.map(stu => {
                      const matchedDoc = googleDocForms.find(
                        f => f.email.toLowerCase() === stu.email.toLowerCase() || 
                             f.collegeRegisterNumber === stu.loginId ||
                             f.studentName.toLowerCase() === stu.name.toLowerCase()
                      );

                      return (
                        <tr key={stu.id} className="hover:bg-gray-50">
                          <td className="py-2.5 px-3 font-mono font-bold text-emerald-700 bg-emerald-50/50">
                            {stu.loginId}
                          </td>
                          <td className="py-2.5 px-3 font-medium text-gray-900">
                            {stu.name}
                            {stu.age >= 21 && (
                              <span className="ml-1 text-[10px] bg-blue-100 text-blue-700 font-bold px-1 rounded">21+</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-gray-800">
                            Room {stu.roomNumber} ({stu.unitName || stu.block})
                          </td>
                          <td className="py-2.5 px-3 font-mono text-blue-800">
                            {stu.email}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-gray-700">
                            {stu.phone}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-purple-700 font-bold">
                            {stu.dateOfBirth}
                          </td>
                          <td className="py-2.5 px-3">
                            {matchedDoc ? (
                              <div className="flex items-center gap-1.5">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  matchedDoc.status === 'verified'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : matchedDoc.status === 'submitted'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-blue-100 text-blue-800'
                                }`}>
                                  {matchedDoc.status === 'verified' ? '✓ Verified' : matchedDoc.status === 'submitted' ? '⏳ Under Audit' : '📬 Doc Sent'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setViewingDocForm(matchedDoc)}
                                  className="text-gray-500 hover:text-blue-700 p-1"
                                  title="View Google Doc Form"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <span className="text-gray-400 italic">No Form</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: COLLEGE SIS (STUDENT INFORMATION SYSTEM) INTEGRATION               */}
      {/* ========================================================================= */}
      {activeTab === 'sis' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-sky-900 via-indigo-950 to-slate-900 text-white p-6 rounded-2xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold">College Student Information System (SIS)</span>
                <span className="bg-sky-400 text-slate-950 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5" />
                  ERP Connected
                </span>
              </div>
              <p className="text-sky-100 text-xs mt-1 max-w-2xl">
                Directly retrieve admitted student records from the Central College Academic ERP (<code>api.college.edu/sis/v2/students</code>). 1-click enroll students into hostel rooms and automatically initialize login profiles with Date of Birth passwords.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  syncCollegeSis();
                  alert("✓ Synchronized latest 6 verified student records from College Central SIS database!");
                }}
                className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Pull Latest SIS Records</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  let enrolledCount = 0;
                  sisStudents.forEach(stu => {
                    if (!stu.hostelEnrolled) {
                      const res = enrollStudentFromSis(stu.rollNumber);
                      if (res.success) enrolledCount++;
                    }
                  });
                  alert(`⚡ Auto-enrolled ${enrolledCount} unallocated college students into hostel rooms! User accounts created with DOB passwords.`);
                }}
                className="bg-sky-500 hover:bg-sky-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>⚡ Auto-Enroll All Unallocated</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
              <span className="text-gray-500 text-xs uppercase font-bold">Total SIS Records</span>
              <p className="text-2xl font-bold text-gray-900 mt-1">{sisStudents.length}</p>
              <span className="text-[10px] text-gray-400">Verified by University Registrar</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
              <span className="text-gray-500 text-xs uppercase font-bold">Hostel Enrolled</span>
              <p className="text-2xl font-bold text-emerald-600 mt-1">
                {sisStudents.filter(s => s.hostelEnrolled).length}
              </p>
              <span className="text-[10px] text-emerald-700 font-semibold">Active Room Allocations</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
              <span className="text-gray-500 text-xs uppercase font-bold">Pending Allocation</span>
              <p className="text-2xl font-bold text-amber-600 mt-1">
                {sisStudents.filter(s => !s.hostelEnrolled).length}
              </p>
              <span className="text-[10px] text-amber-700 font-semibold">Awaiting Room Assignment</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
              <span className="text-gray-500 text-xs uppercase font-bold">ERP Endpoint</span>
              <p className="text-xs font-mono font-bold text-blue-700 mt-2 truncate">v2/academic/students</p>
              <span className="text-[10px] text-gray-400">Status: 200 OK Live</span>
            </div>
          </div>

          {/* Google Document Onboarding Tracker Banner */}
          <div className="bg-gradient-to-r from-blue-900 to-indigo-950 p-5 rounded-2xl border border-blue-400/30 text-white space-y-3 shadow-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">
                    17-Point Google Document Onboarding & Fee Incharge Flow
                  </h3>
                  <p className="text-xs text-blue-200">
                    Allocated students receive an official Google Document link. The Fees Incharge ({users.find(u => u.role === 'fees_incharge')?.name || 'Mr. Satish Chandra'}) audits 17 details & fee payment proof, then dispatches credentials from hostel email.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const feeIncharge = users.find(u => u.role === 'fees_incharge');
                    if (feeIncharge) {
                      switchUser(feeIncharge.id);
                    }
                  }}
                  className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all shrink-0"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>⚡ Switch to Fee Incharge Portal</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-white/10 p-3 rounded-xl border border-white/10">
                <span className="text-blue-200 text-[10px] uppercase font-bold block">1. Room Allocation</span>
                <p className="text-white font-medium mt-0.5">Google Document dispatched to registered student email.</p>
              </div>
              <div className="bg-white/10 p-3 rounded-xl border border-white/10">
                <span className="text-blue-200 text-[10px] uppercase font-bold block">2. Student Submits 17 Points</span>
                <p className="text-white font-medium mt-0.5">Photos, parents, local guardian, mother tongue, ID proof & fee slip.</p>
              </div>
              <div className="bg-white/10 p-3 rounded-xl border border-white/10">
                <span className="text-blue-200 text-[10px] uppercase font-bold block">3. Fees Incharge & Email</span>
                <p className="text-white font-medium mt-0.5">Audits proof, applies to profile, and emails Username & DOB password.</p>
              </div>
            </div>
          </div>

          {/* SIS Students Table */}
          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-gray-900 text-base">Verified College Students Directory</h3>
                <p className="text-xs text-gray-500">Student information fetched directly from College Central SIS database.</p>
              </div>

              <input
                type="text"
                placeholder="Search Roll No, Name, Branch..."
                value={sisSearch}
                onChange={(e) => setSisSearch(e.target.value)}
                className="border border-gray-300 rounded-xl px-3 py-1.5 text-xs font-medium w-full sm:w-64"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-200">
                  <tr>
                    <th className="py-2.5 px-3">Roll Number</th>
                    <th className="py-2.5 px-3">Student Name</th>
                    <th className="py-2.5 px-3">Branch & Sem</th>
                    <th className="py-2.5 px-3">CGPA</th>
                    <th className="py-2.5 px-3">Date of Birth (Password)</th>
                    <th className="py-2.5 px-3">Official Email</th>
                    <th className="py-2.5 px-3">Hostel Allocation</th>
                    <th className="py-2.5 px-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sisStudents
                    .filter(s => 
                      (s.rollNumber || '').toLowerCase().includes(sisSearch.toLowerCase()) ||
                      (s.fullName || s.name || '').toLowerCase().includes(sisSearch.toLowerCase()) ||
                      (s.department || s.course || '').toLowerCase().includes(sisSearch.toLowerCase())
                    )
                    .map(stu => (
                      <tr key={stu.rollNumber} className="hover:bg-gray-50">
                        <td className="py-2.5 px-3 font-mono font-bold text-sky-800 bg-sky-50/50">
                          {stu.rollNumber}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-gray-900">
                          {stu.fullName || stu.name}
                        </td>
                        <td className="py-2.5 px-3 text-gray-600">
                          {stu.department || stu.course} (Sem {stu.semester ?? '3'})
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-gray-700">
                          {stu.cgpa !== undefined ? stu.cgpa.toFixed(2) : '8.50'}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-purple-700 font-bold">
                          {stu.dateOfBirth}
                        </td>
                        <td className="py-2.5 px-3 text-gray-500 font-mono text-[11px]">
                          {stu.officialCollegeEmail || stu.email}
                        </td>
                        <td className="py-2.5 px-3">
                          {stu.hostelEnrolled ? (
                            <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px]">
                              ✓ Allocated ({stu.allocatedRoom || 'Room 304'})
                            </span>
                          ) : (
                            <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-[10px]">
                              Pending Allocation
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          {stu.hostelEnrolled ? (
                            <div className="flex items-center gap-1.5">
                              <span className="text-[11px] text-emerald-700 font-bold">Active</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const matchingForm = googleDocForms.find(f => f.collegeRegisterNumber === stu.rollNumber) || googleDocForms[0];
                                  setViewingDocForm(matchingForm);
                                }}
                                className="bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1"
                              >
                                <FileText className="w-3 h-3" />
                                <span>Google Doc</span>
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                const res = enrollStudentFromSis(stu.rollNumber);
                                alert(res.message);
                              }}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2.5 py-1 rounded-lg text-[11px] shadow-xs flex items-center gap-1"
                            >
                              <Plus className="w-3 h-3" />
                              <span>Allocate & Send Doc</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: AI ROOM ALLOCATION DOCUMENT INGESTION (PDF / EXCEL / CSV)          */}
      {/* ========================================================================= */}
      {activeTab === 'ai_ingest' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-violet-900 via-indigo-950 to-slate-900 text-white p-6 rounded-2xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold">AI Soft-Copy Room Allocation Ingestion</span>
                <span className="bg-violet-400 text-slate-950 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  PDF / Excel / CSV Intelligence
                </span>
              </div>
              <p className="text-violet-100 text-xs mt-1 max-w-2xl">
                Have an existing room allocation register in Excel, CSV, or PDF? Submit the soft copy. AI automatically parses student names, roll numbers, DOBs, units, and room allocations, generates student profiles with DOB passwords, and auto-allocates rooms.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setDocFileName('Imperial_Hostel_Room_Allocation_Register_2026.xlsx');
                setDocUploadText(`Roll No, Student Name, DOB (Password), Unit/Block, Room No, Mobile, Email
BT22CSE042, Rahul Sharma, 2005-04-12, Unit 1 (Block-A), Room 304, +91 98765 43210, rahul.s@campus.edu
BT22ECE018, Priya Patel, 2005-08-25, Unit 1 (Block-A), Room 304, +91 98765 11223, priya.p@campus.edu
BT22MEC091, Amit Verma, 2004-11-03, Unit 2 (Block-B), Room 102, +91 98765 88990, amit.v@campus.edu
BT22CIV033, Sneha Deshmukh, 2005-02-14, Unit 2 (Block-B), Room 103, +91 98765 44332, sneha.d@campus.edu
BT22EEE074, Vikram Aditya, 2004-09-30, Unit 3 (Block-C), Room 215, +91 98765 77665, vikram.a@campus.edu
BT22IT056, Ananya Nair, 2005-12-19, Unit 3 (Block-C), Room 316, +91 98765 99881, ananya.n@campus.edu`);
              }}
              className="bg-violet-500 hover:bg-violet-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all shrink-0"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>📄 Load Sample Room Register (Excel/PDF)</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Room Allocation Soft Copy Content (Excel / CSV / Scanned PDF Extract):
              </label>
              <textarea
                rows={8}
                value={docUploadText}
                onChange={(e) => setDocUploadText(e.target.value)}
                placeholder="Paste tabular register text from Excel, CSV, or OCR PDF here..."
                className="w-full border border-gray-300 rounded-xl p-3 text-xs font-mono focus:ring-2 focus:ring-violet-500 bg-gray-50/50"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <div className="text-xs text-gray-500">
                Active Source: <strong className="text-gray-800 font-mono">{docFileName}</strong>
              </div>

              <button
                type="button"
                disabled={!docUploadText.trim() || isAiIngesting}
                onClick={() => {
                  setIsAiIngesting(true);
                  setTimeout(() => {
                    const res = parseAndIngestRoomRegisterDocument(docUploadText, docFileName);
                    setIngestionResult(res);
                    setIsAiIngesting(false);
                  }, 600);
                }}
                className="bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-md transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isAiIngesting ? 'AI Ingesting Register...' : '✨ Ingest Document & Allocate Rooms'}</span>
              </button>
            </div>

            {ingestionResult && (
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-3 pt-3">
                <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>{ingestionResult.message}</span>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="bg-white p-2.5 rounded-xl border border-emerald-200 text-emerald-950 font-medium">
                    Total Rows Parsed: <strong>{ingestionResult.totalParsed}</strong>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-emerald-200 text-emerald-950 font-medium">
                    Student Profiles Created: <strong>{ingestionResult.createdStudents}</strong>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-emerald-200 text-emerald-950 font-medium">
                    Rooms Allocated: <strong>{ingestionResult.allocatedRooms}</strong>
                  </div>
                </div>

                <div className="text-[11px] text-emerald-800 font-semibold">
                  ✓ Rule Applied: Student login passwords have been configured to their Date of Birth (YYYY-MM-DD). Room numbers can exceed 12 according to register.
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 7: VIRTUAL ID CARD DESIGNER & WARDEN CUSTOMIZER                      */}
      {/* ========================================================================= */}
      {activeTab === 'idcard_designer' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-teal-800 via-cyan-950 to-slate-900 text-white p-6 rounded-2xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold">Virtual ID Card Authority Designer</span>
                <span className="bg-teal-400 text-slate-950 text-xs px-2.5 py-0.5 rounded-full font-bold">
                  Chief Warden Settings
                </span>
              </div>
              <p className="text-teal-100 text-xs mt-1 max-w-2xl">
                Configure what details appear on all students&apos; Virtual ID Cards: custom college header, accreditation, theme color, blood groups, warden signature, emergency hotline, and adult independent resident rules.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                updateIdCardConfig({
                  hostelName: cardHostelName,
                  collegeName: cardCollegeName,
                  affiliationText: cardAffiliation,
                  themeColor: cardTheme as any,
                  showBloodGroup,
                  showEmergencyContact,
                  showAddress,
                  showWardenSignature,
                  wardenSignatureText: wardenSigText,
                  wardenTitle: wardenTitleText,
                  emergencyHelpline: emergencyPhone,
                  rulesText: rulesPolicy
                });
                alert("✓ Virtual ID Card configuration saved! All student resident ID cards have been updated in real-time.");
              }}
              className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save & Publish ID Card Design</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Designer Form */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4 text-xs">
              <h3 className="font-bold text-gray-900 text-sm border-b pb-2">1. College & Hostel Branding</h3>

              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">College / Institute Name:</label>
                <input
                  type="text"
                  value={cardCollegeName}
                  onChange={(e) => setCardCollegeName(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">Hostel Complex Name:</label>
                <input
                  type="text"
                  value={cardHostelName}
                  onChange={(e) => setCardHostelName(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">Affiliation / Sub-heading:</label>
                <input
                  type="text"
                  value={cardAffiliation}
                  onChange={(e) => setCardAffiliation(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white"
                />
              </div>

              <h3 className="font-bold text-gray-900 text-sm border-b pb-2 pt-2">2. Visual Theme & Fields</h3>

              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">ID Card Color Theme:</label>
                <div className="grid grid-cols-5 gap-2">
                  {[
                    { id: 'blue', label: 'Navy Blue', bg: 'bg-blue-600' },
                    { id: 'emerald', label: 'Emerald', bg: 'bg-emerald-600' },
                    { id: 'crimson', label: 'Crimson', bg: 'bg-rose-600' },
                    { id: 'indigo', label: 'Indigo', bg: 'bg-indigo-600' },
                    { id: 'slate', label: 'Slate', bg: 'bg-slate-700' }
                  ].map(t => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setCardTheme(t.id as any)}
                      className={`p-2 rounded-xl text-center border font-semibold ${
                        cardTheme === t.id ? 'ring-2 ring-teal-500 border-teal-500 bg-gray-50' : 'border-gray-200'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full mx-auto mb-1 ${t.bg}`} />
                      <span className="text-[10px] block">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showBloodGroup}
                    onChange={(e) => setShowBloodGroup(e.target.checked)}
                    className="rounded text-teal-600"
                  />
                  <span>Show Resident Blood Group on Card Front</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showEmergencyContact}
                    onChange={(e) => setShowEmergencyContact(e.target.checked)}
                    className="rounded text-teal-600"
                  />
                  <span>Show Guardian & Personal Phone Numbers</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showAddress}
                    onChange={(e) => setShowAddress(e.target.checked)}
                    className="rounded text-teal-600"
                  />
                  <span>Show Hostel Campus Address on Card Back</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showWardenSignature}
                    onChange={(e) => setShowWardenSignature(e.target.checked)}
                    className="rounded text-teal-600"
                  />
                  <span>Display Official Warden Signature & Authority Stamp</span>
                </label>
              </div>

              <h3 className="font-bold text-gray-900 text-sm border-b pb-2 pt-2">3. Warden Authority & Helpline</h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 uppercase mb-1">Warden Sign Name:</label>
                  <input
                    type="text"
                    value={wardenSigText}
                    onChange={(e) => setWardenSigText(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 uppercase mb-1">Official Title:</label>
                  <input
                    type="text"
                    value={wardenTitleText}
                    onChange={(e) => setWardenTitleText(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">24x7 Emergency Helpline:</label>
                <input
                  type="text"
                  value={emergencyPhone}
                  onChange={(e) => setEmergencyPhone(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">Resident Rules & Rights Notice:</label>
                <textarea
                  rows={2}
                  value={rulesPolicy}
                  onChange={(e) => setRulesPolicy(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>
            </div>

            {/* Right: Live Preview */}
            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200 flex flex-col items-center justify-between space-y-4">
              <div className="w-full flex items-center justify-between border-b pb-2">
                <span className="font-bold text-gray-700 text-xs">Live Student Card Preview</span>
                <button
                  type="button"
                  onClick={() => setPreviewCardSide(prev => prev === 'front' ? 'back' : 'front')}
                  className="bg-white border border-gray-300 text-gray-700 text-xs font-bold px-3 py-1 rounded-lg flex items-center gap-1 hover:bg-gray-100"
                >
                  <RotateCw className="w-3 h-3" />
                  <span>Preview {previewCardSide === 'front' ? 'Back Side' : 'Front Side'}</span>
                </button>
              </div>

              {/* Preview Card */}
              <div className="w-full max-w-sm">
                {previewCardSide === 'front' ? (
                  <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-5 shadow-xl border-2 border-teal-500/40 space-y-3">
                    <div className="text-center border-b border-white/10 pb-2">
                      <span className="text-[9px] text-teal-300 font-bold uppercase tracking-wider block">{cardCollegeName}</span>
                      <h4 className="text-sm font-black text-white">{cardHostelName}</h4>
                      <span className="text-[8px] text-gray-400 block">{cardAffiliation}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-20 h-24 bg-white/10 rounded-xl border border-teal-400/50 flex items-center justify-center text-gray-400 text-[10px] shrink-0 font-bold">
                        STUDENT PHOTO
                      </div>
                      <div className="space-y-1 text-xs flex-1">
                        <p className="font-bold text-white text-sm">Rahul Sharma</p>
                        <p className="text-teal-300 font-mono text-[10px]">Roll: BT22CSE042</p>
                        <p className="text-gray-300 text-[10px]">Room: Room 304 (Unit 1)</p>
                        <p className="text-emerald-300 text-[9px] font-bold">Age 21+ Resident</p>
                        {showBloodGroup && <p className="text-rose-300 text-[9px] font-bold">Blood: O+</p>}
                      </div>
                    </div>

                    <div className="border-t border-white/10 pt-2 flex items-end justify-between text-[10px]">
                      <span className="font-mono text-gray-400 text-[9px]">ID: HV-STU-304-AUTH</span>
                      {showWardenSignature && (
                        <div className="text-right">
                          <span className="font-serif italic text-teal-300 text-xs block font-bold">{wardenSigText}</span>
                          <span className="text-[8px] text-gray-400 block uppercase">{wardenTitleText}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 text-white rounded-3xl p-5 shadow-xl border-2 border-teal-500/40 space-y-3">
                    <div className="border-b border-white/10 pb-2 flex justify-between">
                      <span className="text-[9px] text-teal-300 font-bold uppercase">HOSTEL RESIDENT COMPLIANCE</span>
                      <span className="text-[9px] bg-teal-500/20 text-teal-300 px-1 rounded">CARD BACK</span>
                    </div>
                    <div className="space-y-2 text-[11px]">
                      <div className="bg-white/5 p-2 rounded-lg">
                        <span className="text-[9px] text-gray-400 uppercase font-bold block">24x7 Emergency Contact:</span>
                        <p className="font-mono text-amber-300 font-bold">{emergencyPhone}</p>
                      </div>
                      {showAddress && (
                        <div className="bg-white/5 p-2 rounded-lg">
                          <span className="text-[9px] text-gray-400 uppercase font-bold block">Campus Address:</span>
                          <p className="text-gray-200 text-[10px]">{cardHostelName}, Boulevard Road, Sector 4.</p>
                        </div>
                      )}
                      <div className="bg-teal-950/40 p-2 rounded-lg border border-teal-500/20">
                        <span className="text-[9px] text-teal-300 uppercase font-bold block">Terms:</span>
                        <p className="text-teal-100 text-[10px]">{rulesPolicy}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <span className="text-[11px] text-gray-400 text-center">
                Updates saved here are immediately visible to all students on their Virtual ID Card tab.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 8: FEES & ACCOUNTS                                                    */}
      {/* ========================================================================= */}
      {activeTab === 'fees' && (
        <div className="space-y-6">
          {/* Department Head Banner: Chief Accounts & Fee Incharge */}
          <div className="bg-gradient-to-r from-teal-900 via-slate-900 to-indigo-950 text-white rounded-2xl p-5 shadow-lg border border-teal-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-teal-500/20 border border-teal-400/40 flex items-center justify-center text-teal-300 font-bold text-xl shrink-0">
                💳
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="bg-teal-500/30 text-teal-200 text-[10px] font-bold px-2 py-0.5 rounded border border-teal-400/30">
                    Accounts & Fees Department Incharge
                  </span>
                  <span className="font-mono text-teal-300 text-xs font-bold bg-teal-950/60 px-2 py-0.5 rounded">
                    INC-FEES
                  </span>
                </div>
                <h4 className="text-base font-bold text-white mt-0.5">Mr. Satish Chandra</h4>
                <p className="text-xs text-gray-300">
                  Email: <span className="font-mono text-teal-200">fees@hostelvoice.edu</span> • Phone: <span className="font-mono text-gray-300">+91 98777 12345</span> • Password (DOB): <span className="font-mono text-emerald-300">1980-04-10</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const feeIncharge = users.find(u => u.role === 'fees_incharge' || u.loginId === 'INC-FEES');
                if (feeIncharge) {
                  switchUser(feeIncharge.id);
                } else {
                  alert('Fee Incharge account INC-FEES loaded.');
                }
              }}
              className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>⚡ Switch to Fee Incharge Portal</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs">
              <span className="text-xs font-semibold text-gray-500 uppercase">Total Fees Expected</span>
              <p className="text-2xl font-bold text-gray-900 mt-2">₹{totalFeeDue.toLocaleString()}</p>
              <p className="text-[11px] text-gray-400 mt-1">Hostel rent + mess + maintenance</p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs">
              <span className="text-xs font-semibold text-gray-500 uppercase">Total Fees Collected</span>
              <p className="text-2xl font-bold text-emerald-600 mt-2">₹{totalFeeCollected.toLocaleString()}</p>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                {totalFeeDue > 0 ? Math.round((totalFeeCollected / totalFeeDue) * 100) : 100}% collection rate
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs">
              <span className="text-xs font-semibold text-gray-500 uppercase">Pending Dues</span>
              <p className="text-2xl font-bold text-red-600 mt-2">₹{(totalFeeDue - totalFeeCollected).toLocaleString()}</p>
              <p className="text-[11px] text-red-600 font-semibold mt-1">Reminders dispatched to students</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-4">
            <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-indigo-600" />
              <span>Student Fee Records & Payment Receipts</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-200">
                  <tr>
                    <th className="py-2.5 px-3">Student</th>
                    <th className="py-2.5 px-3">Room</th>
                    <th className="py-2.5 px-3">Rent</th>
                    <th className="py-2.5 px-3">Mess Fees</th>
                    <th className="py-2.5 px-3">Total Due</th>
                    <th className="py-2.5 px-3">Paid</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Receipt #</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {fees.map(f => (
                    <tr key={f.id} className="hover:bg-gray-50">
                      <td className="py-2.5 px-3 font-medium text-gray-900">
                        {f.studentName} ({f.studentLoginId})
                      </td>
                      <td className="py-2.5 px-3 text-gray-600">{f.roomNumber}</td>
                      <td className="py-2.5 px-3">₹{f.hostelRent}</td>
                      <td className="py-2.5 px-3">₹{f.messFees}</td>
                      <td className="py-2.5 px-3 font-bold text-gray-900">₹{f.totalAmount}</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-700">₹{f.paidAmount}</td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          f.status === 'paid' ? 'bg-emerald-100 text-emerald-800' :
                          f.status === 'partial' ? 'bg-amber-100 text-amber-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {f.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-gray-500">{f.receiptNumber || 'Pending'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 9: INCHARGE SLA OVERSIGHT & AI MAJORITY RESOLVER                     */}
      {/* ========================================================================= */}
      {activeTab === 'complaints' && (
        <div className="space-y-6">
          {/* AI Complaint Majority Detection & Resolver */}
          <div className="bg-gradient-to-r from-red-50 via-purple-50 to-indigo-50 p-5 rounded-2xl border-2 border-purple-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-purple-200/60 pb-3">
              <div>
                <span className="bg-purple-600 text-white text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded flex items-center gap-1 w-fit">
                  <Sparkles className="w-3 h-3" />
                  Chief Warden AI Oversight
                </span>
                <h3 className="font-bold text-gray-900 text-base mt-1">
                  AI Grievance Majority Clusters ({complaintClusters.length} Active Systemic Issues)
                </h3>
                <p className="text-xs text-gray-600">
                  AI continuously clusters common grievances across food, water, and cleaning. Resolve recurring issues at the root cause level in bulk!
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {complaintClusters.map(cluster => {
                const isClusterResolved = cluster.status === 'resolved';

                return (
                  <div key={cluster.id} className="bg-white p-4 rounded-xl border border-purple-200 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="bg-red-100 text-red-800 text-[10px] font-bold px-2 py-0.5 rounded">
                        {cluster.affectedStudentsCount} Students • {cluster.majorityScore}% Severity
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                        isClusterResolved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {isClusterResolved ? '✓ Resolved' : 'Active Majority Issue'}
                      </span>
                    </div>

                    <h4 className="font-bold text-gray-900 text-sm">{cluster.title}</h4>

                    <div className="text-xs space-y-1 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                      <p><strong className="text-gray-900">Assigned Incharge:</strong> <span className="text-purple-700 font-semibold uppercase">{(cluster.targetInchargeRole || 'incharge').replace('_', ' ')}</span></p>
                      <p><strong className="text-gray-900">Root Cause:</strong> <span className="text-gray-700">{cluster.rootCause}</span></p>
                      <p><strong className="text-gray-900">AI Suggested Fix:</strong> <span className="text-purple-800">{cluster.suggestedAction}</span></p>
                      {cluster.resolutionNotes && (
                        <p className="text-emerald-800 font-semibold pt-1 border-t border-gray-200 mt-1">
                          ✓ Fix Logged: {cluster.resolutionNotes}
                        </p>
                      )}
                    </div>

                    {!isClusterResolved && (
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[10px] text-gray-500">Mass-resolves {cluster.affectedStudentsCount} student tickets</span>
                        <button
                          type="button"
                          onClick={() => {
                            const fix = prompt(
                              `Enter Warden corrective directive for ${cluster.affectedStudentsCount} students:`,
                              cluster.suggestedAction
                            );
                            if (fix) {
                              resolveComplaintClusterWithAi(cluster.id, fix);
                              alert(`✓ AI mass-resolved cluster for ${cluster.affectedStudentsCount} students!`);
                            }
                          }}
                          className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 shadow-xs"
                        >
                          <Zap className="w-3.5 h-3.5" />
                          <span>⚡ AI Mass Resolve Cluster</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-4">
            <div>
              <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <span>Anti-Neglect Grievance Monitor (Supervising Incharges)</span>
              </h3>
              <p className="text-xs text-gray-500">
                Every grievance is assigned to its specific incharge. If an incharge ignores complaints past SLA, enforce directives or penalties.
              </p>
            </div>

            <div className="space-y-3">
              {complaints.map(comp => (
                <div key={comp.id} className="p-4 rounded-xl border border-gray-200 space-y-2 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                        {comp.ticketNumber}
                      </span>
                      <span className="font-bold text-gray-900">{comp.title}</span>
                    </div>
                    <span className="text-purple-700 font-bold">
                      Assigned: {comp.assignedInchargeName}
                    </span>
                  </div>

                  <p className="text-gray-600">{comp.description}</p>
                  <div className="flex items-center justify-between pt-1 border-t border-gray-100 text-gray-500">
                    <span>Filed by: <strong>{comp.studentName}</strong> (Room {comp.roomNumber})</span>
                    <span>{comp.upvotes.length} students upvoted</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 10: HOSTEL POLICY & FEATURE SWITCHBOARD                               */}
      {/* ========================================================================= */}
      {activeTab === 'policy' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-white rounded-2xl p-6 border border-[rgba(0,0,0,0.06)] shadow-apple flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#AF52DE]/10 text-[#AF52DE] flex items-center justify-center">
                <Sliders className="w-6 h-6 stroke-[1.75]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-[18px] font-bold text-[#1D1D1F] tracking-tight">
                    Hostel Policy & Feature Switchboard
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#AF52DE]/10 text-[#AF52DE]">
                    Policy Engine v2.4
                  </span>
                </div>
                <p className="text-[13px] text-[#86868B]">
                  Configure global hostel feature flags, mess dietary rules, 21+ gate outpass automation, and curfew timings.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3 py-1.5 rounded-full text-[12px] font-medium bg-[#34C759]/10 text-[#34C759] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Live Dynamic Sync Active
              </span>
            </div>
          </div>

          {/* Two-Column Switchboard Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* LEFT COLUMN: FACILITY & DIETARY POLICIES */}
            <div className="space-y-6">

              {/* 1. Laundry Facility Switchboard */}
              <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
                      <WashingMachine className="w-5 h-5 stroke-[1.75]" />
                    </div>
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
                        Laundry Facility & Slot Booking
                      </h3>
                      <p className="text-[12px] text-[#86868B]">
                        Enable digital washing machine reservation module
                      </p>
                    </div>
                  </div>

                  {/* iOS Style Pill Toggle Switch */}
                  <button
                    type="button"
                    onClick={() => updateHostelConfig({ has_laundry: !hostelConfig.has_laundry })}
                    className={`w-12 h-7 rounded-full p-1 transition-colors duration-200 ease-in-out apple-press ${
                      hostelConfig.has_laundry ? 'bg-[#34C759]' : 'bg-[#E8E8ED]'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-in-out ${
                        hostelConfig.has_laundry ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {hostelConfig.has_laundry ? (
                  <div className="pt-3 border-t border-[rgba(0,0,0,0.04)] space-y-3">
                    {/* Machine Count Stepper */}
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-medium text-[#1D1D1F]">
                        Total Washing Machines Installed
                      </span>
                      <div className="flex items-center gap-1">
                        {[4, 6, 8, 12].map(cnt => (
                          <button
                            key={cnt}
                            type="button"
                            onClick={() => updateHostelConfig({ total_washing_machines: cnt })}
                            className={`px-2.5 py-1 rounded-lg text-[12px] font-medium transition-all ${
                              hostelConfig.total_washing_machines === cnt
                                ? 'bg-[#007AFF] text-white shadow-xs font-semibold'
                                : 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-black/5'
                            }`}
                          >
                            {cnt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Slot Duration */}
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-medium text-[#1D1D1F]">
                        Slot Duration per Student
                      </span>
                      <div className="flex items-center gap-1">
                        {[30, 45, 60].map(mins => (
                          <button
                            key={mins}
                            type="button"
                            onClick={() => updateHostelConfig({ laundry_slot_minutes: mins })}
                            className={`px-2.5 py-1 rounded-lg text-[12px] font-medium transition-all ${
                              hostelConfig.laundry_slot_minutes === mins
                                ? 'bg-[#007AFF] text-white shadow-xs font-semibold'
                                : 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-black/5'
                            }`}
                          >
                            {mins} mins
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#F0F7FF] text-[#0071E3] text-[12px] flex items-center gap-2">
                      <Info className="w-4 h-4 shrink-0" />
                      <span>{hostelConfig.total_washing_machines} automated machines in basement • {hostelConfig.laundry_slot_minutes}-minute cycle</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-xl bg-[#F5F5F7] text-[#86868B] text-[12px]">
                    Laundry module is currently hidden from student dashboards.
                  </div>
                )}
              </div>

              {/* 2. Dietary Classification Switchboard */}
              <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#FF9500]/10 text-[#FF9500] flex items-center justify-center">
                    <Utensils className="w-5 h-5 stroke-[1.75]" />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
                      Campus Dietary Classification
                    </h3>
                    <p className="text-[12px] text-[#86868B]">
                      Controls food options, menus, and dish voting rules
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    {
                      id: 'PURE_VEG' as const,
                      label: 'Pure Veg',
                      sub: '100% Satvik Campus. Disables all non-veg items.',
                      color: '#34C759'
                    },
                    {
                      id: 'VEG_AND_NON_VEG' as const,
                      label: 'Veg & Non-Veg',
                      sub: 'Dual kitchen with separated cookware.',
                      color: '#007AFF'
                    },
                    {
                      id: 'CANTEEN_ONLY' as const,
                      label: 'Canteen Only',
                      sub: 'Outsourced cafeteria catering model.',
                      color: '#FF9500'
                    }
                  ].map(diet => {
                    const isSelected = hostelConfig.dietary_type === diet.id;
                    return (
                      <button
                        key={diet.id}
                        type="button"
                        onClick={() => updateHostelConfig({ dietary_type: diet.id })}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          isSelected
                            ? 'bg-white border-[#007AFF] ring-2 ring-[#007AFF]/20 shadow-sm'
                            : 'bg-[#F5F5F7] border-transparent hover:bg-black/5'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-[13px] font-bold ${isSelected ? 'text-[#007AFF]' : 'text-[#1D1D1F]'}`}>
                            {diet.label}
                          </span>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-[#007AFF]" />}
                        </div>
                        <p className="text-[11px] text-[#86868B] leading-snug">
                          {diet.sub}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Sunday Special Food Poll Governance */}
              <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
                      Sunday Special Menu Voting
                    </h3>
                    <p className="text-[12px] text-[#86868B]">
                      Democratic majority dish voting for weekend feast
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => updateHostelConfig({ sunday_poll_enabled: !hostelConfig.sunday_poll_enabled })}
                    className={`w-12 h-7 rounded-full p-1 transition-colors duration-200 ease-in-out apple-press ${
                      hostelConfig.sunday_poll_enabled ? 'bg-[#34C759]' : 'bg-[#E8E8ED]'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-in-out ${
                        hostelConfig.sunday_poll_enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {hostelConfig.sunday_poll_enabled && (
                  <div className="pt-3 border-t border-[rgba(0,0,0,0.04)] space-y-2">
                    <span className="text-[13px] font-medium text-[#1D1D1F] block">
                      Voter Eligibility Rule
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => updateHostelConfig({ sunday_poll_eligibility: 'NON_VEG_STUDENTS_ONLY' })}
                        className={`p-2.5 rounded-xl border text-left text-[12px] transition-all ${
                          hostelConfig.sunday_poll_eligibility === 'NON_VEG_STUDENTS_ONLY'
                            ? 'bg-[#007AFF]/10 border-[#007AFF] text-[#007AFF] font-semibold'
                            : 'bg-[#F5F5F7] border-transparent text-[#1D1D1F]'
                        }`}
                      >
                        🍗 Non-Veg Opted Students Only
                        <span className="block text-[10px] text-[#86868B] font-normal mt-0.5">
                          Vegetarians vote on Veg poll only
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateHostelConfig({ sunday_poll_eligibility: 'ALL_STUDENTS' })}
                        className={`p-2.5 rounded-xl border text-left text-[12px] transition-all ${
                          hostelConfig.sunday_poll_eligibility === 'ALL_STUDENTS'
                            ? 'bg-[#007AFF]/10 border-[#007AFF] text-[#007AFF] font-semibold'
                            : 'bg-[#F5F5F7] border-transparent text-[#1D1D1F]'
                        }`}
                      >
                        👥 All Resident Students
                        <span className="block text-[10px] text-[#86868B] font-normal mt-0.5">
                          Unrestricted voting across all options
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>

            {/* RIGHT COLUMN: SECURITY, AUTOMATION & SOCIAL FEATURES */}
            <div className="space-y-6">

              {/* 4. Instant 21+ Gate Outpass Automation */}
              <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#34C759]/10 text-[#34C759] flex items-center justify-center">
                      <ShieldCheck className="w-5 h-5 stroke-[1.75]" />
                    </div>
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
                        Instant 21+ Self-Service Outpass
                      </h3>
                      <p className="text-[12px] text-[#86868B]">
                        Automated 10s digital pass with GPS geofencing
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => updateHostelConfig({ instant_21_outpass_enabled: !hostelConfig.instant_21_outpass_enabled })}
                    className={`w-12 h-7 rounded-full p-1 transition-colors duration-200 ease-in-out apple-press ${
                      hostelConfig.instant_21_outpass_enabled ? 'bg-[#34C759]' : 'bg-[#E8E8ED]'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-in-out ${
                        hostelConfig.instant_21_outpass_enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-[#F5F5F7] text-[12px] text-[#86868B] space-y-1">
                  <p>
                    {hostelConfig.instant_21_outpass_enabled ? (
                      <span className="text-[#34C759] font-medium">
                        ✓ Active: Verified students aged 21+ generate instant outpass without waiting for manual signature.
                      </span>
                    ) : (
                      <span className="text-[#FF9500] font-medium">
                        ⚠️ Strict Mode: All outpasses require manual sign-off by Chief Warden Dr. Kulkarni.
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* 5. Campus Curfew Time Setting */}
              <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#FF3B30]/10 text-[#FF3B30] flex items-center justify-center">
                      <Clock className="w-5 h-5 stroke-[1.75]" />
                    </div>
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
                        Night Campus Curfew Deadline
                      </h3>
                      <p className="text-[12px] text-[#86868B]">
                        Enforces gate pass return threshold & security alerts
                      </p>
                    </div>
                  </div>

                  <span className="text-[16px] font-mono font-bold text-[#FF3B30] tabular-nums">
                    {hostelConfig.curfew_time}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {['21:00', '21:30', '22:00', '22:30', '23:00'].map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => updateHostelConfig({ curfew_time: t })}
                      className={`px-3 py-1.5 rounded-xl text-[12px] font-mono font-medium transition-all ${
                        hostelConfig.curfew_time === t
                          ? 'bg-[#FF3B30] text-white shadow-xs font-semibold'
                          : 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-black/5'
                      }`}
                    >
                      {t} ({parseInt(t.split(':')[0], 10) > 12 ? `${parseInt(t.split(':')[0], 10) - 12}:${t.split(':')[1]} PM` : t})
                    </button>
                  ))}
                </div>
              </div>

              {/* 6. P2P Campus Marketplace & Roommate DNA Quiz */}
              <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
                      P2P Campus Marketplace
                    </h3>
                    <p className="text-[12px] text-[#86868B]">
                      Resident students buy/sell books, mini drafters, kettles & cycles
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateHostelConfig({ p2p_marketplace_enabled: !hostelConfig.p2p_marketplace_enabled })}
                    className={`w-12 h-7 rounded-full p-1 transition-colors duration-200 ease-in-out apple-press ${
                      hostelConfig.p2p_marketplace_enabled ? 'bg-[#34C759]' : 'bg-[#E8E8ED]'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-in-out ${
                        hostelConfig.p2p_marketplace_enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between">
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
                      "Roommate DNA" Compatibility Matching
                    </h3>
                    <p className="text-[12px] text-[#86868B]">
                      60-second lifestyle quiz & live match score on room cards
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateHostelConfig({ roommate_quiz_enabled: !hostelConfig.roommate_quiz_enabled })}
                    className={`w-12 h-7 rounded-full p-1 transition-colors duration-200 ease-in-out apple-press ${
                      hostelConfig.roommate_quiz_enabled ? 'bg-[#34C759]' : 'bg-[#E8E8ED]'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-in-out ${
                        hostelConfig.roommate_quiz_enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ALLOCATE NEW STUDENT & PASSWORD (DOB)                             */}
      {/* ========================================================================= */}
      {showStudentModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-gray-900 text-base">Enroll Student & Allocate Room</h3>
                <p className="text-xs text-gray-500">Warden creates Student ID; Password is their Date of Birth (DOB).</p>
              </div>
              <button onClick={() => setShowStudentModal(false)} className="text-gray-400 hover:text-gray-700 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStudentSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">Student Full Name:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={stuName}
                  onChange={(e) => setStuName(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  Student Registered Email ID <span className="text-red-600">*</span>:
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. student@gmail.com or rahul@college.edu"
                  value={stuEmail}
                  onChange={(e) => setStuEmail(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-emerald-500"
                />
                <span className="text-[10px] text-emerald-800 font-medium mt-0.5 block">
                  ✉️ The 17-point Onboarding Google Document will be automatically dispatched to this email.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 uppercase mb-1">Student Login ID:</label>
                  <input
                    type="text"
                    required
                    value={stuId}
                    onChange={(e) => setStuId(e.target.value.toUpperCase())}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 uppercase mb-1">
                    Date of Birth (PASSWORD):
                  </label>
                  <input
                    type="date"
                    required
                    value={stuDob}
                    onChange={(e) => setStuDob(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 uppercase mb-1">Student Age:</label>
                  <input
                    type="number"
                    min={17}
                    max={30}
                    required
                    value={stuAge}
                    onChange={(e) => setStuAge(Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500"
                  />
                  {stuAge >= 21 && (
                    <span className="text-[10px] text-blue-700 font-bold">✓ 21+ Adult Gate Pass Authorized</span>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-gray-700 uppercase mb-1">
                    WhatsApp / Mobile Number <span className="text-red-600">*</span>:
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98765 00000"
                    value={stuPhone}
                    onChange={(e) => setStuPhone(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 uppercase mb-1">Select Unit / Block:</label>
                  <select
                    value={stuUnitId}
                    onChange={(e) => setStuUnitId(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white"
                  >
                    {units.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 uppercase mb-1">Select Room:</label>
                  <select
                    value={stuRoomId}
                    onChange={(e) => setStuRoomId(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white"
                  >
                    {rooms.filter(r => r.unitId === stuUnitId).map(r => (
                      <option key={r.id} value={r.id}>
                        Room {r.roomNumber} ({r.allocatedStudentIds.length}/{r.capacity} Beds)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-emerald-900 font-medium">
                <strong>Password Policy:</strong> Student will log in using <strong>Student ID: {stuId}</strong> and <strong>Password: {stuDob}</strong>.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowStudentModal(false)}
                  className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAllocatingStudent}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold px-5 py-2 rounded-xl shadow-md flex items-center gap-2"
                >
                  {isAllocatingStudent ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Allocating & Dispatching...</span>
                    </>
                  ) : (
                    <span>Complete Enrollment & Dispatch Google Doc</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ALLOCATION SUCCESS & REAL DELIVERY CONFIRMATION                   */}
      {/* ========================================================================= */}
      {allocationSuccessResult && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-base">Room Allocated & Google Doc Dispatched!</h3>
                  <p className="text-xs text-gray-500">Official onboarding invitation sent in real-time</p>
                </div>
              </div>
              <button
                onClick={() => setAllocationSuccessResult(null)}
                className="text-gray-400 hover:text-gray-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Student & Bed Info */}
            <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-200 space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="font-bold text-emerald-950 text-sm">
                  {allocationSuccessResult.user?.name}
                </span>
                <span className="bg-emerald-200 text-emerald-900 font-bold px-2 py-0.5 rounded text-[10px]">
                  Room {allocationSuccessResult.user?.roomNumber} ({allocationSuccessResult.user?.block})
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-white p-3 rounded-xl border border-emerald-100 mt-2 font-mono">
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block font-sans">Student ID:</span>
                  <strong className="text-emerald-900 text-xs">{allocationSuccessResult.user?.loginId}</strong>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block font-sans">Password (DOB):</span>
                  <strong className="text-purple-900 text-xs">{allocationSuccessResult.user?.dateOfBirth}</strong>
                </div>
              </div>
            </div>

            {/* Real Delivery Gateway Cards */}
            <div className="space-y-2 text-xs">
              {/* 1. Email Status */}
              <div className="p-3 bg-slate-50 rounded-xl border border-gray-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-800 flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-blue-600" />
                    <span>Real Email Dispatch:</span>
                  </span>
                  <span className="font-mono text-xs text-blue-800 font-bold">
                    {allocationSuccessResult.user?.email}
                  </span>
                </div>
                <p className="text-gray-500 text-[11px]">
                  Official 17-point Onboarding invitation sent from <code>warden@hostelvoice.edu</code>.
                </p>

                {allocationSuccessResult.emailDelivery?.previewUrl && (
                  <a
                    href={allocationSuccessResult.emailDelivery.previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    <span>📬 View Real Delivered Email Online</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {/* 2. WhatsApp Direct Link */}
              {allocationSuccessResult.waLink && (
                <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-emerald-950 block">WhatsApp Notification Ready</span>
                    <span className="text-gray-500 text-[11px]">
                      Send Google Doc onboarding link to {allocationSuccessResult.user?.phone}
                    </span>
                  </div>
                  <a
                    href={allocationSuccessResult.waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center gap-1.5 shrink-0 shadow-xs"
                  >
                    <span>💬 Open WhatsApp</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              {/* 3. 17-Point Google Document Form */}
              <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-indigo-950 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-indigo-600" />
                    <span>17-Point Google Document Form</span>
                  </span>
                  <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded">
                    Auto-Generated
                  </span>
                </div>
                <p className="text-gray-600 text-[11px]">
                  Student fills parent photos, local guardian details, identity proof, and fee payment receipt.
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setViewingDocForm(allocationSuccessResult.docForm);
                      setAllocationSuccessResult(null);
                    }}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View / Fill Google Doc</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(allocationSuccessResult.docForm?.googleDocUrl || '');
                      setCopiedDocLink(true);
                      setTimeout(() => setCopiedDocLink(false), 2000);
                    }}
                    className="px-3 py-1.5 bg-white hover:bg-gray-50 border border-gray-300 rounded-xl text-xs font-semibold text-gray-700 flex items-center gap-1.5 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5 text-gray-500" />
                    <span>{copiedDocLink ? 'Copied URL!' : 'Copy Form URL'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Note on Fee Incharge workflow */}
            <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
              <strong>Workflow Note:</strong> Once the student fills the Google Doc and attaches their payment proof, <strong>Fee Incharge Mr. Satish Chandra (<code>INC-FEES</code>)</strong> audits the submission and verifies it, which generates and emails official login credentials!
            </div>

            <div className="flex justify-end pt-2 border-t">
              <button
                type="button"
                onClick={() => setAllocationSuccessResult(null)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs shadow-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: CREATE INCHARGE ID & PASSWORD (DOB)                               */}
      {/* ========================================================================= */}
      {showInchargeModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-gray-900 text-base">Create Incharge ID</h3>
                <p className="text-xs text-gray-500">Password is their Date of Birth (DOB).</p>
              </div>
              <button onClick={() => setShowInchargeModal(false)} className="text-gray-400 hover:text-gray-700 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateInchargeSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">Incharge Department:</label>
                <select
                  value={incDept}
                  onChange={(e) => {
                    const d = e.target.value as any;
                    setIncDept(d);
                    if (d === 'mess') setIncId(`INC-MESS-${Math.floor(10 + Math.random() * 90)}`);
                    if (d === 'water_maintenance') setIncId(`INC-WATER-${Math.floor(10 + Math.random() * 90)}`);
                    if (d === 'cleaning') setIncId(`INC-CLEAN-${Math.floor(10 + Math.random() * 90)}`);
                    if (d === 'security') setIncId(`INC-GATE-${Math.floor(10 + Math.random() * 90)}`);
                    if (d === 'fees') setIncId(`INC-FEES-${Math.floor(10 + Math.random() * 90)}`);
                  }}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white"
                >
                  <option value="mess">🍽️ Mess & Food Quality Incharge</option>
                  <option value="water_maintenance">🚿 Hot Water & Maintenance Incharge</option>
                  <option value="cleaning">🧹 Housekeeping & Cleaning Incharge</option>
                  <option value="security">🛡️ Main Gate Security Officer</option>
                  <option value="fees">💳 Chief Accounts & Fee Incharge</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">Incharge Full Name:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mr. Ramesh Verma"
                  value={incName}
                  onChange={(e) => setIncName(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 uppercase mb-1">Incharge Login ID:</label>
                  <input
                    type="text"
                    required
                    value={incId}
                    onChange={(e) => setIncId(e.target.value.toUpperCase())}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 uppercase mb-1">
                    Date of Birth (PASSWORD):
                  </label>
                  <input
                    type="date"
                    required
                    value={incDob}
                    onChange={(e) => setIncDob(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="p-3 bg-blue-50 rounded-xl border border-blue-100 text-blue-900 font-medium">
                <strong>Password Policy:</strong> Incharge will log in using <strong>Incharge ID: {incId}</strong> and <strong>Password: {incDob}</strong>.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInchargeModal(false)}
                  className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2 rounded-xl shadow-md"
                >
                  Generate Incharge ID
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: POST OFFICIAL DIRECTIVE                                           */}
      {/* ========================================================================= */}
      {showNoticeModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-gray-900 text-base">Issue Official Hostel Directive</h3>
            <form onSubmit={handleCreateNoticeSubmit} className="space-y-3 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-gray-700 uppercase">Title:</label>
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window !== 'undefined' && 'geolocation' in navigator) {
                        navigator.geolocation.getCurrentPosition(
                          (pos) => {
                            setNoticeContent(prev => `${prev}\n\n[📍 Issued from Chief Warden Office, GPS: ${pos.coords.latitude.toFixed(4)}°N, ${pos.coords.longitude.toFixed(4)}°E]`);
                          },
                          () => {
                            setNoticeContent(prev => `${prev}\n\n[📍 Issued from Chief Warden Office, Main Campus]`);
                          }
                        );
                      }
                    }}
                    className="text-[10px] font-bold text-purple-700 hover:text-purple-900 bg-purple-50 px-2 py-0.5 rounded flex items-center gap-1 transition-all"
                  >
                    <Navigation className="w-2.5 h-2.5" />
                    <span>Autofill Current Location</span>
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mess Food Quality Reform & Hot Water Schedule"
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-gray-700 uppercase">Content:</label>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!noticeTitle && !noticeContent) {
                        alert('Please enter a notice title or rough bullet points first, then click AI Draft!');
                        return;
                      }
                      setIsDraftingAiNotice(true);
                      try {
                        const res = await fetch('/api/ai/generate', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            prompt: `Draft a formal, institutional hostel circular/directive for Title: "${noticeTitle}" and rough notes: "${noticeContent}". Include formal tone, student compliance guidelines, effective dates, and Chief Warden signature block.`,
                            role: 'chief_warden',
                            userName: currentUser.name,
                            context: { noticeTitle, hostelName: hostel.name }
                          })
                        });
                        const data = await res.json();
                        if (data.response) setNoticeContent(data.response);
                      } finally {
                        setIsDraftingAiNotice(false);
                      }
                    }}
                    className="text-[10px] text-purple-700 hover:text-purple-900 bg-purple-50 px-2 py-0.5 rounded flex items-center gap-1 font-semibold border border-purple-200 transition-colors shadow-2xs"
                  >
                    <Sparkles className="w-3 h-3 text-purple-600 animate-pulse" />
                    <span>{isDraftingAiNotice ? 'Drafting...' : '✨ AI Draft Formal Circular'}</span>
                  </button>
                </div>
                <textarea
                  required
                  rows={5}
                  placeholder="Enter notice details... (or enter title/rough notes and click ✨ AI Draft Formal Circular above)"
                  value={noticeContent}
                  onChange={(e) => setNoticeContent(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-purple-500 font-sans"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNoticeModal(false)}
                  className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-purple-600 text-white font-bold px-4 py-2 rounded-xl"
                >
                  Publish Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 17-Point Google Document Verification Modal */}
      {viewingDocForm && (
        <GoogleDocModal
          isOpen={!!viewingDocForm}
          onClose={() => setViewingDocForm(null)}
          form={viewingDocForm}
          readOnly={false}
        />
      )}
    </div>
  );
}
