import { 
  User, 
  DayMenu, 
  Complaint, 
  MealFeedback, 
  CleaningRequest, 
  HotWaterStatus, 
  GatePass, 
  Announcement,
  HostelDetails,
  HostelUnit,
  HostelRoom,
  StudentFeeRecord,
  GroceryRequisition,
  DutyMember,
  FoodInspectionRecord,
  CollegeSisStudent,
  MenuPoll,
  HostelIdCardConfig,
  ComplaintCluster,
  GoogleDocVerificationForm,
  HostelDispatchedEmail,
  HostelFeatureConfig,
  LaundryBooking,
  MarketplaceItem,
  PreloadedUSNStudent,
  RoommateQuizAnswers
} from '@/types';

export const INITIAL_HOSTEL: HostelDetails = {
  id: 'hostel_main_01',
  name: 'Aryabhata Central Engineering Hostel',
  code: 'ACEH-2026',
  campus: 'Main Tech Campus, Tech Enclave',
  address: 'Hostel Complex, University Road, Pin 400076',
  wardenName: 'Dr. S. Kulkarni',
  wardenContact: '+91 98555 66778',
  wardenEmail: 'chief.warden@hostel.edu',
  wardenDob: '1970-05-15',
  wardenLoginId: 'WARDEN-01',
  createdAt: '2026-08-01T10:00:00Z',
  totalUnits: 3,
  totalRooms: 36,
  totalCapacity: 72,
  isConfigured: true
};

export const INITIAL_UNITS: HostelUnit[] = [
  {
    id: 'unit_1',
    name: 'Unit 1 (Block-A Junior Wing)',
    code: 'BLK-A',
    totalFloors: 3,
    roomsPerFloor: 6,
    totalRooms: 18
  },
  {
    id: 'unit_2',
    name: 'Unit 2 (Block-B Senior & 21+ Wing)',
    code: 'BLK-B',
    totalFloors: 3,
    roomsPerFloor: 6,
    totalRooms: 18
  },
  {
    id: 'unit_3',
    name: 'Unit 3 (Block-C PG & Research Wing)',
    code: 'BLK-C',
    totalFloors: 2,
    roomsPerFloor: 4,
    totalRooms: 8
  }
];

export const INITIAL_ROOMS: HostelRoom[] = [
  {
    id: 'rm_c_101',
    unitId: 'unit_3',
    unitName: 'Unit 3 (Block-C PG Wing)',
    floor: 1,
    roomNumber: '101',
    capacity: 1,
    allocatedStudentIds: [],
    allocatedStudentNames: [],
    hasAttachedBathroom: true,
    geyserStatus: 'operational',
    cleanlinessStatus: 'clean',
    lastCleanedAt: 'Today 09:00 AM'
  },
  {
    id: 'rm_b_201',
    unitId: 'unit_2',
    unitName: 'Unit 2 (Block-B Senior & 21+ Wing)',
    floor: 2,
    roomNumber: '201',
    capacity: 2,
    allocatedStudentIds: ['user_student_muttappa'],
    allocatedStudentNames: ['Muttappa Gowda (USN: 1BM22CS014)'],
    hasAttachedBathroom: true,
    geyserStatus: 'operational',
    cleanlinessStatus: 'clean',
    lastCleanedAt: 'Today 10:00 AM'
  },
  {
    id: 'rm_b_304',
    unitId: 'unit_2',
    unitName: 'Unit 2 (Block-B)',
    floor: 3,
    roomNumber: '304',
    capacity: 2,
    allocatedStudentIds: [],
    allocatedStudentNames: [],
    hasAttachedBathroom: true,
    geyserStatus: 'maintenance',
    cleanlinessStatus: 'clean',
    lastCleanedAt: 'Today'
  },
  {
    id: 'rm_b_302',
    unitId: 'unit_2',
    unitName: 'Unit 2 (Block-B)',
    floor: 3,
    roomNumber: '302',
    capacity: 2,
    allocatedStudentIds: [],
    allocatedStudentNames: [],
    hasAttachedBathroom: false,
    geyserStatus: 'operational',
    cleanlinessStatus: 'clean',
    lastCleanedAt: 'Today'
  },
  {
    id: 'rm_a_208',
    unitId: 'unit_1',
    unitName: 'Unit 1 (Block-A Junior Wing)',
    floor: 2,
    roomNumber: '208',
    capacity: 3,
    allocatedStudentIds: ['user_student_kiran'],
    allocatedStudentNames: ['Kiran Kumar (USN: 1MV23CS045)'],
    hasAttachedBathroom: true,
    geyserStatus: 'heating',
    cleanlinessStatus: 'clean',
    lastCleanedAt: 'Today 09:30 AM'
  },
  {
    id: 'rm_a_305',
    unitId: 'unit_1',
    unitName: 'Unit 1 (Block-A Junior Wing)',
    floor: 3,
    roomNumber: '305',
    capacity: 4,
    allocatedStudentIds: ['user_student_darshan'],
    allocatedStudentNames: ['Darshan S (USN: 1MV23IS012)'],
    hasAttachedBathroom: true,
    geyserStatus: 'operational',
    cleanlinessStatus: 'clean',
    lastCleanedAt: 'Today 08:30 AM'
  },
  {
    id: 'rm_a_101',
    unitId: 'unit_1',
    unitName: 'Unit 1 (Block-A)',
    floor: 1,
    roomNumber: '101',
    capacity: 2,
    allocatedStudentIds: [],
    allocatedStudentNames: [],
    hasAttachedBathroom: false,
    geyserStatus: 'operational',
    cleanlinessStatus: 'clean',
    lastCleanedAt: 'Today 08:00 AM'
  }
];

export const INITIAL_USERS: User[] = [
  {
    id: 'user_chief_warden',
    loginId: 'WARDEN-01',
    dateOfBirth: '1970-05-15', // Password is DOB!
    name: 'Dr. S. Kulkarni',
    email: 'chief.warden@hostel.edu',
    role: 'chief_warden',
    inchargeDepartment: 'general',
    age: 56,
    phone: '+91 98555 66778',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    roleTitle: 'Chief Warden & Executive Rector'
  },
  {
    id: 'user_fees_incharge',
    loginId: 'INC-FEES',
    dateOfBirth: '1980-04-10', // Password is DOB!
    name: 'Mr. Satish Chandra',
    email: 'fees@hostelvoice.edu',
    role: 'fees_incharge',
    inchargeDepartment: 'fees',
    age: 46,
    phone: '+91 98777 12345',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    roleTitle: 'Chief Accounts & Fee Incharge'
  },
  {
    id: 'user_mess_incharge',
    loginId: 'INC-MESS',
    dateOfBirth: '1982-08-14', // Password is DOB!
    name: 'Mr. Ramesh Verma',
    email: 'mess.incharge@hostel.edu',
    role: 'mess_incharge',
    inchargeDepartment: 'mess',
    age: 44,
    phone: '+91 98111 22334',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
    roleTitle: 'Head Mess & Catering Incharge'
  },
  {
    id: 'user_cleaning_incharge',
    loginId: 'INC-CLEAN',
    dateOfBirth: '1978-11-25', // Password is DOB!
    name: 'Mrs. Shanti Devi',
    email: 'cleaning.incharge@hostel.edu',
    role: 'cleaning_incharge',
    inchargeDepartment: 'cleaning',
    age: 48,
    phone: '+91 98222 33445',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    roleTitle: 'Housekeeping & Cleanliness Incharge'
  },
  {
    id: 'user_maint_incharge',
    loginId: 'INC-WATER',
    dateOfBirth: '1985-03-30', // Password is DOB!
    name: 'Mr. Rajesh Kumar',
    email: 'maintenance.incharge@hostel.edu',
    role: 'maintenance_incharge',
    inchargeDepartment: 'water_maintenance',
    age: 41,
    phone: '+91 98333 44556',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    roleTitle: 'Facilities & Hot Water Incharge'
  },
  {
    id: 'user_security_guard',
    loginId: 'INC-GATE',
    dateOfBirth: '1976-12-10', // Password is DOB!
    name: 'Officer Bahadur Singh',
    email: 'gate.security@hostel.edu',
    role: 'security_guard',
    inchargeDepartment: 'security',
    age: 50,
    phone: '+91 98444 55667',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    roleTitle: 'Main Gate Head Security Incharge'
  },
  {
    id: 'user_student_muttappa',
    loginId: '1BM22CS014',
    dateOfBirth: '2005-04-18',
    name: 'Muttappa Gowda',
    email: 'muttappa.gowda@hostelvoice.edu',
    role: 'student',
    roomNumber: '201',
    block: 'Block-B',
    unitId: 'unit_2',
    unitName: 'Unit 2 (Block-B Senior & 21+ Wing)',
    age: 21,
    phone: '+91 98451 99887',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    roleTitle: 'Resident Student (Senior)',
    usn: '1BM22CS014',
    dietaryPreference: 'non_veg',
    roommateQuiz: {
      sleepSchedule: 'night_owl',
      studyEnvironment: 'silence',
      acPreference: 'cool',
      cleanlinessRating: 4,
      dietaryPreference: 'non_veg',
      guestPolicy: 'moderate'
    }
  }
];

export const INITIAL_FEES: StudentFeeRecord[] = [];

export const INITIAL_GROCERIES: GroceryRequisition[] = [
  {
    id: 'groc_req_1',
    indentNumber: 'GROC-2026-101',
    requestedDate: '2026-11-11',
    requestedByInchargeName: 'Mr. Ramesh Verma (Mess Incharge)',
    items: [
      { id: 'gi_1', name: 'Fresh Green Moong Sprouts', quantity: '40 kg', category: 'Vegetables', estimatedCost: 3200 },
      { id: 'gi_2', name: 'Fresh Buffalo Curd / Dahi', quantity: '60 Litres', category: 'Dairy & Paneer', estimatedCost: 4800 },
      { id: 'gi_3', name: 'Whole Wheat MP Sharbati Atta', quantity: '200 kg', category: 'Grains & Pulses', estimatedCost: 7600 },
      { id: 'gi_4', name: 'Fresh Paneer (Malai Cubes)', quantity: '35 kg', category: 'Dairy & Paneer', estimatedCost: 11200 },
      { id: 'gi_5', name: 'Mustard Oil & Pure Ghee', quantity: '25 Litres', category: 'Spices & Oil', estimatedCost: 5500 }
    ],
    totalCost: 32300,
    status: 'pending_warden_approval',
    wardenNotes: 'Pending review by Chief Warden Dr. Kulkarni'
  },
  {
    id: 'groc_req_2',
    indentNumber: 'GROC-2026-098',
    requestedDate: '2026-11-04',
    requestedByInchargeName: 'Mr. Ramesh Verma (Mess Incharge)',
    items: [
      { id: 'gi_6', name: 'Basmati Rice & Jeera', quantity: '150 kg', category: 'Grains & Pulses', estimatedCost: 8200 },
      { id: 'gi_7', name: 'Potatoes, Tomatoes, Onions', quantity: '120 kg', category: 'Vegetables', estimatedCost: 4400 }
    ],
    totalCost: 12600,
    status: 'approved_by_warden',
    wardenNotes: 'Approved. Bill to be cleared against contractor quota.',
    approvedAt: '2026-11-04T15:00:00Z',
    budgetAllocated: 12600
  }
];

export const INITIAL_DUTY_MEMBERS: DutyMember[] = [
  {
    id: 'dm_1',
    name: 'Master Chef Gurpal Singh',
    role: 'Head Chef',
    department: 'mess',
    shift: 'Morning (06:00 - 14:00)',
    contact: '+91 97111 44551',
    status: 'on_duty'
  },
  {
    id: 'dm_2',
    name: 'Cook Santosh Kumar',
    role: 'Assistant Cook',
    department: 'mess',
    shift: 'Evening (13:00 - 21:00)',
    contact: '+91 97222 55662',
    status: 'on_duty'
  },
  {
    id: 'dm_3',
    name: 'Helper Chhotu Ram',
    role: 'Helper / Chopper',
    department: 'mess',
    shift: 'Morning (06:00 - 14:00)',
    contact: '+91 97333 66773',
    status: 'on_duty'
  },
  {
    id: 'dm_4',
    name: 'Ramesh Cleaner',
    role: 'Sweeper',
    department: 'cleaning',
    shift: 'Full Day (08:00 - 18:00)',
    contact: '+91 97444 77884',
    status: 'on_duty'
  },
  {
    id: 'dm_5',
    name: 'Suresh Kumar Plumber',
    role: 'Plumber',
    department: 'maintenance',
    shift: 'Full Day (08:00 - 18:00)',
    contact: '+91 97555 88995',
    status: 'on_duty'
  }
];

export const INITIAL_FOOD_INSPECTION: FoodInspectionRecord[] = [
  {
    id: 'fi_1',
    inspectionDate: '2026-11-11',
    mealType: 'lunch',
    inspectedByName: 'Mr. Ramesh Verma (Mess Incharge)',
    oilQualityScore: 4,
    vegetableFreshnessScore: 4,
    foodTemperatureC: 72,
    sampleKeptInFridge: true,
    tastedByIncharge: true,
    remarks: 'Tadkewali dal and jeera rice freshly cooked. Temperature maintained at 72°C. Clean serving vessels.',
    isHygienePassed: true
  },
  {
    id: 'fi_2',
    inspectionDate: '2026-11-10',
    mealType: 'dinner',
    inspectedByName: 'Mr. Ramesh Verma (Mess Incharge)',
    oilQualityScore: 2,
    vegetableFreshnessScore: 3,
    foodTemperatureC: 54,
    sampleKeptInFridge: true,
    tastedByIncharge: true,
    remarks: 'Warning issued to evening cook: Rotis were stiff and dal lacked salt. Corrective measures initiated.',
    isHygienePassed: false
  }
];

export const INITIAL_WEEKLY_MENU: DayMenu[] = [
  {
    day: 'Monday',
    breakfast: {
      items: ['Aloo Paratha (with fresh curd)', 'Boiled Eggs / Bananas (Gym Diet)', 'Mint Chutney', 'Tea & Coffee'],
      time: '07:30 AM - 09:30 AM',
      calories: 520,
      protein: '16g',
      carbs: '68g',
      isSpecialDiet: true,
      dietTags: ['High Energy', 'Protein Option', 'Probiotic Curd'],
      description: 'Wholesome breakfast with freshly curdled yogurt and optional protein supplements for athletes.'
    },
    lunch: {
      items: ['Jeera Rice', 'Tadka Yellow Dal (Low oil)', 'Paneer Bhurji / Soya chunks', 'Tandoori Chapati', 'Cucumber & Carrot Salad'],
      time: '12:30 PM - 02:30 PM',
      calories: 680,
      protein: '24g',
      carbs: '85g',
      isSpecialDiet: true,
      dietTags: ['Balanced Diet', 'Vegetarian Protein', 'Fiber Rich'],
      description: 'Balanced midday diet packed with legumes and fiber.'
    },
    snacks: {
      items: ['Sprouts Chaat with lemon', 'Biscuits', 'Ginger Lemon Tea'],
      time: '05:00 PM - 06:15 PM',
      calories: 210,
      protein: '9g',
      carbs: '32g',
      isSpecialDiet: true,
      dietTags: ['Zero Junk', 'Gym Friendly', 'Sprouts Diet'],
      description: 'High-protein moong sprouts tossed with lemon juice, onion, and tomatoes.'
    },
    dinner: {
      items: ['Butter Roti (Wheat)', 'Rajma Masala (Slow Cooked)', 'Steamed Basmati Rice', 'Seasonal Mixed Veg', 'Gulab Jamun (1 pc)'],
      time: '07:30 PM - 09:45 PM',
      calories: 640,
      protein: '22g',
      carbs: '90g',
      isSpecialDiet: false,
      dietTags: ['Comfort Food', 'Iron Rich', 'Special Dessert'],
      description: 'Nutritious Punjabi Rajma prepared with minimal saturated oils.'
    }
  },
  {
    day: 'Tuesday',
    breakfast: {
      items: ['Vegetable Poha with peanuts', 'Boiled Eggs / Sweet Potato', 'Coconut Chutney', 'Masala Milk / Tea'],
      time: '07:30 AM - 09:30 AM',
      calories: 460,
      protein: '14g',
      carbs: '60g',
      isSpecialDiet: true,
      dietTags: ['Light Diet', 'Digestive', 'Iron Rich'],
      description: 'Flattened rice lightly tempered with mustard seeds, curry leaves, and crunchy peanuts.'
    },
    lunch: {
      items: ['Steamed Rice', 'Dal Tadka', 'Bhindi Masala (Crispy)', 'Phulka Roti with light ghee', 'Fresh Butter Milk (Chaas)'],
      time: '12:30 PM - 02:30 PM',
      calories: 610,
      protein: '18g',
      carbs: '80g',
      isSpecialDiet: true,
      dietTags: ['Hydrating Chaas', 'Low Sodium', 'Gut Friendly'],
      description: 'Refreshing summer meal with digestive butter milk to prevent afternoon lethargy.'
    },
    snacks: {
      items: ['Veg Cutlet (Baked/Light Fried)', 'Green Chutney', 'Cardamom Tea'],
      time: '05:00 PM - 06:15 PM',
      calories: 240,
      protein: '5g',
      carbs: '36g',
      isSpecialDiet: false,
      dietTags: ['Crispy Snacks'],
      description: 'Vegetable and potato patties seasoned with Indian herbs.'
    },
    dinner: {
      items: ['Multigrain Roti', 'Chole Curry (Kabuli Chana)', 'Jeera Pulao', 'Boondi Raita', 'Green Salad'],
      time: '07:30 PM - 09:45 PM',
      calories: 690,
      protein: '23g',
      carbs: '95g',
      isSpecialDiet: true,
      dietTags: ['High Protein Legumes', 'Multigrain Roti'],
      description: 'High protein chickpeas with multigrain flour rotis.'
    }
  },
  {
    day: 'Wednesday',
    breakfast: {
      items: ['Steamed Idli & Medu Vada (1 pc)', 'Rich Vegetable Sambar', 'Fresh Coconut Chutney', 'Filter Coffee / Tea'],
      time: '07:30 AM - 09:30 AM',
      calories: 480,
      protein: '12g',
      carbs: '74g',
      isSpecialDiet: true,
      dietTags: ['Fermented Probiotic', 'Low Fat', 'Traditional South Indian'],
      description: 'Easily digestible steamed rice cakes paired with vegetable lentil stew.'
    },
    lunch: {
      items: ['Veg Biryani / Pulav', 'Mixed Dal Fry', 'Paneer Butter Masala', 'Mint Raita', 'Papad'],
      time: '12:30 PM - 02:30 PM',
      calories: 720,
      protein: '26g',
      carbs: '92g',
      isSpecialDiet: true,
      dietTags: ['Feast Day', 'High Protein Paneer'],
      description: 'Mid-week special aromatic biryani with cottage cheese cubes in rich tomato gravy.'
    },
    snacks: {
      items: ['Sweet Corn Chaat (Steamed)', 'Chaat Masala', 'Tea / Black Coffee'],
      time: '05:00 PM - 06:15 PM',
      calories: 190,
      protein: '6g',
      carbs: '38g',
      isSpecialDiet: true,
      dietTags: ['Clean Eating', 'Steamed', 'Zero Oil'],
      description: 'Naturally sweet tender corn kernels with lemon and pink Himalayan salt.'
    },
    dinner: {
      items: ['Wheat Phulka', 'Moong Dal (Digestive Yellow)', 'Aloo Gobi Matar', 'Steamed Rice', 'Kheer (Rice Pudding)'],
      time: '07:30 PM - 09:45 PM',
      calories: 630,
      protein: '19g',
      carbs: '88g',
      isSpecialDiet: true,
      dietTags: ['Light Dinner', 'Digestive', 'Sweet Treat'],
      description: 'Comforting moong dal ideal for peaceful sleep and easy digestion.'
    }
  },
  {
    day: 'Thursday',
    breakfast: {
      items: ['Methi Thepla / Poori Bhaji', 'Chhena / Curd Cup', 'Pickle', 'Hot Masala Chai'],
      time: '07:30 AM - 09:30 AM',
      calories: 510,
      protein: '15g',
      carbs: '65g',
      isSpecialDiet: true,
      dietTags: ['Fenugreek Fiber', 'Calcium Boost'],
      description: 'Whole wheat flatbread infused with fresh fenugreek leaves.'
    },
    lunch: {
      items: ['Steamed Rice', 'Kadhi Pakora', 'Aloo Beans Fry', 'Rotis', 'Onion & Lemon Salad'],
      time: '12:30 PM - 02:30 PM',
      calories: 650,
      protein: '17g',
      carbs: '89g',
      isSpecialDiet: true,
      dietTags: ['Traditional Kadhi', 'Probiotic Yogurt'],
      description: 'Sour yogurt curry tempered with hing and fenugreek.'
    },
    snacks: {
      items: ['Roasted Makhana (Foxnuts)', 'Fruit Bowl', 'Green Tea / Regular Tea'],
      time: '05:00 PM - 06:15 PM',
      calories: 180,
      protein: '5g',
      carbs: '28g',
      isSpecialDiet: true,
      dietTags: ['Superfood Snack', 'Diet Friendly', 'Antioxidant'],
      description: 'Lightly roasted calcium-dense foxnuts with black pepper.'
    },
    dinner: {
      items: ['Roti', 'Egg Curry (2 eggs) / Shahi Paneer (Veg Option)', 'Jeera Rice', 'Dal Fry', 'Fruit Custard'],
      time: '07:30 PM - 09:45 PM',
      calories: 710,
      protein: '28g',
      carbs: '82g',
      isSpecialDiet: true,
      dietTags: ['High Protein Eggs/Paneer', 'Gym Choice'],
      description: 'Choice of homestyle egg curry or rich cottage cheese gravy.'
    }
  },
  {
    day: 'Friday',
    breakfast: {
      items: ['Masala Dosa / Plain Dosa', 'Potato Masala', 'Sambar', 'Tomato & Mint Chutney', 'Tea / Coffee'],
      time: '07:30 AM - 09:30 AM',
      calories: 490,
      protein: '11g',
      carbs: '76g',
      isSpecialDiet: false,
      dietTags: ['Crispy Dosa', 'South Indian Special'],
      description: 'Golden fermented rice and black gram crepes.'
    },
    lunch: {
      items: ['Basmati Rice', 'Dal Makhani (Slow simmered)', 'Dum Aloo Kashmiri', 'Tandoori Roti', 'Kachumber Salad'],
      time: '12:30 PM - 02:30 PM',
      calories: 740,
      protein: '21g',
      carbs: '94g',
      isSpecialDiet: false,
      dietTags: ['North Indian Feast', 'Hearty Meal'],
      description: 'Authentic slow-simmered black lentils.'
    },
    snacks: {
      items: ['Samosa (1 pc) / Boiled Chickpea Chaat', 'Imli Chutney', 'Tea'],
      time: '05:00 PM - 06:15 PM',
      calories: 270,
      protein: '7g',
      carbs: '40g',
      isSpecialDiet: true,
      dietTags: ['Weekend Eve Special'],
      description: 'Crispy samosa with healthy chickpea alternate available.'
    },
    dinner: {
      items: ['Garlic Butter Naan / Roti', 'Mix Vegetable Korma', 'Peas Pulao', 'Dal Tadka', 'Ice Cream Cup'],
      time: '07:30 PM - 09:45 PM',
      calories: 700,
      protein: '18g',
      carbs: '95g',
      isSpecialDiet: false,
      dietTags: ['Friday Night Treat'],
      description: 'Relaxed Friday night dinner with cool ice cream.'
    }
  },
  {
    day: 'Saturday',
    breakfast: {
      items: ['Uttapam with Onion & Tomato', 'Boiled Eggs (Optional)', 'Coconut & Sambar', 'Tea / Milk'],
      time: '08:00 AM - 10:00 AM',
      calories: 440,
      protein: '13g',
      carbs: '64g',
      isSpecialDiet: true,
      dietTags: ['Weekend Brunch Time', 'Fermented Nutrition'],
      description: 'Fluffy pancake-style uttapam loaded with fresh veggies.'
    },
    lunch: {
      items: ['Khichdi with pure Ghee', 'Gujarati Kadhi', 'Aloo Chokha', 'Papad', 'Sweet Pickle'],
      time: '12:30 PM - 02:30 PM',
      calories: 590,
      protein: '16g',
      carbs: '82g',
      isSpecialDiet: true,
      dietTags: ['Detox Meal', 'Stomach Friendly', 'Comfort Khichdi'],
      description: 'Soothing Ayurvedic moong dal khichdi to reset digestion.'
    },
    snacks: {
      items: ['Bread Pakora / Brown Bread Sandwich', 'Green Chutney', 'Hot Coffee'],
      time: '05:00 PM - 06:15 PM',
      calories: 260,
      protein: '7g',
      carbs: '38g',
      isSpecialDiet: false,
      dietTags: ['Evening Snack'],
      description: 'Choice between spiced potato stuffed pakora or fresh vegetable sandwich.'
    },
    dinner: {
      items: ['Pav Bhaji (Butter toasted pav)', 'Chopped Onions & Lemon', 'Pulao', 'Curd', 'Jalebi (2 pcs)'],
      time: '07:30 PM - 10:00 PM',
      calories: 750,
      protein: '17g',
      carbs: '105g',
      isSpecialDiet: false,
      dietTags: ['Street Style Weekend Special'],
      description: 'Famous Mumbai pav bhaji packed with cauliflower, peas, and tomatoes.'
    }
  },
  {
    day: 'Sunday',
    breakfast: {
      items: ['Chole Bhature (Special Sunday)', 'Pickle & Raw Onion', 'Lassi / Sweet Buttermilk', 'Tea'],
      time: '08:00 AM - 10:30 AM',
      calories: 690,
      protein: '19g',
      carbs: '96g',
      isSpecialDiet: false,
      dietTags: ['Sunday Grand Breakfast', 'Student Favorite'],
      description: 'Hostel signature Sunday breakfast awaited all week.'
    },
    lunch: {
      items: ['Veg Dum Biryani / Paneer Tikka Biryani', 'Mirchi Ka Salan', 'Boondi Raita', 'Double Ka Meetha'],
      time: '12:30 PM - 03:00 PM',
      calories: 790,
      protein: '32g',
      carbs: '98g',
      isSpecialDiet: true,
      dietTags: ['Grand Feast', 'High Protein'],
      description: 'Slow-dum cooked long grain basmati rice biryani with rich spices.'
    },
    snacks: {
      items: ['Bhel Puri with raw mango', 'Tea / Lemonade'],
      time: '05:00 PM - 06:15 PM',
      calories: 190,
      protein: '4g',
      carbs: '36g',
      isSpecialDiet: true,
      dietTags: ['Light Evening Snack'],
      description: 'Puffed rice tossed with tangy tamarind and spicy mint chutneys.'
    },
    dinner: {
      items: ['Chapati / Phulka', 'Lauki Chana Dal (Light dinner)', 'Jeera Rice', 'Curd', 'Fresh Seasonal Fruit (Apple/Banana)'],
      time: '07:30 PM - 09:30 PM',
      calories: 540,
      protein: '16g',
      carbs: '78g',
      isSpecialDiet: true,
      dietTags: ['Clean Sunday Reset', 'Fruit Included'],
      description: 'Light, restorative dinner before the upcoming academic week.'
    }
  }
];

export const INITIAL_MEAL_FEEDBACKS: MealFeedback[] = [];

export const INITIAL_COMPLAINTS: Complaint[] = [];

export const INITIAL_CLEANING_REQUESTS: CleaningRequest[] = [];

export const INITIAL_HOT_WATER_STATUS: HotWaterStatus[] = [
  {
    id: 'hw_b_f3',
    block: 'Block-B',
    floor: 3,
    status: 'maintenance',
    temperature: 18,
    morningSchedule: '06:00 AM - 09:30 AM',
    eveningSchedule: '06:00 PM - 08:30 PM',
    isAvailableNow: false,
    lastUpdated: '10 mins ago',
    reportedColdCount: 7
  },
  {
    id: 'hw_b_f2',
    block: 'Block-B',
    floor: 2,
    status: 'operational',
    temperature: 46,
    morningSchedule: '06:00 AM - 09:30 AM',
    eveningSchedule: '06:00 PM - 08:30 PM',
    isAvailableNow: true,
    lastUpdated: 'Just now',
    reportedColdCount: 0
  },
  {
    id: 'hw_a_f1',
    block: 'Block-A',
    floor: 1,
    status: 'operational',
    temperature: 45,
    morningSchedule: '06:00 AM - 09:30 AM',
    eveningSchedule: '06:00 PM - 08:30 PM',
    isAvailableNow: true,
    lastUpdated: '5 mins ago',
    reportedColdCount: 0
  }
];

export const INITIAL_GATE_PASSES: GatePass[] = [];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann_1',
    title: 'Dietary Consultation & Balanced Menu Implementation',
    content: 'Following widespread feedback on food quality, the Mess Committee has partnered with a clinical nutritionist. Fresh curd, sprouted salad, and multigrain rotis are now daily fixtures.',
    category: 'mess',
    authorName: 'Mr. Ramesh Verma',
    authorRole: 'mess_incharge',
    createdAt: '2026-11-11T09:00:00Z',
    isPinned: true,
    badge: 'MESS UPDATE'
  },
  {
    id: 'ann_2',
    title: 'Adult Resident (21+) Digital Self-Pass Gate Policy',
    content: 'Undergraduate and postgraduate students who are 21 years of age or older do not require warden signatures for regular daytime passes. Show your digital QR pass at the main gate terminal for instant logging.',
    category: 'warden',
    authorName: 'Dr. S. Kulkarni',
    authorRole: 'chief_warden',
    createdAt: '2026-11-10T16:00:00Z',
    isPinned: false,
    badge: 'GATE POLICY'
  }
];

// College Student Information System (SIS / ERP Database)
export const INITIAL_SIS_STUDENTS: CollegeSisStudent[] = [
  {
    rollNumber: '2023-CS-304',
    name: 'Rahul Sharma',
    fullName: 'Rahul Sharma',
    email: 'rahul.sharma@hostel.edu',
    officialCollegeEmail: 'rahul.cs23@college.edu',
    phone: '+91 98765 43210',
    dateOfBirth: '2005-08-15',
    gender: 'Male',
    course: 'B.Tech Computer Science',
    department: 'Computer Science & Engineering',
    year: '4th Year (Final Year)',
    semester: 7,
    cgpa: 8.92,
    bloodGroup: 'O+ Positive',
    parentContact: '+91 98100 54321',
    emergencyContact: '+91 98765 99880',
    hostelEligible: true,
    hostelAllocated: true,
    hostelEnrolled: true,
    allocatedRoomNumber: '304',
    allocatedRoom: 'Room 304',
    homeCity: 'Indore, MP'
  },
  {
    rollNumber: '2023-EC-205',
    name: 'Priyanka Sen',
    fullName: 'Priyanka Sen',
    email: 'priyanka.ec23@college.edu',
    officialCollegeEmail: 'priyanka.ec23@college.edu',
    phone: '+91 97222 33445',
    dateOfBirth: '2005-09-28',
    gender: 'Female',
    course: 'B.Tech Electronics & Comm.',
    department: 'Electronics & Communication',
    year: '3rd Year',
    semester: 5,
    cgpa: 9.15,
    bloodGroup: 'O+ Positive',
    parentContact: '+91 93344 55667',
    emergencyContact: '+91 97222 88776',
    hostelEligible: true,
    hostelAllocated: false,
    hostelEnrolled: false,
    homeCity: 'Kolkata, WB'
  },
  {
    rollNumber: '2024-ME-312',
    name: 'Manish Choudhary',
    fullName: 'Manish Choudhary',
    email: 'manish.me24@college.edu',
    officialCollegeEmail: 'manish.me24@college.edu',
    phone: '+91 96333 44556',
    dateOfBirth: '2006-01-15',
    gender: 'Male',
    course: 'B.Tech Mechanical Engineering',
    department: 'Mechanical Engineering',
    year: '2nd Year',
    semester: 3,
    cgpa: 8.35,
    bloodGroup: 'A+ Positive',
    parentContact: '+91 98221 44556',
    emergencyContact: '+91 96333 77665',
    hostelEligible: true,
    hostelAllocated: false,
    hostelEnrolled: false,
    homeCity: 'Jaipur, Rajasthan'
  },
  {
    rollNumber: '2024-EE-418',
    name: 'Rohan Deshmukh',
    fullName: 'Rohan Deshmukh',
    email: 'rohan.ee24@college.edu',
    officialCollegeEmail: 'rohan.ee24@college.edu',
    phone: '+91 95444 55667',
    dateOfBirth: '2005-11-20',
    gender: 'Male',
    course: 'B.Tech Electrical Engineering',
    department: 'Electrical Engineering',
    year: '2nd Year',
    semester: 3,
    cgpa: 8.65,
    bloodGroup: 'AB+ Positive',
    parentContact: '+91 94220 88990',
    emergencyContact: '+91 95444 66554',
    hostelEligible: true,
    hostelAllocated: false,
    hostelEnrolled: false,
    homeCity: 'Pune, Maharashtra'
  },
  {
    rollNumber: '2023-IT-508',
    name: 'Sneha Kulkarni',
    fullName: 'Sneha Kulkarni',
    email: 'sneha.it23@college.edu',
    officialCollegeEmail: 'sneha.it23@college.edu',
    phone: '+91 94555 66778',
    dateOfBirth: '2005-07-04',
    gender: 'Female',
    course: 'B.Tech Information Technology',
    department: 'Information Technology',
    year: '3rd Year',
    semester: 5,
    cgpa: 9.40,
    bloodGroup: 'A- Negative',
    parentContact: '+91 98201 33445',
    emergencyContact: '+91 94555 55443',
    hostelEligible: true,
    hostelAllocated: false,
    hostelEnrolled: false,
    homeCity: 'Nagpur, Maharashtra'
  }
];

// Student Majority Menu Voting Polls
export const INITIAL_MENU_POLLS: MenuPoll[] = [
  {
    id: 'poll_wed_dinner',
    day: 'Wednesday',
    mealType: 'dinner',
    pollTitle: 'Wednesday Dinner Main Course Voting',
    description: 'Vote for this Wednesday’s dinner centerpiece. The dish receiving the student majority will be adopted into the official mess menu.',
    options: [
      {
        id: 'opt_paneer_butter',
        dishName: 'Paneer Butter Masala + Butter Garlic Naan + Jeera Rice',
        category: 'dinner',
        description: 'Rich cottage cheese in creamy tomato-cashew gravy with fresh tandoor naans.',
        calories: 680,
        protein: '24g',
        votesCount: 84,
        dietTags: ['High Protein', 'Student Favorite', 'Vegetarian Feast'],
        voters: ['user_student_1']
      },
      {
        id: 'opt_dal_tadka_slow',
        dishName: 'Slow-Cooked Yellow Dal Tadka in Desi Ghee + Jeera Pulao',
        category: 'dinner',
        description: 'Traditional homestyle moong-arhar dal with cumin, garlic and hing tadka.',
        calories: 520,
        protein: '18g',
        votesCount: 31,
        dietTags: ['Light Dinner', 'Gut Friendly', 'High Fiber'],
        voters: []
      },
      {
        id: 'opt_egg_curry',
        dishName: 'Dhaba-Style Egg Curry (2 Eggs) / Soya Chaap Masala + Rotis',
        category: 'dinner',
        description: 'Spicy brown onion gravy with boiled eggs or textured soya chunks.',
        calories: 620,
        protein: '28g',
        votesCount: 46,
        dietTags: ['Gym Diet', 'Maximum Protein'],
        voters: []
      }
    ],
    totalVotes: 161,
    winningOptionId: 'opt_paneer_butter',
    isAdoptedToMenu: false,
    votedUserIds: ['user_student_1'],
    endsAt: '2026-11-13T18:00:00Z'
  },
  {
    id: 'poll_fri_lunch',
    day: 'Friday',
    mealType: 'lunch',
    pollTitle: 'Friday Lunch Student Choice Poll',
    description: 'Choose your comfort lunch for Friday. Winner decided strictly by majority vote tally.',
    options: [
      {
        id: 'opt_rajma_chawal',
        dishName: 'Kashmiri Rajma Masala + Basmati Rice + Boondi Raita',
        category: 'lunch',
        description: 'Slow-cooked red kidney beans with whole spices, served with long-grain rice.',
        calories: 640,
        protein: '22g',
        votesCount: 96,
        dietTags: ['Classic North Indian', 'Fiber Rich', 'Student Top Pick'],
        voters: []
      },
      {
        id: 'opt_chana_poori',
        dishName: 'Amritsari Pindi Chole + Whole Wheat Bhature / Poori',
        category: 'lunch',
        description: 'Tangy dark chickpeas tempered with carom seeds and dried pomegranate.',
        calories: 720,
        protein: '19g',
        votesCount: 52,
        dietTags: ['Weekend Cheat Feast', 'Flavor Rich'],
        voters: []
      }
    ],
    totalVotes: 148,
    winningOptionId: 'opt_rajma_chawal',
    isAdoptedToMenu: false,
    votedUserIds: [],
    endsAt: '2026-11-14T11:00:00Z'
  }
];

// Virtual ID Card Configuration by Warden
export const INITIAL_ID_CARD_CONFIG: HostelIdCardConfig = {
  hostelName: 'Aryabhata Boys Hostel',
  collegeName: 'National Institute of Engineering & Technology',
  affiliationText: 'Autonomous Campus | Affiliated to State Technical University',
  themeColor: 'indigo',
  cardTheme: 'indigo',
  showBloodGroup: true,
  showParentContact: true,
  showEmergencyContact: true,
  showEmergencyPhone: true,
  showDob: true,
  showAddress: true,
  showWardenSignature: true,
  wardenSignatureText: 'Dr. Ramesh Sharma (Chief Warden)',
  wardenTitle: 'Chief Warden & Student Welfare Incharge',
  emergencyHelpline: '+91 98765 43210 / 112',
  validUntil: 'July 2027',
  validityAcademicYear: 'Academic Year 2026 - 2027',
  rulesText: '1. This card is non-transferable. 2. Campus gate clearance uses high-contrast numeric pass codes. 3. Resident must present this ID whenever asked by campus security.',
  issuingAuthority: 'Office of the Chief Warden, Aryabhata Engineering Hostel',
  showCampusCoordinates: true
};

// AI Complaint Majority Clusters
export const INITIAL_COMPLAINT_CLUSTERS: ComplaintCluster[] = [
  {
    id: 'cluster_mess_dal',
    category: 'mess_food',
    coreIssue: 'Tasteless watery dal & hard dry rotis in evening mess',
    title: 'Tasteless watery dal & hard dry rotis in evening mess',
    targetInchargeRole: 'incharge_mess',
    complaintIds: ['comp_1', 'comp_food_101'],
    affectedCount: 28,
    affectedStudentsCount: 28,
    majorityScore: 92,
    totalUpvotes: 28,
    isMajority: true,
    severity: 'critical',
    aiRootCause: 'Mess kitchen using rapid high-pressure boil without tempering. Dal water separates from pulse. Roti dough resting time insufficient (< 2 minutes).',
    rootCause: 'Mess kitchen using rapid high-pressure boil without tempering. Dal water separates from pulse. Roti dough resting time insufficient (< 2 minutes).',
    aiActionPlan: '1. Switch dal preparation to slow-simmer moong + arhar with ghee hing-jeera tadka. 2. Enforce 10-minute wheat dough resting. 3. Adopt Paneer Butter Masala from student majority vote on Wednesday.',
    suggestedAction: '1. Switch dal preparation to slow-simmer moong + arhar with ghee hing-jeera tadka. 2. Enforce 10-minute wheat dough resting. 3. Adopt Paneer Butter Masala from student majority vote on Wednesday.',
    status: 'open'
  },
  {
    id: 'cluster_hotwater_b3',
    category: 'hot_water',
    coreIssue: '3rd Floor Block-B central geyser delivering cold water during morning hours',
    title: '3rd Floor Block-B central geyser delivering cold water during morning hours',
    targetInchargeRole: 'incharge_water',
    complaintIds: ['comp_2', 'comp_hw_302'],
    affectedCount: 14,
    affectedStudentsCount: 14,
    majorityScore: 88,
    totalUpvotes: 14,
    isMajority: true,
    severity: 'high',
    aiRootCause: 'Main 32A MCB breaker on 3rd floor distribution box trips during peak 7:00 AM heating cycle due to scale buildup on lower heating element.',
    rootCause: 'Main 32A MCB breaker on 3rd floor distribution box trips during peak 7:00 AM heating cycle due to scale buildup on lower heating element.',
    aiActionPlan: '1. Descale 50L heating element. 2. Reset MCB and balance phase load with floor 2 feed. 3. Extend heating cycle timer by 45 minutes.',
    suggestedAction: '1. Descale 50L heating element. 2. Reset MCB and balance phase load with floor 2 feed. 3. Extend heating cycle timer by 45 minutes.',
    status: 'open'
  }
];

// 6. 17-Point Google Document Onboarding & Fee Verification Forms
export const INITIAL_GOOGLE_DOC_FORMS: GoogleDocVerificationForm[] = [];

// 7. Official Dispatched Emails from Linked Hostel Email (fees@hostelvoice.edu)
export const INITIAL_DISPATCHED_EMAILS: HostelDispatchedEmail[] = [];

// 8. Modular Feature Flag & Policy Engine Default Config
export const DEFAULT_HOSTEL_FEATURE_CONFIG: HostelFeatureConfig = {
  has_laundry: true,
  total_washing_machines: 8,
  laundry_slot_minutes: 45,
  dietary_type: 'VEG_AND_NON_VEG',
  sunday_poll_enabled: true,
  sunday_poll_eligibility: 'NON_VEG_STUDENTS_ONLY',
  instant_21_outpass_enabled: true,
  p2p_marketplace_enabled: true,
  roommate_quiz_enabled: true,
  curfew_time: '21:30'
};

// 9. Initial Laundry Bookings
export const INITIAL_LAUNDRY_BOOKINGS: LaundryBooking[] = [
  {
    id: 'lnd_1',
    studentId: 'user_student_muttappa',
    studentName: 'Muttappa Gowda',
    roomNumber: '201',
    machineId: 1,
    slotTime: '08:00 AM - 08:45 AM',
    date: '2026-11-25',
    status: 'in_progress',
    createdAt: '2026-11-25T07:45:00Z'
  },
  {
    id: 'lnd_2',
    studentId: 'user_student_kiran',
    studentName: 'Kiran Kumar',
    roomNumber: '208',
    machineId: 2,
    slotTime: '08:45 AM - 09:30 AM',
    date: '2026-11-25',
    status: 'booked',
    createdAt: '2026-11-25T07:50:00Z'
  },
  {
    id: 'lnd_3',
    studentId: 'user_student_darshan',
    studentName: 'Darshan S',
    roomNumber: '305',
    machineId: 3,
    slotTime: '09:30 AM - 10:15 AM',
    date: '2026-11-25',
    status: 'booked',
    createdAt: '2026-11-25T08:00:00Z'
  }
];

// 10. Initial Campus P2P Marketplace Items
export const INITIAL_MARKETPLACE_ITEMS: MarketplaceItem[] = [
  {
    id: 'mkt_1',
    title: 'Engineering Mini Drafter + Drawing Board',
    description: 'Omega mini drafter in original protective case with 2 clips and wooden sheet board. Perfect condition for 1st Year Engineering Graphics.',
    price: 450,
    category: 'Hostel Essentials',
    condition: 'Like New',
    sellerId: 'user_student_muttappa',
    sellerName: 'Muttappa Gowda',
    sellerRoom: 'Room 201 • Block-B',
    sellerPhone: '+91 98451 99887',
    imageUrl: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=400&auto=format&fit=crop&q=80',
    status: 'available',
    createdAt: '2026-11-24T14:30:00Z'
  },
  {
    id: 'mkt_2',
    title: 'Pigeon 1.5L Stainless Steel Electric Kettle',
    description: 'Auto-shutoff feature, fast boiling, clean heating base. Ideal for late-night ramen, oatmeal, and hot water.',
    price: 550,
    category: 'Electronics',
    condition: 'Gently Used',
    sellerId: 'user_student_kiran',
    sellerName: 'Kiran Kumar',
    sellerRoom: 'Room 208 • Block-A',
    sellerPhone: '+91 98333 44551',
    imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=400&auto=format&fit=crop&q=80',
    status: 'available',
    createdAt: '2026-11-23T18:15:00Z'
  },
  {
    id: 'mkt_3',
    title: 'GATE Computer Science 2026 Core Handbooks',
    description: 'Complete Made Easy handwritten notes bundle: Algorithms, OS, CN, DBMS, Theory of Computation. Highlighted & organized with stickies.',
    price: 800,
    category: 'Books & Notes',
    condition: 'Gently Used',
    sellerId: 'user_student_muttappa',
    sellerName: 'Muttappa Gowda',
    sellerRoom: 'Room 201 • Block-B',
    sellerPhone: '+91 98451 99887',
    imageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&auto=format&fit=crop&q=80',
    status: 'available',
    createdAt: '2026-11-24T19:00:00Z'
  },
  {
    id: 'mkt_4',
    title: 'Hero Sprint 26T Mountain Gear Cycle',
    description: 'Shimano 21-speed gears, front suspension fork, dual disc brakes. Includes sturdy combination lock and gel seat cushion.',
    price: 3200,
    category: 'Cycles & Travel',
    condition: 'Gently Used',
    sellerId: 'user_student_darshan',
    sellerName: 'Darshan S',
    sellerRoom: 'Room 305 • Block-A',
    sellerPhone: '+91 98222 77881',
    imageUrl: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=400&auto=format&fit=crop&q=80',
    status: 'available',
    createdAt: '2026-11-22T10:00:00Z'
  }
];

// 11. Preloaded College SIS/USN Database for Instant Self-Admission
export const PRELOADED_USN_DATABASE: PreloadedUSNStudent[] = [
  {
    usn: '1MV24CS119',
    name: 'Rajesh Patil',
    department: 'Computer Science & Engineering',
    semester: '1st Semester (Freshman)',
    dob: '2007-03-15',
    email: 'rajesh.patil@campus.edu',
    phone: '+91 98765 43210',
    gender: 'male',
    bloodGroup: 'O+',
    guardianName: 'Anand Patil',
    guardianPhone: '+91 98450 12345',
    address: 'Flat 402, Green Glen Layout, Bellandur, Bangalore'
  },
  {
    usn: '1RV23IS042',
    name: 'Rohan Sharma',
    department: 'Information Science & Engineering',
    semester: '3rd Semester (Sophomore)',
    dob: '2006-08-22',
    email: 'rohan.sharma@campus.edu',
    phone: '+91 97412 88990',
    gender: 'male',
    bloodGroup: 'B+',
    guardianName: 'Sunil Sharma',
    guardianPhone: '+91 98200 44556',
    address: 'House #14, 5th Cross, Rajarajeshwari Nagar, Mysore Road'
  },
  {
    usn: '1MS24EC088',
    name: 'Aditya Varma',
    department: 'Electronics & Communication',
    semester: '1st Semester (Freshman)',
    dob: '2007-01-10',
    email: 'aditya.varma@campus.edu',
    phone: '+91 98440 55667',
    gender: 'male',
    bloodGroup: 'A+',
    guardianName: 'Ramesh Varma',
    guardianPhone: '+91 97311 22334',
    address: 'Plot 88, BVB College Road, Vidyanagar, Hubballi'
  },
  {
    usn: '1BM22CS014',
    name: 'Muttappa Gowda',
    department: 'Computer Science & Engineering',
    semester: '5th Semester (Junior)',
    dob: '2005-04-18',
    email: 'muttappa.gowda@campus.edu',
    phone: '+91 98451 99887',
    gender: 'male',
    bloodGroup: 'AB+',
    guardianName: 'Somashekar Gowda',
    guardianPhone: '+91 98450 99001',
    address: 'Kuvempu Extension, Mandya'
  },
  {
    usn: '1MV24AI007',
    name: 'Vikram Rao',
    department: 'Artificial Intelligence & Data Science',
    semester: '1st Semester (Freshman)',
    dob: '2007-06-30',
    email: 'vikram.rao@campus.edu',
    phone: '+91 97390 11223',
    gender: 'male',
    bloodGroup: 'O-',
    guardianName: 'Narayana Rao',
    guardianPhone: '+91 98455 33221',
    address: 'Shankarpuram, Basavanagudi, Bangalore South'
  }
];

