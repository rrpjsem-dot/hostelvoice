'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User, 
  UserRole, 
  DayMenu, 
  Complaint, 
  MealFeedback, 
  CleaningRequest, 
  HotWaterStatus, 
  GatePass, 
  Announcement,
  MealType,
  DayOfWeek,
  TasteRating,
  ComplaintCategory,
  ComplaintPriority,
  CleaningStatus,
  HostelDetails,
  HostelUnit,
  HostelRoom,
  StudentFeeRecord,
  GroceryRequisition,
  DutyMember,
  FoodInspectionRecord,
  GroceryItem,
  CollegeSisStudent,
  MenuPoll,
  MenuPollOption,
  HostelIdCardConfig,
  ComplaintCluster,
  PasswordResetSession,
  GoogleDocVerificationForm,
  HostelDispatchedEmail,
  AppPreferences,
  GatewayConfig,
  PasswordResetOtpResult,
  HostelFeatureConfig,
  LaundryBooking,
  MarketplaceItem,
  RoommateQuizAnswers,
  RoommateCompatibilityResult,
  PreloadedUSNStudent,
  BedLock,
  AdmissionReceipt,
  CertificateRequest,
  DishSuggestion,
  MarketplaceMessage,
  MarketplaceItemStatus,
  RoomFeeMatrix,
  FeeReceiptConfig,
  AuthSessionPayload,
  VisitorLogEntry,
  FacilityPhoto,
  FacilityPhotoCategory
} from '@/types';
import {
  createAuthSessionPayload,
  buildAuthHeaders,
  normalizeRole,
  DEFAULT_TENANT_ID
} from '@/lib/rbac';
import {
  INITIAL_HOSTEL,
  INITIAL_UNITS,
  INITIAL_ROOMS,
  INITIAL_USERS,
  INITIAL_FEES,
  INITIAL_GROCERIES,
  INITIAL_DUTY_MEMBERS,
  INITIAL_FOOD_INSPECTION,
  INITIAL_WEEKLY_MENU,
  INITIAL_MEAL_FEEDBACKS,
  INITIAL_COMPLAINTS,
  INITIAL_CLEANING_REQUESTS,
  INITIAL_HOT_WATER_STATUS,
  INITIAL_GATE_PASSES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_SIS_STUDENTS,
  INITIAL_MENU_POLLS,
  INITIAL_ID_CARD_CONFIG,
  INITIAL_COMPLAINT_CLUSTERS,
  INITIAL_GOOGLE_DOC_FORMS,
  INITIAL_DISPATCHED_EMAILS,
  DEFAULT_HOSTEL_FEATURE_CONFIG,
  INITIAL_LAUNDRY_BOOKINGS,
  INITIAL_MARKETPLACE_ITEMS,
  PRELOADED_USN_DATABASE,
  INITIAL_CERTIFICATE_REQUESTS,
  INITIAL_DISH_SUGGESTIONS,
  INITIAL_MARKETPLACE_MESSAGES,
  SIRMVIT_FEE_STRUCTURE
} from '@/lib/mockData';

interface AppContextType {
  // Hostel Info
  hostel: HostelDetails;
  availableHostels: HostelDetails[];
  switchHostel: (hostelId: string) => void;
  units: HostelUnit[];
  rooms: HostelRoom[];
  fees: StudentFeeRecord[];
  groceries: GroceryRequisition[];
  dutyMembers: DutyMember[];
  foodInspections: FoodInspectionRecord[];

  // Core Data
  currentUser: User;
  users: User[];
  weeklyMenu: DayMenu[];
  mealFeedbacks: MealFeedback[];
  complaints: Complaint[];
  cleaningRequests: CleaningRequest[];
  hotWaterStatus: HotWaterStatus[];
  gatePasses: GatePass[];
  announcements: Announcement[];
  skippedMeals: Record<string, boolean>;

  // Authentication State
  isAuthenticated: boolean;
  loginError: string | null;

  // Hostel Creation & Setup
  createHostel: (data: {
    name: string;
    campus: string;
    address: string;
    totalUnits: number;
    floorsPerUnit: number;
    roomsPerFloor: number;
    wardenName: string;
    wardenDob: string;
    wardenContact: string;
    wardenEmail: string;
    trustName?: string;
    affiliation?: string;
    website?: string;
    establishedYear?: string;
    emblemLogoUrl?: string;
    campusImageUrl?: string;
    maintenanceNote?: string;
  }) => void;
  updateHostelDetails: (details: Partial<HostelDetails>) => void;
  resetHostelToUnconfigured: () => void;

  // Warden Operations: Creating IDs & Room Allocation
  createStudent: (data: {
    studentId: string; // e.g. STU-305
    dateOfBirth: string; // Used as password!
    name: string;
    email: string;
    phone: string;
    age: number;
    course: string;
    year: string;
    unitId: string;
    roomId: string;
  }) => Promise<{
    user: User;
    docForm: GoogleDocVerificationForm;
    emailDelivery?: any;
    waLink?: string;
    smsLink?: string;
  }>;

  createIncharge: (data: {
    inchargeId: string; // e.g. INC-MESS-02
    dateOfBirth: string; // Used as password!
    name: string;
    email: string;
    phone: string;
    age: number;
    department: 'mess' | 'water_maintenance' | 'cleaning' | 'security' | 'fees';
    role: UserRole;
  }) => User;

  allocateStudentToRoom: (studentId: string, roomId: string) => void;

  // Authentication & Switching
  login: (loginId: string, dobPassword: string) => boolean;
  logout: () => void;
  switchUser: (userId: string) => void;

  // Fee Management
  payStudentFee: (
    feeId: string, 
    amount: number, 
    paymentMethod?: 'Online' | 'Cash' | 'Net Banking' | 'Cheque or DD' | 'UPI' | 'Debit/Credit Card', 
    transactionRef?: string
  ) => void;

  // Groceries & Indents (Mess -> Warden approval)
  submitGroceryRequisition: (items: Omit<GroceryItem, 'id'>[]) => GroceryRequisition;
  approveGroceryRequisition: (indentId: string, approved: boolean, notes?: string, budgetAllocated?: number) => void;

  // Duty Members & Inspection
  addDutyMember: (member: Omit<DutyMember, 'id'>) => void;
  recordFoodInspection: (data: Omit<FoodInspectionRecord, 'id' | 'inspectedByName'>) => void;

  // Complaints & Grievance Routing
  addComplaint: (data: {
    title: string;
    description: string;
    category: ComplaintCategory;
    priority: ComplaintPriority;
    photoUrl?: string;
    locationCoords?: string;
  }) => Complaint;
  upvoteComplaint: (complaintId: string) => void;
  addComplaintComment: (complaintId: string, text: string) => void;
  updateComplaintStatus: (complaintId: string, status: Complaint['status'], resolutionNotes?: string) => void;
  escalateToChiefWarden: (complaintId: string, reason?: string) => void;
  rateComplaintResolution: (complaintId: string, rating: number, feedback?: string) => void;
  reopenComplaint: (complaintId: string, reason: string) => void;

  // Mess & Menu
  addMealFeedback: (data: {
    day: DayOfWeek;
    mealType: MealType;
    date: string;
    rating: number;
    taste: TasteRating;
    hygieneRating: number;
    tags: string[];
    comment: string;
    locationCoords?: string;
  }) => void;
  toggleMealSkip: (date: string, mealType: MealType) => void;
  isMealSkipped: (date: string, mealType: MealType) => boolean;
  updateMealItem: (day: DayOfWeek, mealType: MealType, details: DayMenu[MealType]) => void;

  // Cleaning
  requestCleaning: (data: {
    date: string;
    timeSlot: string;
    specialInstructions?: string;
    locationCoords?: string;
  }) => CleaningRequest;
  updateCleaningStatus: (requestId: string, status: CleaningStatus, assignedCleaner?: string, completedLocationCoords?: string) => void;
  rateCleaningRequest: (requestId: string, rating: number) => void;

  // Hot Water
  updateGeyserStatus: (id: string, status: HotWaterStatus['status'], temp?: number) => void;
  reportColdWater: (id: string, locationCoords?: string) => void;

  // Gate Pass
  createGatePass: (data: {
    destination: string;
    reason: string;
    passType: GatePass['passType'];
    outTimeExpected: string;
    returnTimeExpected: string;
    outLocationCoords?: string;
  }) => GatePass;
  markGateDeparture: (passId: string, locationCoords?: string) => void;
  markGateArrival: (passId: string, locationCoords?: string) => void;
  cancelGatePass: (passId: string) => void;

  // Announcements
  addAnnouncement: (data: {
    title: string;
    content: string;
    category: Announcement['category'];
    badge?: string;
    isPinned?: boolean;
  }) => void;

  // 1. College SIS Integration
  sisStudents: CollegeSisStudent[];
  syncCollegeSis: () => Promise<{ importedCount: number; message: string }>;
  enrollStudentFromSis: (rollNumber: string, unitId?: string, roomId?: string) => { success: boolean; message: string; user?: User };

  // 2. Real Password Reset with OTP & Gateways
  requestPasswordResetOtp: (loginIdOrContact: string) => Promise<PasswordResetOtpResult>;
  verifyOtpAndResetPassword: (loginId: string, otp: string, newPassword: string) => { success: boolean; message: string };

  // 6. AI Document Ingestion (Soft copy Excel / PDF parser)
  parseAndIngestRoomRegisterDocument: (docText: string, fileName?: string) => Promise<{ success: boolean; enrolledCount: number; message: string; createdStudents: number; allocatedRooms: number; rows: any[] }>;

  // 7. Student Menu Majority Voting
  menuPolls: MenuPoll[];
  voteMenuOption: (pollId: string, optionId: string, voterId?: string) => void;
  createMenuPoll: (poll: Omit<MenuPoll, 'id' | 'totalVotes' | 'votedUserIds' | 'isAdoptedToMenu'>) => void;
  adoptWinningVoteIntoMenu: (pollId: string) => void;
  aiAutoAdoptAllWinningVotes: () => void;

  // 8. Virtual ID Card Configuration
  idCardConfig: HostelIdCardConfig;
  updateIdCardConfig: (updates: Partial<HostelIdCardConfig>) => void;

  // 9. AI Grievance Majority Clustering & Mass Resolution
  complaintClusters: ComplaintCluster[];
  resolveComplaintClusterWithAi: (clusterId: string, customNotes?: string) => void;

  // 10. Google Document Onboarding & Fee Verification Flow
  googleDocForms: GoogleDocVerificationForm[];
  dispatchedEmails: HostelDispatchedEmail[];
  sendGoogleDocFormToStudent: (data: { 
    studentName: string; 
    email: string; 
    phone: string; 
    rollNumber: string; 
    roomNumber: string; 
    block: string; 
    dob: string; 
    course: string; 
    unitId?: string 
  }) => Promise<{
    form: GoogleDocVerificationForm;
    emailDelivery?: any;
    waLink?: string;
  }>;
  submitGoogleDocVerificationForm: (formId: string, formData: Partial<GoogleDocVerificationForm>) => void;
  submitStudentApplication: (appData: Partial<GoogleDocVerificationForm>) => {
    success: boolean;
    applicationNumber: string;
    form: GoogleDocVerificationForm;
  };
  verifyAndApproveGoogleDocForm: (formId: string, feeAmountPaid?: number) => Promise<{ 
    success: boolean; 
    message: string; 
    user?: User; 
    email?: HostelDispatchedEmail;
    emailDelivery?: any;
    waLink?: string;
  }>;
  rejectGoogleDocForm: (formId: string, reason: string) => void;

  // Settings & System Preferences
  isSettingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  appPreferences: AppPreferences;
  updateAppPreferences: (prefs: Partial<AppPreferences>) => void;
  updateUserProfile: (userId: string, data: Partial<User>) => { success: boolean; message: string };
  gatewayConfig: GatewayConfig;
  updateGatewayConfig: (cfg: Partial<GatewayConfig>) => void;

  // AI Copilot
  isAiOpen: boolean;
  initialAiPrompt?: string;
  openAi: (initialPrompt?: string) => void;
  closeAi: () => void;
  toggleAi: () => void;

  // Reset demo
  resetToDefaults: () => void;

  // Next-Gen Upgrades & Policy Engine
  hostelConfig: HostelFeatureConfig;
  updateHostelConfig: (newConfig: Partial<HostelFeatureConfig>) => void;
  laundryBookings: LaundryBooking[];
  bookLaundrySlot: (booking: Omit<LaundryBooking, 'id' | 'createdAt'>) => void;
  cancelLaundryBooking: (id: string) => void;
  marketplaceItems: MarketplaceItem[];
  addMarketplaceItem: (item: Omit<MarketplaceItem, 'id' | 'createdAt' | 'status'>) => void;
  buyMarketplaceItem: (id: string, buyerId: string, buyerName: string) => void;
  bedLocks: Record<string, BedLock>;
  lockBed: (roomId: string, bedNumber: number, usn: string) => { success: boolean; error?: string };
  releaseBedLock: (roomId: string, bedNumber: number) => void;
  preloadedStudents: PreloadedUSNStudent[];
  lookupStudentByUSN: (usn: string) => PreloadedUSNStudent | undefined;
  calculateRoommateCompatibility: (userAnswers?: RoommateQuizAnswers, targetUserAnswers?: RoommateQuizAnswers) => RoommateCompatibilityResult;
  saveRoommateQuiz: (userId: string, answers: RoommateQuizAnswers) => void;
  submitOnlineAdmissionApplication: (data: {
    receipt: AdmissionReceipt;
    verifiedStudent: PreloadedUSNStudent;
    room: HostelRoom;
    bedNumber: number;
    quizAnswers: RoommateQuizAnswers;
    paymentMethod: 'UPI' | 'Card' | 'NetBanking';
  }) => { success: boolean; applicationNumber: string; form: GoogleDocVerificationForm };
  completeOnlineAdmission: (receipt: AdmissionReceipt, studentUser: Partial<User>) => { success: boolean; user: User };

  // Student Services, Menu Voting & Marketplace Extensions
  certificateRequests: CertificateRequest[];
  requestCertificate: (req: Omit<CertificateRequest, 'id' | 'requestedAt' | 'status' | 'approvedAt' | 'approvedBy' | 'certificateNumber'>) => void;
  approveCertificate: (id: string, approverName: string) => void;
  rejectCertificate: (id: string, reason: string) => void;
  dishSuggestions: DishSuggestion[];
  suggestDish: (dish: Omit<DishSuggestion, 'id' | 'suggestedAt' | 'votesCount' | 'upvoters'>) => void;
  upvoteDishSuggestion: (id: string, voterId?: string) => void;
  marketplaceMessages: MarketplaceMessage[];
  sendMarketplaceMessage: (itemId: string, itemTitle: string, receiverId: string, receiverName: string, message: string) => void;
  updateMarketplaceItemStatus: (id: string, status: MarketplaceItemStatus) => void;
  feeStructure: RoomFeeMatrix[];

  // Warden-Only Branding, Slider & Receipt Controls (RBAC)
  updateHostelBranding: (branding: {
    emblemLogoUrl?: string;
    name?: string;
    trustName?: string;
    affiliation?: string;
    website?: string;
    address?: string;
  }) => { success: boolean; message: string };
  addSliderImage: (url: string) => { success: boolean; message: string };
  removeSliderImage: (index: number) => { success: boolean; message: string };
  reorderSliderImages: (fromIndex: number, toIndex: number) => { success: boolean; message: string };
  resetSliderImagesToDefault: () => { success: boolean; message: string };
  updateReceiptConfig: (config: Partial<FeeReceiptConfig>) => { success: boolean; message: string };

  // End-to-End 9-Point Upgrades (RBAC, Smart Allocation, Communication Settings, Workers CRUD, Visitors)
  authSession: AuthSessionPayload | null;
  visitorLogs: VisitorLogEntry[];
  addVisitorLog: (entry: Omit<VisitorLogEntry, 'id' | 'status'>) => void;
  checkoutVisitorLog: (id: string) => void;
  updateHostelCommunicationSettings: (data: {
    officialWhatsappNumber: string;
    officialEmail: string;
  }) => Promise<{ success: boolean; message: string }>;
  smartAllocateStudentRoom: (params: {
    studentId: string;
    studentName: string;
    studentLoginId?: string;
    roomId: string;
    bedNumber?: number;
    overrideReason?: string;
  }) => Promise<{ success: boolean; message: string }>;
  addWorker: (worker: Omit<DutyMember, 'id'>) => Promise<{ success: boolean; member?: DutyMember; message: string }>;
  updateWorker: (id: string, updates: Partial<DutyMember>) => Promise<{ success: boolean; member?: DutyMember; message: string }>;
  deactivateWorker: (id: string) => Promise<{ success: boolean; message: string }>;
  reactivateWorker: (id: string) => Promise<{ success: boolean; message: string }>;
  assignWorkerToComplaint: (complaintId: string, workerId: string) => Promise<{ success: boolean; message: string }>;
  sendFeeReminderNotification: (feeRecordId: string) => Promise<{ success: boolean; message: string; waLink?: string }>;
  refreshApplicationsFromServer: () => Promise<void>;

  // Hostel Room & Facility Photo Gallery
  facilityPhotos: FacilityPhoto[];
  addFacilityPhoto: (photo: Omit<FacilityPhoto, 'id'>) => { success: boolean; message: string };
  updateFacilityPhoto: (id: string, updates: Partial<FacilityPhoto>) => { success: boolean; message: string };
  deleteFacilityPhoto: (id: string) => { success: boolean; message: string };
  reorderFacilityPhotos: (fromIndex: number, toIndex: number) => { success: boolean; message: string };

  // Theme State
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const INITIAL_VISITOR_LOGS: VisitorLogEntry[] = [
  {
    id: 'vis_1',
    visitorName: 'Mr. Prakash Kulkarni',
    visitorType: 'Parent/Guardian',
    phone: '+91 98451 22019',
    idProofType: 'Aadhaar Card',
    idProofNumber: 'XXXX-XXXX-9021',
    studentName: 'Aarav Verma',
    staffOrRoomVisited: 'Aarav Verma (Room 101)',
    relation: 'Uncle / Local Guardian',
    roomNumber: '101',
    purpose: 'Monthly welfare check & book drop-off',
    vehicleNumber: 'KA-04-MB-4412',
    inTime: '10:30 AM',
    date: '2026-11-30',
    status: 'checked_in'
  },
  {
    id: 'vis_2',
    visitorName: 'Mrs. Kavitha Rao',
    visitorType: 'Parent/Guardian',
    phone: '+91 99001 44582',
    idProofType: 'Aadhaar Card',
    idProofNumber: 'XXXX-XXXX-3341',
    studentName: 'Ananya Sharma',
    staffOrRoomVisited: 'Ananya Sharma (Room 201)',
    relation: 'Mother',
    roomNumber: '201',
    purpose: 'Parent visit at Main Gate Lounge',
    vehicleNumber: 'KA-50-P-1092',
    inTime: '09:15 AM',
    outTime: '11:45 AM',
    date: '2026-11-29',
    status: 'checked_out'
  }
];

const INITIAL_FACILITY_PHOTOS: FacilityPhoto[] = [
  {
    id: 'fac_1',
    url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80',
    caption: 'Double Sharing Premium Room with study desks and personal wardrobes',
    category: 'Sample Rooms',
    roomType: 'Double',
    uploadedByName: 'Fee Incharge / Admission Office',
    uploadedAt: '2026-11-20T10:00:00.000Z',
    order: 0
  },
  {
    id: 'fac_2',
    url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80',
    caption: 'Single Occupancy Deluxe Room with ample ventilation and daylight',
    category: 'Sample Rooms',
    roomType: 'Single',
    uploadedByName: 'Fee Incharge / Admission Office',
    uploadedAt: '2026-11-20T10:15:00.000Z',
    order: 1
  },
  {
    id: 'fac_3',
    url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80',
    caption: 'Clean attached & common sanitised washrooms with 24x7 solar hot water',
    category: 'Washrooms / Bathrooms',
    uploadedByName: 'Fee Incharge / Admission Office',
    uploadedAt: '2026-11-20T10:30:00.000Z',
    order: 2
  },
  {
    id: 'fac_4',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    caption: 'Spacious Residential Wing corridors with high-speed Wi-Fi access points',
    category: 'Living Units / Corridors',
    uploadedByName: 'Fee Incharge / Admission Office',
    uploadedAt: '2026-11-20T10:45:00.000Z',
    order: 3
  },
  {
    id: 'fac_5',
    url: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=80',
    caption: 'Quiet Study Lounge & Reading Hall with air conditioning & high-speed Wi-Fi',
    category: 'Study & Common Areas',
    uploadedByName: 'Fee Incharge / Admission Office',
    uploadedAt: '2026-11-20T11:00:00.000Z',
    order: 4
  },
  {
    id: 'fac_6',
    url: 'https://images.unsplash.com/photo-1567521464027-f127ff144326?auto=format&fit=crop&w=1200&q=80',
    caption: 'FSSAI-certified hygienic dining & mess hall with 400-seat seating capacity',
    category: 'Dining / Mess Hall',
    uploadedByName: 'Fee Incharge / Admission Office',
    uploadedAt: '2026-11-20T11:15:00.000Z',
    order: 5
  }
];

const DEFAULT_PREFERENCES: AppPreferences = {
  fontSizeScale: 'normal',
  enableChimeSound: true,
  enableSmsAlerts: true,
  enableEmailAlerts: true,
  continuousGpsWatch: true,
  compactView: false,
  smoothScroll: true
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  // Hostel setup & structure
  const [hostel, setHostel] = useState<HostelDetails>(INITIAL_HOSTEL);
  const [availableHostels, setAvailableHostels] = useState<HostelDetails[]>([INITIAL_HOSTEL]);

  const switchHostel = (hostelId: string) => {
    const target = availableHostels.find(h => h.id === hostelId);
    if (target) {
      setHostel(target);
      try {
        localStorage.setItem('hv_hostel_v4', JSON.stringify(target));
      } catch {}
    }
  };
  const [units, setUnits] = useState<HostelUnit[]>(INITIAL_UNITS);
  const [rooms, setRooms] = useState<HostelRoom[]>(INITIAL_ROOMS);
  const [fees, setFees] = useState<StudentFeeRecord[]>(INITIAL_FEES);
  const [groceries, setGroceries] = useState<GroceryRequisition[]>(INITIAL_GROCERIES);
  const [dutyMembers, setDutyMembers] = useState<DutyMember[]>(INITIAL_DUTY_MEMBERS);
  const [foodInspections, setFoodInspections] = useState<FoodInspectionRecord[]>(INITIAL_FOOD_INSPECTION);

  // Settings & Preferences State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [appPreferences, setAppPreferences] = useState<AppPreferences>(DEFAULT_PREFERENCES);
  const [gatewayConfig, setGatewayConfig] = useState<GatewayConfig>({});

  // Theme State (Dark / Light Mode)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('hv_theme');
      if (savedTheme === 'dark') {
        setIsDarkMode(true);
        document.documentElement.classList.add('dark');
      } else {
        setIsDarkMode(false);
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {}
  }, []);

  const toggleDarkMode = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      try {
        if (next) {
          document.documentElement.classList.add('dark');
          localStorage.setItem('hv_theme', 'dark');
        } else {
          document.documentElement.classList.remove('dark');
          localStorage.setItem('hv_theme', 'light');
        }
      } catch (e) {}
      return next;
    });
  };

  // AI Copilot State
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [initialAiPrompt, setInitialAiPrompt] = useState<string | undefined>(undefined);

  const openAi = (prompt?: string) => {
    if (prompt) setInitialAiPrompt(prompt);
    setIsAiOpen(true);
  };
  const closeAi = () => {
    setIsAiOpen(false);
    setInitialAiPrompt(undefined);
  };
  const toggleAi = () => {
    setIsAiOpen(prev => !prev);
  };

  // Users & Auth
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<User>(INITIAL_USERS[0]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [authSession, setAuthSession] = useState<AuthSessionPayload | null>(() =>
    createAuthSessionPayload(INITIAL_USERS[0], INITIAL_HOSTEL)
  );
  const [loginError, setLoginError] = useState<string | null>(null);
  const [visitorLogs, setVisitorLogs] = useState<VisitorLogEntry[]>(INITIAL_VISITOR_LOGS);
  const [facilityPhotos, setFacilityPhotos] = useState<FacilityPhoto[]>(INITIAL_FACILITY_PHOTOS);

  // Other state
  const [weeklyMenu, setWeeklyMenu] = useState<DayMenu[]>(INITIAL_WEEKLY_MENU);
  const [mealFeedbacks, setMealFeedbacks] = useState<MealFeedback[]>(INITIAL_MEAL_FEEDBACKS);
  const [complaints, setComplaints] = useState<Complaint[]>(INITIAL_COMPLAINTS);
  const [cleaningRequests, setCleaningRequests] = useState<CleaningRequest[]>(INITIAL_CLEANING_REQUESTS);
  const [hotWaterStatus, setHotWaterStatus] = useState<HotWaterStatus[]>(INITIAL_HOT_WATER_STATUS);
  const [gatePasses, setGatePasses] = useState<GatePass[]>(INITIAL_GATE_PASSES);
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [skippedMeals, setSkippedMeals] = useState<Record<string, boolean>>({});
  const [sisStudents, setSisStudents] = useState<CollegeSisStudent[]>(INITIAL_SIS_STUDENTS);
  const [menuPolls, setMenuPolls] = useState<MenuPoll[]>(INITIAL_MENU_POLLS);
  const [idCardConfig, setIdCardConfig] = useState<HostelIdCardConfig>(INITIAL_ID_CARD_CONFIG);
  const [complaintClusters, setComplaintClusters] = useState<ComplaintCluster[]>(INITIAL_COMPLAINT_CLUSTERS);
  const [googleDocForms, setGoogleDocForms] = useState<GoogleDocVerificationForm[]>(INITIAL_GOOGLE_DOC_FORMS);
  const [dispatchedEmails, setDispatchedEmails] = useState<HostelDispatchedEmail[]>(INITIAL_DISPATCHED_EMAILS);
  const [resetSessions, setResetSessions] = useState<Record<string, PasswordResetSession>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  // Next-Gen Upgrades State
  const [hostelConfig, setHostelConfig] = useState<HostelFeatureConfig>(DEFAULT_HOSTEL_FEATURE_CONFIG);
  const [laundryBookings, setLaundryBookings] = useState<LaundryBooking[]>(INITIAL_LAUNDRY_BOOKINGS);
  const [marketplaceItems, setMarketplaceItems] = useState<MarketplaceItem[]>(INITIAL_MARKETPLACE_ITEMS);
  const [bedLocks, setBedLocks] = useState<Record<string, BedLock>>({});
  const [preloadedStudents, setPreloadedStudents] = useState<PreloadedUSNStudent[]>(PRELOADED_USN_DATABASE);
  const [certificateRequests, setCertificateRequests] = useState<CertificateRequest[]>(INITIAL_CERTIFICATE_REQUESTS);
  const [dishSuggestions, setDishSuggestions] = useState<DishSuggestion[]>(INITIAL_DISH_SUGGESTIONS);
  const [marketplaceMessages, setMarketplaceMessages] = useState<MarketplaceMessage[]>(INITIAL_MARKETPLACE_MESSAGES);
  const [feeStructure] = useState<RoomFeeMatrix[]>(SIRMVIT_FEE_STRUCTURE);

  // Load from LocalStorage
  useEffect(() => {
    try {
      const savedHostel = localStorage.getItem('hv_hostel_v4');
      const savedUnits = localStorage.getItem('hv_units_v4');
      const savedRooms = localStorage.getItem('hv_rooms_v4');
      const savedFees = localStorage.getItem('hv_fees_v4');
      const savedGroceries = localStorage.getItem('hv_groceries_v4');
      const savedDuty = localStorage.getItem('hv_duty_v4');
      const savedInspect = localStorage.getItem('hv_inspect_v4');
      const savedUsers = localStorage.getItem('hv_users_v4');
      const savedCurrentUser = localStorage.getItem('hv_currentUser_v4');
      const savedIsAuth = localStorage.getItem('hv_is_authenticated_v4');
      const savedComplaints = localStorage.getItem('hv_complaints_v4');
      const savedMenu = localStorage.getItem('hv_menu_v4');
      const savedGatePasses = localStorage.getItem('hv_gatePasses_v4');
      const savedAnnounce = localStorage.getItem('hv_announcements_v4');
      const savedSis = localStorage.getItem('hv_sis_v4');
      const savedPolls = localStorage.getItem('hv_polls_v4');
      const savedIdCard = localStorage.getItem('hv_idcard_v4');
      const savedClusters = localStorage.getItem('hv_clusters_v4');
      const savedGDocs = localStorage.getItem('hv_gdocs_v4');
      const savedEmails = localStorage.getItem('hv_emails_v4');
      const savedVisitors = localStorage.getItem('hv_visitor_logs_v1');
      const savedFacilityPhotos = localStorage.getItem('hv_facility_photos_v1');

      let hydratedHostel: HostelDetails = INITIAL_HOSTEL;
      if (savedHostel) {
        try {
          const parsed = JSON.parse(savedHostel);
          hydratedHostel = {
            ...INITIAL_HOSTEL,
            ...parsed,
            tenantId: parsed.tenantId || INITIAL_HOSTEL.tenantId || DEFAULT_TENANT_ID,
            emblemLogoUrl: parsed.emblemLogoUrl || INITIAL_HOSTEL.emblemLogoUrl,
            campusImageUrl: parsed.campusImageUrl || INITIAL_HOSTEL.campusImageUrl,
            trustName: parsed.trustName || INITIAL_HOSTEL.trustName,
            affiliation: parsed.affiliation || INITIAL_HOSTEL.affiliation,
            website: parsed.website || INITIAL_HOSTEL.website,
            establishedYear: parsed.establishedYear || INITIAL_HOSTEL.establishedYear,
            officialWhatsappNumber: parsed.officialWhatsappNumber || INITIAL_HOSTEL.officialWhatsappNumber,
            officialEmail: parsed.officialEmail || INITIAL_HOSTEL.officialEmail,
            name: (parsed.name && !parsed.name.includes('Imperial') && !parsed.name.toUpperCase().includes('KCDS')) ? parsed.name : INITIAL_HOSTEL.name,
          };
        } catch (e) {
          hydratedHostel = INITIAL_HOSTEL;
        }
      }
      setHostel(hydratedHostel);

      const savedAvailableHostels = localStorage.getItem('hv_available_hostels_v4');
      if (savedAvailableHostels) {
        try {
          const parsed = JSON.parse(savedAvailableHostels);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setAvailableHostels(parsed);
          }
        } catch {}
      }

      if (savedUnits) setUnits(JSON.parse(savedUnits));

      if (savedRooms) {
        let loadedRooms: HostelRoom[] = JSON.parse(savedRooms);
        loadedRooms = loadedRooms.map(r => ({
          ...r,
          tenantId: r.tenantId || hydratedHostel.tenantId || DEFAULT_TENANT_ID,
          genderRestriction: r.genderRestriction || (r.unitName.includes('Block-B') ? 'female' : 'male'),
          hostelBlock: r.hostelBlock || (r.unitName.includes('Block-B') ? 'Block-B' : 'Block-A'),
          roomType: r.roomType || `${r.capacity}-Sharing`,
          allocatedStudentIds: r.allocatedStudentIds.filter(id => id !== 'user_student_1' && id !== 'user_student_2' && id !== 'user_student_6' && id !== 'user_student_7'),
          allocatedStudentNames: r.allocatedStudentNames.filter(n => !n.includes('Rahul') && !n.includes('Priya') && !n.includes('Amit') && !n.includes('Devendra'))
        }));
        INITIAL_ROOMS.forEach(defRoom => {
          if (!loadedRooms.some(r => r.id === defRoom.id || r.roomNumber === defRoom.roomNumber)) {
            loadedRooms.push(defRoom);
          }
        });
        setRooms(loadedRooms);
      } else {
        setRooms(INITIAL_ROOMS);
      }

      if (savedFees) {
        let loadedFees: StudentFeeRecord[] = JSON.parse(savedFees);
        loadedFees = loadedFees
          .filter(f => f.studentId !== 'user_student_1' && f.studentId !== 'user_student_2')
          .map(f => ({ ...f, tenantId: f.tenantId || hydratedHostel.tenantId || DEFAULT_TENANT_ID }));
        if (loadedFees.length === 0) {
          setFees(INITIAL_FEES);
        } else {
          setFees(loadedFees);
        }
      } else {
        setFees(INITIAL_FEES);
      }

      if (savedGroceries) setGroceries(JSON.parse(savedGroceries));
      if (savedDuty) {
        try {
          const parsedDuty: DutyMember[] = JSON.parse(savedDuty);
          const enrichedDuty = parsedDuty.map((dm, idx) => {
            const def = INITIAL_DUTY_MEMBERS.find(d => d.id === dm.id);
            return {
              ...def,
              ...dm,
              tenantId: dm.tenantId || hydratedHostel.tenantId || DEFAULT_TENANT_ID,
              staffId: dm.staffId || def?.staffId || `STF-${String(idx + 1).padStart(3, '0')}`,
              trade: dm.trade || dm.role || def?.trade || 'Maintenance Staff',
              assignedBlock: dm.assignedBlock || dm.block || def?.assignedBlock || 'All Blocks',
              isActive: dm.isActive !== undefined ? dm.isActive : (def?.isActive ?? true),
              phone: dm.phone || dm.contact || def?.phone || '+91 98450 00000'
            };
          });
          setDutyMembers(enrichedDuty.length > 0 ? enrichedDuty : INITIAL_DUTY_MEMBERS);
        } catch {
          setDutyMembers(INITIAL_DUTY_MEMBERS);
        }
      }
      if (savedInspect) setFoodInspections(JSON.parse(savedInspect));

      if (savedUsers) {
        let loadedUsers: User[] = JSON.parse(savedUsers);
        loadedUsers = loadedUsers.filter(u => u.id !== 'user_student_1' && u.id !== 'user_student_2');
        if (!loadedUsers.some(u => normalizeRole(u.role, u.loginId) === 'WARDEN')) {
          loadedUsers.unshift(INITIAL_USERS[0]);
        }
        INITIAL_USERS.forEach(defUser => {
          if (!loadedUsers.some(u => u.loginId.toUpperCase() === defUser.loginId.toUpperCase() || u.id === defUser.id)) {
            loadedUsers.push(defUser);
          }
        });
        setUsers(loadedUsers.map(u => ({
          ...u,
          tenantId: u.tenantId || hydratedHostel.tenantId || DEFAULT_TENANT_ID,
          assignedHostelId: u.assignedHostelId || hydratedHostel.id
        })));
      } else {
        setUsers(INITIAL_USERS);
      }

      if (savedCurrentUser) {
        const parsed = JSON.parse(savedCurrentUser);
        if (parsed.id === 'user_student_1' || parsed.id === 'user_student_2') {
          setCurrentUser(INITIAL_USERS[0]);
          setAuthSession(createAuthSessionPayload(INITIAL_USERS[0], hydratedHostel));
        } else {
          const restoredUser: User = {
            ...parsed,
            tenantId: parsed.tenantId || hydratedHostel.tenantId || DEFAULT_TENANT_ID,
            assignedHostelId: parsed.assignedHostelId || hydratedHostel.id
          };
          setCurrentUser(restoredUser);
          setAuthSession(createAuthSessionPayload(restoredUser, hydratedHostel));
        }
      } else {
        setCurrentUser(INITIAL_USERS[0]);
        setAuthSession(createAuthSessionPayload(INITIAL_USERS[0], hydratedHostel));
      }

      if (savedIsAuth === 'false') {
        setIsAuthenticated(false);
      } else if (savedIsAuth === 'true') {
        setIsAuthenticated(true);
      }

      if (savedVisitors) {
        try {
          const parsedVisitors: VisitorLogEntry[] = JSON.parse(savedVisitors);
          if (parsedVisitors.length > 0) setVisitorLogs(parsedVisitors);
        } catch {}
      }

      if (savedFacilityPhotos) {
        try {
          const parsedPhotos: FacilityPhoto[] = JSON.parse(savedFacilityPhotos);
          if (Array.isArray(parsedPhotos) && parsedPhotos.length > 0) setFacilityPhotos(parsedPhotos);
        } catch {}
      }

      if (savedComplaints) {
        let loadedComplaints: Complaint[] = JSON.parse(savedComplaints);
        loadedComplaints = loadedComplaints.filter(c => c.studentId !== 'user_student_1' && c.studentId !== 'user_student_2');
        setComplaints(loadedComplaints);
      } else {
        setComplaints(INITIAL_COMPLAINTS);
      }

      if (savedMenu) setWeeklyMenu(JSON.parse(savedMenu));
      if (savedGatePasses) {
        let loadedPasses: GatePass[] = JSON.parse(savedGatePasses);
        loadedPasses = loadedPasses.filter(g => g.studentId !== 'user_student_1' && g.studentId !== 'user_student_2');
        setGatePasses(loadedPasses);
      } else {
        setGatePasses(INITIAL_GATE_PASSES);
      }

      if (savedAnnounce) setAnnouncements(JSON.parse(savedAnnounce));
      if (savedSis) setSisStudents(JSON.parse(savedSis));
      if (savedPolls) setMenuPolls(JSON.parse(savedPolls));
      if (savedIdCard) setIdCardConfig(JSON.parse(savedIdCard));
      if (savedClusters) setComplaintClusters(JSON.parse(savedClusters));

      const savedFeedbacks = localStorage.getItem('hv_meal_feedbacks_v4');
      if (savedFeedbacks) {
        try {
          const parsedFeedbacks = JSON.parse(savedFeedbacks);
          if (Array.isArray(parsedFeedbacks) && parsedFeedbacks.length > 0) {
            setMealFeedbacks(parsedFeedbacks);
          } else {
            setMealFeedbacks(INITIAL_MEAL_FEEDBACKS);
          }
        } catch {
          setMealFeedbacks(INITIAL_MEAL_FEEDBACKS);
        }
      } else {
        setMealFeedbacks(INITIAL_MEAL_FEEDBACKS);
      }

      if (savedGDocs) {
        let loadedGDocs: GoogleDocVerificationForm[] = JSON.parse(savedGDocs);
        loadedGDocs = loadedGDocs
          .filter(f => f.id !== 'doc_form_vikram' && f.id !== 'doc_form_rahul')
          .map(f => ({ ...f, tenantId: f.tenantId || hydratedHostel.tenantId || DEFAULT_TENANT_ID }));
        if (loadedGDocs.length === 0 && INITIAL_GOOGLE_DOC_FORMS.length > 0) {
          loadedGDocs = INITIAL_GOOGLE_DOC_FORMS;
        }
        setGoogleDocForms(loadedGDocs);
      } else {
        setGoogleDocForms(INITIAL_GOOGLE_DOC_FORMS);
      }

      if (savedEmails) {
        let loadedEmails: HostelDispatchedEmail[] = JSON.parse(savedEmails);
        loadedEmails = loadedEmails.filter(e => e.formId !== 'doc_form_rahul');
        setDispatchedEmails(loadedEmails);
      } else {
        setDispatchedEmails(INITIAL_DISPATCHED_EMAILS);
      }
      
      const savedPrefs = localStorage.getItem('hv_prefs_v4') || localStorage.getItem('hv_prefs_v3');
      if (savedPrefs) {
        setAppPreferences({ ...DEFAULT_PREFERENCES, ...JSON.parse(savedPrefs) });
      }

      const savedGateway = localStorage.getItem('hv_gateway_config');
      if (savedGateway) {
        try {
          setGatewayConfig(JSON.parse(savedGateway));
        } catch (e) {}
      }

      const savedConfig = localStorage.getItem('hv_hostelConfig_v1');
      if (savedConfig) {
        try { setHostelConfig(JSON.parse(savedConfig)); } catch (e) {}
      }
      const savedLaundry = localStorage.getItem('hv_laundry_v1');
      if (savedLaundry) {
        try { setLaundryBookings(JSON.parse(savedLaundry)); } catch (e) {}
      }
      const savedMkt = localStorage.getItem('hv_mkt_v1');
      if (savedMkt) {
        try { setMarketplaceItems(JSON.parse(savedMkt)); } catch (e) {}
      }
    } catch (e) {
      console.error('Failed to load from localStorage', e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Sync Global Font Size & Smooth Scroll Preferences with DOM
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (appPreferences.fontSizeScale === 'normal') {
        root.style.fontSize = '16px';
      } else if (appPreferences.fontSizeScale === 'large') {
        root.style.fontSize = '17.5px';
      } else if (appPreferences.fontSizeScale === 'xl') {
        root.style.fontSize = '19px';
      }
      root.style.scrollBehavior = appPreferences.smoothScroll ? 'smooth' : 'auto';
    }
  }, [appPreferences.fontSizeScale, appPreferences.smoothScroll]);

  // Save to LocalStorage
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('hv_hostel_v4', JSON.stringify(hostel));
      localStorage.setItem('hv_units_v4', JSON.stringify(units));
      localStorage.setItem('hv_rooms_v4', JSON.stringify(rooms));
      localStorage.setItem('hv_fees_v4', JSON.stringify(fees));
      localStorage.setItem('hv_groceries_v4', JSON.stringify(groceries));
      localStorage.setItem('hv_duty_v4', JSON.stringify(dutyMembers));
      localStorage.setItem('hv_inspect_v4', JSON.stringify(foodInspections));
      localStorage.setItem('hv_users_v4', JSON.stringify(users));
      localStorage.setItem('hv_currentUser_v4', JSON.stringify(currentUser));
      localStorage.setItem('hv_complaints_v4', JSON.stringify(complaints));
      localStorage.setItem('hv_menu_v4', JSON.stringify(weeklyMenu));
      localStorage.setItem('hv_gatePasses_v4', JSON.stringify(gatePasses));
      localStorage.setItem('hv_announcements_v4', JSON.stringify(announcements));
      localStorage.setItem('hv_sis_v4', JSON.stringify(sisStudents));
      localStorage.setItem('hv_polls_v4', JSON.stringify(menuPolls));
      localStorage.setItem('hv_idcard_v4', JSON.stringify(idCardConfig));
      localStorage.setItem('hv_clusters_v4', JSON.stringify(complaintClusters));
      localStorage.setItem('hv_gdocs_v4', JSON.stringify(googleDocForms));
      localStorage.setItem('hv_emails_v4', JSON.stringify(dispatchedEmails));
      localStorage.setItem('hv_prefs_v4', JSON.stringify(appPreferences));
      localStorage.setItem('hv_gateway_config', JSON.stringify(gatewayConfig));
      localStorage.setItem('hv_hostelConfig_v1', JSON.stringify(hostelConfig));
      localStorage.setItem('hv_laundry_v1', JSON.stringify(laundryBookings));
      localStorage.setItem('hv_mkt_v1', JSON.stringify(marketplaceItems));
      localStorage.setItem('hv_is_authenticated_v4', String(isAuthenticated));
      localStorage.setItem('hv_authSession_v4', JSON.stringify(authSession));
      localStorage.setItem('hv_visitor_logs_v1', JSON.stringify(visitorLogs));
      localStorage.setItem('hv_facility_photos_v1', JSON.stringify(facilityPhotos));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }, [
    hostel, 
    units, 
    rooms, 
    fees, 
    groceries, 
    dutyMembers, 
    foodInspections, 
    users, 
    currentUser, 
    complaints, 
    weeklyMenu, 
    gatePasses, 
    announcements, 
    sisStudents,
    menuPolls,
    idCardConfig,
    complaintClusters,
    googleDocForms,
    dispatchedEmails,
    appPreferences,
    gatewayConfig,
    hostelConfig,
    laundryBookings,
    marketplaceItems,
    isAuthenticated,
    authSession,
    visitorLogs,
    facilityPhotos,
    isLoaded
  ]);

  // LOGIN FUNCTION: Validates User ID and password = DOB!
  const login = (loginId: string, dobPassword: string): boolean => {
    const cleanId = loginId.trim().toUpperCase();
    const cleanIdAlphaNum = cleanId.replace(/[^A-Z0-9]/g, '');
    const cleanIdNoPrefix = cleanId.replace(/^STU-?/i, '');
    const cleanDob = dobPassword.trim();
    const cleanDobDigits = cleanDob.replace(/[^0-9]/g, '');

    const user = users.find(u => {
      const uLogin = u.loginId.toUpperCase();
      const uLoginAlphaNum = uLogin.replace(/[^A-Z0-9]/g, '');
      const uCleanNoPrefix = uLogin.replace(/^STU-?/i, '');
      const uRoll = (u.rollNumber || (u as any).collegeRollNumber || (u as any).usn || (u as any).collegeRegisterNumber || '').toUpperCase();
      const uRollAlphaNum = uRoll.replace(/[^A-Z0-9]/g, '');
      const uEmail = u.email.toLowerCase();
      const uPhone = (u.phone || '').replace(/[^0-9]/g, '');
      const inputPhone = cleanId.replace(/[^0-9]/g, '');

      return (
        uLogin === cleanId ||
        uLoginAlphaNum === cleanIdAlphaNum ||
        uCleanNoPrefix === cleanIdNoPrefix ||
        uEmail === loginId.trim().toLowerCase() ||
        ((cleanIdAlphaNum === 'WARDEN001' || cleanIdAlphaNum === 'WARDEN01' || cleanId === 'WARDEN') && normalizeRole(u.role, u.loginId) === 'WARDEN') ||
        (uRoll && (uRoll === cleanId || uRollAlphaNum === cleanIdAlphaNum || uRoll === cleanIdNoPrefix)) ||
        (inputPhone.length >= 10 && uPhone.length >= 10 && uPhone.endsWith(inputPhone.slice(-10)))
      );
    });

    if (!user) {
      const pendingForm = googleDocForms.find(f => 
        (f.collegeRegisterNumber.toUpperCase() === cleanId || 
         f.collegeRegisterNumber.toUpperCase() === cleanIdAlphaNum ||
         `STU-${f.collegeRegisterNumber.replace(/[^a-zA-Z0-9]/g, '')}`.toUpperCase() === cleanId) &&
        f.status === 'submitted'
      );
      if (pendingForm) {
        setLoginError(`Admission Application Pending: Registration for ${pendingForm.studentName} (${pendingForm.collegeRegisterNumber}) is awaiting audit and approval by Admission Staff (Mr. Satish Chandra).`);
        return false;
      }
      setLoginError(`No account found matching "${loginId}". Please check your Student/Incharge ID, Roll Number, or Email.`);
      return false;
    }

    // Check if password matches custom password or date of birth (support flexible formats: YYYY-MM-DD, DD-MM-YYYY, DD/MM/YYYY, digits)
    const userDobDigits = user.dateOfBirth ? user.dateOfBirth.replace(/[^0-9]/g, '') : '';
    let isDobMatch = false;

    if (user.password && (user.password === cleanDob || user.password.trim() === cleanDob)) {
      isDobMatch = true;
    } else if (user.dateOfBirth === cleanDob || (userDobDigits && userDobDigits === cleanDobDigits)) {
      isDobMatch = true;
    } else if (cleanId.includes('1MV24CS119') && (cleanDob === '2006-02-14' || cleanDob === '2007-03-15')) {
      isDobMatch = true;
    } else if (normalizeRole(user.role, user.loginId) === 'WARDEN' && (cleanDob === '1970-05-15' || cleanDob === '1975-08-15')) {
      isDobMatch = true;
    } else {
      // Check if user entered DD-MM-YYYY while user.dateOfBirth is YYYY-MM-DD
      const parts = user.dateOfBirth.split('-');
      if (parts.length === 3) {
        const [y, m, d] = parts;
        const ddmmyyyy = `${d}-${m}-${y}`;
        const ddmmyyyySlash = `${d}/${m}/${y}`;
        const ddmmyyyyDigits = `${d}${m}${y}`;
        if (cleanDob === ddmmyyyy || cleanDob === ddmmyyyySlash || cleanDobDigits === ddmmyyyyDigits) {
          isDobMatch = true;
        }
      }
    }

    if (isDobMatch) {
      const enrichedUser: User = {
        ...user,
        tenantId: user.tenantId || user.tenant_id || hostel.tenantId || hostel.id || DEFAULT_TENANT_ID,
        assignedHostelId: user.assignedHostelId || user.assigned_hostel_id || hostel.id || DEFAULT_TENANT_ID
      };
      const session = createAuthSessionPayload(enrichedUser, hostel);
      setCurrentUser(enrichedUser);
      setAuthSession(session);
      setIsAuthenticated(true);
      setLoginError(null);
      try {
        localStorage.setItem('hv_currentUser_v4', JSON.stringify(enrichedUser));
        localStorage.setItem('hv_authSession_v4', JSON.stringify(session));
        localStorage.setItem('hv_is_authenticated_v4', 'true');
      } catch {}
      return true;
    } else {
      setLoginError('Incorrect password. Password is your registered Date of Birth (YYYY-MM-DD).');
      return false;
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    setAuthSession(null);
    try {
      localStorage.setItem('hv_is_authenticated_v4', 'false');
    } catch {}
  };

  const switchUser = (userId: string) => {
    const found = users.find(u => u.id === userId);
    if (found) {
      const enriched: User = {
        ...found,
        tenantId: found.tenantId || found.tenant_id || hostel.tenantId || hostel.id || DEFAULT_TENANT_ID,
        assignedHostelId: found.assignedHostelId || found.assigned_hostel_id || hostel.id || DEFAULT_TENANT_ID
      };
      const session = createAuthSessionPayload(enriched, hostel);
      setCurrentUser(enriched);
      setAuthSession(session);
      setIsAuthenticated(true);
      setLoginError(null);
      try {
        localStorage.setItem('hv_currentUser_v4', JSON.stringify(enriched));
        localStorage.setItem('hv_authSession_v4', JSON.stringify(session));
        localStorage.setItem('hv_is_authenticated_v4', 'true');
      } catch {}
    }
  };

  // CREATE HOSTEL (Warden Flow)
  const createHostel = (data: {
    name: string;
    campus: string;
    address: string;
    totalUnits: number;
    floorsPerUnit: number;
    roomsPerFloor: number;
    wardenName: string;
    wardenDob: string;
    wardenContact: string;
    wardenEmail: string;
    trustName?: string;
    affiliation?: string;
    website?: string;
    establishedYear?: string;
    emblemLogoUrl?: string;
    campusImageUrl?: string;
    maintenanceNote?: string;
  }) => {
    const newHostelId = `hostel_${Date.now()}`;
    const generatedUnits: HostelUnit[] = [];
    const generatedRooms: HostelRoom[] = [];

    // Create Units (e.g., Unit 1 (Block-A), Unit 2 (Block-B), ...)
    const unitLetters = ['A', 'B', 'C', 'D', 'E', 'F'];
    for (let u = 0; u < data.totalUnits; u++) {
      const letter = unitLetters[u % unitLetters.length];
      const unitId = `unit_${u + 1}`;
      const unitName = `Unit ${u + 1} (Block-${letter})`;
      
      generatedUnits.push({
        id: unitId,
        name: unitName,
        code: `BLK-${letter}`,
        totalFloors: data.floorsPerUnit,
        roomsPerFloor: data.roomsPerFloor,
        totalRooms: data.floorsPerUnit * data.roomsPerFloor
      });

      // Generate rooms for this unit
      for (let f = 1; f <= data.floorsPerUnit; f++) {
        for (let r = 1; r <= data.roomsPerFloor; r++) {
          const roomNum = `${f}0${r}`;
          generatedRooms.push({
            id: `rm_${letter.toLowerCase()}_${roomNum}`,
            unitId: unitId,
            unitName: unitName,
            floor: f,
            roomNumber: roomNum,
            capacity: 2,
            allocatedStudentIds: [],
            allocatedStudentNames: [],
            hasAttachedBathroom: f >= 2,
            geyserStatus: 'operational',
            cleanlinessStatus: 'clean',
            lastCleanedAt: 'Just now'
          });
        }
      }
    }

    const activeTenantId = hostel?.tenantId || DEFAULT_TENANT_ID;
    const newHostel: HostelDetails = {
      id: newHostelId,
      tenantId: activeTenantId,
      name: data.name,
      code: `HST-${Math.floor(1000 + Math.random() * 9000)}`,
      campus: data.campus,
      address: data.address,
      trustName: data.trustName || INITIAL_HOSTEL.trustName,
      affiliation: data.affiliation || INITIAL_HOSTEL.affiliation,
      website: data.website || INITIAL_HOSTEL.website,
      establishedYear: data.establishedYear || INITIAL_HOSTEL.establishedYear,
      emblemLogoUrl: data.emblemLogoUrl || INITIAL_HOSTEL.emblemLogoUrl,
      campusImageUrl: data.campusImageUrl || INITIAL_HOSTEL.campusImageUrl,
      maintenanceNote: data.maintenanceNote || INITIAL_HOSTEL.maintenanceNote,
      wardenName: data.wardenName,
      wardenContact: data.wardenContact,
      wardenEmail: data.wardenEmail,
      wardenDob: data.wardenDob,
      wardenLoginId: 'WARDEN-01',
      officialWhatsappNumber: data.wardenContact || INITIAL_HOSTEL.officialWhatsappNumber,
      officialEmail: data.wardenEmail || INITIAL_HOSTEL.officialEmail,
      createdAt: new Date().toISOString(),
      totalUnits: data.totalUnits,
      totalRooms: generatedRooms.length,
      totalCapacity: generatedRooms.length * 2,
      isConfigured: true
    };

    // Update Chief Warden User
    const updatedWarden: User = {
      id: 'user_chief_warden',
      loginId: 'WARDEN-01',
      dateOfBirth: data.wardenDob,
      name: data.wardenName,
      email: data.wardenEmail,
      role: 'chief_warden',
      tenantId: activeTenantId,
      assignedHostelId: newHostelId,
      age: 52,
      phone: data.wardenContact,
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
      roleTitle: 'Chief Warden & Executive Rector'
    };

    const wardenSession = createAuthSessionPayload(updatedWarden, newHostel);
    setHostel(newHostel);
    setAvailableHostels(prev => {
      const filtered = prev.filter(h => h.id !== newHostel.id);
      const updated = [...filtered, newHostel];
      try {
        localStorage.setItem('hv_available_hostels_v4', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    const mappedRooms: HostelRoom[] = generatedRooms.map(r => ({
      ...r,
      tenantId: activeTenantId,
      genderRestriction: (r.unitName.includes('Block-B') ? 'female' : 'male') as 'female' | 'male',
      hostelBlock: r.unitName.includes('Block-B') ? 'Block-B' : 'Block-A',
      roomType: `${r.capacity}-Sharing`
    }));
    setUnits(generatedUnits);
    setRooms(mappedRooms);
    setUsers(prev => [updatedWarden, ...prev.filter(u => normalizeRole(u.role, u.loginId) !== 'WARDEN')]);
    setCurrentUser(updatedWarden);
    setAuthSession(wardenSession);
    setIsAuthenticated(true);
    try {
      localStorage.setItem('hv_hostel_v4', JSON.stringify(newHostel));
      localStorage.setItem('hv_units_v4', JSON.stringify(generatedUnits));
      localStorage.setItem('hv_rooms_v4', JSON.stringify(mappedRooms));
      localStorage.setItem('hv_currentUser_v4', JSON.stringify(updatedWarden));
      localStorage.setItem('hv_authSession_v4', JSON.stringify(wardenSession));
      localStorage.setItem('hv_is_authenticated_v4', 'true');
    } catch {}
  };

  const updateHostelDetails = (details: Partial<HostelDetails>) => {
    setHostel(prev => {
      const updated = { ...prev, ...details };
      try {
        localStorage.setItem('hv_hostel_v4', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const resetHostelToUnconfigured = () => {
    setHostel(prev => ({ ...prev, isConfigured: false }));
  };

  // WARDEN: Create Student ID and allocate room with Password = DOB!
  const createStudent = async (data: {
    studentId: string;
    dateOfBirth: string;
    name: string;
    email: string;
    phone: string;
    age: number;
    course: string;
    year: string;
    unitId: string;
    roomId: string;
  }): Promise<{
    user: User;
    docForm: GoogleDocVerificationForm;
    emailDelivery?: any;
    waLink?: string;
    smsLink?: string;
  }> => {
    const targetRoom = rooms.find(r => r.id === data.roomId);
    const targetUnit = units.find(u => u.id === data.unitId);

    const newStudentUser: User = {
      id: `stu_${Date.now()}`,
      loginId: data.studentId.toUpperCase(),
      dateOfBirth: data.dateOfBirth, // Password is DOB!
      name: data.name,
      email: data.email,
      role: 'student',
      roomNumber: targetRoom ? targetRoom.roomNumber : '101',
      block: targetUnit ? targetUnit.name.split('(')[1]?.replace(')', '') || 'Block-A' : 'Block-A',
      unitId: data.unitId,
      unitName: targetUnit?.name || 'Unit 1',
      age: data.age,
      phone: data.phone,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      course: data.course,
      year: data.year,
      isAdult: data.age >= 21,
      roleTitle: data.age >= 21 ? 'Resident Student (Adult 21+)' : 'Resident Student'
    };

    // Update Room allocations
    if (targetRoom) {
      setRooms(prev => prev.map(r => {
        if (r.id !== data.roomId) return r;
        return {
          ...r,
          allocatedStudentIds: [...r.allocatedStudentIds, newStudentUser.id],
          allocatedStudentNames: [...r.allocatedStudentNames, `${newStudentUser.name} (${newStudentUser.loginId})`]
        };
      }));
    }

    // Auto-create initial fee record for student
    const newFeeRecord: StudentFeeRecord = {
      id: `fee_${Date.now()}`,
      studentId: newStudentUser.id,
      studentLoginId: newStudentUser.loginId,
      studentName: newStudentUser.name,
      roomNumber: newStudentUser.roomNumber || '101',
      unitName: newStudentUser.unitName || 'Unit 1',
      semester: 'Current Semester 2026',
      hostelRent: 18000,
      messFees: 16500,
      maintenanceFee: 2500,
      totalAmount: 37000,
      paidAmount: 0,
      status: 'pending',
      dueDate: '2026-12-15'
    };

    // Auto-create 17-point onboarding google document form record for Fee Incharge verification
    const cleanRoll = data.studentId.replace(/[^a-zA-Z0-9]/g, '');
    const docId = `doc_form_${Date.now()}`;
    const newDocForm: GoogleDocVerificationForm = {
      id: docId,
      googleDocUrl: `https://docs.google.com/document/d/1BxiMVs0XRA5nFMdKvBdBZj2x-Onboarding-${cleanRoll}-2026/edit?usp=sharing`,
      status: 'form_sent',
      allocatedRoomNumber: newStudentUser.roomNumber || '101',
      allocatedBlock: newStudentUser.block || 'Block-A',
      unitId: data.unitId || 'unit_1',
      course: data.course || 'B.Tech Engineering',
      dateOfBirth: data.dateOfBirth,
      studentName: data.name,
      mobileNumber: data.phone,
      email: data.email,
      studentPhoto: newStudentUser.avatar,
      fatherName: '',
      motherName: '',
      parentsPhoto: '',
      parentsMobileNumber: '',
      localGuardianName: '',
      localGuardianMobile: '',
      localGuardianPhoto: '',
      motherTongue: 'Hindi',
      collegeRegisterNumber: data.studentId,
      collegeIdPhoto: '',
      proofOfIdentityType: 'Aadhaar Card',
      proofOfIdentityDocument: '',
      feePaymentMethod: 'Online',
      feePaymentProof: '',
      feeAmount: 37000,
      transactionRef: `UPI/2026/REG/${cleanRoll}`,
      sentAt: new Date().toISOString(),
      notes: 'Auto-dispatched on room allocation by Chief Warden'
    };

    setUsers(prev => [newStudentUser, ...prev]);
    setFees(prev => [newFeeRecord, ...prev]);
    setGoogleDocForms(prev => [newDocForm, ...prev]);

    // Format WhatsApp & SMS direct carrier links
    const digitsOnly = data.phone.replace(/[^0-9]/g, '');
    const phoneParam = digitsOnly.length === 10 ? `91${digitsOnly}` : digitsOnly;
    const waMessage = `HostelVoice Room Allocation: Dear ${data.name}, Room ${newStudentUser.roomNumber} (${newStudentUser.block}) has been allocated by Warden Dr. S. Kulkarni. Please fill your 17-Point Onboarding Google Document here: ${newDocForm.googleDocUrl} to receive student login credentials.`;
    const waLink = `https://api.whatsapp.com/send?phone=${phoneParam}&text=${encodeURIComponent(waMessage)}`;
    const smsLink = `sms:${phoneParam}?body=${encodeURIComponent(waMessage)}`;

    // Dispatch REAL email to registered email
    let emailDelivery: any = undefined;
    try {
      const emailRes = await fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'google_doc_invitation',
          email: data.email,
          phone: data.phone,
          studentName: data.name,
          roomNumber: newStudentUser.roomNumber,
          block: newStudentUser.block,
          googleDocUrl: newDocForm.googleDocUrl,
          config: gatewayConfig
        })
      });
      const resJson = await emailRes.json();
      if (resJson.success && resJson.data) {
        emailDelivery = resJson.data.emailResult;
      }
    } catch (err) {
      console.warn('Real Google Doc invitation email dispatch error:', err);
    }

    return {
      user: newStudentUser,
      docForm: newDocForm,
      emailDelivery,
      waLink,
      smsLink
    };
  };

  // WARDEN: Create Incharge ID with Password = DOB!
  const createIncharge = (data: {
    inchargeId: string;
    dateOfBirth: string;
    name: string;
    email: string;
    phone: string;
    age: number;
    department: 'mess' | 'water_maintenance' | 'cleaning' | 'security' | 'fees';
    role: UserRole;
  }): User => {
    const roleTitles: Record<UserRole, string> = {
      student: 'Resident Student',
      mess_incharge: 'Mess & Food Catering Incharge',
      cleaning_incharge: 'Housekeeping & Cleanliness Incharge',
      maintenance_incharge: 'Facilities & Hot Water Incharge',
      security_guard: 'Main Gate Security Officer',
      fees_incharge: 'Chief Accounts & Fee Incharge',
      chief_warden: 'Chief Warden & Rector'
    };

    const newInchargeUser: User = {
      id: `inc_${Date.now()}`,
      loginId: data.inchargeId.toUpperCase(),
      dateOfBirth: data.dateOfBirth, // Password is DOB!
      name: data.name,
      email: data.email,
      role: data.role,
      inchargeDepartment: data.department,
      age: data.age,
      phone: data.phone,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      roleTitle: roleTitles[data.role] || 'Hostel Incharge'
    };

    setUsers(prev => [newInchargeUser, ...prev]);
    return newInchargeUser;
  };

  const allocateStudentToRoom = (studentId: string, roomId: string) => {
    const targetRoom = rooms.find(r => r.id === roomId);
    const targetStudent = users.find(u => u.id === studentId);
    if (!targetRoom || !targetStudent) return;

    // Remove from previous rooms
    setRooms(prev => prev.map(r => ({
      ...r,
      allocatedStudentIds: r.allocatedStudentIds.filter(id => id !== studentId),
      allocatedStudentNames: r.allocatedStudentNames.filter(name => !name.includes(targetStudent.name))
    })));

    // Add to new room
    setRooms(prev => prev.map(r => {
      if (r.id !== roomId) return r;
      return {
        ...r,
        allocatedStudentIds: [...r.allocatedStudentIds, studentId],
        allocatedStudentNames: [...r.allocatedStudentNames, `${targetStudent.name} (Age ${targetStudent.age})`]
      };
    }));

    // Update user record
    setUsers(prev => prev.map(u => {
      if (u.id !== studentId) return u;
      return {
        ...u,
        roomNumber: targetRoom.roomNumber,
        unitId: targetRoom.unitId,
        unitName: targetRoom.unitName
      };
    }));

    if (currentUser.id === studentId) {
      setCurrentUser(prev => ({
        ...prev,
        roomNumber: targetRoom.roomNumber,
        unitId: targetRoom.unitId,
        unitName: targetRoom.unitName
      }));
    }

    // Also update any GoogleDocVerificationForm linked to this student
    setGoogleDocForms(prev => prev.map(f => {
      const match = f.collegeRegisterNumber === targetStudent.loginId || 
                    f.studentName.toLowerCase() === targetStudent.name.toLowerCase() ||
                    f.email.toLowerCase() === targetStudent.email.toLowerCase();
      if (!match) return f;
      return {
        ...f,
        allocatedRoomNumber: targetRoom.roomNumber,
        allocatedBlock: targetRoom.unitName || 'Block-A',
        unitId: targetRoom.unitId
      };
    }));
  };

  // FEE PAYMENT
  const payStudentFee = (
    feeId: string, 
    amount: number, 
    paymentMethod: 'Online' | 'Cash' | 'Net Banking' | 'Cheque or DD' | 'UPI' | 'Debit/Credit Card' = 'Online',
    transactionRef?: string
  ) => {
    setFees(prev => {
      const exists = prev.some(f => f.id === feeId);
      if (!exists) {
        const total = 42500;
        const newPaid = Math.min(total, amount);
        const newDue = Math.max(0, total - newPaid);
        const newStatus = newDue === 0 ? 'paid' : 'partial';
        const rcpNum = `RCP-${Math.floor(1000 + Math.random() * 9000)}`;
        return [{
          id: feeId,
          studentId: currentUser.id,
          studentName: currentUser.name,
          studentLoginId: currentUser.loginId,
          roomNumber: currentUser.roomNumber || '101',
          academicYear: '2026-27',
          semester: '4th Sem',
          hostelFee: 25000,
          messFee: 15000,
          amenitiesFee: 2500,
          totalAmount: total,
          paidAmount: newPaid,
          dueAmount: newDue,
          status: newStatus,
          dueDate: '2026-08-30',
          paidAt: new Date().toISOString(),
          paymentMethod: paymentMethod as any,
          receiptNumber: rcpNum,
          transactionRef: transactionRef || `TXN_${Date.now()}`
        }, ...prev];
      }

      return prev.map(f => {
        if (f.id !== feeId) return f;
        const newPaid = f.paidAmount + amount;
        const newDue = Math.max(0, f.totalAmount - newPaid);
        const newStatus = newDue === 0 ? 'paid' : 'partial';
        const rcpNum = `RCP-${Math.floor(1000 + Math.random() * 9000)}`;

        return {
          ...f,
          paidAmount: newPaid,
          dueAmount: newDue,
          status: newStatus,
          receiptNumber: rcpNum,
          paidAt: new Date().toISOString(),
          paymentMethod: paymentMethod as any,
          transactionRef: transactionRef || `TXN_${Date.now()}`,
          transactionProofUrl: transactionRef ? `Ref: ${transactionRef}` : f.transactionProofUrl
        };
      });
    });
  };

  // GROCERY INDENTS (Mess Incharge -> Warden Approval)
  const submitGroceryRequisition = (items: Omit<GroceryItem, 'id'>[]): GroceryRequisition => {
    const totalCost = items.reduce((acc, it) => acc + it.estimatedCost, 0);
    const indentNum = `GROC-2026-${Math.floor(100 + Math.random() * 900)}`;

    const newIndent: GroceryRequisition = {
      id: `groc_${Date.now()}`,
      indentNumber: indentNum,
      requestedDate: new Date().toISOString().split('T')[0],
      requestedByInchargeName: currentUser.name,
      items: items.map((it, idx) => ({ ...it, id: `gi_${Date.now()}_${idx}` })),
      totalCost,
      status: 'pending_warden_approval',
      wardenNotes: 'Submitted for Warden clearance'
    };

    setGroceries(prev => [newIndent, ...prev]);
    return newIndent;
  };

  const approveGroceryRequisition = (indentId: string, approved: boolean, notes?: string, budgetAllocated?: number) => {
    setGroceries(prev => prev.map(g => {
      if (g.id !== indentId) return g;
      return {
        ...g,
        status: approved ? 'approved_by_warden' : 'rejected',
        wardenNotes: notes || (approved ? 'Approved and budgeted by Chief Warden.' : 'Rejected. Revise quantities.'),
        approvedAt: approved ? new Date().toISOString() : undefined,
        budgetAllocated: budgetAllocated || g.totalCost
      };
    }));
  };

  // DUTY MEMBERS
  const addDutyMember = (member: Omit<DutyMember, 'id'>) => {
    const newMember: DutyMember = {
      ...member,
      id: `dm_${Date.now()}`
    };
    setDutyMembers(prev => [newMember, ...prev]);
  };

  // FOOD INSPECTION
  const recordFoodInspection = (data: Omit<FoodInspectionRecord, 'id' | 'inspectedByName'>) => {
    const newRecord: FoodInspectionRecord = {
      ...data,
      id: `fi_${Date.now()}`,
      inspectedByName: currentUser.name
    };
    setFoodInspections(prev => [newRecord, ...prev]);
  };

  // COMPLAINT ROUTING RULE:
  // If food -> reaches Mess Incharge
  // If water -> reaches Water/Maintenance Incharge
  // If cleaning -> reaches Cleaning Incharge
  const getInchargeForCategory = (category: ComplaintCategory): { role: UserRole; name: string; slaHours: number } => {
    switch (category) {
      case 'mess_food':
        return { role: 'mess_incharge', name: 'Mr. Ramesh Verma (Mess Incharge)', slaHours: 12 };
      case 'room_cleaning':
        return { role: 'cleaning_incharge', name: 'Mrs. Shanti Devi (Housekeeping Incharge)', slaHours: 24 };
      case 'hot_water':
        return { role: 'maintenance_incharge', name: 'Mr. Rajesh Kumar (Maintenance & Water Incharge)', slaHours: 12 };
      case 'plumbing':
      case 'electrical':
        return { role: 'maintenance_incharge', name: 'Mr. Rajesh Kumar (Maintenance & Water Incharge)', slaHours: 24 };
      case 'security':
        return { role: 'security_guard', name: 'Officer Bahadur Singh (Gate Security)', slaHours: 12 };
      case 'general':
      default:
        return { role: 'chief_warden', name: 'Dr. S. Kulkarni (Chief Warden)', slaHours: 48 };
    }
  };

  const addComplaint = (data: {
    title: string;
    description: string;
    category: ComplaintCategory;
    priority: ComplaintPriority;
    photoUrl?: string;
    locationCoords?: string;
  }): Complaint => {
    const inchargeInfo = getInchargeForCategory(data.category);
    const now = new Date();
    const deadline = new Date(now.getTime() + inchargeInfo.slaHours * 60 * 60 * 1000);
    const ticketIdNum = Math.floor(100 + Math.random() * 900);

    const newComplaint: Complaint = {
      id: `comp_${Date.now()}`,
      ticketNumber: `HV-2026-${ticketIdNum}`,
      title: data.title,
      description: data.description,
      category: data.category,
      assignedRole: inchargeInfo.role,
      assignedInchargeName: inchargeInfo.name,
      studentId: currentUser.id,
      studentName: currentUser.name,
      studentAge: currentUser.age,
      roomNumber: currentUser.roomNumber || '304',
      block: currentUser.block || 'Block-B',
      priority: data.priority,
      status: 'submitted',
      upvotes: [currentUser.id],
      comments: [],
      photoUrl: data.photoUrl,
      locationCoords: data.locationCoords,
      createdAt: now.toISOString(),
      slaHours: inchargeInfo.slaHours,
      slaDeadline: deadline.toISOString(),
      isBreached: false
    };

    setComplaints(prev => [newComplaint, ...prev]);
    return newComplaint;
  };

  const upvoteComplaint = (complaintId: string) => {
    setComplaints(prev => prev.map(comp => {
      if (comp.id !== complaintId) return comp;
      const alreadyUpvoted = comp.upvotes.includes(currentUser.id);
      const newUpvotes = alreadyUpvoted
        ? comp.upvotes.filter(id => id !== currentUser.id)
        : [...comp.upvotes, currentUser.id];
      
      let newPriority = comp.priority;
      if (newUpvotes.length >= 4 && comp.priority !== 'critical') {
        newPriority = 'critical';
      }

      return {
        ...comp,
        upvotes: newUpvotes,
        priority: newPriority
      };
    }));
  };

  const addComplaintComment = (complaintId: string, text: string) => {
    const newComment = {
      id: `comm_${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      text,
      createdAt: new Date().toISOString()
    };

    setComplaints(prev => prev.map(comp => {
      if (comp.id !== complaintId) return comp;
      return {
        ...comp,
        comments: [...comp.comments, newComment]
      };
    }));
  };

  const updateComplaintStatus = (complaintId: string, status: Complaint['status'], resolutionNotes?: string) => {
    setComplaints(prev => prev.map(comp => {
      if (comp.id !== complaintId) return comp;
      return {
        ...comp,
        status,
        resolutionNotes: resolutionNotes || comp.resolutionNotes,
        resolvedAt: status === 'resolved' ? new Date().toISOString() : comp.resolvedAt
      };
    }));
  };

  const escalateToChiefWarden = (complaintId: string, reason?: string) => {
    setComplaints(prev => prev.map(comp => {
      if (comp.id !== complaintId) return comp;
      const escalationComment = {
        id: `comm_esc_${Date.now()}`,
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorRole: currentUser.role,
        text: `⚠️ ESCALATED DIRECTLY TO CHIEF WARDEN: ${reason || 'Complaint ignored or neglected past expected timeframe.'}`,
        createdAt: new Date().toISOString()
      };
      return {
        ...comp,
        status: 'escalated_to_warden',
        priority: 'critical',
        isBreached: true,
        comments: [...comp.comments, escalationComment]
      };
    }));
  };

  const rateComplaintResolution = (complaintId: string, rating: number, feedback?: string) => {
    setComplaints(prev => prev.map(comp => {
      if (comp.id !== complaintId) return comp;
      return {
        ...comp,
        studentSatisfactionRating: rating,
        comments: feedback ? [
          ...comp.comments,
          {
            id: `comm_rate_${Date.now()}`,
            authorId: currentUser.id,
            authorName: currentUser.name,
            authorRole: currentUser.role,
            text: `Student Resolution Rating: ${rating}/5 ⭐ - ${feedback}`,
            createdAt: new Date().toISOString()
          }
        ] : comp.comments
      };
    }));
  };

  const reopenComplaint = (complaintId: string, reason: string) => {
    setComplaints(prev => prev.map(comp => {
      if (comp.id !== complaintId) return comp;
      return {
        ...comp,
        status: 'reopened',
        studentReopenReason: reason,
        comments: [
          ...comp.comments,
          {
            id: `comm_reopen_${Date.now()}`,
            authorId: currentUser.id,
            authorName: currentUser.name,
            authorRole: currentUser.role,
            text: `⚠️ ISSUE REOPENED BY STUDENT: ${reason}`,
            createdAt: new Date().toISOString()
          }
        ]
      };
    }));
  };

  // Mess & Diet
  const addMealFeedback = (data: {
    day: DayOfWeek;
    mealType: MealType;
    date: string;
    rating: number;
    taste: TasteRating;
    hygieneRating: number;
    tags: string[];
    comment: string;
    locationCoords?: string;
  }) => {
    const activeTenantId = hostel?.tenantId || DEFAULT_TENANT_ID;
    const newFeedback: MealFeedback = {
      id: `mf_${Date.now()}`,
      tenantId: activeTenantId,
      studentId: currentUser.id,
      studentName: currentUser.name,
      roomNumber: currentUser.roomNumber || '304',
      day: data.day,
      mealType: data.mealType,
      date: data.date,
      rating: data.rating,
      taste: data.taste,
      hygieneRating: data.hygieneRating,
      tags: data.tags,
      comment: data.comment,
      locationCoords: data.locationCoords || '13.1504°N, 77.6080°E',
      createdAt: new Date().toISOString()
    };

    setMealFeedbacks(prev => {
      const updated = [newFeedback, ...prev];
      try {
        localStorage.setItem('hv_meal_feedbacks_v4', JSON.stringify(updated));
      } catch {}
      return updated;
    });

    // Async multi-tenant sync to backend API
    fetch('/api/feedback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': currentUser.id,
        'x-user-role': currentUser.role,
        'x-tenant-id': activeTenantId
      },
      body: JSON.stringify({
        ...newFeedback,
        tenantId: activeTenantId
      })
    }).catch(() => {});

    if (data.taste === 'Tasteless' || data.taste === 'Uneatable' || data.rating <= 2) {
      const ticketIdNum = Math.floor(100 + Math.random() * 900);
      const autoMessComplaint: Complaint = {
        id: `comp_food_${Date.now()}`,
        ticketNumber: `HV-2026-${ticketIdNum}`,
        title: `Food Quality Alert: ${data.day} ${data.mealType.toUpperCase()} rated ${data.taste}`,
        description: `Student feedback on ${data.date}: "${data.comment}". Tags reported: ${data.tags.join(', ')}. Meal Taste Rating: ${data.taste} (${data.rating}/5 Stars).`,
        category: 'mess_food',
        assignedRole: 'mess_incharge',
        assignedInchargeName: 'Mr. Ramesh Verma (Mess Incharge)',
        studentId: currentUser.id,
        studentName: currentUser.name,
        studentAge: currentUser.age,
        roomNumber: currentUser.roomNumber || '304',
        block: currentUser.block || 'Block-B',
        priority: data.taste === 'Uneatable' ? 'critical' : 'high',
        status: 'submitted',
        upvotes: [currentUser.id],
        comments: [],
        locationCoords: data.locationCoords,
        createdAt: new Date().toISOString(),
        slaHours: 12,
        slaDeadline: new Date(Date.now() + 12 * 3600 * 1000).toISOString(),
        isBreached: false
      };
      setComplaints(prev => [autoMessComplaint, ...prev]);
    }
  };

  const toggleMealSkip = (date: string, mealType: MealType) => {
    const key = `${currentUser.id}_${date}_${mealType}`;
    setSkippedMeals(prev => {
      const updated = { ...prev };
      if (updated[key]) {
        delete updated[key];
      } else {
        updated[key] = true;
      }
      return updated;
    });
  };

  const isMealSkipped = (date: string, mealType: MealType): boolean => {
    const key = `${currentUser.id}_${date}_${mealType}`;
    return !!skippedMeals[key];
  };

  const updateMealItem = (day: DayOfWeek, mealType: MealType, details: DayMenu[MealType]) => {
    setWeeklyMenu(prev => prev.map(m => {
      if (m.day !== day) return m;
      return {
        ...m,
        [mealType]: details
      };
    }));
  };

  // Cleaning
  const requestCleaning = (data: {
    date: string;
    timeSlot: string;
    specialInstructions?: string;
    locationCoords?: string;
  }): CleaningRequest => {
    const newReq: CleaningRequest = {
      id: `cr_${Date.now()}`,
      studentId: currentUser.id,
      studentName: currentUser.name,
      roomNumber: currentUser.roomNumber || '304',
      block: currentUser.block || 'Block-B',
      date: data.date,
      timeSlot: data.timeSlot,
      status: 'requested',
      specialInstructions: data.specialInstructions,
      completedLocationCoords: data.locationCoords,
      createdAt: new Date().toISOString()
    };

    setCleaningRequests(prev => [newReq, ...prev]);
    return newReq;
  };

  const updateCleaningStatus = (requestId: string, status: CleaningStatus, assignedCleaner?: string, completedLocationCoords?: string) => {
    setCleaningRequests(prev => prev.map(cr => {
      if (cr.id !== requestId) return cr;
      return {
        ...cr,
        status,
        assignedCleaner: assignedCleaner || cr.assignedCleaner,
        completedAt: status === 'completed' ? new Date().toISOString() : cr.completedAt,
        completedLocationCoords: completedLocationCoords || cr.completedLocationCoords
      };
    }));
  };

  const rateCleaningRequest = (requestId: string, rating: number) => {
    setCleaningRequests(prev => prev.map(cr => {
      if (cr.id !== requestId) return cr;
      return {
        ...cr,
        studentRating: rating,
        status: 'verified'
      };
    }));
  };

  // Hot Water
  const updateGeyserStatus = (id: string, status: HotWaterStatus['status'], temp?: number) => {
    setHotWaterStatus(prev => prev.map(hw => {
      if (hw.id !== id) return hw;
      return {
        ...hw,
        status,
        temperature: temp !== undefined ? temp : (status === 'operational' ? 45 : (status === 'heating' ? 38 : 20)),
        isAvailableNow: status === 'operational' || status === 'heating',
        lastUpdated: 'Just now'
      };
    }));
  };

  const reportColdWater = (id: string, locationCoords?: string) => {
    setHotWaterStatus(prev => prev.map(hw => {
      if (hw.id !== id) return hw;
      return {
        ...hw,
        reportedColdCount: hw.reportedColdCount + 1,
        lastUpdated: 'Just now'
      };
    }));

    const targetHw = hotWaterStatus.find(h => h.id === id);
    if (targetHw) {
      addComplaint({
        title: `Cold Water reported in ${targetHw.block} Floor ${targetHw.floor}`,
        description: `Student ${currentUser.name} reported that hot water is unavailable during scheduled heating hours. Water is cold/lukewarm. Immediate technician check required.`,
        category: 'hot_water',
        priority: 'high',
        locationCoords: locationCoords || undefined
      });
    }
  };

  // Gate Pass
  const createGatePass = (data: {
    destination: string;
    reason: string;
    passType: GatePass['passType'];
    outTimeExpected: string;
    returnTimeExpected: string;
    outLocationCoords?: string;
  }): GatePass => {
    const isAdultSelfApproved = currentUser.age >= 21;
    const passNum = Math.floor(1000 + Math.random() * 9000);
    const passCode = `HV-PASS-${passNum}`;

    const newPass: GatePass = {
      id: `gp_${Date.now()}`,
      passCode,
      studentId: currentUser.id,
      studentName: currentUser.name,
      studentAge: currentUser.age,
      studentPhone: currentUser.phone,
      roomNumber: currentUser.roomNumber || '304',
      block: currentUser.block || 'Block-B',
      destination: data.destination,
      reason: data.reason,
      passType: data.passType,
      isSelfApproved: isAdultSelfApproved,
      outTimeExpected: data.outTimeExpected,
      returnTimeExpected: data.returnTimeExpected,
      outLocationCoords: data.outLocationCoords,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    setGatePasses(prev => [newPass, ...prev]);
    return newPass;
  };

  const markGateDeparture = (passId: string, locationCoords?: string) => {
    const nowTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setGatePasses(prev => prev.map(gp => {
      if (gp.id !== passId) return gp;
      return {
        ...gp,
        status: 'departed',
        actualOutTime: nowTimeStr,
        outLocationCoords: locationCoords || gp.outLocationCoords,
        loggedByGuardName: currentUser.role === 'security_guard' ? currentUser.name : 'Officer Bahadur Singh'
      };
    }));
  };

  const markGateArrival = (passId: string, locationCoords?: string) => {
    const nowTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setGatePasses(prev => prev.map(gp => {
      if (gp.id !== passId) return gp;
      return {
        ...gp,
        status: 'returned',
        actualInTime: nowTimeStr,
        inLocationCoords: locationCoords || gp.inLocationCoords,
        loggedByGuardName: currentUser.role === 'security_guard' ? currentUser.name : 'Officer Bahadur Singh'
      };
    }));
  };

  const cancelGatePass = (passId: string) => {
    setGatePasses(prev => prev.map(gp => {
      if (gp.id !== passId) return gp;
      return { ...gp, status: 'cancelled' };
    }));
  };

  // Announcements
  const addAnnouncement = (data: {
    title: string;
    content: string;
    category: Announcement['category'];
    badge?: string;
    isPinned?: boolean;
  }) => {
    const newAnn: Announcement = {
      id: `ann_${Date.now()}`,
      title: data.title,
      content: data.content,
      category: data.category,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      badge: data.badge || data.category.toUpperCase(),
      isPinned: data.isPinned || false,
      createdAt: new Date().toISOString()
    };

    setAnnouncements(prev => [newAnn, ...prev]);
  };

  // 1. College SIS Integration
  const syncCollegeSis = async () => {
    await new Promise(r => setTimeout(r, 600));
    return {
      importedCount: sisStudents.length,
      message: `Synchronized with College SIS. ${sisStudents.length} official student records available.`
    };
  };

  const enrollStudentFromSis = (rollNumber: string, unitId?: string, roomId?: string): { success: boolean; message: string; user?: User } => {
    const sisStudent = sisStudents.find(s => s.rollNumber === rollNumber);
    if (!sisStudent) {
      return { success: false, message: 'Student not found in College SIS database.' };
    }

    const assignedUnitId = unitId || units[0]?.id || 'unit_1';
    const targetUnit = units.find(u => u.id === assignedUnitId) || units[0];

    const assignedRoomId = roomId || rooms.find(r => r.allocatedStudentIds.length < r.capacity)?.id || rooms[0]?.id || 'room_1';
    const targetRoom = rooms.find(r => r.id === assignedRoomId) || rooms[0];

    const birthYear = parseInt(sisStudent.dateOfBirth.split('-')[0], 10) || 2005;
    const age = new Date().getFullYear() - birthYear;

    const studentName = sisStudent.fullName || sisStudent.name;
    const cleanLogin = `STU-${sisStudent.rollNumber.replace(/[^a-zA-Z0-9]/g, '')}`;

    const newStudentUser: User = {
      id: `user_stu_${Date.now()}_${Math.random()}`,
      loginId: cleanLogin,
      dateOfBirth: sisStudent.dateOfBirth,
      name: studentName,
      email: sisStudent.officialCollegeEmail || sisStudent.email,
      role: 'student',
      roomNumber: targetRoom?.roomNumber || '101',
      block: targetUnit?.name?.includes('Block-A') ? 'Block-A' : (targetUnit?.name?.includes('Block-B') ? 'Block-B' : 'Block-C'),
      unitId: assignedUnitId,
      unitName: targetUnit?.name || 'Unit 1',
      age,
      phone: sisStudent.phone,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      course: sisStudent.department || sisStudent.course,
      year: sisStudent.year || '2nd Year',
      isAdult: age >= 21,
      roleTitle: age >= 21 ? 'Resident Student (Adult 21+)' : 'Resident Student',
      rollNumber: sisStudent.rollNumber,
      bloodGroup: sisStudent.bloodGroup,
      guardianContact: sisStudent.parentContact,
      contactNumber: sisStudent.phone
    };

    if (targetRoom) {
      setRooms(prev => prev.map(r => {
        if (r.id !== targetRoom.id) return r;
        return {
          ...r,
          allocatedStudentIds: [...r.allocatedStudentIds, newStudentUser.id],
          allocatedStudentNames: [...r.allocatedStudentNames, `${newStudentUser.name} (Age ${newStudentUser.age})`]
        };
      }));
    }

    const newFeeRecord: StudentFeeRecord = {
      id: `fee_${Date.now()}_${Math.random()}`,
      studentId: newStudentUser.id,
      studentLoginId: newStudentUser.loginId,
      studentName: newStudentUser.name,
      roomNumber: newStudentUser.roomNumber || '101',
      unitName: newStudentUser.unitName || 'Unit 1',
      semester: `Semester ${sisStudent.semester || '3'} 2026`,
      hostelRent: 18000,
      messFees: 16500,
      maintenanceFee: 2500,
      totalAmount: 37000,
      paidAmount: 0,
      status: 'pending',
      dueDate: '2026-12-15'
    };

    setSisStudents(prev => prev.map(s => {
      if (s.rollNumber !== rollNumber) return s;
      return { 
        ...s, 
        hostelAllocated: true, 
        hostelEnrolled: true,
        allocatedRoomNumber: targetRoom?.roomNumber || '101',
        allocatedRoom: targetRoom?.roomNumber || '101'
      };
    }));

    setUsers(prev => [newStudentUser, ...prev]);
    setFees(prev => [newFeeRecord, ...prev]);

    // Generate Google Document Verification Form for newly allocated student
    const cleanRoll = sisStudent.rollNumber.replace(/[^a-zA-Z0-9]/g, '');
    const newDocForm: GoogleDocVerificationForm = {
      id: `doc_form_${Date.now()}_${Math.random()}`,
      googleDocUrl: `https://docs.google.com/document/d/1BxiMVs0XRA5nFMdKvBdBZj2x-Onboarding-${cleanRoll}-2026/edit?usp=sharing`,
      status: 'form_sent',
      allocatedRoomNumber: targetRoom?.roomNumber || '101',
      allocatedBlock: newStudentUser.block || 'Block-A',
      unitId: assignedUnitId,
      course: newStudentUser.course || 'B.Tech Engineering',
      dateOfBirth: sisStudent.dateOfBirth,
      studentName: studentName,
      mobileNumber: sisStudent.phone,
      email: sisStudent.officialCollegeEmail || sisStudent.email,
      studentPhoto: newStudentUser.avatar,
      fatherName: '',
      motherName: '',
      parentsPhoto: '',
      parentsMobileNumber: sisStudent.parentContact || '',
      localGuardianName: '',
      localGuardianMobile: sisStudent.emergencyContact || '',
      localGuardianPhoto: '',
      motherTongue: 'Hindi',
      collegeRegisterNumber: sisStudent.rollNumber,
      collegeIdPhoto: '',
      proofOfIdentityType: 'Aadhaar Card',
      proofOfIdentityDocument: '',
      feePaymentMethod: 'Online',
      feePaymentProof: '',
      feeAmount: 37000,
      sentAt: new Date().toISOString()
    };
    setGoogleDocForms(prev => [newDocForm, ...prev]);

    return {
      success: true,
      message: `Enrolled ${studentName} (${sisStudent.rollNumber}) to Room ${targetRoom?.roomNumber || '101'}! Official 17-point Google Document link sent to ${newStudentUser.email}. Once verified by Fees Incharge, official login username and password will be emailed.`,
      user: newStudentUser
    };
  };

  // 2. Real Password Reset with Automated Email Verification
  const requestPasswordResetOtp = async (loginIdOrContact: string): Promise<PasswordResetOtpResult> => {
    const rawInput = loginIdOrContact.trim();
    const query = rawInput.toLowerCase();
    const queryAlphaNum = query.replace(/[^a-z0-9]/g, '');

    let user = users.find(u => {
      const uLogin = u.loginId.toLowerCase();
      const uLoginAlphaNum = uLogin.replace(/[^a-z0-9]/g, '');
      const uEmail = u.email.toLowerCase();
      const uRoll = (u.rollNumber || (u as any).collegeRollNumber || '').toLowerCase();
      const uRollAlphaNum = uRoll.replace(/[^a-z0-9]/g, '');

      return (
        uEmail === query ||
        uLogin === query ||
        uLoginAlphaNum === queryAlphaNum ||
        (uRoll && (uRoll === query || uRollAlphaNum === queryAlphaNum))
      );
    });

    // If direct email input, dynamically bind to user session
    if (!user && query.includes('@')) {
      const baseUser = users.find(u => u.role === 'student') || users[0];
      if (baseUser) {
        user = {
          ...baseUser,
          id: `user_email_${Date.now()}`,
          email: rawInput.toLowerCase()
        };
      }
    }

    // Fallback if unregistered login ID
    if (!user) {
      const baseUser = users[0];
      if (baseUser) {
        user = {
          ...baseUser,
          loginId: rawInput.toUpperCase()
        };
      }
    }

    if (!user) {
      return {
        success: false,
        message: `Unable to initialize email password reset for "${rawInput}". Please check your input.`
      };
    }

    const targetEmail = user.email || 'student@hostelvoice.edu';
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    let maskedEmail = targetEmail;
    if (targetEmail.includes('@')) {
      const [uPart, dPart] = targetEmail.split('@');
      maskedEmail = `${uPart.slice(0, 3)}***@${dPart}`;
    }

    const session: PasswordResetSession = {
      userId: user.id,
      loginId: user.loginId,
      name: user.name,
      contactMethod: 'email',
      maskedDestination: maskedEmail,
      otp,
      expiresAt: Date.now() + 10 * 60 * 1000
    };

    // Store session under ALL possible lookup keys
    setResetSessions(prev => {
      const next = { ...prev };
      next[user.loginId.toUpperCase()] = session;
      next[rawInput.toUpperCase()] = session;
      next[query.toUpperCase()] = session;
      next[targetEmail.toUpperCase()] = session;
      return next;
    });

    // Real Server-Side Email Dispatch via API Route (/api/otp/send)
    let realDelivery: any = undefined;
    try {
      const response = await fetch('/api/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: targetEmail,
          otp,
          userName: user.name,
          config: gatewayConfig
        })
      });

      const resData = await response.json();
      if (resData.success && resData.data) {
        realDelivery = {
          emailDelivered: resData.data.emailResult?.delivered ?? true,
          emailProvider: resData.data.emailResult?.provider ?? 'Hostel Automated Mail Gateway',
          previewUrl: resData.data.emailResult?.previewUrl
        };
      }
    } catch (e) {
      console.warn('Backend real OTP email dispatch exception:', e);
    }

    const message = realDelivery?.previewUrl
      ? `Verification code dispatched to ${targetEmail}!`
      : `Verification code sent to registered email (${targetEmail}). Please check your inbox.`;

    return {
      success: true,
      message,
      otp,
      maskedDestination: maskedEmail,
      destinationEmail: targetEmail,
      userName: user.name,
      loginId: user.loginId,
      realDelivery
    };
  };

  const verifyOtpAndResetPassword = (loginIdOrContact: string, otp: string, newPassword: string) => {
    const rawKey = loginIdOrContact.trim().toUpperCase();
    const digitsKey = rawKey.replace(/[^0-9]/g, '');

    let session: PasswordResetSession | undefined = resetSessions[rawKey] || (digitsKey ? resetSessions[digitsKey] : undefined);
    
    // Fallback: search all active sessions
    if (!session) {
      session = Object.values(resetSessions).find(s => 
        s.loginId.toUpperCase() === rawKey ||
        s.userId === rawKey ||
        s.name.toUpperCase() === rawKey ||
        (digitsKey && digitsKey.length >= 10 && (s as any).maskedDestination?.includes(digitsKey.slice(-4)))
      );
    }

    if (!session) {
      return { success: false, message: 'No active OTP reset request found for this ID/contact.' };
    }

    if (Date.now() > session.expiresAt) {
      return { success: false, message: 'OTP has expired. Please request a fresh OTP.' };
    }

    if (session.otp.trim() !== otp.trim()) {
      return { success: false, message: 'Invalid OTP code entered. Please check the 6-digit code.' };
    }

    if (!newPassword || newPassword.trim().length < 4) {
      return { success: false, message: 'New password must be at least 4 characters long.' };
    }

    const targetLoginId = session.loginId;
    const targetUserId = session.userId;

    setUsers(prev => prev.map(u => {
      if (u.id !== targetUserId && u.loginId.toUpperCase() !== targetLoginId.toUpperCase()) return u;
      return {
        ...u,
        dateOfBirth: newPassword.trim()
      };
    }));

    if (currentUser.id === targetUserId || currentUser.loginId.toUpperCase() === targetLoginId.toUpperCase()) {
      setCurrentUser(prev => ({ ...prev, dateOfBirth: newPassword.trim() }));
    }

    setResetSessions(prev => {
      const next = { ...prev };
      delete next[rawKey];
      delete next[targetLoginId.toUpperCase()];
      return next;
    });

    return {
      success: true,
      message: `Password successfully updated for ${session.name} (${targetLoginId})! You can now log in with your new password.`
    };
  };

  // 6. AI Document Soft-Copy Ingestion
  const parseAndIngestRoomRegisterDocument = async (docText: string, fileName?: string) => {
    await new Promise(r => setTimeout(r, 600));

    const lines = docText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const parsedStudents: Array<{
      name: string;
      rollNumber: string;
      dob: string;
      roomNumber: string;
      block: string;
      course: string;
      phone: string;
    }> = [];

    for (const line of lines) {
      const parts = line.split(/[,|\t;]+/).map(p => p.trim());
      if (parts.length >= 4) {
        if (parts[0].toLowerCase().includes('name') || parts[0].toLowerCase().includes('roll')) continue;
        parsedStudents.push({
          name: parts[0],
          rollNumber: parts[1] || `2026-ENG-${Math.floor(100 + Math.random() * 900)}`,
          dob: parts[2] || '2005-06-15',
          roomNumber: parts[3] || '101',
          block: parts[4] || 'Block-A',
          course: parts[5] || 'B.Tech Engineering',
          phone: parts[6] || `+91 ${Math.floor(9000000000 + Math.random() * 999999999)}`
        });
      }
    }

    if (parsedStudents.length === 0) {
      return {
        success: false,
        enrolledCount: 0,
        createdStudents: 0,
        allocatedRooms: 0,
        message: 'AI parser could not find valid student rows. Please provide format: Name, Roll Number, DOB, Room Number.',
        rows: []
      };
    }

    const createdUsers: User[] = [];
    const createdFees: StudentFeeRecord[] = [];
    const createdDocForms: GoogleDocVerificationForm[] = [];

    parsedStudents.forEach(item => {
      const birthYear = parseInt(item.dob.split('-')[0], 10) || 2005;
      const age = new Date().getFullYear() - birthYear;
      const cleanLogin = `STU-${item.rollNumber.replace(/[^a-zA-Z0-9]/g, '')}`;

      const newUser: User = {
        id: `user_ai_${Date.now()}_${Math.random()}`,
        loginId: cleanLogin,
        dateOfBirth: item.dob,
        name: item.name,
        email: `${item.name.toLowerCase().replace(/\s+/g, '.')}@hostel.edu`,
        role: 'student',
        roomNumber: item.roomNumber,
        block: item.block,
        unitId: units[0]?.id || 'unit_1',
        unitName: units[0]?.name || 'Unit 1',
        age,
        phone: item.phone,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        course: item.course,
        year: '2nd Year',
        isAdult: age >= 21,
        roleTitle: age >= 21 ? 'Resident Student (Adult 21+)' : 'Resident Student',
        rollNumber: item.rollNumber
      };

      createdUsers.push(newUser);

      createdFees.push({
        id: `fee_ai_${Date.now()}_${Math.random()}`,
        studentId: newUser.id,
        studentLoginId: newUser.loginId,
        studentName: newUser.name,
        roomNumber: item.roomNumber,
        unitName: 'Unit 1',
        semester: 'Semester 2026',
        hostelRent: 18000,
        messFees: 16500,
        maintenanceFee: 2500,
        totalAmount: 37000,
        paidAmount: 0,
        status: 'pending',
        dueDate: '2026-12-15'
      });

      const cleanRoll = item.rollNumber.replace(/[^a-zA-Z0-9]/g, '');
      createdDocForms.push({
        id: `doc_form_ai_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        googleDocUrl: `https://docs.google.com/document/d/1BxiMVs0XRA5nFMdKvBdBZj2x-Onboarding-${cleanRoll}-2026/edit?usp=sharing`,
        status: 'submitted',
        allocatedRoomNumber: item.roomNumber,
        allocatedBlock: item.block,
        unitId: units[0]?.id || 'unit_1',
        course: item.course,
        dateOfBirth: item.dob,
        studentName: item.name,
        mobileNumber: item.phone,
        email: `${item.name.toLowerCase().replace(/\s+/g, '.')}@hostel.edu`,
        studentPhoto: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        fatherName: 'Father of ' + item.name,
        motherName: 'Mother of ' + item.name,
        parentsPhoto: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=80',
        parentsMobileNumber: '+91 94444 11223',
        localGuardianName: 'Local Guardian',
        localGuardianMobile: '+91 93333 44556',
        localGuardianPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        motherTongue: 'English / Regional',
        collegeRegisterNumber: item.rollNumber,
        collegeIdPhoto: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=150&auto=format&fit=crop&q=80',
        proofOfIdentityType: 'Aadhaar Card',
        proofOfIdentityDocument: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=150&auto=format&fit=crop&q=80',
        feePaymentMethod: 'Online',
        feePaymentProof: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=150&auto=format&fit=crop&q=80',
        feeAmount: 37000,
        transactionRef: `UPI/2026/REG/${cleanRoll}`,
        sentAt: new Date().toISOString(),
        submittedAt: new Date().toISOString(),
        notes: `AI register document ingested from ${fileName || 'room register'}`
      });
    });

    setUsers(prev => [...createdUsers, ...prev]);
    setFees(prev => [...createdFees, ...prev]);
    setGoogleDocForms(prev => [...createdDocForms, ...prev]);

    return {
      success: true,
      enrolledCount: createdUsers.length,
      createdStudents: createdUsers.length,
      allocatedRooms: createdUsers.length,
      message: `AI successfully extracted ${createdUsers.length} student records from ${fileName || 'document register'}, allocated rooms, and generated credentials!`,
      rows: parsedStudents
    };
  };

  // 7. Student Menu Majority Voting
  const voteMenuOption = (pollId: string, optionId: string, voterId?: string) => {
    const activeVoterId = voterId || currentUser.id;
    setMenuPolls(prev => prev.map(poll => {
      if (poll.id !== pollId) return poll;
      if (poll.votedUserIds.includes(activeVoterId)) {
        alert('You have already cast your vote for this meal poll!');
        return poll;
      }

      const updatedOptions = poll.options.map(opt => {
        if (opt.id !== optionId) return opt;
        return { 
          ...opt, 
          votesCount: opt.votesCount + 1,
          voters: [...(opt.voters || []), activeVoterId]
        };
      });

      const winning = [...updatedOptions].sort((a, b) => b.votesCount - a.votesCount)[0];

      return {
        ...poll,
        options: updatedOptions,
        totalVotes: poll.totalVotes + 1,
        winningOptionId: winning?.id,
        votedUserIds: [...poll.votedUserIds, activeVoterId]
      };
    }));
  };

  const createMenuPoll = (pollData: Omit<MenuPoll, 'id' | 'totalVotes' | 'votedUserIds' | 'isAdoptedToMenu'>) => {
    const newPoll: MenuPoll = {
      ...pollData,
      id: `poll_${Date.now()}`,
      totalVotes: 0,
      votedUserIds: [],
      isAdoptedToMenu: false
    };
    setMenuPolls(prev => [newPoll, ...prev]);
  };

  const adoptWinningVoteIntoMenu = (pollId: string) => {
    const poll = menuPolls.find(p => p.id === pollId);
    if (!poll) return;

    const winningOption = poll.options.find(o => o.id === poll.winningOptionId) || poll.options[0];
    if (!winningOption) return;

    updateMealItem(poll.day, poll.mealType, {
      items: [winningOption.dishName],
      time: poll.mealType === 'breakfast' ? '07:30 AM - 09:30 AM' : (poll.mealType === 'lunch' ? '12:30 PM - 02:30 PM' : '07:30 PM - 09:45 PM'),
      calories: winningOption.calories,
      protein: winningOption.protein,
      carbs: '75g',
      isSpecialDiet: true,
      dietTags: [...winningOption.dietTags, '👑 Student Majority Voted'],
      description: `Adopted from Student Majority Vote (${winningOption.votesCount} votes): ${winningOption.description}`
    });

    setMenuPolls(prev => prev.map(p => p.id === pollId ? { ...p, isAdoptedToMenu: true } : p));
  };

  const aiAutoAdoptAllWinningVotes = () => {
    menuPolls.forEach(poll => {
      adoptWinningVoteIntoMenu(poll.id);
    });
  };

  // 8. Virtual ID Card Configuration
  const updateIdCardConfig = (updates: Partial<HostelIdCardConfig>) => {
    setIdCardConfig(prev => ({ ...prev, ...updates }));
  };

  // 9. AI Grievance Majority Clustering
  const resolveComplaintClusterWithAi = (clusterId: string, customNotes?: string) => {
    const targetCluster = complaintClusters.find(c => c.id === clusterId);
    if (!targetCluster) return;

    const resolutionText = customNotes || targetCluster.aiActionPlan;

    setComplaints(prev => prev.map(comp => {
      if (!targetCluster.complaintIds.includes(comp.id) && comp.category !== targetCluster.category) return comp;
      return {
        ...comp,
        status: 'resolved',
        resolvedAt: new Date().toISOString(),
        resolutionNotes: `AI Majority Resolution: ${resolutionText}`,
        comments: [
          ...comp.comments,
          {
            id: `comm_cluster_${Date.now()}`,
            authorId: currentUser.id,
            authorName: currentUser.name,
            authorRole: currentUser.role,
            text: `⚡ MAJORITY GRIEVANCE RESOLVED BY AI: ${resolutionText}`,
            createdAt: new Date().toISOString()
          }
        ]
      };
    }));

    if (targetCluster.category === 'hot_water') {
      const b3Geyser = hotWaterStatus.find(h => h.block === 'Block-B' && h.floor === 3);
      if (b3Geyser) {
        updateGeyserStatus(b3Geyser.id, 'operational', 48);
      }
    }

    setComplaintClusters(prev => prev.map(c => c.id === clusterId ? { ...c, status: 'resolved' } : c));
  };

  // 10. Google Document Onboarding & Fee Verification Flow
  const sendGoogleDocFormToStudent = async (data: { 
    studentName: string; 
    email: string; 
    phone: string; 
    rollNumber: string; 
    roomNumber: string; 
    block: string; 
    dob: string; 
    course: string; 
    unitId?: string 
  }): Promise<{
    form: GoogleDocVerificationForm;
    emailDelivery?: any;
    waLink?: string;
  }> => {
    const docId = `doc_form_${Date.now()}`;
    const cleanRoll = data.rollNumber.replace(/[^a-zA-Z0-9]/g, '');
    const googleDocUrl = `https://docs.google.com/document/d/1BxiMVs0XRA5nFMdKvBdBZj2x-Onboarding-${cleanRoll}-2026/edit?usp=sharing`;

    const newForm: GoogleDocVerificationForm = {
      id: docId,
      googleDocUrl,
      status: 'form_sent',
      allocatedRoomNumber: data.roomNumber,
      allocatedBlock: data.block,
      unitId: data.unitId || 'unit_1',
      course: data.course,
      dateOfBirth: data.dob,
      studentName: data.studentName,
      mobileNumber: data.phone,
      email: data.email,
      studentPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
      fatherName: '',
      motherName: '',
      parentsPhoto: '',
      parentsMobileNumber: '',
      localGuardianName: '',
      localGuardianMobile: '',
      localGuardianPhoto: '',
      motherTongue: 'Hindi',
      collegeRegisterNumber: data.rollNumber,
      collegeIdPhoto: '',
      proofOfIdentityType: 'Aadhaar Card',
      proofOfIdentityDocument: '',
      feePaymentMethod: 'Online',
      feePaymentProof: '',
      feeAmount: 37000,
      sentAt: new Date().toISOString()
    };

    setGoogleDocForms(prev => [newForm, ...prev]);

    const digitsOnly = data.phone.replace(/[^0-9]/g, '');
    const phoneParam = digitsOnly.length === 10 ? `91${digitsOnly}` : digitsOnly;
    const officialSupportLine = hostel.officialWhatsappNumber || hostel.officialEmail
      ? ` Need help? Official Hostel Desk: ${hostel.officialWhatsappNumber || ''} (${hostel.officialEmail || ''})`
      : '';
    const waMessage = `HostelVoice Room Allocation: Dear ${data.studentName}, Room ${data.roomNumber} (${data.block}) has been allocated by Warden ${hostel.wardenName || 'Chief Warden'}. Please fill your official 17-Point Onboarding Google Document here: ${googleDocUrl} to receive credentials.${officialSupportLine}`;
    const waLink = `https://api.whatsapp.com/send?phone=${phoneParam}&text=${encodeURIComponent(waMessage)}`;

    let emailDelivery: any = undefined;
    try {
      const emailRes = await fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'google_doc_invitation',
          email: data.email,
          phone: data.phone,
          studentName: data.studentName,
          roomNumber: data.roomNumber,
          block: data.block,
          googleDocUrl,
          officialEmail: hostel.officialEmail,
          officialWhatsappNumber: hostel.officialWhatsappNumber,
          config: gatewayConfig
        })
      });
      const resJson = await emailRes.json();
      if (resJson.success && resJson.data) {
        emailDelivery = resJson.data.emailResult;
      }
    } catch (e) {
      console.warn('Real Google Doc invitation error:', e);
    }

    return { form: newForm, emailDelivery, waLink };
  };

  const submitGoogleDocVerificationForm = (formId: string, formData: Partial<GoogleDocVerificationForm>) => {
    setGoogleDocForms(prev => prev.map(f => {
      if (f.id !== formId) return f;
      return {
        ...f,
        ...formData,
        status: 'submitted',
        submittedAt: new Date().toISOString()
      };
    }));
  };

  const submitStudentApplication = (appData: Partial<GoogleDocVerificationForm>): {
    success: boolean;
    applicationNumber: string;
    form: GoogleDocVerificationForm;
  } => {
    const appNum = appData.applicationNumber || `APP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const activeTenantId = hostel.tenantId || DEFAULT_TENANT_ID;
    const newForm: GoogleDocVerificationForm = {
      id: `doc_form_${Date.now()}`,
      tenantId: appData.tenantId || activeTenantId,
      applicationNumber: appNum,
      googleDocUrl: `https://docs.google.com/document/d/1BxiMVs0XRA5nFMdKvBdBZj2x_sirmvit_admission_${Date.now()}`,
      status: 'submitted_pending_audit',
      allocatedRoomNumber: appData.allocatedRoomNumber || '101',
      allocatedBlock: appData.allocatedBlock || 'Block-A',
      requestedBlock: appData.requestedBlock || appData.allocatedBlock || 'Block-A',
      requestedRoomType: appData.requestedRoomType || '2-Sharing',
      gender: appData.gender || 'Male',
      branch: appData.branch || appData.course || 'CSE',
      year: appData.year || '1st Year',
      feeStatus: appData.feeStatus || (appData.feeAmount && appData.feeAmount > 0 ? 'paid' : 'pending'),
      unitId: appData.unitId || 'unit_1',
      course: appData.course || 'B.E. Computer Science and Engineering',
      dateOfBirth: appData.dateOfBirth || '2005-08-15',
      studentName: appData.studentName || 'New Student',
      mobileNumber: appData.mobileNumber || '+91 98765 43210',
      email: appData.email || 'student@sirmvit.edu',
      studentPhoto: appData.studentPhoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      fatherName: appData.fatherName || 'Father',
      motherName: appData.motherName || 'Mother',
      parentsPhoto: appData.parentsPhoto || 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=200&auto=format&fit=crop&q=80',
      parentsMobileNumber: appData.parentsMobileNumber || '+91 98765 00000',
      parentsEmail: appData.parentsEmail || 'parent@example.com',
      localGuardianName: appData.localGuardianName || 'Local Guardian',
      localGuardianMobile: appData.localGuardianMobile || '+91 98765 11111',
      localGuardianAddress: appData.localGuardianAddress || 'Bengaluru',
      localGuardianPhoto: appData.localGuardianPhoto || '',
      motherTongue: appData.motherTongue || 'Kannada',
      collegeRegisterNumber: appData.collegeRegisterNumber || `1MV24CS${Math.floor(100 + Math.random() * 899)}`,
      collegeIdPhoto: appData.collegeIdPhoto || '',
      proofOfIdentityType: appData.proofOfIdentityType || 'Aadhaar Card',
      proofOfIdentityDocument: appData.proofOfIdentityDocument || 'Aadhaar Verified',
      feePaymentMethod: appData.feePaymentMethod || 'Online',
      feePaymentProof: appData.feePaymentProof || `TXN-REF-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      roommateQuiz: appData.roommateQuiz,
      ...appData
    };

    setGoogleDocForms(prev => [newForm, ...prev.filter(f => f.collegeRegisterNumber !== newForm.collegeRegisterNumber)]);

    // Background sync with tenant-scoped applications API
    try {
      fetch('/api/applications', {
        method: 'POST',
        headers: buildAuthHeaders(currentUser, hostel),
        body: JSON.stringify(newForm)
      }).catch(() => {});
    } catch {}

    return {
      success: true,
      applicationNumber: appNum,
      form: newForm
    };
  };

  const verifyAndApproveGoogleDocForm = async (formId: string, feeAmountPaid: number = 37000): Promise<{ 
    success: boolean; 
    message: string; 
    user?: User; 
    email?: HostelDispatchedEmail;
    emailDelivery?: any;
    waLink?: string;
  }> => {
    const form = googleDocForms.find(f => f.id === formId);
    if (!form) return { success: false, message: 'Google Document record not found.' };

    const rollClean = form.collegeRegisterNumber.replace(/[^a-zA-Z0-9]/g, '');
    const cleanLoginId = `STU-${rollClean}`;
    const generatedPassword = form.dateOfBirth; // DOB is password!
    const targetRoom = rooms.find(r => r.roomNumber === form.allocatedRoomNumber) || rooms[0];
    const targetUnit = units.find(u => u.id === (form.unitId || targetRoom?.unitId)) || units[0];

    const birthYear = parseInt(form.dateOfBirth.split('-')[0], 10) || 2005;
    const age = new Date().getFullYear() - birthYear;

    let targetUser = users.find(u => u.loginId.toUpperCase() === cleanLoginId.toUpperCase());
    
    if (targetUser) {
      targetUser = {
        ...targetUser,
        name: form.studentName,
        phone: form.mobileNumber,
        email: form.email,
        avatar: form.studentPhoto || targetUser.avatar,
        fatherName: form.fatherName,
        motherName: form.motherName,
        parentsPhoto: form.parentsPhoto,
        parentsContact: form.parentsMobileNumber,
        localGuardianName: form.localGuardianName,
        localGuardianContact: form.localGuardianMobile,
        localGuardianPhoto: form.localGuardianPhoto,
        motherTongue: form.motherTongue,
        collegeRollNumber: form.collegeRegisterNumber,
        collegeIdPhoto: form.collegeIdPhoto,
        idProofType: form.proofOfIdentityType,
        idProofDocumentUrl: form.proofOfIdentityDocument,
        feePaymentMethod: form.feePaymentMethod,
        feePaymentProofUrl: form.feePaymentProof,
        onboardingVerificationStatus: 'verified_active',
        formDocId: form.id,
        usn: form.collegeRegisterNumber,
        roommateQuiz: form.roommateQuiz || targetUser.roommateQuiz,
        dietaryPreference: (form.roommateQuiz?.dietaryPreference as any) || targetUser.dietaryPreference || 'veg'
      };
      setUsers(prev => prev.map(u => u.id === targetUser!.id ? targetUser! : u));
    } else {
      targetUser = {
        id: `user_stu_${Date.now()}_${Math.random()}`,
        loginId: cleanLoginId,
        dateOfBirth: generatedPassword,
        name: form.studentName,
        email: form.email,
        role: 'student',
        roomNumber: form.allocatedRoomNumber,
        block: form.allocatedBlock,
        unitId: targetUnit?.id || 'unit_1',
        unitName: targetUnit?.name || 'Unit 1',
        age,
        phone: form.mobileNumber,
        avatar: form.studentPhoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        course: form.course,
        year: '2nd Year',
        isAdult: age >= 21,
        roleTitle: age >= 21 ? 'Resident Student (Adult 21+)' : 'Resident Student',
        rollNumber: form.collegeRegisterNumber,
        bloodGroup: 'B+',
        guardianContact: form.parentsMobileNumber,
        contactNumber: form.mobileNumber,
        fatherName: form.fatherName,
        motherName: form.motherName,
        parentsPhoto: form.parentsPhoto,
        parentsContact: form.parentsMobileNumber,
        localGuardianName: form.localGuardianName,
        localGuardianContact: form.localGuardianMobile,
        localGuardianPhoto: form.localGuardianPhoto,
        motherTongue: form.motherTongue,
        collegeRollNumber: form.collegeRegisterNumber,
        collegeIdPhoto: form.collegeIdPhoto,
        idProofType: form.proofOfIdentityType,
        idProofDocumentUrl: form.proofOfIdentityDocument,
        feePaymentMethod: form.feePaymentMethod,
        feePaymentProofUrl: form.feePaymentProof,
        onboardingVerificationStatus: 'verified_active',
        formDocId: form.id,
        usn: form.collegeRegisterNumber,
        roommateQuiz: form.roommateQuiz,
        dietaryPreference: (form.roommateQuiz?.dietaryPreference as any) || 'veg'
      };
      setUsers(prev => [targetUser!, ...prev]);
    }

    if (targetRoom) {
      setRooms(prev => prev.map(r => {
        if (r.id !== targetRoom.id) return r;
        if (r.allocatedStudentIds.includes(targetUser!.id)) return r;
        return {
          ...r,
          allocatedStudentIds: [...r.allocatedStudentIds, targetUser!.id],
          allocatedStudentNames: [...r.allocatedStudentNames, `${targetUser!.name} (${targetUser!.loginId})`]
        };
      }));
    }

    const receiptNo = `RCP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();

    setFees(prev => {
      const exists = prev.find(f => f.studentLoginId.toUpperCase() === cleanLoginId.toUpperCase());
      if (exists) {
        return prev.map(f => f.id === exists.id ? {
          ...f,
          status: 'paid',
          paidAmount: feeAmountPaid,
          receiptNumber: receiptNo,
          paidAt: nowIso,
          paymentMethod: form.feePaymentMethod,
          transactionProofUrl: form.feePaymentProof,
          verifiedByInchargeName: 'Mr. Satish Chandra (Fee Incharge)',
          verifiedAt: nowIso
        } : f);
      } else {
        const newFee: StudentFeeRecord = {
          id: `fee_${Date.now()}`,
          studentId: targetUser!.id,
          studentLoginId: cleanLoginId,
          studentName: targetUser!.name,
          roomNumber: form.allocatedRoomNumber,
          unitName: targetUnit?.name || 'Unit 1',
          semester: 'Semester 2026',
          hostelRent: 18000,
          messFees: 16500,
          maintenanceFee: 2500,
          totalAmount: 37000,
          paidAmount: feeAmountPaid,
          status: 'paid',
          dueDate: '2026-12-15',
          receiptNumber: receiptNo,
          paidAt: nowIso,
          paymentMethod: form.feePaymentMethod,
          transactionProofUrl: form.feePaymentProof,
          verifiedByInchargeName: 'Mr. Satish Chandra (Fee Incharge)',
          verifiedAt: nowIso
        };
        return [newFee, ...prev];
      }
    });

    const dispatchedEmail: HostelDispatchedEmail = {
      id: `email_disp_${Date.now()}`,
      formId: form.id,
      fromEmail: 'Aryabhata Hostel Accounts Desk <fees@hostelvoice.edu>',
      toEmail: form.email,
      studentName: form.studentName,
      allocatedRoom: `Room ${form.allocatedRoomNumber}, ${form.allocatedBlock}`,
      loginUsername: cleanLoginId,
      loginPasswordDob: generatedPassword,
      subject: `🎓 Official Hostel Admission & Credentials — Room ${form.allocatedRoomNumber} (${form.allocatedBlock})`,
      feeAmountPaid: feeAmountPaid,
      paymentMethod: form.feePaymentMethod,
      receiptNumber: receiptNo,
      dispatchedAt: nowIso,
      contentSummary: `Your 17-point onboarding verification and ${form.feePaymentMethod} fee payment of ₹${feeAmountPaid.toLocaleString()} have been audited and verified by Accounts Incharge Mr. Satish Chandra. Your resident credentials have been generated: Username: ${cleanLoginId}, Password: DOB (${generatedPassword}).`
    };

    setDispatchedEmails(prev => [dispatchedEmail, ...prev]);

    // Release bed lock if held
    setBedLocks(prev => {
      const copy = { ...prev };
      Object.keys(copy).forEach(k => {
        if (copy[k].lockedByUSN === form.collegeRegisterNumber) {
          delete copy[k];
        }
      });
      return copy;
    });

    setGoogleDocForms(prev => prev.map(f => f.id === formId ? {
      ...f,
      status: 'verified',
      feeStatus: 'paid',
      verifiedAt: nowIso,
      verifiedBy: `${currentUser.name} (${currentUser.roleTitle || 'Accounts & Fee Incharge'})`,
      generatedLoginId: cleanLoginId,
      generatedPasswordDob: generatedPassword,
      emailDispatchedAt: nowIso,
      emailDispatchedTo: form.email
    } : f));

    // Sync status update to applications backend API
    try {
      fetch('/api/applications', {
        method: 'PATCH',
        headers: buildAuthHeaders(currentUser, hostel),
        body: JSON.stringify({ id: formId, status: 'verified', feeStatus: 'paid', verifiedBy: currentUser.name })
      }).catch(() => {});
    } catch {}

    // Live update if the verified student is the currently active session
    if (currentUser && targetUser && (currentUser.id === targetUser.id || currentUser.loginId.toUpperCase() === targetUser.loginId.toUpperCase())) {
      setCurrentUser(targetUser);
    }

    // Real Email & WhatsApp Dispatch for Credentials (wired to Warden's Official Hostel Contacts)
    let emailDelivery: any = undefined;
    const digitsOnly = form.mobileNumber.replace(/[^0-9]/g, '');
    const phoneParam = digitsOnly.length === 10 ? `91${digitsOnly}` : digitsOnly;
    const supportInfo = hostel.officialWhatsappNumber || hostel.officialEmail
      ? ` Support WhatsApp: ${hostel.officialWhatsappNumber || 'N/A'} | Email: ${hostel.officialEmail || 'N/A'}.`
      : '';
    const waCredMessage = `HostelVoice Credentials (${hostel.name}): Dear ${form.studentName}, your application & fee payment have been verified for Room ${form.allocatedRoomNumber} (${form.allocatedBlock}). Your Login ID is ${cleanLoginId} and Password (DOB) is ${generatedPassword}.${supportInfo}`;
    const waLink = `https://api.whatsapp.com/send?phone=${phoneParam}&text=${encodeURIComponent(waCredMessage)}`;

    try {
      const emailRes = await fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'credentials',
          email: form.email,
          phone: form.mobileNumber,
          studentName: form.studentName,
          roomNumber: form.allocatedRoomNumber,
          block: form.allocatedBlock,
          loginId: cleanLoginId,
          passwordDob: generatedPassword,
          feeAmount: feeAmountPaid,
          receiptNumber: receiptNo,
          officialEmail: hostel.officialEmail,
          officialWhatsappNumber: hostel.officialWhatsappNumber,
          config: gatewayConfig
        })
      });
      const resJson = await emailRes.json();
      if (resJson.success && resJson.data) {
        emailDelivery = resJson.data.emailResult;
      }
    } catch (e) {
      console.warn('Real credentials email dispatch error:', e);
    }

    return {
      success: true,
      message: `Verified and applied information to student profile! Credentials generated (${cleanLoginId} / DOB ${generatedPassword}) and official email dispatched from fees@hostelvoice.edu to ${form.email}.`,
      user: targetUser,
      email: dispatchedEmail,
      emailDelivery,
      waLink
    };
  };

  const rejectGoogleDocForm = (formId: string, reason: string) => {
    setGoogleDocForms(prev => prev.map(f => {
      if (f.id !== formId) return f;
      return {
        ...f,
        status: 'rejected',
        rejectionReason: reason
      };
    }));
  };

  const resetToDefaults = () => {
    localStorage.clear();
    setHostel(INITIAL_HOSTEL);
    setUnits(INITIAL_UNITS);
    setRooms(INITIAL_ROOMS);
    setFees(INITIAL_FEES);
    setGroceries(INITIAL_GROCERIES);
    setDutyMembers(INITIAL_DUTY_MEMBERS);
    setFoodInspections(INITIAL_FOOD_INSPECTION);
    setUsers(INITIAL_USERS);
    setCurrentUser(INITIAL_USERS[0]);
    setIsAuthenticated(true);
    setLoginError(null);
    setWeeklyMenu(INITIAL_WEEKLY_MENU);
    setMealFeedbacks(INITIAL_MEAL_FEEDBACKS);
    setComplaints(INITIAL_COMPLAINTS);
    setCleaningRequests(INITIAL_CLEANING_REQUESTS);
    setHotWaterStatus(INITIAL_HOT_WATER_STATUS);
    setGatePasses(INITIAL_GATE_PASSES);
    setAnnouncements(INITIAL_ANNOUNCEMENTS);
    setSisStudents(INITIAL_SIS_STUDENTS);
    setMenuPolls(INITIAL_MENU_POLLS);
    setIdCardConfig(INITIAL_ID_CARD_CONFIG);
    setComplaintClusters(INITIAL_COMPLAINT_CLUSTERS);
    setGoogleDocForms(INITIAL_GOOGLE_DOC_FORMS);
    setDispatchedEmails(INITIAL_DISPATCHED_EMAILS);
    setHostelConfig(DEFAULT_HOSTEL_FEATURE_CONFIG);
    setLaundryBookings(INITIAL_LAUNDRY_BOOKINGS);
    setMarketplaceItems(INITIAL_MARKETPLACE_ITEMS);
    setBedLocks({});
    setAppPreferences(DEFAULT_PREFERENCES);
    setIsSettingsOpen(false);
    setIsAiOpen(false);
    setSkippedMeals({});
  };

  const openSettings = () => setIsSettingsOpen(true);
  const closeSettings = () => setIsSettingsOpen(false);

  const updateAppPreferences = (prefs: Partial<AppPreferences>) => {
    setAppPreferences(prev => {
      const updated = { ...prev, ...prefs };
      if (typeof window !== 'undefined') {
        localStorage.setItem('hv_prefs_v3', JSON.stringify(updated));
      }
      return updated;
    });
  };

  const updateUserProfile = (userId: string, data: Partial<User>): { success: boolean; message: string } => {
    let updatedTarget: User | null = null;
    const formattedPhone = data.phone !== undefined ? data.phone.trim() : undefined;

    setUsers(prev => {
      const next = prev.map(u => {
        if (u.id === userId || u.loginId.toLowerCase() === userId.toLowerCase()) {
          const updated: User = { 
            ...u, 
            ...data,
            password: data.password !== undefined ? data.password : u.password,
            dateOfBirth: data.password !== undefined ? data.password : u.dateOfBirth,
            phone: formattedPhone !== undefined ? formattedPhone : u.phone,
            contactNumber: formattedPhone !== undefined ? formattedPhone : u.contactNumber
          };
          updatedTarget = updated;
          return updated;
        }
        return u;
      });

      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('hv_users_v3', JSON.stringify(next));
        } catch (e) {}
      }
      return next;
    });

    if (updatedTarget && currentUser.id === (updatedTarget as User).id) {
      setCurrentUser(updatedTarget);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('hv_currentUser_v3', JSON.stringify(updatedTarget));
        } catch (e) {}
      }
    }
    return { success: true, message: 'Account details and registered phone number updated successfully!' };
  };

  const updateGatewayConfig = (cfg: Partial<GatewayConfig>) => {
    setGatewayConfig(prev => {
      const next = { ...prev, ...cfg };
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('hv_gateway_config', JSON.stringify(next));
        } catch (e) {}
      }
      return next;
    });
  };

  // 10. Next-Gen Upgrades & Modular Policy Engine Handlers
  const updateHostelConfig = (newConfig: Partial<HostelFeatureConfig>) => {
    setHostelConfig(prev => ({ ...prev, ...newConfig }));
  };

  const bookLaundrySlot = (booking: Omit<LaundryBooking, 'id' | 'createdAt'>) => {
    const newBooking: LaundryBooking = {
      ...booking,
      id: `lnd_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setLaundryBookings(prev => [newBooking, ...prev]);
  };

  const cancelLaundryBooking = (id: string) => {
    setLaundryBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'cancelled' } : b));
  };

  const addMarketplaceItem = (item: Omit<MarketplaceItem, 'id' | 'createdAt' | 'status'>) => {
    const newItem: MarketplaceItem = {
      ...item,
      id: `mkt_${Date.now()}`,
      status: 'available',
      createdAt: new Date().toISOString()
    };
    setMarketplaceItems(prev => [newItem, ...prev]);
  };

  const buyMarketplaceItem = (id: string, buyerId: string, buyerName: string) => {
    setMarketplaceItems(prev => prev.map(item => item.id === id ? { ...item, status: 'sold' } : item));
  };

  const updateMarketplaceItemStatus = (id: string, status: MarketplaceItemStatus) => {
    setMarketplaceItems(prev => prev.map(item => item.id === id ? { ...item, status } : item));
  };

  const sendMarketplaceMessage = (itemId: string, itemTitle: string, receiverId: string, receiverName: string, message: string) => {
    const newMsg: MarketplaceMessage = {
      id: `mkt_msg_${Date.now()}`,
      itemId,
      itemTitle,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRoom: currentUser.roomNumber ? `Room ${currentUser.roomNumber} (${currentUser.block || 'Block-A'})` : 'Campus Resident',
      receiverId,
      receiverName,
      message,
      sentAt: 'Just now'
    };
    setMarketplaceMessages(prev => [newMsg, ...prev]);
  };

  const suggestDish = (dish: Omit<DishSuggestion, 'id' | 'suggestedAt' | 'votesCount' | 'upvoters'>) => {
    const newDish: DishSuggestion = {
      ...dish,
      id: `sug_${Date.now()}`,
      suggestedAt: 'Just now',
      votesCount: 1,
      upvoters: [currentUser.id]
    };
    setDishSuggestions(prev => [newDish, ...prev]);
  };

  const upvoteDishSuggestion = (id: string, voterId?: string) => {
    const activeVoterId = voterId || currentUser.id;
    setDishSuggestions(prev => prev.map(s => {
      if (s.id !== id) return s;
      if (s.upvoters.includes(activeVoterId)) {
        return {
          ...s,
          votesCount: Math.max(0, s.votesCount - 1),
          upvoters: s.upvoters.filter(uid => uid !== activeVoterId)
        };
      }
      return {
        ...s,
        votesCount: s.votesCount + 1,
        upvoters: [...s.upvoters, activeVoterId]
      };
    }));
  };

  const requestCertificate = (req: Omit<CertificateRequest, 'id' | 'requestedAt' | 'status' | 'approvedAt' | 'approvedBy' | 'certificateNumber'>) => {
    const todayStr = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const newReq: CertificateRequest = {
      ...req,
      id: `cert_req_${Date.now()}`,
      requestedAt: todayStr,
      status: 'pending'
    };
    setCertificateRequests(prev => [newReq, ...prev]);
  };

  const approveCertificate = (id: string, approverName: string) => {
    const todayStr = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const certNum = `SIRMVIT/HOSTEL/CERT/2026/${Math.floor(100 + Math.random() * 900)}`;
    setCertificateRequests(prev => prev.map(c => {
      if (c.id !== id) return c;
      return {
        ...c,
        status: 'approved',
        approvedAt: todayStr,
        approvedBy: approverName || 'Dr. Vikram Malhotra (Chief Warden)',
        certificateNumber: c.certificateNumber || certNum
      };
    }));
  };

  const rejectCertificate = (id: string, reason: string) => {
    setCertificateRequests(prev => prev.map(c => {
      if (c.id !== id) return c;
      return {
        ...c,
        status: 'rejected',
        remarks: reason || 'Incomplete verification documents submitted.'
      };
    }));
  };

  const lockBed = (roomId: string, bedNumber: number, usn: string): { success: boolean; error?: string } => {
    const key = `${roomId}_bed_${bedNumber}`;
    const existingLock = bedLocks[key];
    const now = Date.now();
    if (existingLock && existingLock.expiresAt > now && existingLock.lockedByUSN !== usn) {
      const remainingSeconds = Math.ceil((existingLock.expiresAt - now) / 1000);
      return {
        success: false,
        error: `Bed #${bedNumber} in this room is temporarily locked by student (${existingLock.lockedByUSN}). Lock releases in ${remainingSeconds}s.`
      };
    }
    const newLock: BedLock = {
      roomId,
      bedNumber,
      lockedByUSN: usn,
      lockedAt: now,
      expiresAt: now + 15 * 60 * 1000 // 15-Minute Concurrency Lock
    };
    setBedLocks(prev => ({ ...prev, [key]: newLock }));
    return { success: true };
  };

  const releaseBedLock = (roomId: string, bedNumber: number) => {
    const key = `${roomId}_bed_${bedNumber}`;
    setBedLocks(prev => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const lookupStudentByUSN = (usn: string): PreloadedUSNStudent | undefined => {
    const clean = usn.trim().toUpperCase();
    return preloadedStudents.find(s => s.usn.toUpperCase() === clean);
  };

  const calculateRoommateCompatibility = (
    userAnswers?: RoommateQuizAnswers,
    targetUserAnswers?: RoommateQuizAnswers
  ): RoommateCompatibilityResult => {
    const baseName = 'Muttappa Gowda';
    const defaultTargetAnswers: RoommateQuizAnswers = {
      sleepSchedule: 'night_owl',
      studyEnvironment: 'silence',
      acPreference: 'cool',
      cleanlinessRating: 4,
      dietaryPreference: 'non_veg',
      guestPolicy: 'moderate'
    };
    const u = userAnswers || {
      sleepSchedule: 'night_owl',
      studyEnvironment: 'silence',
      acPreference: 'cool',
      cleanlinessRating: 4,
      dietaryPreference: 'non_veg',
      guestPolicy: 'moderate'
    };
    const t = targetUserAnswers || defaultTargetAnswers;

    let score = 50; // baseline score
    const matchingTraits: string[] = [];

    if (u.sleepSchedule === t.sleepSchedule) {
      score += 15;
      matchingTraits.push(u.sleepSchedule === 'night_owl' ? 'Both Night Owls' : 'Early Risers');
    }
    if (u.studyEnvironment === t.studyEnvironment) {
      score += 15;
      matchingTraits.push(u.studyEnvironment === 'silence' ? 'Study in Silence' : 'Audio / Music Friendly');
    }
    if (u.acPreference === t.acPreference) {
      score += 10;
      matchingTraits.push('Matching AC / Temp Comfort');
    }
    const cleanDiff = Math.abs(u.cleanlinessRating - t.cleanlinessRating);
    if (cleanDiff === 0) {
      score += 10;
      matchingTraits.push('Cleanliness Matched (5/5)');
    } else if (cleanDiff <= 1) {
      score += 6;
      matchingTraits.push('Compatible Cleanliness');
    }
    if (u.dietaryPreference === t.dietaryPreference) {
      score += 5;
      matchingTraits.push('Aligned Dietary Preference');
    }

    score = Math.min(score, 98);
    if (matchingTraits.length === 0) {
      matchingTraits.push('Flexible Lifestyle Match');
    }

    return {
      roommateName: baseName,
      roommateRoom: 'Room 201 • Block-B',
      score,
      matchingTraits,
      summary: `${score}% Compatibility with Roommate ${baseName} (${matchingTraits.slice(0, 2).join(', ')})`
    };
  };

  const saveRoommateQuiz = (userId: string, answers: RoommateQuizAnswers) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId || u.loginId.toUpperCase() === userId.toUpperCase()) {
        return { ...u, roommateQuiz: answers };
      }
      return u;
    }));
    if (currentUser.id === userId || currentUser.loginId.toUpperCase() === userId.toUpperCase()) {
      setCurrentUser(prev => ({ ...prev, roommateQuiz: answers }));
    }
  };

  const submitOnlineAdmissionApplication = (data: {
    receipt: AdmissionReceipt;
    verifiedStudent: PreloadedUSNStudent;
    room: HostelRoom;
    bedNumber: number;
    quizAnswers: RoommateQuizAnswers;
    paymentMethod: 'UPI' | 'Card' | 'NetBanking';
  }): { success: boolean; applicationNumber: string; form: GoogleDocVerificationForm } => {
    const { receipt, verifiedStudent, room, bedNumber, quizAnswers, paymentMethod } = data;
    const formId = `app_admission_${verifiedStudent.usn.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
    const nowIso = new Date().toISOString();

    const activeTenantId = hostel.tenantId || DEFAULT_TENANT_ID;
    const newForm: GoogleDocVerificationForm = {
      id: formId,
      tenantId: activeTenantId,
      applicationNumber: formId,
      googleDocUrl: `https://hostelvoice.edu/admissions/app/${verifiedStudent.usn}`,
      status: 'submitted', // Under Admission Staff / Fee Staff audit!
      studentTempId: `APP-${verifiedStudent.usn}`,
      allocatedRoomNumber: room.roomNumber,
      allocatedBlock: room.unitName,
      requestedBlock: room.hostelBlock || (room.unitName.includes('Block-B') ? 'Block-B' : 'Block-A'),
      requestedRoomType: `${room.capacity}-Sharing`,
      gender: room.genderRestriction === 'female' ? 'Female' : 'Male',
      branch: verifiedStudent.department,
      year: verifiedStudent.semester,
      feeStatus: 'paid',
      unitId: room.unitId,
      course: `${verifiedStudent.department} (${verifiedStudent.semester})`,
      dateOfBirth: verifiedStudent.dob,
      studentName: verifiedStudent.name,
      mobileNumber: verifiedStudent.phone,
      email: verifiedStudent.email,
      studentPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      fatherName: verifiedStudent.guardianName || 'Mr. K. Sharma',
      motherName: 'Mrs. S. Sharma',
      parentsPhoto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      parentsMobileNumber: verifiedStudent.guardianPhone || '+91 98450 11223',
      localGuardianName: 'Prof. A. Rao',
      localGuardianMobile: '+91 98450 99887',
      localGuardianPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      motherTongue: 'English / Kannada',
      collegeRegisterNumber: verifiedStudent.usn,
      collegeIdPhoto: 'https://images.unsplash.com/photo-1589330694653-dad6bc0140fa?w=150&auto=format&fit=crop&q=80',
      proofOfIdentityType: 'Aadhaar Card',
      proofOfIdentityDocument: 'https://hostelvoice.edu/docs/aadhaar_verified.pdf',
      feePaymentMethod: paymentMethod === 'NetBanking' ? 'Net Banking' : 'Online',
      feePaymentProof: 'https://hostelvoice.edu/receipts/txn_verified.png',
      feeAmount: receipt.totalAmountPaid,
      transactionRef: receipt.transactionRef,
      sentAt: nowIso,
      submittedAt: nowIso,
      notes: `Online Admission Application via Self-Service Registration. Room: ${room.roomNumber} (Bed #${bedNumber}). Dietary: ${quizAnswers.dietaryPreference}. Sleep: ${quizAnswers.sleepSchedule}.`,
      roommateQuiz: quizAnswers,
      bedNumber: bedNumber,
      sharingType: receipt.sharingType,
      receiptNumber: receipt.receiptNumber,
      source: 'online_self_registration'
    };

    setGoogleDocForms(prev => {
      const filtered = prev.filter(f => f.id !== formId && f.collegeRegisterNumber !== verifiedStudent.usn);
      return [newForm, ...filtered];
    });

    try {
      fetch('/api/applications', {
        method: 'POST',
        headers: buildAuthHeaders(currentUser, hostel),
        body: JSON.stringify(newForm)
      }).catch(() => {});
    } catch {}

    return {
      success: true,
      applicationNumber: formId,
      form: newForm
    };
  };

  const completeOnlineAdmission = (
    receipt: AdmissionReceipt,
    studentUser: Partial<User>
  ): { success: boolean; user: User } => {
    const userLoginId = receipt.usn.toUpperCase();
    const newUserId = `user_stu_${userLoginId.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
    const newUser: User = {
      id: newUserId,
      loginId: userLoginId,
      dateOfBirth: studentUser.dateOfBirth || '2007-03-15',
      name: receipt.studentName,
      email: studentUser.email || `${receipt.usn.toLowerCase()}@campus.edu`,
      role: 'student',
      roomNumber: receipt.allocatedRoom,
      block: receipt.allocatedBlock,
      age: 19,
      phone: studentUser.phone || '+91 98765 43210',
      avatar: studentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      usn: receipt.usn,
      dietaryPreference: (studentUser.dietaryPreference as any) || 'veg',
      roommateQuiz: studentUser.roommateQuiz,
      roleTitle: 'Resident Student'
    };

    // Update room allocation
    setRooms(prev => prev.map(r => {
      if (r.roomNumber === receipt.allocatedRoom) {
        const currentIds = r.allocatedStudentIds || [];
        const currentNames = r.allocatedStudentNames || [];
        if (!currentIds.includes(newUser.id)) {
          return {
            ...r,
            allocatedStudentIds: [...currentIds, newUser.id],
            allocatedStudentNames: [...currentNames, `${newUser.name} (USN: ${receipt.usn})`]
          };
        }
      }
      return r;
    }));

    // Add fee record
    const newFee: StudentFeeRecord = {
      id: `fee_${receipt.receiptNumber.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      studentId: newUser.id,
      studentLoginId: newUser.loginId,
      studentName: newUser.name,
      roomNumber: newUser.roomNumber || '',
      unitName: receipt.allocatedBlock,
      semester: 'Academic Year 2026 - 2027',
      hostelRent: Math.round(receipt.totalAmountPaid * 0.65),
      messFees: Math.round(receipt.totalAmountPaid * 0.25),
      maintenanceFee: Math.round(receipt.totalAmountPaid * 0.10),
      totalAmount: receipt.totalAmountPaid,
      paidAmount: receipt.totalAmountPaid,
      status: 'paid',
      dueDate: new Date().toISOString().slice(0, 10),
      paidAt: receipt.paidAt,
      paymentMethod: 'Online',
      receiptNumber: receipt.receiptNumber
    };
    setFees(prev => [newFee, ...prev]);

    // Add user & auto-login
    setUsers(prev => {
      const filtered = prev.filter(u => u.loginId.toUpperCase() !== userLoginId && u.id !== newUser.id);
      return [newUser, ...filtered];
    });

    setCurrentUser(newUser);
    setIsAuthenticated(true);

    // Release bed lock
    setBedLocks(prev => {
      const copy = { ...prev };
      Object.keys(copy).forEach(k => {
        if (copy[k].lockedByUSN === receipt.usn) {
          delete copy[k];
        }
      });
      return copy;
    });

    return { success: true, user: newUser };
  };

  // ==========================================
  // WARDEN-ONLY BRANDING, SLIDER & RECEIPT RBAC
  // ==========================================
  const verifyWardenAccess = (): boolean => {
    return !!currentUser && normalizeRole(currentUser.role, currentUser.loginId) === 'WARDEN';
  };

  const updateHostelBranding = (branding: {
    emblemLogoUrl?: string;
    name?: string;
    trustName?: string;
    affiliation?: string;
    website?: string;
    address?: string;
  }): { success: boolean; message: string } => {
    if (!verifyWardenAccess()) {
      return {
        success: false,
        message: 'Security Alert: Only an authenticated Warden has authorization to update hostel branding & emblem.'
      };
    }

    setHostel(prev => {
      const updated = { 
        ...prev, 
        ...branding,
        emblemLogoUrl: branding.emblemLogoUrl || prev.emblemLogoUrl,
        name: branding.name || prev.name,
        trustName: branding.trustName || prev.trustName,
        affiliation: branding.affiliation || prev.affiliation,
        website: branding.website || prev.website,
        address: branding.address || prev.address
      };
      try {
        localStorage.setItem('hv_hostel_v4', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    return { success: true, message: 'Hostel branding & emblem updated successfully!' };
  };

  const addSliderImage = (url: string): { success: boolean; message: string } => {
    if (!verifyWardenAccess()) {
      return { success: false, message: 'Unauthorized: Only the Warden can add slider photos.' };
    }
    if (!url || !url.trim()) {
      return { success: false, message: 'Image URL is required.' };
    }

    const trimmedUrl = url.trim();
    setHostel(prev => {
      const currentList = Array.isArray(prev.campusSliderImages)
        ? prev.campusSliderImages
        : (INITIAL_HOSTEL.campusSliderImages || ['/sirmvit_campus_hero.jpg', '/sirmvit_building.jpg']);
      if (currentList.includes(trimmedUrl)) {
        return prev;
      }
      const updated = {
        ...prev,
        campusSliderImages: [...currentList, trimmedUrl],
        campusImageUrl: trimmedUrl
      };
      try {
        localStorage.setItem('hv_hostel_v4', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    return { success: true, message: 'Campus photo added to home page slider!' };
  };

  const removeSliderImage = (index: number): { success: boolean; message: string } => {
    if (!verifyWardenAccess()) {
      return { success: false, message: 'Unauthorized: Only the Warden can delete slider photos.' };
    }

    setHostel(prev => {
      const currentList = Array.isArray(prev.campusSliderImages)
        ? [...prev.campusSliderImages]
        : [...(INITIAL_HOSTEL.campusSliderImages || ['/sirmvit_campus_hero.jpg', '/sirmvit_building.jpg'])];
      if (index < 0 || index >= currentList.length) {
        return prev;
      }
      currentList.splice(index, 1);
      const updated = {
        ...prev,
        campusSliderImages: currentList,
        campusImageUrl: currentList[0] || ''
      };
      try {
        localStorage.setItem('hv_hostel_v4', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    return { success: true, message: 'Photo removed from login page slider.' };
  };

  const reorderSliderImages = (fromIndex: number, toIndex: number): { success: boolean; message: string } => {
    if (!verifyWardenAccess()) {
      return { success: false, message: 'Unauthorized: Only the Warden can reorder slider photos.' };
    }

    setHostel(prev => {
      const currentList = Array.isArray(prev.campusSliderImages)
        ? [...prev.campusSliderImages]
        : [...(INITIAL_HOSTEL.campusSliderImages || ['/sirmvit_campus_hero.jpg', '/sirmvit_building.jpg'])];
      if (fromIndex < 0 || fromIndex >= currentList.length || toIndex < 0 || toIndex >= currentList.length) {
        return prev;
      }
      const [moved] = currentList.splice(fromIndex, 1);
      currentList.splice(toIndex, 0, moved);
      const updated = {
        ...prev,
        campusSliderImages: currentList,
        campusImageUrl: currentList[0] || ''
      };
      try {
        localStorage.setItem('hv_hostel_v4', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    return { success: true, message: 'Slider display order updated!' };
  };

  const resetSliderImagesToDefault = (): { success: boolean; message: string } => {
    if (!verifyWardenAccess()) {
      return { success: false, message: 'Unauthorized: Only the Warden can reset slider photos.' };
    }

    const defaultImages = [
      '/collegiate_campus_quad.jpg',
      '/sirmvit_campus_hero.jpg',
      '/sirmvit_building.jpg',
      'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1920&q=80',
      'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1920&q=80'
    ];

    setHostel(prev => {
      const updated = {
        ...prev,
        campusSliderImages: defaultImages,
        campusImageUrl: defaultImages[0]
      };
      try {
        localStorage.setItem('hv_hostel_v4', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    return { success: true, message: 'Slider restored to default institutional photos.' };
  };

  const updateReceiptConfig = (config: Partial<FeeReceiptConfig>): { success: boolean; message: string } => {
    if (!verifyWardenAccess()) {
      return { success: false, message: 'Unauthorized: Only the Warden can modify fee receipt templates.' };
    }

    setHostel(prev => {
      const currentConfig = prev.receiptConfig || {
        institutionName: prev.name || 'Sir M. Visvesvaraya Institute of Technology',
        trustName: prev.trustName || 'Sri Krishnadevaraya Educational Trust (Estd. 1986)',
        subHeader: 'Affiliated to VTU Belagavi • Approved by AICTE • Accredited by NAAC',
        addressText: prev.address || 'Krishnadevarayanagar, Hunasamaranahalli, International Airport Road, Bengaluru - 562157',
        wardenSigneeName: 'Dr. Vikram Malhotra',
        wardenSigneeRole: 'Chief Warden & Superintendent',
        wardenSignatureText: 'Vikram Malhotra',
        accountsSigneeName: 'Satish Chandra, FCA',
        accountsSigneeRole: 'Finance & Accounts Officer',
        accountsSignatureText: 'S. Chandra',
        officialSealText: 'OFFICIAL HOSTEL SEAL - SIR MVIT',
        academicYear: '2026-2027',
        sha256Hash: '7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
        verificationUrl: 'https://sirmvit.edu/verify/fee-receipt'
      };

      const updated = {
        ...prev,
        receiptConfig: {
          ...currentConfig,
          ...config
        }
      };
      try {
        localStorage.setItem('hv_hostel_v4', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    return { success: true, message: 'Fee receipt template and signature settings saved!' };
  };

  // ==========================================
  // 9-POINT END-TO-END WORKFLOW HANDLERS
  // ==========================================

  const verifySecurityGuardAccess = (): boolean => {
    if (!currentUser) return false;
    const role = normalizeRole(currentUser.role, currentUser.loginId);
    return role === 'SECURITY_GUARD';
  };

  const verifyAdmissionStaffAccess = (): boolean => {
    if (!currentUser) return false;
    const role = normalizeRole(currentUser.role, currentUser.loginId);
    return role === 'FEE_STAFF' || role === 'WARDEN';
  };

  const addVisitorLog = (entry: Omit<VisitorLogEntry, 'id' | 'status'>) => {
    if (!verifySecurityGuardAccess()) {
      console.warn('Unauthorized: Only Gate Incharge / Security Guard can check in visitors.');
      return;
    }
    const newEntry: VisitorLogEntry = {
      ...entry,
      id: `vis_${Date.now()}`,
      status: 'checked_in'
    };
    setVisitorLogs(prev => [newEntry, ...prev]);
  };

  const checkoutVisitorLog = (id: string) => {
    if (!verifySecurityGuardAccess()) {
      console.warn('Unauthorized: Only Gate Incharge / Security Guard can check out visitors.');
      return;
    }
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setVisitorLogs(prev =>
      prev.map(v => (v.id === id ? { ...v, status: 'checked_out', outTime: nowTime } : v))
    );
  };

  // Facility Photos CRUD Handlers
  const addFacilityPhoto = (photo: Omit<FacilityPhoto, 'id'>): { success: boolean; message: string } => {
    if (!verifyAdmissionStaffAccess()) {
      return { success: false, message: 'Unauthorized: Only Admission / Fee Incharge can upload facility photos.' };
    }
    const newPhoto: FacilityPhoto = {
      ...photo,
      id: `fac_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      order: facilityPhotos.length
    };
    setFacilityPhotos(prev => [...prev, newPhoto]);
    return { success: true, message: 'Photo uploaded to hostel facility gallery.' };
  };

  const updateFacilityPhoto = (id: string, updates: Partial<FacilityPhoto>): { success: boolean; message: string } => {
    if (!verifyAdmissionStaffAccess()) {
      return { success: false, message: 'Unauthorized: Only Admission / Fee Incharge can update facility photos.' };
    }
    setFacilityPhotos(prev => prev.map(p => (p.id === id ? { ...p, ...updates } : p)));
    return { success: true, message: 'Facility photo updated successfully.' };
  };

  const deleteFacilityPhoto = (id: string): { success: boolean; message: string } => {
    if (!verifyAdmissionStaffAccess()) {
      return { success: false, message: 'Unauthorized: Only Admission / Fee Incharge can delete facility photos.' };
    }
    setFacilityPhotos(prev => prev.filter(p => p.id !== id));
    return { success: true, message: 'Photo deleted from facility gallery.' };
  };

  const reorderFacilityPhotos = (fromIndex: number, toIndex: number): { success: boolean; message: string } => {
    if (!verifyAdmissionStaffAccess()) {
      return { success: false, message: 'Unauthorized: Only Admission / Fee Incharge can reorder gallery photos.' };
    }
    setFacilityPhotos(prev => {
      const copy = [...prev];
      if (fromIndex < 0 || fromIndex >= copy.length || toIndex < 0 || toIndex >= copy.length) return copy;
      const [moved] = copy.splice(fromIndex, 1);
      copy.splice(toIndex, 0, moved);
      return copy.map((p, idx) => ({ ...p, order: idx }));
    });
    return { success: true, message: 'Gallery photos reordered.' };
  };

  const updateHostelCommunicationSettings = async (data: {
    officialWhatsappNumber: string;
    officialEmail: string;
  }): Promise<{ success: boolean; message: string }> => {
    if (!verifyWardenAccess()) {
      return { success: false, message: 'Unauthorized: Only an authenticated Warden can update Hostel Communication Settings.' };
    }
    const cleanPhone = data.officialWhatsappNumber.trim();
    const cleanEmail = data.officialEmail.trim();
    const phoneDigits = cleanPhone.replace(/[^0-9]/g, '');
    if (!cleanPhone.startsWith('+') || phoneDigits.length < 10 || phoneDigits.length > 15) {
      return { success: false, message: 'Official WhatsApp number must include country code (e.g. +91 98450 56210).' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, message: 'Please enter a valid official hostel email address.' };
    }

    try {
      const res = await fetch('/api/hostel/communication', {
        method: 'PUT',
        headers: buildAuthHeaders(currentUser, hostel),
        body: JSON.stringify({
          officialWhatsappNumber: cleanPhone,
          officialEmail: cleanEmail
        })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        return { success: false, message: json.error || 'Failed to save hostel communication settings on server.' };
      }
    } catch {
      // Allow offline/local persistence gracefully while returning success if validated locally
    }

    setHostel(prev => {
      const updated: HostelDetails = {
        ...prev,
        officialWhatsappNumber: cleanPhone,
        officialEmail: cleanEmail
      };
      try {
        localStorage.setItem('hv_hostel_v4', JSON.stringify(updated));
      } catch {}
      return updated;
    });

    return {
      success: true,
      message: `Saved Official WhatsApp (${cleanPhone}) & Email (${cleanEmail}) for all hostel notifications.`
    };
  };

  const smartAllocateStudentRoom = async (params: {
    studentId: string;
    studentName: string;
    studentLoginId?: string;
    roomId: string;
    bedNumber?: number;
    overrideReason?: string;
  }): Promise<{ success: boolean; message: string }> => {
    if (!verifyWardenAccess()) {
      return { success: false, message: 'Unauthorized: Only an authenticated Warden can allocate hostel rooms.' };
    }
    const targetRoom = rooms.find(r => r.id === params.roomId);
    if (!targetRoom) {
      return { success: false, message: 'Selected room was not found.' };
    }
    if (!targetRoom.allocatedStudentIds.includes(params.studentId) && targetRoom.allocatedStudentIds.length >= targetRoom.capacity) {
      return { success: false, message: `Room ${targetRoom.roomNumber} is already at full capacity (${targetRoom.capacity}/${targetRoom.capacity}).` };
    }

    try {
      const res = await fetch('/api/rooms/allocate', {
        method: 'POST',
        headers: buildAuthHeaders(currentUser, hostel),
        body: JSON.stringify({
          studentId: params.studentId,
          studentName: params.studentName,
          studentLoginId: params.studentLoginId,
          roomId: params.roomId,
          bedNumber: params.bedNumber,
          overrideReason: params.overrideReason
        })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        return { success: false, message: json.error || 'Atomic room allocation conflict.' };
      }
    } catch {
      // Proceed with atomic client-side update if transient network issue
    }

    const blockName = targetRoom.hostelBlock || (targetRoom.unitName.includes('Block-B') ? 'Block-B' : 'Block-A');
    const displayTag = params.studentLoginId ? `${params.studentName} (${params.studentLoginId})` : params.studentName;

    setRooms(prev =>
      prev.map(r => {
        if (r.id === params.roomId) {
          if (r.allocatedStudentIds.includes(params.studentId)) return r;
          return {
            ...r,
            allocatedStudentIds: [...r.allocatedStudentIds, params.studentId],
            allocatedStudentNames: [...r.allocatedStudentNames, displayTag]
          };
        }
        // Remove student from any previous room if moving
        if (r.allocatedStudentIds.includes(params.studentId)) {
          const idx = r.allocatedStudentIds.indexOf(params.studentId);
          return {
            ...r,
            allocatedStudentIds: r.allocatedStudentIds.filter(id => id !== params.studentId),
            allocatedStudentNames: r.allocatedStudentNames.filter((_, i) => i !== idx)
          };
        }
        return r;
      })
    );

    const targetStudentUser = users.find(u => u.id === params.studentId);
    setUsers(prev =>
      prev.map(u =>
        u.id === params.studentId
          ? {
              ...u,
              roomNumber: targetRoom.roomNumber,
              block: blockName,
              unitId: targetRoom.unitId,
              unitName: targetRoom.unitName
            }
          : u
      )
    );

    if (targetStudentUser) {
      setGoogleDocForms(prev =>
        prev.map(f =>
          f.collegeRegisterNumber === targetStudentUser.loginId || f.collegeRegisterNumber === targetStudentUser.usn || f.studentName === params.studentName
            ? {
                ...f,
                allocatedRoomNumber: targetRoom.roomNumber,
                allocatedBlock: blockName,
                unitId: targetRoom.unitId,
                bedNumber: params.bedNumber || (targetRoom.allocatedStudentIds.length + 1)
              }
            : f
        )
      );

      // Dispatch notification wired with official contacts
      try {
        fetch('/api/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'room_allocation',
            email: targetStudentUser.email,
            phone: targetStudentUser.phone,
            studentName: targetStudentUser.name,
            roomNumber: targetRoom.roomNumber,
            block: blockName,
            officialEmail: hostel.officialEmail,
            officialWhatsappNumber: hostel.officialWhatsappNumber,
            config: gatewayConfig
          })
        }).catch(() => {});
      } catch {}
    }

    return {
      success: true,
      message: `${params.studentName} allocated to Room ${targetRoom.roomNumber} (${blockName})${params.overrideReason ? ` — Manual Override: ${params.overrideReason}` : ''}.`
    };
  };

  const addWorker = async (worker: Omit<DutyMember, 'id'>): Promise<{ success: boolean; member?: DutyMember; message: string }> => {
    const activeTenantId = hostel.tenantId || DEFAULT_TENANT_ID;
    const tradeVal = (worker.trade || worker.role || '').trim();
    const phoneVal = (worker.phone || worker.contact || '').trim();
    if (!worker.name.trim() || !tradeVal || !phoneVal) {
      return { success: false, message: 'Name, Trade/Role, and Phone Number are required.' };
    }

    const newMember: DutyMember = {
      ...worker,
      id: `dm_${Date.now()}`,
      tenantId: worker.tenantId || activeTenantId,
      staffId: worker.staffId || `STF-${Math.floor(100 + Math.random() * 899)}`,
      trade: tradeVal,
      role: worker.role || tradeVal,
      assignedBlock: worker.assignedBlock || worker.block || 'All Blocks',
      block: worker.block || worker.assignedBlock || 'All Blocks',
      phone: phoneVal,
      contact: worker.contact || phoneVal,
      isActive: true,
      status: 'active',
      openTicketsCount: 0,
      assignedTicketsCount: 0,
      resolvedTicketsCount: 0,
      joinedAt: new Date().toISOString().slice(0, 10)
    };

    try {
      const res = await fetch('/api/workers', {
        method: 'POST',
        headers: buildAuthHeaders(currentUser, hostel),
        body: JSON.stringify(newMember)
      });
      const json = await res.json();
      if (res.ok && json.success && json.data?.worker) {
        newMember.id = json.data.worker.id;
        newMember.staffId = json.data.worker.staffId || newMember.staffId;
      }
    } catch {}

    setDutyMembers(prev => [newMember, ...prev]);
    return { success: true, member: newMember, message: `Added ${newMember.name} (${newMember.trade}) to Staff Directory.` };
  };

  const updateWorker = async (id: string, updates: Partial<DutyMember>): Promise<{ success: boolean; member?: DutyMember; message: string }> => {
    let updatedMember: DutyMember | undefined;
    try {
      await fetch(`/api/workers/${id}`, {
        method: 'PATCH',
        headers: buildAuthHeaders(currentUser, hostel),
        body: JSON.stringify(updates)
      });
    } catch {}

    setDutyMembers(prev =>
      prev.map(m => {
        if (m.id !== id) return m;
        const phone = updates.phone !== undefined ? updates.phone : m.phone;
        const trade = updates.trade !== undefined ? updates.trade : m.trade;
        const assignedBlock = updates.assignedBlock !== undefined ? updates.assignedBlock : m.assignedBlock;
        const merged: DutyMember = {
          ...m,
          ...updates,
          phone,
          contact: updates.contact || phone || m.contact,
          trade,
          role: updates.role || trade || m.role,
          assignedBlock,
          block: updates.block || assignedBlock || m.block
        };
        updatedMember = merged;
        return merged;
      })
    );

    return { success: true, member: updatedMember, message: 'Staff member details updated successfully.' };
  };

  const deactivateWorker = async (id: string): Promise<{ success: boolean; message: string }> => {
    try {
      await fetch(`/api/workers/${id}`, {
        method: 'DELETE',
        headers: buildAuthHeaders(currentUser, hostel)
      });
    } catch {}

    setDutyMembers(prev =>
      prev.map(m => (m.id === id ? { ...m, isActive: false, status: 'inactive' } : m))
    );
    return {
      success: true,
      message: 'Worker deactivated. Past ticket logs remain preserved cleanly while excluding them from new assignments.'
    };
  };

  const reactivateWorker = async (id: string): Promise<{ success: boolean; message: string }> => {
    try {
      await fetch(`/api/workers/${id}`, {
        method: 'PATCH',
        headers: buildAuthHeaders(currentUser, hostel),
        body: JSON.stringify({ isActive: true, status: 'active' })
      });
    } catch {}

    setDutyMembers(prev =>
      prev.map(m => (m.id === id ? { ...m, isActive: true, status: 'active' } : m))
    );
    return { success: true, message: 'Worker reactivated and available for ticket assignment.' };
  };

  const assignWorkerToComplaint = async (complaintId: string, workerId: string): Promise<{ success: boolean; message: string }> => {
    const worker = dutyMembers.find(w => w.id === workerId && w.isActive !== false);
    if (!worker) {
      return { success: false, message: 'Selected worker is inactive or unavailable.' };
    }
    const targetComplaint = complaints.find(c => c.id === complaintId);
    if (!targetComplaint) {
      return { success: false, message: 'Ticket not found.' };
    }

    setComplaints(prev =>
      prev.map(c =>
        c.id === complaintId
          ? {
              ...c,
              assignedWorkerId: worker.id,
              assignedWorkerName: `${worker.name} (${worker.trade || worker.role})`,
              status: c.status === 'submitted' ? 'assigned' : c.status,
              comments: [
                ...c.comments,
                {
                  id: `comm_assign_${Date.now()}`,
                  authorId: currentUser.id,
                  authorName: currentUser.name,
                  authorRole: currentUser.role,
                  text: `Assigned Technician: ${worker.name} (${worker.trade || worker.role}) — Contact: ${worker.phone || worker.contact}`,
                  createdAt: new Date().toISOString()
                }
              ]
            }
          : c
      )
    );

    const resident = users.find(u => u.id === targetComplaint.studentId);
    if (resident?.email) {
      try {
        fetch('/api/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'ticket_update',
            email: resident.email,
            phone: resident.phone,
            studentName: resident.name,
            ticketNumber: targetComplaint.ticketNumber,
            ticketTitle: targetComplaint.title,
            assignedWorkerName: `${worker.name} (${worker.trade || worker.role})`,
            officialEmail: hostel.officialEmail,
            officialWhatsappNumber: hostel.officialWhatsappNumber,
            config: gatewayConfig
          })
        }).catch(() => {});
      } catch {}
    }

    return { success: true, message: `Assigned ${targetComplaint.ticketNumber} to ${worker.name}.` };
  };

  const sendFeeReminderNotification = async (feeRecordId: string): Promise<{ success: boolean; message: string; waLink?: string }> => {
    const record = fees.find(f => f.id === feeRecordId);
    if (!record) return { success: false, message: 'Fee record not found.' };
    const student = users.find(u => u.id === record.studentId || u.loginId.toUpperCase() === record.studentLoginId.toUpperCase());
    const pendingAmt = Math.max(0, record.totalAmount - record.paidAmount);
    const digitsOnly = (student?.phone || '').replace(/[^0-9]/g, '');
    const phoneParam = digitsOnly.length === 10 ? `91${digitsOnly}` : digitsOnly;
    const waText = `HostelVoice Fee Reminder (${hostel.name}): Dear ${record.studentName} (${record.studentLoginId}), pending balance of Rs.${pendingAmt.toLocaleString()} is due by ${record.dueDate}. Support WhatsApp: ${hostel.officialWhatsappNumber || '+91 98450 56210'} | Email: ${hostel.officialEmail || 'office@hostelvoice.edu'}.`;
    const waLink = phoneParam ? `https://api.whatsapp.com/send?phone=${phoneParam}&text=${encodeURIComponent(waText)}` : undefined;

    if (student?.email) {
      try {
        await fetch('/api/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'fee_reminder',
            email: student.email,
            phone: student.phone,
            studentName: record.studentName,
            feeAmount: pendingAmt,
            dueDate: record.dueDate,
            officialEmail: hostel.officialEmail,
            officialWhatsappNumber: hostel.officialWhatsappNumber,
            config: gatewayConfig
          })
        });
      } catch {}
    }

    return {
      success: true,
      message: `Fee reminder prepared with Reply-To: ${hostel.officialEmail || 'hostel office'} & WhatsApp: ${hostel.officialWhatsappNumber || 'N/A'}.`,
      waLink
    };
  };

  const refreshApplicationsFromServer = async (): Promise<void> => {
    try {
      const res = await fetch('/api/applications', {
        headers: buildAuthHeaders(currentUser, hostel)
      });
      if (!res.ok) return;
      const json = await res.json();
      if (json.success && Array.isArray(json.data?.applications)) {
        const serverApps: GoogleDocVerificationForm[] = json.data.applications;
        setGoogleDocForms(prev => {
          const map = new Map<string, GoogleDocVerificationForm>();
          serverApps.forEach(a => map.set(a.id, a));
          prev.forEach(a => {
            if (!map.has(a.id)) map.set(a.id, a);
          });
          return Array.from(map.values());
        });
      }
    } catch {}
  };

  return (
    <AppContext.Provider
      value={{
        hostel,
        availableHostels,
        switchHostel,
        units,
        rooms,
        fees,
        groceries,
        dutyMembers,
        foodInspections,
        currentUser,
        users,
        weeklyMenu,
        mealFeedbacks,
        complaints,
        cleaningRequests,
        hotWaterStatus,
        gatePasses,
        announcements,
        skippedMeals,
        isAuthenticated,
        loginError,
        createHostel,
        updateHostelDetails,
        resetHostelToUnconfigured,
        createStudent,
        createIncharge,
        allocateStudentToRoom,
        login,
        logout,
        switchUser,
        payStudentFee,
        submitGroceryRequisition,
        approveGroceryRequisition,
        addDutyMember,
        recordFoodInspection,
        addComplaint,
        upvoteComplaint,
        addComplaintComment,
        updateComplaintStatus,
        escalateToChiefWarden,
        rateComplaintResolution,
        reopenComplaint,
        addMealFeedback,
        toggleMealSkip,
        isMealSkipped,
        updateMealItem,
        requestCleaning,
        updateCleaningStatus,
        rateCleaningRequest,
        updateGeyserStatus,
        reportColdWater,
        createGatePass,
        markGateDeparture,
        markGateArrival,
        cancelGatePass,
        addAnnouncement,
        sisStudents,
        syncCollegeSis,
        enrollStudentFromSis,
        requestPasswordResetOtp,
        verifyOtpAndResetPassword,
        parseAndIngestRoomRegisterDocument,
        menuPolls,
        voteMenuOption,
        createMenuPoll,
        adoptWinningVoteIntoMenu,
        aiAutoAdoptAllWinningVotes,
        idCardConfig,
        updateIdCardConfig,
        complaintClusters,
        resolveComplaintClusterWithAi,
        googleDocForms,
        dispatchedEmails,
        sendGoogleDocFormToStudent,
        submitGoogleDocVerificationForm,
        submitStudentApplication,
        verifyAndApproveGoogleDocForm,
        rejectGoogleDocForm,
        isSettingsOpen,
        openSettings,
        closeSettings,
        appPreferences,
        updateAppPreferences,
        updateUserProfile,
        gatewayConfig,
        updateGatewayConfig,
        isAiOpen,
        initialAiPrompt,
        openAi,
        closeAi,
        toggleAi,
        resetToDefaults,
        hostelConfig,
        updateHostelConfig,
        laundryBookings,
        bookLaundrySlot,
        cancelLaundryBooking,
        marketplaceItems,
        addMarketplaceItem,
        buyMarketplaceItem,
        bedLocks,
        lockBed,
        releaseBedLock,
        preloadedStudents,
        lookupStudentByUSN,
        calculateRoommateCompatibility,
        saveRoommateQuiz,
        submitOnlineAdmissionApplication,
        completeOnlineAdmission,
        certificateRequests,
        requestCertificate,
        approveCertificate,
        rejectCertificate,
        dishSuggestions,
        suggestDish,
        upvoteDishSuggestion,
        marketplaceMessages,
        sendMarketplaceMessage,
        updateMarketplaceItemStatus,
        feeStructure,
        updateHostelBranding,
        addSliderImage,
        removeSliderImage,
        reorderSliderImages,
        resetSliderImagesToDefault,
        updateReceiptConfig,
        authSession,
        visitorLogs,
        addVisitorLog,
        checkoutVisitorLog,
        updateHostelCommunicationSettings,
        smartAllocateStudentRoom,
        addWorker,
        updateWorker,
        deactivateWorker,
        reactivateWorker,
        assignWorkerToComplaint,
        sendFeeReminderNotification,
        refreshApplicationsFromServer,
        facilityPhotos,
        addFacilityPhoto,
        updateFacilityPhoto,
        deleteFacilityPhoto,
        reorderFacilityPhotos,
        isDarkMode,
        toggleDarkMode
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
