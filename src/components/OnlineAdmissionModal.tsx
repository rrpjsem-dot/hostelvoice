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
  Info,
  Camera,
  Upload,
  User,
  Phone,
  Mail,
  MapPin,
  Home,
  Printer,
  Eye,
  ChevronLeft,
  Image as ImageIcon,
  ExternalLink
} from 'lucide-react';
import { 
  PreloadedUSNStudent, 
  RoommateQuizAnswers, 
  HostelRoom, 
  AdmissionReceipt,
  User as UserType,
  FacilityPhoto,
  FacilityPhotoCategory
} from '@/types';
import { DateInput } from './ui/DateInput';
import { downloadApplicationSlipPdf } from '@/lib/pdfGenerator';
import {
  HOSTEL_PAYMENT_DETAILS,
  NET_BANKING_BANKS,
  UPI_APPS,
  buildUpiDeepLink,
  launchUpiAppRedirect,
  redirectToBankNetBanking
} from '@/lib/paymentConfig';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccessLogin?: (user: UserType) => void;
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
    completeOnlineAdmission,
    hostel,
    submitStudentApplication,
    facilityPhotos
  } = useApp();

  // Wizard Step: 1 = Full Student & Guardian Application, 2 = Room & Bed Selector, 3 = Review & Submit, 4 = Official Receipt
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: USN & Student Data
  const [usnInput, setUsnInput] = useState('1MV24CS119');
  const [verifiedStudent, setVerifiedStudent] = useState<PreloadedUSNStudent | null>(null);
  const [usnError, setUsnError] = useState<string | null>(null);

  // Comprehensive Student & Guardian Application Fields
  const [studentPhoto, setStudentPhoto] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80');
  const [studentName, setStudentName] = useState('Rajendra Prasad S');
  const [dob, setDob] = useState('2005-08-15');
  const [gender, setGender] = useState('Male');
  const [bloodGroup, setBloodGroup] = useState('B+');
  const [motherTongue, setMotherTongue] = useState('Kannada');
  const [department, setDepartment] = useState('Computer Science and Engineering');
  const [semester, setSemester] = useState('4th Sem');
  const [admissionQuota, setAdmissionQuota] = useState('KCET Merit');
  
  // Parents
  const [fatherName, setFatherName] = useState('Mr. S. Ramesh');
  const [fatherMobile, setFatherMobile] = useState('+91 98450 12345');
  const [motherName, setMotherName] = useState('Mrs. S. Shanthi');
  const [motherMobile, setMotherMobile] = useState('+91 98450 54321');
  const [parentsPhoto, setParentsPhoto] = useState('https://images.unsplash.com/photo-1544717305-2782549b5136?w=200&auto=format&fit=crop&q=80');
  
  // Local Guardian
  const [localGuardianName, setLocalGuardianName] = useState('Dr. K. Venkatesh');
  const [localGuardianMobile, setLocalGuardianMobile] = useState('+91 94480 98765');
  const [localGuardianRelation, setLocalGuardianRelation] = useState('Uncle');
  const [localGuardianAddress, setLocalGuardianAddress] = useState('#42, 5th Cross, Malleshwaram, Bengaluru - 560003');
  
  // Contact & Address
  const [studentMobile, setStudentMobile] = useState('+91 98765 43210');
  const [studentEmail, setStudentEmail] = useState('rajendra.cs24@sirmvit.edu');
  const [permanentAddress, setPermanentAddress] = useState('Door No. 12/B, Vidyanagar, Ballari, Karnataka - 583104');
  const [aadhaarNumber, setAadhaarNumber] = useState('7845 9012 3456');

  // Lifestyle / Roommate DNA Quiz State (Used for Roommate Matching)
  const [quizAnswers, setQuizAnswers] = useState<RoommateQuizAnswers>({
    sleepSchedule: 'night_owl',
    studyEnvironment: 'silence',
    acPreference: 'cool',
    cleanlinessRating: 4,
    dietaryPreference: 'veg',
    guestPolicy: 'moderate'
  });

  // Step 2: Room Selection State
  const [sharingFilter, setSharingFilter] = useState<'all' | '1' | '2' | '3' | '4'>('all');
  const [unitFilter, setUnitFilter] = useState<'all' | 'unit_1' | 'unit_2'>('all');
  const [selectedRoom, setSelectedRoom] = useState<HostelRoom | null>(null);
  const [selectedBedNumber, setSelectedBedNumber] = useState<number | null>(null);

  // Step 3 / 4: Payment & Receipt State
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'NetBanking'>('UPI');
  const [selectedNetBank, setSelectedNetBank] = useState<string>('State Bank of India');
  const [copiedPaymentField, setCopiedPaymentField] = useState<string | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [completedReceipt, setCompletedReceipt] = useState<AdmissionReceipt | null>(null);
  const [submittedApplicationId, setSubmittedApplicationId] = useState<string | null>(null);
  const [slipDownloadMsg, setSlipDownloadMsg] = useState<string | null>(null);

  // Explore Hostel Rooms & Facilities Gallery State
  const [admissionGalleryCategory, setAdmissionGalleryCategory] = useState<'All' | FacilityPhotoCategory>('All');
  const [admissionLightboxIndex, setAdmissionLightboxIndex] = useState<number | null>(null);

  // Pre-fill default verified student on first mount
  useEffect(() => {
    if (isOpen && !verifiedStudent) {
      const defaultStu = lookupStudentByUSN('1MV24CS119');
      if (defaultStu) {
        setVerifiedStudent(defaultStu);
        setStudentName(defaultStu.name);
        setDob(defaultStu.dob);
        setStudentMobile(defaultStu.phone);
        setStudentEmail(defaultStu.email);
        setDepartment(defaultStu.department);
        setSemester(defaultStu.semester);
        setBloodGroup(defaultStu.bloodGroup);
        if (defaultStu.guardianName) setFatherName(defaultStu.guardianName);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Verify USN handler
  const handleVerifyUSN = (usnToVerify?: string) => {
    const targetUSN = (usnToVerify || usnInput).trim().toUpperCase();
    setUsnError(null);
    const student = lookupStudentByUSN(targetUSN);
    if (!student) {
      setUsnError(`USN "${targetUSN}" not found in College SIS database. Try sample USNs below.`);
      return;
    }
    setVerifiedStudent(student);
    setUsnInput(student.usn);
    setStudentName(student.name);
    setDob(student.dob);
    setStudentMobile(student.phone);
    setStudentEmail(student.email);
    setDepartment(student.department);
    setSemester(student.semester);
    setBloodGroup(student.bloodGroup);
    if (student.guardianName) setFatherName(student.guardianName);
  };

  // Image Upload handler (Student Photo or Parents Photo)
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'student' | 'parents') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        if (url) {
          if (target === 'student') setStudentPhoto(url);
          else setParentsPhoto(url);
        }
      };
      reader.readAsDataURL(file);
    }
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

  // Direct lock bed and proceed to step 3
  const handleProceedToLock = () => {
    if (!selectedRoom || !verifiedStudent || selectedBedNumber === null) return;
    lockBed(selectedRoom.id, selectedBedNumber, verifiedStudent.usn);
    setStep(3);
  };

  // Step 3 -> 4: Submit Application for Staff Verification
  const handleSubmitApplication = () => {
    if (!selectedRoom || !verifiedStudent || selectedBedNumber === null) return;
    setIsProcessingPayment(true);

    setTimeout(() => {
      const price = getRoomPrice(selectedRoom);
      const receiptNum = `RCP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const qrData = `${hostel.name.toUpperCase()}:ADMISSION:${receiptNum}:${verifiedStudent.usn}:${selectedRoom.roomNumber}`;

      const receipt: AdmissionReceipt = {
        receiptNumber: receiptNum,
        usn: verifiedStudent.usn,
        studentName: studentName || verifiedStudent.name,
        course: `${department} (${semester})`,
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

      // 1. Submit online admission application record
      const onlineAppRes = submitOnlineAdmissionApplication({
        receipt,
        verifiedStudent,
        room: selectedRoom,
        bedNumber: selectedBedNumber,
        quizAnswers,
        paymentMethod
      });
      setSubmittedApplicationId(onlineAppRes.applicationNumber);

      // 2. Submit formal student registration application to GoogleDoc forms for Staff Approval
      submitStudentApplication({
        applicationNumber: onlineAppRes.applicationNumber,
        studentName: studentName || verifiedStudent.name,
        mobileNumber: studentMobile,
        email: studentEmail,
        studentPhoto,
        fatherName,
        motherName,
        parentsPhoto,
        parentsMobileNumber: fatherMobile || motherMobile,
        localGuardianName,
        localGuardianMobile,
        localGuardianAddress,
        motherTongue,
        collegeRegisterNumber: verifiedStudent.usn,
        course: `${department} (${semester})`,
        gender,
        branch: department,
        year: semester,
        allocatedRoomNumber: selectedRoom.roomNumber,
        allocatedBlock: selectedRoom.unitName,
        requestedBlock: selectedRoom.hostelBlock || (selectedRoom.unitName.includes('Block-B') ? 'Block-B' : 'Block-A'),
        requestedRoomType: `${selectedRoom.capacity}-Sharing`,
        unitId: selectedRoom.unitId,
        dateOfBirth: dob,
        proofOfIdentityType: 'Aadhaar Card',
        proofOfIdentityDocument: aadhaarNumber,
        feePaymentMethod: paymentMethod === 'UPI' ? 'Online' : 'Net Banking',
        feePaymentProof: receipt.receiptNumber,
        feeAmount: receipt.totalAmountPaid,
        feeStatus: 'paid',
        transactionRef: receipt.transactionRef,
        roommateQuiz: quizAnswers,
      });

      setCompletedReceipt(receipt);
      setIsProcessingPayment(false);
      setStep(4);
    }, 600);
  };

  // Filter rooms
  const filteredRooms = rooms.filter(r => {
    if (sharingFilter !== 'all' && r.capacity.toString() !== sharingFilter) {
      return false;
    }
    if (unitFilter === 'unit_1') {
      const match1 = (r.unitId && r.unitId === 'unit_1') ||
        (r.hostelBlock && (r.hostelBlock.toUpperCase().includes('BLOCK-A') || r.hostelBlock.toUpperCase().endsWith('A'))) ||
        (r.unitName && (r.unitName.toUpperCase().includes('UNIT 1') || r.unitName.toUpperCase().includes('BLOCK-A')));
      return match1;
    }
    if (unitFilter === 'unit_2') {
      const match2 = (r.unitId && r.unitId === 'unit_2') ||
        (r.hostelBlock && (r.hostelBlock.toUpperCase().includes('BLOCK-B') || r.hostelBlock.toUpperCase().endsWith('B'))) ||
        (r.unitName && (r.unitName.toUpperCase().includes('UNIT 2') || r.unitName.toUpperCase().includes('BLOCK-B')));
      return match2;
    }
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <img 
              src={hostel.emblemLogoUrl || '/sirmvit_emblem.png'} 
              alt="Institution Emblem" 
              className="w-10 h-10 object-contain drop-shadow-xs" 
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  Student Hostel Admission Application
                </h2>
                <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-200">
                  AY 2026-27
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {hostel.name || 'Sir M. Visvesvaraya Institute of Technology Hostel'} • Online Registration Portal
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Wizard Step Indicators */}
        <div className="px-6 py-3 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500 shrink-0">
          <div className={`flex items-center gap-1.5 ${step === 1 ? 'text-blue-600 font-bold' : step > 1 ? 'text-emerald-600' : ''}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step === 1 ? 'bg-blue-600 text-white' : step > 1 ? 'bg-emerald-600 text-white' : 'bg-slate-200'}`}>
              {step > 1 ? '✓' : '1'}
            </span>
            <span>1. Student & Guardian Details</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />

          <div className={`flex items-center gap-1.5 ${step === 2 ? 'text-blue-600 font-bold' : step > 2 ? 'text-emerald-600' : ''}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step === 2 ? 'bg-blue-600 text-white' : step > 2 ? 'bg-emerald-600 text-white' : 'bg-slate-200'}`}>
              {step > 2 ? '✓' : '2'}
            </span>
            <span>2. Room & Bed Selection</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />

          <div className={`flex items-center gap-1.5 ${step === 3 ? 'text-blue-600 font-bold' : step > 3 ? 'text-emerald-600' : ''}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step === 3 ? 'bg-blue-600 text-white' : step > 3 ? 'bg-emerald-600 text-white' : 'bg-slate-200'}`}>
              {step > 3 ? '✓' : '3'}
            </span>
            <span>3. Review & Verification</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />

          <div className={`flex items-center gap-1.5 ${step === 4 ? 'text-emerald-600 font-bold' : ''}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step === 4 ? 'bg-emerald-600 text-white' : 'bg-slate-200'}`}>
              4
            </span>
            <span>4. Confirmation Slip</span>
          </div>
        </div>

        {/* Scrollable Wizard Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">

          {/* ========================================================================= */}
          {/* STEP 1: COMPREHENSIVE STUDENT & GUARDIAN APPLICATION FORM                 */}
          {/* ========================================================================= */}
          {step === 1 && (
            <div className="space-y-6">
              
              {/* USN Verification Query Box */}
              <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/80 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <label className="text-xs font-bold text-blue-900 uppercase tracking-wider block">
                      Enter College USN (University Seat Number)
                    </label>
                    <p className="text-[11px] text-blue-700">
                      Auto-populates verified credentials from Sir MVIT SIS database.
                    </p>
                  </div>
                  {/* Sample USN Quick Buttons */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] text-blue-600 font-bold">Quick Sample:</span>
                    {preloadedStudents.slice(0, 3).map(stu => (
                      <button
                        key={stu.usn}
                        type="button"
                        onClick={() => {
                          setUsnInput(stu.usn);
                          handleVerifyUSN(stu.usn);
                        }}
                        className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-white hover:bg-blue-100 text-blue-800 border border-blue-300 font-bold"
                      >
                        {stu.usn}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={usnInput}
                    onChange={e => setUsnInput(e.target.value.toUpperCase())}
                    placeholder="e.g. 1MV24CS119"
                    className="flex-1 bg-white border border-blue-300 rounded-xl px-3.5 py-2 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => handleVerifyUSN()}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Verify USN</span>
                  </button>
                </div>

                {usnError && (
                  <div className="p-2.5 rounded-lg bg-red-50 text-red-700 text-xs flex items-center gap-2 border border-red-200">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{usnError}</span>
                  </div>
                )}
              </div>

              {/* Section 1: Student Identity & Photo */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
                  <User className="w-4 h-4 text-blue-600" />
                  <span>1. Student Personal & Academic Details</span>
                </h3>

                <div className="flex flex-col sm:flex-row items-center gap-5">
                  {/* Photo Upload & Preview */}
                  <div className="flex flex-col items-center gap-2 shrink-0">
                    <div className="relative w-24 h-24 rounded-2xl border-2 border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center group shadow-2xs">
                      <img 
                        src={studentPhoto} 
                        alt="Student" 
                        className="w-full h-full object-cover" 
                      />
                      <label className="absolute inset-0 bg-black/40 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                        <Camera className="w-5 h-5 mb-0.5" />
                        <span className="text-[9px] font-bold">Change</span>
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={(e) => handlePhotoUpload(e, 'student')}
                          className="hidden" 
                        />
                      </label>
                    </div>
                    <span className="text-[10px] text-slate-500 font-medium">Passport Photo</span>
                  </div>

                  {/* Name, DOB, Gender, Blood Group */}
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 w-full">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Full Name</label>
                      <input 
                        type="text" 
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900 font-semibold"
                      />
                    </div>

                    <div>
                      <DateInput
                        label="Date of Birth"
                        value={dob}
                        onChange={setDob}
                        labelClassName="text-[11px] font-semibold text-slate-600 mb-1"
                        inputClassName="rounded-lg py-1.5 text-xs text-slate-900 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Gender</label>
                      <select 
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Blood Group</label>
                      <input 
                        type="text" 
                        value={bloodGroup}
                        onChange={(e) => setBloodGroup(e.target.value)}
                        className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Mother Tongue</label>
                      <input 
                        type="text" 
                        value={motherTongue}
                        onChange={(e) => setMotherTongue(e.target.value)}
                        className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Aadhaar Card No.</label>
                      <input 
                        type="text" 
                        value={aadhaarNumber}
                        onChange={(e) => setAadhaarNumber(e.target.value)}
                        placeholder="12-digit UIDAI"
                        className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900 font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Academic Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-xs">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Branch / Department</label>
                    <input 
                      type="text" 
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Semester</label>
                    <input 
                      type="text" 
                      value={semester}
                      onChange={(e) => setSemester(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Admission Quota</label>
                    <select 
                      value={admissionQuota}
                      onChange={(e) => setAdmissionQuota(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900"
                    >
                      <option value="KCET Merit">KCET Merit</option>
                      <option value="COMED-K">COMED-K</option>
                      <option value="Management">Management Quota</option>
                      <option value="Sports / NCC">Sports / NCC</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 2: Parents & Local Guardian Details */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
                  <Users className="w-4 h-4 text-emerald-600" />
                  <span>2. Parents & Local Guardian Verification</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Father & Mother */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-16 h-16 rounded-xl border border-slate-200 overflow-hidden bg-slate-50 shrink-0 group">
                        <img src={parentsPhoto} alt="Parents" className="w-full h-full object-cover" />
                        <label className="absolute inset-0 bg-black/40 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                          <Camera className="w-4 h-4" />
                          <input 
                            type="file" 
                            accept="image/*"
                            onChange={(e) => handlePhotoUpload(e, 'parents')}
                            className="hidden" 
                          />
                        </label>
                      </div>
                      <div className="flex-1 space-y-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Father's Name</label>
                          <input 
                            type="text" 
                            value={fatherName}
                            onChange={(e) => setFatherName(e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-3 py-1 text-xs text-slate-900"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Father's Mobile</label>
                          <input 
                            type="text" 
                            value={fatherMobile}
                            onChange={(e) => setFatherMobile(e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-3 py-1 text-xs text-slate-900 font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Mother's Name</label>
                        <input 
                          type="text" 
                          value={motherName}
                          onChange={(e) => setMotherName(e.target.value)}
                          className="w-full border border-slate-300 rounded-lg px-3 py-1 text-xs text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Mother's Mobile</label>
                        <input 
                          type="text" 
                          value={motherMobile}
                          onChange={(e) => setMotherMobile(e.target.value)}
                          className="w-full border border-slate-300 rounded-lg px-3 py-1 text-xs text-slate-900 font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Local Guardian */}
                  <div className="space-y-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                    <span className="text-[11px] font-bold text-slate-700 block uppercase tracking-wider">
                      Mandatory Local Guardian (Bengaluru Area)
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Guardian Full Name</label>
                        <input 
                          type="text" 
                          value={localGuardianName}
                          onChange={(e) => setLocalGuardianName(e.target.value)}
                          className="w-full border border-slate-300 bg-white rounded-lg px-2.5 py-1 text-xs text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Guardian Mobile</label>
                        <input 
                          type="text" 
                          value={localGuardianMobile}
                          onChange={(e) => setLocalGuardianMobile(e.target.value)}
                          className="w-full border border-slate-300 bg-white rounded-lg px-2.5 py-1 text-xs text-slate-900 font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Relationship</label>
                        <input 
                          type="text" 
                          value={localGuardianRelation}
                          onChange={(e) => setLocalGuardianRelation(e.target.value)}
                          className="w-full border border-slate-300 bg-white rounded-lg px-2.5 py-1 text-xs text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Local Bengaluru Address</label>
                        <input 
                          type="text" 
                          value={localGuardianAddress}
                          onChange={(e) => setLocalGuardianAddress(e.target.value)}
                          className="w-full border border-slate-300 bg-white rounded-lg px-2.5 py-1 text-xs text-slate-900"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3: Student Contacts & Permanent Address */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
                  <Home className="w-4 h-4 text-purple-600" />
                  <span>3. Student Direct Contact & Permanent Address</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Student Mobile Number</label>
                    <input 
                      type="text" 
                      value={studentMobile}
                      onChange={(e) => setStudentMobile(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900 font-mono font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Student Email Address</label>
                    <input 
                      type="email" 
                      value={studentEmail}
                      onChange={(e) => setStudentEmail(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900 font-semibold"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Permanent Residential Address</label>
                    <input 
                      type="text" 
                      value={permanentAddress}
                      onChange={(e) => setPermanentAddress(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Roommate DNA Compatibility Habits (Only for Roommate Matching) */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      4. Roommate Lifestyle Matching Preferences
                    </h3>
                  </div>
                  <span className="text-[10px] text-slate-400">Used purely to match compatible roommates</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                    <label className="font-semibold text-slate-700 block">Sleep Schedule</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setQuizAnswers(prev => ({ ...prev, sleepSchedule: 'night_owl' }))}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border text-center transition-all ${
                          quizAnswers.sleepSchedule === 'night_owl'
                            ? 'bg-blue-600 text-white border-blue-600 font-bold'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        🌙 Night Owl
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuizAnswers(prev => ({ ...prev, sleepSchedule: 'early_riser' }))}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border text-center transition-all ${
                          quizAnswers.sleepSchedule === 'early_riser'
                            ? 'bg-blue-600 text-white border-blue-600 font-bold'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        ☀️ Early Riser
                      </button>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                    <label className="font-semibold text-slate-700 block">Study Environment</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setQuizAnswers(prev => ({ ...prev, studyEnvironment: 'silence' }))}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border text-center transition-all ${
                          quizAnswers.studyEnvironment === 'silence'
                            ? 'bg-blue-600 text-white border-blue-600 font-bold'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        🤫 Silence
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuizAnswers(prev => ({ ...prev, studyEnvironment: 'light_music' }))}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border text-center transition-all ${
                          quizAnswers.studyEnvironment === 'light_music'
                            ? 'bg-blue-600 text-white border-blue-600 font-bold'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        🎵 Ambient
                      </button>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                    <label className="font-semibold text-slate-700 block">Dietary Preference</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setQuizAnswers(prev => ({ ...prev, dietaryPreference: 'veg' }))}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border text-center transition-all ${
                          quizAnswers.dietaryPreference === 'veg'
                            ? 'bg-emerald-600 text-white border-emerald-600 font-bold'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        🥗 Pure Veg
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuizAnswers(prev => ({ ...prev, dietaryPreference: 'non_veg' }))}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border text-center transition-all ${
                          quizAnswers.dietaryPreference === 'non_veg'
                            ? 'bg-emerald-600 text-white border-emerald-600 font-bold'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        🍗 Non-Veg
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 1 Next CTA */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-slate-500">
                  Step 1 of 3: Verification & Details Complete
                </span>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-6 py-2.5 rounded-xl flex items-center gap-2 shadow-2xs transition-all"
                >
                  <span>Select Room & Bed</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* STEP 2: ROOM & BED SELECTION (Direct "Lock Bed" / Next)                    */}
          {/* ========================================================================= */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Select Your Preferred Room & Bed Slot
                  </h3>
                  <p className="text-xs text-slate-500">
                    Filter by occupancy and pick an available bed. Click "Lock Bed" to proceed directly.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Unit Filter Tabs */}
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
                    {[
                      { id: 'all', label: 'All Units' },
                      { id: 'unit_1', label: 'Unit 1 (Block-A)' },
                      { id: 'unit_2', label: 'Unit 2 (Block-B)' }
                    ].map(u => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => setUnitFilter(u.id as any)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          unitFilter === u.id 
                            ? 'bg-blue-600 text-white shadow-2xs font-bold' 
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {u.label}
                      </button>
                    ))}
                  </div>

                  {/* Sharing Filter */}
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
                    {(['all', '1', '2', '3', '4'] as const).map(f => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setSharingFilter(f)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          sharingFilter === f 
                            ? 'bg-white text-blue-700 shadow-2xs font-bold' 
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {f === 'all' ? 'All' : `${f}-Bed`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Room Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredRooms.map(room => {
                  const pricing = getRoomPrice(room);
                  const isSelected = selectedRoom?.id === room.id;
                  const occupiedCount = room.allocatedStudentNames?.length || 0;
                  const availableBeds = room.capacity - occupiedCount;

                  return (
                    <div
                      key={room.id}
                      onClick={() => {
                        setSelectedRoom(room);
                        setSelectedBedNumber(occupiedCount + 1);
                      }}
                      className={`cursor-pointer rounded-2xl p-4 border transition-all text-left space-y-3 ${
                        isSelected
                          ? 'bg-blue-50/40 border-blue-600 ring-2 ring-blue-600/20 shadow-xs'
                          : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-base font-bold text-slate-900">
                              Room {room.roomNumber}
                            </h4>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
                              {room.capacity}-Sharing
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            {room.unitName} • Floor {room.floor}
                          </p>
                        </div>

                        <div className="text-right">
                          <span className="text-base font-bold text-slate-900">
                            ₹{pricing.total.toLocaleString()}
                          </span>
                          <span className="block text-[10px] text-slate-500">per semester</span>
                        </div>
                      </div>

                      {/* Amenities */}
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {room.hasAttachedBathroom ? '🚿 Attached Bath' : '🛁 Shared Floor Bath'}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 flex items-center gap-1">
                          <Flame className="w-3 h-3 text-amber-500" /> Geyser 48°C
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 flex items-center gap-1">
                          <Check className="w-3 h-3" /> Cleaned Daily
                        </span>
                      </div>

                      {/* Beds Selection */}
                      <div className="space-y-1.5 pt-1">
                        <span className="text-[10px] font-semibold text-slate-500 block uppercase">
                          Choose Bed Slot:
                        </span>
                        <div className="grid grid-cols-4 gap-1.5">
                          {Array.from({ length: room.capacity }).map((_, bedIdx) => {
                            const bedNum = bedIdx + 1;
                            const isOccupied = bedIdx < occupiedCount;
                            const isChosen = isSelected && selectedBedNumber === bedNum;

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
                                className={`py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 border transition-all ${
                                  isOccupied
                                    ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                                    : isChosen
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                                    : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                                }`}
                              >
                                <Bed className="w-3 h-3" />
                                <span>Bed {bedNum}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Explore Hostel Rooms & Facility Standards Photo Gallery */}
              {(() => {
                const photos = facilityPhotos.filter(
                  p => admissionGalleryCategory === 'All' || p.category === admissionGalleryCategory
                );

                return (
                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 tracking-tight flex items-center gap-1.5 uppercase">
                          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                          <span>Explore Hostel Rooms &amp; Facilities Standards</span>
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Inspect verified photo standards of rooms, washrooms, corridors, and dining halls before locking your bed.
                        </p>
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full self-start sm:self-auto">
                        {photos.length} Photos in {admissionGalleryCategory}
                      </span>
                    </div>

                    {/* Category Filter Pills */}
                    <div className="flex flex-wrap gap-1 p-1 bg-slate-50 rounded-xl border border-slate-200">
                      {(['All', 'Sample Rooms', 'Washrooms / Bathrooms', 'Living Units / Corridors', 'Study & Common Areas', 'Dining / Mess Hall'] as const).map(cat => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setAdmissionGalleryCategory(cat)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                            admissionGalleryCategory === cat
                              ? 'bg-blue-600 text-white shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    {/* Gallery Thumbnails */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {photos.map((photo, pIdx) => (
                        <div
                          key={photo.id}
                          onClick={() => setAdmissionLightboxIndex(pIdx)}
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
                            <div className="absolute top-1.5 left-1.5 flex gap-1">
                              <span className="px-1.5 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-white text-[9px] font-bold">
                                {photo.category}
                              </span>
                              {photo.roomType && (
                                <span className="px-1.5 py-0.5 rounded-full bg-blue-600 text-white text-[9px] font-bold">
                                  {photo.roomType}
                                </span>
                              )}
                            </div>
                            <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <span className="px-2.5 py-1 rounded-full bg-white/95 text-slate-900 text-[11px] font-bold shadow-md flex items-center gap-1">
                                <Eye className="w-3 h-3 text-blue-600" />
                                Inspect Photo
                              </span>
                            </div>
                          </div>
                          <div className="p-2">
                            <p className="text-[11px] font-medium text-slate-800 line-clamp-1">
                              {photo.caption}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Step 2 Navigation & Immediate Zero-Scroll Sticky Bed Action Bar (Item 4) */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Details</span>
                </button>
                {!selectedRoom || selectedBedNumber === null ? (
                  <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl font-medium">
                    Select any available bed above to reveal the instant Next step
                  </span>
                ) : (
                  <span className="text-xs text-emerald-700 font-semibold">
                    ✓ Bed #{selectedBedNumber} Selected in Room {selectedRoom.roomNumber}
                  </span>
                )}
              </div>

              {selectedRoom && selectedBedNumber !== null && (
                <div className="sticky bottom-0 z-20 -mx-6 -mb-6 px-6 py-3.5 bg-white/95 backdrop-blur-md border-t border-blue-200 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] flex flex-wrap items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-2 duration-150">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <Bed className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Selected: Room {selectedRoom.roomNumber} • Bed #{selectedBedNumber} ({selectedRoom.capacity}-Sharing)
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {selectedRoom.unitName} • ₹{getRoomPrice(selectedRoom).total.toLocaleString()} / semester
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBedNumber(null);
                        setSelectedRoom(null);
                      }}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold"
                    >
                      Change Bed
                    </button>
                    <button
                      type="button"
                      onClick={handleProceedToLock}
                      className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all"
                    >
                      <span>Next →</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* STEP 3: REVIEW & SUBMIT APPLICATION FOR ADMISSION STAFF AUDIT             */}
          {/* ========================================================================= */}
          {step === 3 && selectedRoom && verifiedStudent && (
            <div className="space-y-6">
              
              {/* Bed Lock Confirmation Card */}
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">
                      Room {selectedRoom.roomNumber} (Bed #{selectedBedNumber}) Locked Successfully
                    </h3>
                    <p className="text-xs text-slate-600">
                      {selectedRoom.unitName} • Ready for official administrative submission.
                    </p>
                  </div>
                </div>
                <span className="bg-emerald-600 text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  BED LOCKED
                </span>
              </div>

              {/* Application Summary Grid */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 border-b border-slate-100 pb-2">
                  Application Summary for Admission Staff Audit
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Student Name</span>
                    <strong className="text-slate-900">{studentName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">USN Seat Number</span>
                    <strong className="font-mono text-blue-600">{verifiedStudent.usn}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Date of Birth (Password)</span>
                    <strong className="font-mono text-slate-900">{dob}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Aadhaar Number</span>
                    <strong className="font-mono text-slate-900">{aadhaarNumber}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Father's Name</span>
                    <strong className="text-slate-900">{fatherName} ({fatherMobile})</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Mother's Name</span>
                    <strong className="text-slate-900">{motherName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Local Guardian</span>
                    <strong className="text-slate-900">{localGuardianName} ({localGuardianMobile})</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Guardian Address</span>
                    <span className="text-slate-700 text-[11px]">{localGuardianAddress}</span>
                  </div>
                </div>
              </div>

              {/* Fee & Payment Selection */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Hostel & Mess Fee Structure
                  </h4>
                  <span className="text-base font-extrabold text-blue-700">
                    Total: ₹{getRoomPrice(selectedRoom).total.toLocaleString()}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block text-[10px]">Hostel Room Rent</span>
                    <strong className="text-slate-900">₹{getRoomPrice(selectedRoom).rent.toLocaleString()}</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block text-[10px]">Mess & Dining Deposit</span>
                    <strong className="text-slate-900">₹{getRoomPrice(selectedRoom).mess.toLocaleString()}</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block text-[10px]">Maintenance & Amenities</span>
                    <strong className="text-slate-900">₹{getRoomPrice(selectedRoom).maint.toLocaleString()}</strong>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Payment Reference Mode:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['UPI', 'Card', 'NetBanking'] as const).map(mode => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          setPaymentMethod(mode);
                          if (mode === 'UPI') {
                            launchUpiAppRedirect(
                              getRoomPrice(selectedRoom).total,
                              `HostelAdmission_${usnInput || 'New'}`
                            );
                          }
                        }}
                        className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          paymentMethod === mode
                            ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {mode === 'UPI' ? 'UPI / QR Reference' : mode === 'Card' ? 'Debit / Credit Card' : 'Net Banking / NEFT'}
                      </button>
                    ))}
                  </div>

                  {/* UPI Details + App Redirect */}
                  {paymentMethod === 'UPI' && (
                    <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2.5 text-xs">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold text-emerald-800 uppercase block">Hostel UPI ID</span>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="font-mono font-bold text-emerald-950 text-sm">{HOSTEL_PAYMENT_DETAILS.upiId}</span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(HOSTEL_PAYMENT_DETAILS.upiId);
                                setCopiedPaymentField('upi');
                                setTimeout(() => setCopiedPaymentField(null), 2000);
                              }}
                              className="text-[10px] font-bold text-emerald-700 bg-white border border-emerald-200 px-2 py-0.5 rounded hover:bg-emerald-100 cursor-pointer"
                            >
                              {copiedPaymentField === 'upi' ? 'Copied!' : 'Copy'}
                            </button>
                          </div>
                        </div>
                        <a
                          href={buildUpiDeepLink(getRoomPrice(selectedRoom).total, `HostelAdmission_${usnInput || 'New'}`)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold px-3.5 py-2 rounded-xl inline-flex items-center gap-1 self-start sm:self-auto"
                        >
                          <span>Open UPI App</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5 pt-1 border-t border-emerald-200/70">
                        {UPI_APPS.map(app => (
                          <a
                            key={app.key}
                            href={buildUpiDeepLink(getRoomPrice(selectedRoom).total, `HostelAdmission_${usnInput || 'New'}`, app.key)}
                            className="py-1.5 px-2 rounded-lg bg-white hover:bg-emerald-600 hover:text-white border border-emerald-200 text-emerald-900 font-bold text-[10px] text-center transition-colors inline-flex items-center justify-center gap-1"
                          >
                            <span>{app.label}</span>
                            <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Net Banking Details + Bank Portal Redirects */}
                  {paymentMethod === 'NetBanking' && (
                    <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-3 text-xs">
                      <div className="grid grid-cols-2 gap-2 text-[11px] border-b border-blue-200/70 pb-2.5">
                        <div>
                          <span className="text-slate-500 block text-[10px]">Hostel Account Name</span>
                          <span className="font-bold text-slate-900">{HOSTEL_PAYMENT_DETAILS.beneficiaryName}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Bank &amp; Branch</span>
                          <span className="font-semibold text-slate-900">{HOSTEL_PAYMENT_DETAILS.bankName}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Account Number</span>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-slate-900">{HOSTEL_PAYMENT_DETAILS.accountNumber}</span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(HOSTEL_PAYMENT_DETAILS.accountNumber);
                                setCopiedPaymentField('ac');
                                setTimeout(() => setCopiedPaymentField(null), 2000);
                              }}
                              className="text-[10px] text-blue-600 hover:underline cursor-pointer"
                            >
                              {copiedPaymentField === 'ac' ? 'Copied!' : 'Copy'}
                            </button>
                          </div>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">IFSC Code</span>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-slate-900">{HOSTEL_PAYMENT_DETAILS.ifscCode}</span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(HOSTEL_PAYMENT_DETAILS.ifscCode);
                                setCopiedPaymentField('ifsc');
                                setTimeout(() => setCopiedPaymentField(null), 2000);
                              }}
                              className="text-[10px] text-blue-600 hover:underline cursor-pointer"
                            >
                              {copiedPaymentField === 'ifsc' ? 'Copied!' : 'Copy'}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div>
                        <span className="text-[11px] font-semibold text-slate-700 block mb-1.5">
                          Click your bank to open its Net Banking website:
                        </span>
                        <div className="grid grid-cols-4 gap-1.5">
                          {NET_BANKING_BANKS.map(bank => (
                            <button
                              key={bank.id}
                              type="button"
                              onClick={() => {
                                setSelectedNetBank(bank.name);
                                redirectToBankNetBanking(bank);
                              }}
                              className={`p-1.5 rounded-lg border text-center transition-all cursor-pointer ${
                                selectedNetBank === bank.name
                                  ? 'bg-blue-600 text-white border-blue-600'
                                  : 'bg-white hover:bg-blue-100/70 text-slate-700 border-slate-200'
                              }`}
                            >
                              <span className="font-bold text-[11px] flex items-center justify-center gap-1">
                                <span>{bank.code}</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Application CTA */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Room Selection</span>
                </button>
                <button
                  type="button"
                  disabled={isProcessingPayment}
                  onClick={handleSubmitApplication}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold text-xs flex items-center gap-2 shadow-2xs transition-all"
                >
                  {isProcessingPayment ? (
                    <>
                      <Clock className="w-4 h-4 animate-spin" />
                      <span>Submitting Application...</span>
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4" />
                      <span>Submit Application for Staff Verification</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* STEP 4: OFFICIAL INSTITUTIONAL APPLICATION CONFIRMATION SLIP               */}
          {/* ========================================================================= */}
          {step === 4 && completedReceipt && (
            <div className="space-y-6">
              
              {/* Printable Official Confirmation Slip */}
              <div 
                id="hostel-admission-receipt"
                className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-300 shadow-md space-y-6 text-slate-900"
              >
                {/* Header */}
                <div className="flex items-start justify-between border-b border-slate-200 pb-4">
                  <div className="flex items-center gap-3">
                    <img 
                      src={hostel.emblemLogoUrl || '/sirmvit_emblem.png'} 
                      alt="Emblem" 
                      className="w-12 h-12 object-contain" 
                    />
                    <div>
                      <h3 className="font-serif font-bold text-base sm:text-lg text-slate-950">
                        {hostel.name || 'Sir M. Visvesvaraya Institute of Technology Hostel'}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {hostel.trustName || 'Sri Krishnadevaraya Educational Trust'} • Office of Hostel Administration
                      </p>
                      <span className="inline-flex items-center gap-1.5 mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-300">
                        <Clock className="w-3 h-3 text-amber-600" />
                        APPLICATION SUBMITTED • AWAITING ADMISSION STAFF AUDIT
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono text-sm sm:text-base font-extrabold text-blue-700">
                      {completedReceipt.receiptNumber}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {completedReceipt.paidAt}
                    </div>
                  </div>
                </div>

                {/* Status Notice */}
                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>
                      Application registered! Queued for verification by Admission Staff (Mr. Satish Chandra).
                    </span>
                  </div>
                  <span className="font-mono text-[11px] font-bold text-blue-800">STATUS: PENDING STAFF APPROVAL</span>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Student Name</span>
                    <strong className="text-slate-900 text-sm">{completedReceipt.studentName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">USN Seat Number</span>
                    <strong className="font-mono text-slate-900 text-sm">{completedReceipt.usn}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Reserved Room & Bed</span>
                    <strong className="text-blue-700 text-sm">
                      Room {completedReceipt.allocatedRoom} ({completedReceipt.sharingType})
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Department & Semester</span>
                    <span className="text-slate-800 font-medium">{completedReceipt.course}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Move-In Date</span>
                    <strong className="text-emerald-700">{completedReceipt.moveInDate}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Fee Payment Reference</span>
                    <span className="font-mono text-slate-800">{completedReceipt.paymentMethod} • {completedReceipt.transactionRef}</span>
                  </div>
                </div>

                {/* QR Code */}
                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <QrCode className="w-4 h-4 text-blue-600" />
                      Tamper-Proof Scannable QR Security Code
                    </span>
                    <p className="text-[11px] text-slate-500">
                      Present this slip on Move-in day at Main Gate for automatic room check-in.
                    </p>
                  </div>
                  <div className="w-14 h-14 bg-white p-1 rounded-lg border border-slate-200 flex items-center justify-center">
                    <QrCode className="w-12 h-12 text-slate-900" />
                  </div>
                </div>

                {/* Footer Signoff */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Total Fee Cleared</span>
                    <span className="text-lg font-bold text-emerald-600">
                      ₹{completedReceipt.totalAmountPaid.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-right text-[11px] text-slate-500">
                    <span>Authorized Administration</span>
                    <div className="font-bold text-slate-800">{hostel.wardenName || 'Dr. Vikram Malhotra'} (Chief Warden)</div>
                  </div>
                </div>
              </div>

              {slipDownloadMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center justify-between">
                  <span>{slipDownloadMsg}</span>
                  <button type="button" onClick={() => setSlipDownloadMsg(null)} className="text-emerald-700 hover:text-emerald-950">✕</button>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const res = downloadApplicationSlipPdf({
                        applicationId: submittedApplicationId || completedReceipt.receiptNumber,
                        studentName: completedReceipt.studentName,
                        usn: completedReceipt.usn,
                        roomPreference: `${completedReceipt.allocatedRoom} (${completedReceipt.allocatedBlock}) • ${completedReceipt.sharingType}`,
                        submissionDate: completedReceipt.paidAt.slice(0, 10),
                        feeStatus: 'PAID',
                        feeAmount: completedReceipt.totalAmountPaid,
                        transactionRef: completedReceipt.transactionRef,
                        paymentMethod: completedReceipt.paymentMethod,
                        course: completedReceipt.course,
                        guardianName: fatherName || 'Parent / Guardian',
                        guardianPhone: fatherMobile || studentMobile,
                        hostelName: hostel.name || 'Sir M. Visvesvaraya Institute of Technology Hostel',
                        officialEmail: hostel.officialEmail || 'office@hostelvoice.edu',
                        officialWhatsapp: hostel.officialWhatsappNumber || '+91 98450 56210'
                      });
                      setSlipDownloadMsg(`✓ Application Slip PDF (${res.filename}) downloaded!`);
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-2xs transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Application Slip (PDF)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Application Slip</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                  }}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-2 shadow-2xs transition-colors"
                >
                  <span>Done &amp; Return to Portal</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Facility Gallery Full-Screen Lightbox Modal */}
      {admissionLightboxIndex !== null && (() => {
        const photos = facilityPhotos.filter(
          p => admissionGalleryCategory === 'All' || p.category === admissionGalleryCategory
        );
        const currentPhoto = photos[admissionLightboxIndex];
        if (!currentPhoto) return null;

        const handlePrev = () => {
          setAdmissionLightboxIndex(prev => (prev !== null && prev > 0 ? prev - 1 : photos.length - 1));
        };

        const handleNext = () => {
          setAdmissionLightboxIndex(prev => (prev !== null && prev < photos.length - 1 ? prev + 1 : 0));
        };

        return (
          <div
            className="fixed inset-0 z-60 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in select-none"
            onClick={() => setAdmissionLightboxIndex(null)}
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
                    Photo {admissionLightboxIndex + 1} of {photos.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setAdmissionLightboxIndex(null)}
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
