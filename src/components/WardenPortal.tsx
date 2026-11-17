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
  Phone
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
    switchUser
  } = useApp();

  const [activeTab, setActiveTab] = useState<'units' | 'mess' | 'incharges' | 'students' | 'sis' | 'ai_ingest' | 'idcard_designer' | 'fees' | 'complaints' | 'notices'>('units');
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
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-purple-700/60 border border-purple-400/40 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
            👑
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold">{hostel.name}</h1>
              <span className="bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs px-2.5 py-0.5 rounded-full font-semibold">
                Warden Master Command Center
              </span>
            </div>
            <p className="text-gray-300 text-sm mt-1">
              Chief Warden: <strong>{hostel.wardenName}</strong> (Login: <code>{hostel.wardenLoginId}</code> • Pass: <code>{hostel.wardenDob}</code>)
            </p>
            <p className="text-xs text-gray-400">
              {hostel.campus} • {units.length} Units • {rooms.length} Rooms • {totalBeds} Beds Capacity
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowStudentModal(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ Allocate Student</span>
          </button>

          <button
            onClick={() => setShowInchargeModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-blue-600/20"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Create Incharge ID</span>
          </button>

          <button
            onClick={() => setShowNoticeModal(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-purple-600/20"
          >
            <Megaphone className="w-3.5 h-3.5" />
            <span>Post Notice</span>
          </button>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="bg-white rounded-2xl p-2 shadow-xs border border-gray-200 flex flex-wrap gap-1.5 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('units')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all ${
            activeTab === 'units' ? 'bg-purple-600 text-white shadow-xs' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>1. Units & Rooms ({units.length} Units, {rooms.length} Rooms)</span>
        </button>

        <button
          onClick={() => setActiveTab('mess')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all ${
            activeTab === 'mess' ? 'bg-amber-600 text-white shadow-xs' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Utensils className="w-4 h-4" />
          <span>2. Mess & Grocery Approvals</span>
          {pendingGroceries.length > 0 && (
            <span className="bg-red-500 text-white px-1.5 py-0.2 rounded-full text-[10px]">
              {pendingGroceries.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('incharges')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all ${
            activeTab === 'incharges' ? 'bg-blue-600 text-white shadow-xs' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>3. Incharges Management ({inchargesList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('students')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all ${
            activeTab === 'students' ? 'bg-emerald-600 text-white shadow-xs' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>4. Students & Allocations ({studentsList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('sis')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all ${
            activeTab === 'sis' ? 'bg-sky-700 text-white shadow-xs' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>5. College SIS Sync</span>
        </button>

        <button
          onClick={() => setActiveTab('ai_ingest')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all ${
            activeTab === 'ai_ingest' ? 'bg-violet-700 text-white shadow-xs' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>6. AI Register Ingestion (PDF/Excel)</span>
        </button>

        <button
          onClick={() => setActiveTab('idcard_designer')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all ${
            activeTab === 'idcard_designer' ? 'bg-teal-700 text-white shadow-xs' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>7. Virtual ID Card Customizer</span>
        </button>

        <button
          onClick={() => setActiveTab('fees')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all ${
            activeTab === 'fees' ? 'bg-indigo-600 text-white shadow-xs' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>8. Fees & Accounts</span>
        </button>

        <button
          onClick={() => setActiveTab('complaints')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all ${
            activeTab === 'complaints' ? 'bg-red-600 text-white shadow-xs' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>9. Incharge SLA & AI Majority Oversight</span>
          <span className="bg-white/20 text-white px-1.5 py-0.2 rounded-full text-[10px]">
            {complaints.filter(c => c.isBreached).length} Breached
          </span>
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
