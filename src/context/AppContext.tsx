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
  AdmissionReceipt
} from '@/types';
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
  PRELOADED_USN_DATABASE
} from '@/lib/mockData';

interface AppContextType {
  // Hostel Info
  hostel: HostelDetails;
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
  }) => void;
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
    paymentMethod?: 'Online' | 'Cash' | 'Net Banking' | 'Cheque or DD', 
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
}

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
  // Default to Rahul Sharma (Age 21 student in Room 304, Block-B)
  const [currentUser, setCurrentUser] = useState<User>(INITIAL_USERS[0]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [loginError, setLoginError] = useState<string | null>(null);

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

      if (savedHostel) setHostel(JSON.parse(savedHostel));
      if (savedUnits) setUnits(JSON.parse(savedUnits));

      if (savedRooms) {
        let loadedRooms: HostelRoom[] = JSON.parse(savedRooms);
        // Clean any old mock student IDs
        loadedRooms = loadedRooms.map(r => ({
          ...r,
          allocatedStudentIds: r.allocatedStudentIds.filter(id => id !== 'user_student_1' && id !== 'user_student_2' && id !== 'user_student_6' && id !== 'user_student_7'),
          allocatedStudentNames: r.allocatedStudentNames.filter(n => !n.includes('Rahul') && !n.includes('Priya') && !n.includes('Amit') && !n.includes('Devendra'))
        }));
        setRooms(loadedRooms);
      } else {
        setRooms(INITIAL_ROOMS);
      }

      if (savedFees) {
        let loadedFees: StudentFeeRecord[] = JSON.parse(savedFees);
        loadedFees = loadedFees.filter(f => f.studentId !== 'user_student_1' && f.studentId !== 'user_student_2');
        setFees(loadedFees);
      } else {
        setFees(INITIAL_FEES);
      }

      if (savedGroceries) setGroceries(JSON.parse(savedGroceries));
      if (savedDuty) setDutyMembers(JSON.parse(savedDuty));
      if (savedInspect) setFoodInspections(JSON.parse(savedInspect));

      if (savedUsers) {
        let loadedUsers: User[] = JSON.parse(savedUsers);
        // Remove mock students completely
        loadedUsers = loadedUsers.filter(u => u.id !== 'user_student_1' && u.id !== 'user_student_2');
        // Ensure all 6 standard incharges & warden are present
        INITIAL_USERS.forEach(defUser => {
          if (!loadedUsers.some(u => u.loginId.toUpperCase() === defUser.loginId.toUpperCase() || u.id === defUser.id)) {
            loadedUsers.push(defUser);
          }
        });
        setUsers(loadedUsers);
      } else {
        setUsers(INITIAL_USERS);
      }

      if (savedCurrentUser) {
        const parsed = JSON.parse(savedCurrentUser);
        if (parsed.id === 'user_student_1' || parsed.id === 'user_student_2') {
          setCurrentUser(INITIAL_USERS[0]); // Default to Chief Warden Dr. S. Kulkarni
        } else {
          setCurrentUser(parsed);
        }
      } else {
        setCurrentUser(INITIAL_USERS[0]);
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

      if (savedGDocs) {
        let loadedGDocs: GoogleDocVerificationForm[] = JSON.parse(savedGDocs);
        loadedGDocs = loadedGDocs.filter(f => f.id !== 'doc_form_vikram' && f.id !== 'doc_form_rahul');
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
    isLoaded
  ]);

  // LOGIN FUNCTION: Validates User ID and password = DOB!
  const login = (loginId: string, dobPassword: string): boolean => {
    const cleanId = loginId.trim().toUpperCase();
    const cleanIdAlphaNum = cleanId.replace(/[^A-Z0-9]/g, '');
    const cleanDob = dobPassword.trim();
    const cleanDobDigits = cleanDob.replace(/[^0-9]/g, '');

    const user = users.find(u => {
      const uLogin = u.loginId.toUpperCase();
      const uLoginAlphaNum = uLogin.replace(/[^A-Z0-9]/g, '');
      const uRoll = (u.rollNumber || (u as any).collegeRollNumber || '').toUpperCase();
      const uRollAlphaNum = uRoll.replace(/[^A-Z0-9]/g, '');
      const uEmail = u.email.toLowerCase();
      const uPhone = (u.phone || '').replace(/[^0-9]/g, '');
      const inputPhone = cleanId.replace(/[^0-9]/g, '');

      return (
        uLogin === cleanId ||
        uLoginAlphaNum === cleanIdAlphaNum ||
        uEmail === loginId.trim().toLowerCase() ||
        (uRoll && (uRoll === cleanId || uRollAlphaNum === cleanIdAlphaNum)) ||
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

    // Check if password matches date of birth (support flexible formats: YYYY-MM-DD, DD-MM-YYYY, DD/MM/YYYY, digits)
    const userDobDigits = user.dateOfBirth.replace(/[^0-9]/g, '');
    let isDobMatch = false;

    if (user.dateOfBirth === cleanDob || userDobDigits === cleanDobDigits) {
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
      setCurrentUser(user);
      setIsAuthenticated(true);
      setLoginError(null);
      return true;
    } else {
      setLoginError(`Incorrect password. Password must be your Date of Birth (registered: ${user.dateOfBirth}).`);
      return false;
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  const switchUser = (userId: string) => {
    const found = users.find(u => u.id === userId);
    if (found) {
      setCurrentUser(found);
      setIsAuthenticated(true);
      setLoginError(null);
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

    const newHostel: HostelDetails = {
      id: newHostelId,
      name: data.name,
      code: `HST-${Math.floor(1000 + Math.random() * 9000)}`,
      campus: data.campus,
      address: data.address,
      wardenName: data.wardenName,
      wardenContact: data.wardenContact,
      wardenEmail: data.wardenEmail,
      wardenDob: data.wardenDob,
      wardenLoginId: 'WARDEN-01',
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
      age: 52,
      phone: data.wardenContact,
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
      roleTitle: 'Chief Warden & Executive Rector'
    };

    setHostel(newHostel);
    setUnits(generatedUnits);
    setRooms(generatedRooms);
    setUsers(prev => [updatedWarden, ...prev.filter(u => u.role !== 'chief_warden')]);
    setCurrentUser(updatedWarden);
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
    paymentMethod: 'Online' | 'Cash' | 'Net Banking' | 'Cheque or DD' = 'Online',
    transactionRef?: string
  ) => {
    setFees(prev => prev.map(f => {
      if (f.id !== feeId) return f;
      const newPaid = f.paidAmount + amount;
      const newStatus = newPaid >= f.totalAmount ? 'paid' : 'partial';
      const rcpNum = `RCP-${Math.floor(1000 + Math.random() * 9000)}`;

      return {
        ...f,
        paidAmount: newPaid,
        status: newStatus,
        receiptNumber: rcpNum,
        paidAt: new Date().toISOString(),
        paymentMethod: paymentMethod,
        transactionProofUrl: transactionRef ? `Ref: ${transactionRef}` : f.transactionProofUrl
      };
    }));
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
    const newFeedback: MealFeedback = {
      id: `mf_${Date.now()}`,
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
      locationCoords: data.locationCoords,
      createdAt: new Date().toISOString()
    };

    setMealFeedbacks(prev => [newFeedback, ...prev]);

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
    const waMessage = `HostelVoice Room Allocation: Dear ${data.studentName}, Room ${data.roomNumber} (${data.block}) has been allocated by Warden Dr. S. Kulkarni. Please fill your official 17-Point Onboarding Google Document here: ${googleDocUrl} to receive credentials.`;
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
      verifiedAt: nowIso,
      verifiedBy: 'Mr. Satish Chandra (Chief Accounts & Fee Incharge)',
      generatedLoginId: cleanLoginId,
      generatedPasswordDob: generatedPassword,
      emailDispatchedAt: nowIso,
      emailDispatchedTo: form.email
    } : f));

    // Live update if the verified student is the currently active session
    if (currentUser && targetUser && (currentUser.id === targetUser.id || currentUser.loginId.toUpperCase() === targetUser.loginId.toUpperCase())) {
      setCurrentUser(targetUser);
    }

    // Real Email & WhatsApp Dispatch for Credentials
    let emailDelivery: any = undefined;
    const digitsOnly = form.mobileNumber.replace(/[^0-9]/g, '');
    const phoneParam = digitsOnly.length === 10 ? `91${digitsOnly}` : digitsOnly;
    const waCredMessage = `HostelVoice Credentials: Dear ${form.studentName}, your fee payment and onboarding have been verified by Fee Incharge Mr. Satish Chandra for Room ${form.allocatedRoomNumber}. Your Login ID is ${cleanLoginId} and Password (DOB) is ${generatedPassword}. Sign in at: http://localhost:3000`;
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

    const newForm: GoogleDocVerificationForm = {
      id: formId,
      googleDocUrl: `https://hostelvoice.edu/admissions/app/${verifiedStudent.usn}`,
      status: 'submitted', // Under Admission Staff audit!
      studentTempId: `APP-${verifiedStudent.usn}`,
      allocatedRoomNumber: room.roomNumber,
      allocatedBlock: room.unitName,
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

  return (
    <AppContext.Provider
      value={{
        hostel,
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
        completeOnlineAdmission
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
