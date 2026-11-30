export type UserRole = 
  | 'student' 
  | 'mess_incharge' 
  | 'cleaning_incharge' 
  | 'maintenance_incharge' 
  | 'security_guard' 
  | 'fees_incharge'
  | 'chief_warden';

export type NormalizedRole =
  | 'STUDENT'
  | 'MESS_INCHARGE'
  | 'CLEANING_INCHARGE'
  | 'MAINTENANCE_INCHARGE'
  | 'SECURITY_GUARD'
  | 'FEE_STAFF'
  | 'WARDEN';

export interface AuthSessionPayload {
  userId: string;
  loginId: string;
  role: UserRole;
  normalizedRole: NormalizedRole;
  tenantId: string;
  assignedHostelId: string;
  token: string;
  issuedAt: string;
}

export interface User {
  id: string;
  loginId: string; // e.g. STU-304, INC-MESS, WARDEN-01
  dateOfBirth: string; // Used as password! e.g. 2005-08-15
  password?: string; // Optional custom credential password override
  name: string;
  email: string;
  role: UserRole;
  normalizedRole?: NormalizedRole;
  tenantId?: string;
  tenant_id?: string;
  assignedHostelId?: string;
  assigned_hostel_id?: string;
  gender?: 'male' | 'female' | 'other' | string;
  branch?: string;
  hasAccessibilityNeed?: boolean;
  requestedBlock?: string;
  requestedRoomType?: string;
  roomNumber?: string;
  block?: string;
  unitId?: string;
  unitName?: string;
  age: number;
  phone: string;
  avatar: string;
  course?: string;
  year?: string;
  isAdult?: boolean;
  roleTitle: string;
  inchargeDepartment?: 'mess' | 'water_maintenance' | 'cleaning' | 'security' | 'fees' | 'general' | 'Hostel Administration' | string;
  liveLocation?: string;
  liveZone?: string;
  rollNumber?: string;
  bloodGroup?: string;
  guardianContact?: string;
  contactNumber?: string;
  // 17-Point Verification Attributes
  fatherName?: string;
  motherName?: string;
  parentsPhoto?: string;
  parentsContact?: string;
  localGuardianName?: string;
  localGuardianContact?: string;
  localGuardianPhoto?: string;
  motherTongue?: string;
  collegeRollNumber?: string;
  collegeIdPhoto?: string;
  idProofType?: 'Aadhaar Card' | 'PAN Card' | 'Voter ID' | 'Driving License' | 'Passport';
  idProofDocumentUrl?: string;
  feePaymentMethod?: 'Online' | 'Cash' | 'Net Banking' | 'Cheque or DD' | string;
  feePaymentProofUrl?: string;
  onboardingVerificationStatus?: 'pending_document' | 'form_submitted' | 'verified_active';
  formDocId?: string;
  // Next-Gen Upgrades
  usn?: string;
  dietaryPreference?: 'veg' | 'non_veg';
  roommateQuiz?: RoommateQuizAnswers;
}

export interface HostelUnit {
  id: string;
  name: string; // e.g. "Unit 1 (Block-A)", "Unit 2 (Block-B)"
  code: string;
  totalFloors: number;
  roomsPerFloor: number;
  totalRooms: number;
}

export interface HostelRoom {
  id: string;
  tenantId?: string;
  unitId: string;
  unitName: string;
  hostelBlock?: string;
  floor: number;
  roomNumber: string; // e.g. 101, 204, 304
  capacity: number; // e.g. 2 beds
  roomType?: 'Single' | 'Double' | 'Triple' | 'Quad' | '1-Sharing' | '2-Sharing' | '3-Sharing' | '4-Sharing' | string;
  genderRestriction?: 'male' | 'female' | 'coed';
  allocatedStudentIds: string[];
  allocatedStudentNames: string[];
  hasAttachedBathroom: boolean;
  geyserStatus: 'operational' | 'heating' | 'off' | 'maintenance';
  cleanlinessStatus: 'clean' | 'cleaning_scheduled' | 'needs_attention';
  lastCleanedAt?: string;
}

export interface FeeReceiptConfig {
  institutionName: string;
  trustName: string;
  subHeader: string;
  addressText: string;
  wardenSigneeName: string;
  wardenSigneeRole: string;
  wardenSignatureText: string;
  accountsSigneeName: string;
  accountsSigneeRole: string;
  accountsSignatureText: string;
  officialSealText: string;
  academicYear: string;
  sha256Hash: string;
  verificationUrl?: string;
}

export interface HostelDetails {
  id: string;
  tenantId?: string;
  name: string;
  code: string;
  campus: string;
  trustName?: string;
  affiliation?: string;
  website?: string;
  establishedYear?: string;
  emblemLogoUrl?: string;
  campusImageUrl?: string;
  campusSliderImages?: string[];
  receiptConfig?: FeeReceiptConfig;
  maintenanceNote?: string;
  address: string;
  locationCoords?: string;
  wardenName: string;
  wardenContact: string;
  wardenEmail: string;
  officialWhatsappNumber?: string;
  official_whatsapp_number?: string;
  officialEmail?: string;
  official_email?: string;
  wardenDob: string; // Warden's DOB (password)
  wardenLoginId: string;
  createdAt: string;
  totalUnits: number;
  totalRooms: number;
  totalCapacity: number;
  isConfigured: boolean;
}

export interface StudentFeeRecord {
  id: string;
  tenantId?: string;
  studentId: string;
  studentLoginId: string;
  studentName: string;
  roomNumber: string;
  unitName?: string;
  semester: string;
  academicYear?: string;
  hostelRent?: number;
  messFees?: number;
  maintenanceFee?: number;
  hostelFee?: number;
  messFee?: number;
  amenitiesFee?: number;
  totalAmount: number;
  paidAmount: number;
  dueAmount?: number;
  status: 'paid' | 'partial' | 'pending' | 'unpaid';
  dueDate: string;
  paymentDate?: string;
  receiptNumber?: string;
  transactionRef?: string;
  paidAt?: string;
  paymentMethod?: 'Online' | 'Cash' | 'Net Banking' | 'Cheque or DD' | string;
  transactionProofUrl?: string;
  verifiedByInchargeName?: string;
  verifiedAt?: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  quantity: string;
  category: 'Vegetables' | 'Dairy & Paneer' | 'Grains & Pulses' | 'Spices & Oil' | 'Gas & Essentials';
  estimatedCost: number;
}

export interface GroceryRequisition {
  id: string;
  indentNumber: string; // e.g. GROC-2026-101
  requestedDate: string;
  requestedByInchargeName: string;
  items: GroceryItem[];
  totalCost: number;
  status: 'pending_warden_approval' | 'approved_by_warden' | 'rejected';
  wardenNotes?: string;
  approvedAt?: string;
  budgetAllocated?: number;
}

export interface DutyMember {
  id: string;
  staffId?: string;
  tenantId?: string;
  name: string;
  role: 'Head Chef' | 'Assistant Cook' | 'Helper / Chopper' | 'Dishwasher' | 'Plumber' | 'Electrician' | 'Sweeper' | 'Housekeeping' | 'Carpenter' | 'Solar Technician' | string;
  trade?: string;
  department?: 'mess' | 'maintenance' | 'cleaning' | 'security' | string;
  assignedBlock?: string;
  block?: string;
  specialties?: string[];
  shift: 'Morning (06:00 - 14:00)' | 'Evening (13:00 - 21:00)' | 'Full Day (08:00 - 18:00)' | string;
  contact: string;
  phone?: string;
  status: 'on_duty' | 'off_duty' | 'on_leave' | 'inactive' | 'active';
  isActive?: boolean;
  openTicketsCount?: number;
  assignedTicketsCount?: number;
  resolvedTicketsCount?: number;
  joinedAt?: string;
}

export interface FoodInspectionRecord {
  id: string;
  inspectionDate: string;
  mealType: 'breakfast' | 'lunch' | 'snacks' | 'dinner';
  inspectedByName: string;
  locationCoords?: string;
  oilQualityScore: number; // 1 to 5
  vegetableFreshnessScore: number; // 1 to 5
  foodTemperatureC: number;
  sampleKeptInFridge: boolean;
  tastedByIncharge: boolean;
  remarks: string;
  isHygienePassed: boolean;
}

export type MealType = 'breakfast' | 'lunch' | 'snacks' | 'dinner';

export type DayOfWeek = 
  | 'Monday' 
  | 'Tuesday' 
  | 'Wednesday' 
  | 'Thursday' 
  | 'Friday' 
  | 'Saturday' 
  | 'Sunday';

export interface MealDetails {
  items: string[];
  time: string;
  calories: number;
  protein: string;
  carbs: string;
  isSpecialDiet: boolean;
  dietTags: string[];
  description: string;
}

export interface DayMenu {
  day: DayOfWeek;
  dateStr?: string;
  breakfast: MealDetails;
  lunch: MealDetails;
  snacks: MealDetails;
  dinner: MealDetails;
}

export type TasteRating = 'Delicious' | 'Good' | 'Average' | 'Tasteless' | 'Uneatable';

export interface MealFeedback {
  id: string;
  tenantId?: string;
  studentId: string;
  studentName: string;
  roomNumber: string;
  day: DayOfWeek;
  mealType: MealType;
  date: string;
  rating: number; // 1 to 5
  taste: TasteRating;
  hygieneRating: number;
  tags: string[];
  comment: string;
  locationCoords?: string; // Live dining GPS stamp
  createdAt: string;
}

export type ComplaintCategory = 
  | 'mess_food' 
  | 'room_cleaning' 
  | 'hot_water' 
  | 'plumbing' 
  | 'electrical' 
  | 'security' 
  | 'fee_dispute'
  | 'security_access'
  | 'other'
  | 'general';

export type ComplaintPriority = 'critical' | 'high' | 'medium' | 'low';

export type ComplaintStatus = 
  | 'submitted' 
  | 'assigned'
  | 'in_progress' 
  | 'resolved' 
  | 'escalated_to_warden' 
  | 'reopened';

export interface ComplaintComment {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  text: string;
  createdAt: string;
}

export interface Complaint {
  id: string;
  tenantId?: string;
  ticketNumber: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  assignedRole: UserRole;
  assignedInchargeName: string;
  assignedWorkerId?: string;
  assignedWorkerName?: string;
  studentId: string;
  studentName: string;
  studentAge: number;
  roomNumber: string;
  block: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  upvotes: string[];
  comments: ComplaintComment[];
  photoUrl?: string;
  locationCoords?: string;
  createdAt: string;
  slaHours: number;
  slaDeadline: string;
  isBreached: boolean;
  resolvedAt?: string;
  resolutionNotes?: string;
  studentSatisfactionRating?: number;
  studentReopenReason?: string;
}

export type CleaningStatus = 'requested' | 'assigned' | 'in_progress' | 'completed' | 'verified';

export interface CleaningRequest {
  id: string;
  studentId: string;
  studentName: string;
  roomNumber: string;
  block: string;
  date: string;
  timeSlot: string;
  status: CleaningStatus;
  specialInstructions?: string;
  assignedCleaner?: string;
  completedAt?: string;
  completedLocationCoords?: string; // Live GPS verification of cleaner in room
  studentRating?: number;
  createdAt: string;
}

export type GeyserState = 'operational' | 'heating' | 'off' | 'maintenance';

export interface HotWaterStatus {
  id: string;
  block: string;
  floor: number;
  status: GeyserState;
  temperature: number;
  morningSchedule: string;
  eveningSchedule: string;
  isAvailableNow: boolean;
  lastUpdated: string;
  reportedColdCount: number;
}

export type GatePassStatus = 
  | 'active' 
  | 'departed' 
  | 'left_campus'
  | 'returned' 
  | 'overdue' 
  | 'cancelled';

export interface GatePass {
  id: string;
  passCode: string;
  studentId: string;
  studentName: string;
  studentAge: number;
  studentPhone: string;
  roomNumber: string;
  block: string;
  destination: string;
  reason: string;
  passType: 'adult_day_outing' | 'college_academic' | 'overnight_leave' | 'emergency';
  isSelfApproved: boolean;
  outTimeExpected: string;
  returnTimeExpected: string;
  departureTime?: string;
  expectedReturnTime?: string;
  actualOutTime?: string;
  actualInTime?: string;
  outLocationCoords?: string;
  inLocationCoords?: string;
  status: GatePassStatus;
  loggedByGuardName?: string;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: 'mess' | 'maintenance' | 'cleaning' | 'warden' | 'general';
  authorName: string;
  authorRole: UserRole;
  createdAt: string;
  isPinned: boolean;
  badge?: string;
}

// 1. College Student Information System (SIS / ERP)
export interface CollegeSisStudent {
  rollNumber: string;
  name: string;
  fullName?: string;
  email: string;
  officialCollegeEmail?: string;
  phone: string;
  dateOfBirth: string; // YYYY-MM-DD
  gender: 'Male' | 'Female' | 'Other';
  course: string;
  department?: string;
  year: string;
  semester?: number | string;
  cgpa?: number;
  bloodGroup: string;
  parentContact: string;
  emergencyContact: string;
  hostelEligible: boolean;
  hostelAllocated: boolean;
  hostelEnrolled?: boolean;
  allocatedRoomNumber?: string;
  allocatedRoom?: string;
  homeCity: string;
}

// 2. Student Menu Majority Voting System
export interface MenuPollOption {
  id: string;
  dishName: string;
  category: MealType;
  description: string;
  calories: number;
  protein: string;
  votesCount: number;
  dietTags: string[];
  voters?: string[];
}

export interface MenuPoll {
  id: string;
  day: DayOfWeek;
  mealType: MealType;
  pollTitle: string;
  title?: string;
  description: string;
  options: MenuPollOption[];
  totalVotes: number;
  winningOptionId?: string;
  isAdoptedToMenu: boolean;
  status?: 'active' | 'closed' | 'adopted';
  votedUserIds: string[];
  votingDeadline?: string;
  endsAt: string;
}

// 3. Virtual ID Card Configuration by Warden
export interface HostelIdCardConfig {
  hostelName?: string;
  collegeName?: string;
  headerTitle?: string;
  affiliationText?: string;
  themeColor?: 'blue' | 'emerald' | 'crimson' | 'indigo' | 'purple' | 'slate';
  cardTheme?: 'indigo' | 'emerald' | 'purple' | 'blue' | 'crimson' | 'slate';
  showBloodGroup: boolean;
  showParentContact?: boolean;
  showEmergencyContact?: boolean;
  emergencyContact?: string;
  showEmergencyPhone?: boolean;
  showDob?: boolean;
  showAddress?: boolean;
  showWardenSignature: boolean;
  wardenSignatureText?: string;
  wardenTitle?: string;
  emergencyHelpline?: string;
  validUntil?: string;
  validityTerm?: string;
  validityAcademicYear?: string;
  rulesText?: string;
  issuingAuthority?: string;
  showCampusCoordinates?: boolean;
}

// 4. AI Complaint Clustering & Majority Resolution
export interface ComplaintCluster {
  id: string;
  category: ComplaintCategory;
  coreIssue: string;
  title?: string;
  targetInchargeRole?: string;
  complaintIds: string[];
  affectedCount: number;
  affectedStudentsCount?: number;
  majorityScore?: number;
  totalUpvotes: number;
  isMajority: boolean;
  severity: 'critical' | 'high' | 'medium';
  aiRootCause: string;
  rootCause?: string;
  aiActionPlan: string;
  suggestedAction?: string;
  resolutionNotes?: string;
  status: 'open' | 'resolving' | 'resolved';
}

// 5. Password Reset with OTP
export interface PasswordResetSession {
  userId: string;
  loginId: string;
  name: string;
  contactMethod: 'email' | 'phone';
  maskedDestination: string;
  otp: string;
  expiresAt: number;
}

// 6. 17-Point Google Document Onboarding & Fee Verification Form
export interface GoogleDocVerificationForm {
  id: string; // e.g. doc_form_101
  googleDocUrl: string; // e.g. https://docs.google.com/document/d/1BxiMVs0XRA5nFMdKvBdBZj2x...
  status: 'form_sent' | 'submitted' | 'submitted_pending_audit' | 'verified' | 'rejected';
  studentTempId?: string;
  allocatedRoomNumber: string;
  allocatedBlock: string;
  unitId?: string;
  course: string;
  dateOfBirth: string; // Used to generate student password!
  
  // 17 Specific Fields requested:
  // 1. Name of student
  studentName: string;
  // 2. Mobile number
  mobileNumber: string;
  // 3. Email
  email: string;
  // 4. Photo of student
  studentPhoto: string;
  // 5. Father and mother name
  fatherName: string;
  motherName: string;
  // 6. Photo of parents
  parentsPhoto: string;
  // 7. Mobile number of parents
  parentsMobileNumber: string;
  parentsEmail?: string;
  // 8. Name of local guardian
  localGuardianName: string;
  // 9. Mobile number of local guardian
  localGuardianMobile: string;
  localGuardianAddress?: string;
  // 10. Photo of local guardian
  localGuardianPhoto: string;
  // 11. Mother tongue of student
  motherTongue: string;
  // 12. College registered number
  collegeRegisterNumber: string;
  // 13. College ID photo
  collegeIdPhoto: string;
  // 14. Proof of identity options (Aadhaar, PAN, Voter ID, Driving License, Passport)
  proofOfIdentityType: 'Aadhaar Card' | 'PAN Card' | 'Voter ID' | 'Driving License' | 'Passport';
  // 15. Photo or PDF of proof of identity
  proofOfIdentityDocument: string;
  // 16. Hostel fee payment method options (Online, Cash, Net Banking, Cheque or DD)
  feePaymentMethod: 'Online' | 'Cash' | 'Net Banking' | 'Cheque or DD' | string;
  // 17. Fee payment proof
  feePaymentProof: string;
  
  // Financial & Metadata
  feeAmount?: number;
  transactionRef?: string;
  sentAt?: string;
  submittedAt?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  rejectionReason?: string;
  notes?: string;
  
  // Credentials Generated & Dispatched
  generatedLoginId?: string;
  generatedPasswordDob?: string;
  emailDispatchedAt?: string;
  emailDispatchedTo?: string;

  // Online Self-Admission Extension Fields
  tenantId?: string;
  tenant_id?: string;
  applicationNumber?: string;
  gender?: 'male' | 'female' | 'other' | string;
  branch?: string;
  year?: string;
  requestedBlock?: string;
  requestedRoomType?: string;
  hasAccessibilityNeed?: boolean;
  feeStatus?: 'paid' | 'partial' | 'pending' | 'unpaid';
  bedNumber?: number;
  sharingType?: string;
  receiptNumber?: string;
  source?: 'online_self_registration' | 'google_doc_invite';
  roommateQuiz?: RoommateQuizAnswers;
}

// 7. Dispatched Official Hostel Admission & Credentials Email
export interface HostelDispatchedEmail {
  id: string;
  formId: string;
  fromEmail: string; // e.g. "Aryabhata Hostel Accounts Desk <fees@hostelvoice.edu>"
  toEmail: string;
  studentName: string;
  allocatedRoom: string;
  loginUsername: string;
  loginPasswordDob: string;
  subject: string;
  feeAmountPaid: number;
  paymentMethod: string;
  receiptNumber: string;
  dispatchedAt: string;
  contentSummary: string;
}

// System & User Application Preferences
export interface AppPreferences {
  fontSizeScale: 'normal' | 'large' | 'xl';
  enableChimeSound: boolean;
  enableSmsAlerts: boolean;
  enableEmailAlerts: boolean;
  continuousGpsWatch: boolean;
  compactView: boolean;
  smoothScroll: boolean;
}

// Real SMS & Email Gateway Configuration
export interface GatewayConfig {
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPass?: string;
  resendApiKey?: string;
  fromEmail?: string;
  fast2smsApiKey?: string;
  twilioSid?: string;
  twilioAuthToken?: string;
  twilioFromNumber?: string;
  customSmsWebhookUrl?: string;
  geminiApiKey?: string;
  aiModel?: string;
  aiTone?: 'professional' | 'strict_warden' | 'helpful_guide' | 'empathetic';
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  category?: string;
}

// Real Password Reset & Verification Dispatch Result
export interface PasswordResetOtpResult {
  success: boolean;
  message: string;
  otp?: string;
  maskedDestination?: string;
  destinationEmail?: string;
  destinationPhone?: string;
  userName?: string;
  loginId?: string;
  realDelivery?: {
    emailDelivered: boolean;
    smsDelivered: boolean;
    emailProvider: string;
    smsProvider: string;
    previewUrl?: string;
    waDirectLink?: string;
    smsDirectLink?: string;
  };
}

// 8. Modular Feature Flag & Policy Engine
export interface HostelFeatureConfig {
  has_laundry: boolean;
  total_washing_machines: number;
  laundry_slot_minutes: number;
  dietary_type: 'PURE_VEG' | 'VEG_AND_NON_VEG' | 'CANTEEN_ONLY';
  sunday_poll_enabled: boolean;
  sunday_poll_eligibility: 'ALL_STUDENTS' | 'NON_VEG_STUDENTS_ONLY';
  instant_21_outpass_enabled: boolean;
  p2p_marketplace_enabled: boolean;
  roommate_quiz_enabled: boolean;
  curfew_time: string; // e.g. "21:30"
}

// 9. Laundry Slot Booking
export interface LaundryBooking {
  id: string;
  studentId: string;
  studentName: string;
  roomNumber: string;
  machineId: number; // 1 to total_washing_machines
  machineNumber?: number;
  slotTime: string; // e.g. "09:00 AM - 09:45 AM"
  date: string; // YYYY-MM-DD
  status: 'booked' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: string;
}

// 10. P2P Campus Marketplace
export interface MarketplaceItem {
  id: string;
  title: string;
  description: string;
  price: number;
  category: 'Books & Notes' | 'Electronics' | 'Hostel Essentials' | 'Cycles & Travel' | 'Other' | 'electronics' | 'books' | 'appliances' | 'furniture' | string;
  condition: 'Like New' | 'Gently Used' | 'Functional';
  sellerId: string;
  sellerName: string;
  sellerRoom: string;
  roomNumber?: string;
  sellerPhone: string;
  imageUrl?: string;
  status: MarketplaceItemStatus;
  createdAt: string;
}

// 11. Roommate DNA Compatibility
export interface RoommateQuizAnswers {
  sleepSchedule: 'night_owl' | 'early_riser';
  studyEnvironment: 'silence' | 'light_music' | 'group_study';
  acPreference: 'cool' | 'moderate' | 'fan_only';
  cleanlinessRating: number; // 1 to 5
  dietaryPreference: 'veg' | 'non_veg';
  guestPolicy: 'friendly' | 'moderate' | 'strict';
}

export interface RoommateCompatibilityResult {
  roommateName: string;
  roommateRoom: string;
  score: number; // 0 to 100%
  matchingTraits: string[];
  summary: string;
}

// 12. Student Self-Admission Flow with USN & Bed Lock
export interface PreloadedUSNStudent {
  usn: string; // e.g. "1MV24CS119"
  name: string;
  department: string;
  semester: string;
  dob: string;
  email: string;
  phone: string;
  gender: 'male' | 'female';
  bloodGroup: string;
  guardianName: string;
  guardianPhone: string;
  address: string;
}

export interface BedLock {
  roomId: string;
  bedNumber: number;
  lockedByUSN: string;
  lockedAt: number; // timestamp ms
  expiresAt: number; // timestamp ms (15 minutes)
}

export interface AdmissionReceipt {
  receiptNumber: string; // e.g. "RCP-2026-8812"
  usn: string;
  studentName: string;
  course: string;
  allocatedRoom: string;
  allocatedBlock: string;
  sharingType: string;
  totalAmountPaid: number;
  paymentMethod: string;
  transactionRef: string;
  paidAt: string;
  moveInDate: string;
  qrVerificationCode: string;
}

// ==========================================
// ROLE-BASED AI DATA STRUCTURES
// ==========================================

export interface FieldConfidence {
  value: string;
  confidence: number; // 0.0 to 1.0 (e.g. 0.95 = 95%)
  isDuplicate?: boolean;
}

export interface ExtractedAdmissionData {
  fullName: FieldConfidence;
  usn: FieldConfidence;
  branch: FieldConfidence;
  semester: FieldConfidence;
  phone: FieldConfidence;
  email: FieldConfidence;
  fatherName: FieldConfidence;
  motherName: FieldConfidence;
  guardianContact: FieldConfidence;
  roomPreference: FieldConfidence;
  feeStatus: FieldConfidence;
  feeAmount: FieldConfidence;
  address: FieldConfidence;
  bloodGroup: FieldConfidence;
  isDuplicateDetected: boolean;
  duplicateMessage?: string;
  overallConfidence: number;
}

export interface MessComplaintCluster {
  clusterId: string;
  topic: string; // e.g. "Watery Dal & Thin Sambar"
  count: number;
  percentage: number;
  sampleGrievances: string[];
  severity: 'high' | 'medium' | 'low';
  kitchenActionPlan: string;
  recommendedResolutionNotice: string;
}

export interface MessComplaintAnalysis {
  totalAnalyzed: number;
  timeWindow: string;
  clusters: MessComplaintCluster[];
  primaryIssue: string;
  executiveSummary: string;
  autoDraftedNotice: {
    title: string;
    body: string;
    issuedBy: string;
    effectiveDate: string;
  };
}

export interface RationItem {
  name: string;
  category: string;
  predictedKg: number;
  unit: string;
  bufferMarginKg: number;
  costEstimate: number;
  rationale: string;
}

export interface FoodRationPrediction {
  targetDate: string;
  dayOfWeek: string;
  mealType: string;
  totalHostelCapacity: number;
  activeHeadcount: number;
  approvedLeaves: number;
  netExpectedDiners: number;
  estimatedFoodWasteSavingsKg: number;
  menuSummary: string;
  items: RationItem[];
}

export interface TicketTriageResult {
  category: 'electrical' | 'plumbing' | 'hot_water' | 'room_cleaning' | 'security' | 'fee_dispute' | 'general';
  urgencyScore: number; // 1 to 10
  priority: 'critical' | 'high' | 'medium' | 'low';
  assignedTechnicianRole: string; // e.g. "Electrician Govind", "Plumber Somanna"
  assignedStaffContact: string;
  slaTargetHours: number;
  technicalSummary: string;
  recommendedAction: string;
  requiresWardenImmediateAttention: boolean;
}

export interface SystemicFaultReport {
  faultId: string;
  patternType: 'block_recurring' | 'floor_repeated' | 'fixture_systemic';
  location: string; // e.g. "Block-A Floor 2"
  occurrences: number;
  affectedRooms: string[];
  rootCauseHypothesis: string;
  recommendedIntervention: string;
  severity: 'critical' | 'warning' | 'advisory';
}

export interface WardenDailyBriefing {
  briefingDate: string;
  totalActiveTickets: number;
  slaBreachedCount: number;
  criticalPendingTickets: Array<{
    id: string;
    title: string;
    room: string;
    hoursOpen: number;
    assignedTo: string;
  }>;
  systemicFaults: SystemicFaultReport[];
  occupancyOverview: {
    occupiedBeds: number;
    totalBeds: number;
    occupancyRate: number;
  };
  messStatusSnippet: string;
  suggestedActionItems: string[];
}

export interface ParsedStudentComplaint {
  category: string;
  title: string;
  description: string;
  location: string;
  urgency: 'critical' | 'high' | 'medium' | 'low';
  fixtureIdentified?: string;
  estimatedSlaHours: number;
  confidence: number;
}

export interface ManagementQueryResult {
  query: string;
  directAnswer: string;
  keyMetrics: Array<{ label: string; value: string | number; change?: string; trend?: 'up' | 'down' | 'neutral' }>;
  tableData?: {
    headers: string[];
    rows: Array<Array<string | number>>;
  };
  chartData?: {
    type: 'bar' | 'pie' | 'line';
    title: string;
    labels: string[];
    values: number[];
  };
  recommendations: string[];
}

export interface ExecutiveHealthReport {
  generatedAt: string;
  period: string;
  overallHealthScore: number; // 0 to 100
  occupancy: {
    totalBeds: number;
    occupiedBeds: number;
    percentage: number;
    byBlock: Array<{ block: string; total: number; occupied: number }>;
  };
  complaintsSla: {
    totalLogged: number;
    resolvedOnTime: number;
    avgResolutionHours: number;
    slaComplianceRate: number;
    unresolvedCount: number;
  };
  financials: {
    totalFeesExpected: number;
    totalCollected: number;
    pendingAmount: number;
    collectionEfficiency: number;
  };
  messEfficiency: {
    averageRating: number;
    totalMealsServed: number;
    wasteReductionRate: number;
    topComplaintTrend: string;
  };
  strategicDirectives: string[];
}

// ==========================================
// STUDENT SERVICES, VOTING & MARKETPLACE TYPES
// ==========================================

export type MarketplaceItemStatus = 'available' | 'reserved' | 'sold';

export interface MarketplaceMessage {
  id: string;
  itemId: string;
  itemTitle: string;
  senderId: string;
  senderName: string;
  senderRoom: string;
  receiverId: string;
  receiverName: string;
  message: string;
  sentAt: string;
}

export interface DishSuggestion {
  id: string;
  studentId: string;
  studentName: string;
  roomNumber: string;
  dishName: string;
  mealType: MealType;
  dietTags: string[];
  reason: string;
  votesCount: number;
  suggestedAt: string;
  upvoters: string[];
}

export type CertificateType = 
  | 'bonafide'
  | 'bonafide_residence' 
  | 'residency_proof' 
  | 'fee_paid' 
  | 'no_dues';

export interface CertificateRequest {
  id: string;
  studentId: string;
  studentName: string;
  usn: string;
  studentUsn?: string;
  roomNumber: string;
  block: string;
  branch?: string;
  academicYear?: string;
  certificateType: CertificateType;
  type?: CertificateType;
  purpose: string;
  requestedAt: string;
  createdAt?: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedAt?: string;
  approvedBy?: string;
  certificateNumber?: string;
  remarks?: string;
}

export interface RoomFeeMatrix {
  occupancyType: string;
  roomType?: string;
  roomRentAnnual: number;
  roomRent?: number;
  messChargesAnnual: number;
  messCharges?: number;
  amenitiesMaintenanceAnnual: number;
  amenitiesFee?: number;
  refundableCautionDeposit: number;
  cautionDeposit?: number;
  totalAnnualFee: number;
  totalFee?: number;
  semesterInstallment1: number;
  semesterInstallment2: number;
}

export interface SmartAllocationCandidate {
  room: HostelRoom;
  bedNumber: number;
  score: number;
  matchReasons: string[];
  roommateMatches: {
    sameYearCount: number;
    sameBranchCount: number;
    existingOccupants: string[];
  };
  isAccessibilityMatch: boolean;
}

export interface SmartAllocationRecommendation {
  student: {
    id: string;
    name: string;
    usn: string;
    gender: string;
    branch: string;
    year: string;
    requestedBlock?: string;
    requestedRoomType?: string;
    hasAccessibilityNeed?: boolean;
  };
  bestCandidate: SmartAllocationCandidate | null;
  alternatives: SmartAllocationCandidate[];
  status: 'matched' | 'no_eligible_room';
}

export type VisitorType = 'Parent/Guardian' | 'Guest' | 'Vendor/Delivery' | 'Official';

export interface VisitorLogEntry {
  id: string;
  tenantId?: string;
  visitorName: string;
  visitorType: VisitorType;
  phone: string;
  idProofType: 'Aadhaar Card' | 'PAN Card' | 'Driving License' | 'Passport' | 'Voter ID' | 'College / Official ID' | 'Other';
  idProofNumber: string;
  studentName: string;
  staffOrRoomVisited: string;
  relation: string;
  roomNumber: string;
  purpose: string;
  vehicleNumber?: string;
  inTime: string;
  outTime?: string;
  date: string;
  status: 'checked_in' | 'checked_out';
}

export type FacilityPhotoCategory =
  | 'Sample Rooms'
  | 'Washrooms / Bathrooms'
  | 'Living Units / Corridors'
  | 'Study & Common Areas'
  | 'Dining / Mess Hall';

export interface FacilityPhoto {
  id: string;
  tenantId?: string;
  url: string;
  caption: string;
  category: FacilityPhotoCategory;
  roomType?: 'Single' | 'Double' | 'Triple' | string;
  uploadedByName: string;
  uploadedAt: string;
  order: number;
}






