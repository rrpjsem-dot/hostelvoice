'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Utensils, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Star, 
  Edit3, 
  Plus, 
  Save, 
  X,
  Users,
  HeartPulse,
  ChefHat,
  ShoppingCart,
  Bot,
  Eye,
  Calendar,
  Sparkles,
  Send,
  CheckSquare,
  MapPin,
  Vote,
  Zap,
  Navigation,
  Award,
  Layers,
  Scale,
  TrendingDown,
  ArrowRight
} from 'lucide-react';
import { DayOfWeek, MealType, DayMenu, GroceryItem } from '@/types';
import { LocationBadge } from '@/components/LocationBadge';

export function MessInchargePortal() {
  const { 
    currentUser, 
    complaints, 
    weeklyMenu, 
    mealFeedbacks, 
    groceries,
    dutyMembers,
    foodInspections,
    skippedMeals, 
    updateComplaintStatus, 
    addComplaintComment,
    updateMealItem,
    submitGroceryRequisition,
    addDutyMember,
    recordFoodInspection,
    addAnnouncement,
    menuPolls,
    adoptWinningVoteIntoMenu,
    aiAutoAdoptAllWinningVotes,
    complaintClusters,
    resolveComplaintClusterWithAi,
    gatewayConfig,
    hostel,
    users
  } = useApp();

  const [activeView, setActiveView] = useState<'home' | 'complaints' | 'menu' | 'grocery' | 'duty' | 'ai' | 'inspection'>('home');
  const [activeTab, setActiveTab] = useState<'complaints' | 'menu' | 'grocery' | 'duty' | 'ai' | 'inspection'>('complaints');

  const openModule = (mod: 'complaints' | 'menu' | 'grocery' | 'duty' | 'ai' | 'inspection') => {
    setActiveTab(mod);
    setActiveView(mod);
  };

  const getModuleTitle = (view: string) => {
    switch (view) {
      case 'complaints': return 'Food Complaints & SLA Tracking';
      case 'menu': return '7-Day Nutrition Menu & Diet';
      case 'grocery': return 'Grocery Indents & Permissions';
      case 'duty': return 'Kitchen Staff Duty Roster';
      case 'ai': return 'Democratic AI Polls & Diet Assistant';
      case 'inspection': return 'Daily Food Quality Inspection';
      default: return 'Mess Incharge Portal';
    }
  };

  const getModuleIcon = (view: string) => {
    switch (view) {
      case 'complaints': return <AlertTriangle className="w-4 h-4 text-[#FF3B30]" strokeWidth={1.75} />;
      case 'menu': return <Utensils className="w-4 h-4 text-[#FF9500]" strokeWidth={1.75} />;
      case 'grocery': return <ShoppingCart className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />;
      case 'duty': return <Users className="w-4 h-4 text-[#34C759]" strokeWidth={1.75} />;
      case 'ai': return <Bot className="w-4 h-4 text-[#AF52DE]" strokeWidth={1.75} />;
      case 'inspection': return <Eye className="w-4 h-4 text-[#007AFF]" strokeWidth={1.75} />;
      default: return null;
    }
  };
  const [inspCustomLocation, setInspCustomLocation] = useState('Central Kitchen & Mess Counter');
  const [grocDeliveryLocation, setGrocDeliveryLocation] = useState('Mess Store Room 1');
  const [customAiPrompt, setCustomAiPrompt] = useState('');
  const [isDraftingAiNote, setIsDraftingAiNote] = useState(false);

  // Live Mess Headcount & Scaler State
  const [selectedScalerDish, setSelectedScalerDish] = useState<'chicken_biryani' | 'paneer_butter' | 'dal_tadka'>('chicken_biryani');
  const [autoDispatchFeedback, setAutoDispatchFeedback] = useState<string | null>(null);

  const handleAutofillLocation = (setter: (val: string) => void, prefix: string) => {
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setter(`${prefix} [GPS: ${pos.coords.latitude.toFixed(4)}°N, ${pos.coords.longitude.toFixed(4)}°E (±${Math.round(pos.coords.accuracy)}m)]`);
        },
        () => {
          setter(`${prefix} [Central Kitchen, 19.0760°N, 72.8777°E]`);
        },
        { timeout: 6000 }
      );
    } else {
      setter(`${prefix} [Central Kitchen, 19.0760°N, 72.8777°E]`);
    }
  };

  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('Monday');
  const [selectedMealType, setSelectedMealType] = useState<MealType>('dinner');
  const [editingMenuModal, setEditingMenuModal] = useState(false);

  // Edit Menu Form state
  const [editItemsText, setEditItemsText] = useState('');
  const [editCalories, setEditCalories] = useState(600);
  const [editProtein, setEditProtein] = useState('20g');
  const [editDietTags, setEditDietTags] = useState('High Protein, Balanced');
  const [editDesc, setEditDesc] = useState('');

  // Resolution modal state
  const [resolvingCompId, setResolvingCompId] = useState<string | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');

  // Grocery Indent Form state
  const [showGroceryModal, setShowGroceryModal] = useState(false);
  const [grocItems, setGrocItems] = useState<Array<Omit<GroceryItem, 'id'>>>([
    { name: 'Fresh Moong Sprouts', quantity: '30 kg', category: 'Vegetables', estimatedCost: 2400 },
    { name: 'Fresh Curd / Dahi', quantity: '50 Litres', category: 'Dairy & Paneer', estimatedCost: 4000 },
    { name: 'Wheat Flour (MP Sharbati)', quantity: '150 kg', category: 'Grains & Pulses', estimatedCost: 5800 }
  ]);

  // Duty Member Form state
  const [showDutyModal, setShowDutyModal] = useState(false);
  const [dutyName, setDutyName] = useState('');
  const [dutyRole, setDutyRole] = useState<'Head Chef' | 'Assistant Cook' | 'Helper / Chopper' | 'Dishwasher'>('Assistant Cook');
  const [dutyShift, setDutyShift] = useState<'Morning (06:00 - 14:00)' | 'Evening (13:00 - 21:00)'>('Evening (13:00 - 21:00)');
  const [dutyContact, setDutyContact] = useState('+91 98765 11223');

  // Food Inspection Form state
  const [showInspectionModal, setShowInspectionModal] = useState(false);
  const [inspMealType, setInspMealType] = useState<'breakfast' | 'lunch' | 'dinner'>('dinner');
  const [inspLocation, setInspLocation] = useState<string | null>(null);
  const [inspOilScore, setInspOilScore] = useState(4);
  const [inspVegScore, setInspVegScore] = useState(4);
  const [inspTemp, setInspTemp] = useState(72);
  const [inspSampleKept, setInspSampleKept] = useState(true);
  const [inspTasted, setInspTasted] = useState(true);
  const [inspRemarks, setInspRemarks] = useState('Food properly cooked with adequate spices, salt, and warm rotis. Oil is fresh.');
  const [inspPassed, setInspPassed] = useState(true);

  // AI Helper state
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Complaints assigned to mess
  const messComplaints = complaints.filter(c => c.category === 'mess_food' || c.assignedRole === 'mess_incharge');
  const openComplaints = messComplaints.filter(c => c.status !== 'resolved');

  // Calculate sentiment stats
  const totalReviews = mealFeedbacks.length;
  const avgRating = totalReviews > 0 ? (mealFeedbacks.reduce((a, b) => a + b.rating, 0) / totalReviews).toFixed(1) : '3.0';

  const handleOpenEditMenu = () => {
    const currentDayData = weeklyMenu.find(m => m.day === selectedDay) || weeklyMenu[0];
    const meal = currentDayData[selectedMealType];
    setEditItemsText(meal.items.join('\n'));
    setEditCalories(meal.calories);
    setEditProtein(meal.protein);
    setEditDietTags(meal.dietTags.join(', '));
    setEditDesc(meal.description);
    setEditingMenuModal(true);
  };

  const handleSaveMenu = (e: React.FormEvent) => {
    e.preventDefault();
    const items = editItemsText.split('\n').map(s => s.trim()).filter(Boolean);
    const tags = editDietTags.split(',').map(s => s.trim()).filter(Boolean);

    const currentDayData = weeklyMenu.find(m => m.day === selectedDay) || weeklyMenu[0];
    const existing = currentDayData[selectedMealType];

    updateMealItem(selectedDay, selectedMealType, {
      ...existing,
      items,
      calories: Number(editCalories),
      protein: editProtein,
      dietTags: tags,
      description: editDesc,
      isSpecialDiet: true
    });

    setEditingMenuModal(false);
  };

  const handleResolveComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingCompId || !resolutionNotes.trim()) return;

    updateComplaintStatus(resolvingCompId, 'resolved', resolutionNotes);
    addComplaintComment(resolvingCompId, `Resolution by Mess Incharge: ${resolutionNotes}`);

    setResolvingCompId(null);
    setResolutionNotes('');
  };

  const handleCreateGrocerySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitGroceryRequisition(grocItems);
    alert('Grocery requisition submitted to Chief Warden for permission & budget allocation!');
    setShowGroceryModal(false);
  };

  const handleAddDutySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dutyName.trim()) return;
    addDutyMember({
      name: dutyName,
      role: dutyRole,
      department: 'mess',
      shift: dutyShift,
      contact: dutyContact,
      status: 'on_duty'
    });
    setDutyName('');
    setShowDutyModal(false);
  };

  const handleInspectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    recordFoodInspection({
      inspectionDate: new Date().toISOString().split('T')[0],
      mealType: inspMealType,
      oilQualityScore: Number(inspOilScore),
      vegetableFreshnessScore: Number(inspVegScore),
      foodTemperatureC: Number(inspTemp),
      sampleKeptInFridge: inspSampleKept,
      tastedByIncharge: inspTasted,
      remarks: inspRemarks,
      isHygienePassed: inspPassed,
      locationCoords: inspCustomLocation || inspLocation || undefined
    });
    setInspLocation(null);
    setShowInspectionModal(false);
    alert('Daily food inspection record logged successfully!');
  };

  const runAiHelper = async (queryTypeOrCustom: string) => {
    setIsAiLoading(true);
    let promptToSend = queryTypeOrCustom;
    if (queryTypeOrCustom === 'diet') {
      promptToSend = 'Suggest high-protein balanced diet meal plan with exact nutrition and cooking advisory for hostel students.';
    } else if (queryTypeOrCustom === 'grocery') {
      promptToSend = 'Estimate kitchen grocery quantities based on 220 total residents and factoring in meal skips recorded on app.';
    } else if (queryTypeOrCustom === 'complaint') {
      promptToSend = 'Draft a professional, courteous, and actionable resolution note for a student complaining about food taste or dal quality.';
    }

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptToSend,
          role: 'mess_incharge',
          userName: currentUser.name,
          context: {
            hostelName: hostel?.name || 'Aryabhata Campus Hostel',
            totalStudents: users?.filter(u => u.role === 'student').length || 200,
            feedbackCount: mealFeedbacks.length
          },
          geminiApiKey: gatewayConfig?.geminiApiKey,
          model: gatewayConfig?.aiModel
        })
      });
      const data = await res.json();
      setAiResponse(data.response || data.error || 'Failed to generate response.');
    } catch (err: any) {
      setAiResponse('⚠️ Error generating response: ' + err?.message);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mess Incharge Profile & Kitchen Overview Card (Apple Elevated Card) */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[rgba(0,0,0,0.06)] shadow-apple text-[#1D1D1F] relative overflow-hidden transition-all duration-300">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <img 
              src={currentUser.avatar} 
              alt={currentUser.name} 
              className="w-16 h-16 rounded-2xl object-cover border border-[rgba(0,0,0,0.08)] shadow-apple-sm shrink-0"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-[#1D1D1F]">{currentUser.name}</h1>
                <span className="font-mono bg-[#E8E8ED] text-[#1D1D1F] text-xs px-2.5 py-0.5 rounded-full font-semibold tabular-nums">
                  ID: {currentUser.loginId}
                </span>
                <span className="bg-[#FF9500]/10 text-[#FF9500] text-xs px-2.5 py-0.5 rounded-full font-semibold border border-[#FF9500]/20 flex items-center gap-1">
                  <ChefHat className="w-3.5 h-3.5" strokeWidth={1.75} />
                  Mess & Catering Head
                </span>
              </div>
              <p className="text-[#86868B] text-sm mt-1">
                Directly responsible for meal nutrition, kitchen hygiene, student food grievances, and grocery indents.
              </p>
              <p className="text-xs text-[#86868B] mt-0.5">
                Central Kitchen • Password (DOB): <code className="font-mono text-xs bg-[#F2F2F7] px-1.5 py-0.5 rounded text-[#1D1D1F]">{currentUser.dateOfBirth}</code>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowGroceryModal(true)}
              className="bg-[#007AFF] hover:bg-[#0062CC] text-white font-medium px-4 py-2 rounded-full text-xs flex items-center gap-1.5 shadow-apple-sm transition-all apple-press"
            >
              <ShoppingCart className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>+ Request Groceries (Warden)</span>
            </button>

            <button
              onClick={() => setShowInspectionModal(true)}
              className="bg-[#34C759] hover:bg-[#30D158] text-white font-medium px-4 py-2 rounded-full text-xs flex items-center gap-1.5 shadow-apple-sm transition-all apple-press"
            >
              <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Record Food Inspection</span>
            </button>
          </div>
        </div>

        {/* Quick Metric Tiles Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-[rgba(0,0,0,0.06)]">
          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-[#FF3B30]" strokeWidth={1.75} /> Food Complaints
              </span>
              <span className={`w-2 h-2 rounded-full ${openComplaints.length > 0 ? 'bg-[#FF3B30] animate-ping' : 'bg-[#34C759]'}`}></span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {openComplaints.length} Open Tickets
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">SLA Active</p>
          </div>

          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <Utensils className="w-3.5 h-3.5 text-[#FF9500]" strokeWidth={1.75} /> Meal Reviews
              </span>
              <span className="text-[10px] bg-[#FF9500]/10 text-[#FF9500] px-1.5 py-0.5 rounded-full font-medium tabular-nums">
                {mealFeedbacks.length} Total
              </span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {mealFeedbacks.length > 0 ? `${(mealFeedbacks.reduce((s, m) => s + m.rating, 0) / mealFeedbacks.length).toFixed(1)} / 5.0` : '4.5 / 5.0'}
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">Average Satisfaction</p>
          </div>

          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} /> Kitchen Staff
              </span>
              <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-1.5 py-0.5 rounded-full font-medium">
                Active
              </span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {dutyMembers.filter(d => d.status === 'on_duty').length} / {dutyMembers.length} On Duty
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">Chefs & Helpers</p>
          </div>

          <div className="p-3.5 rounded-2xl border border-[rgba(0,0,0,0.06)] bg-[#F5F5F7] text-xs text-[#1D1D1F]">
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <ShoppingCart className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} /> Grocery Indents
              </span>
              <span className="text-[10px] bg-[#007AFF]/10 text-[#007AFF] px-1.5 py-0.5 rounded-full font-medium">
                Warden
              </span>
            </div>
            <p className="mt-1 font-bold text-sm text-[#1D1D1F] tabular-nums">
              {groceries.filter(g => g.status === 'pending_warden_approval').length} Pending
            </p>
            <p className="text-[11px] text-[#86868B] mt-0.5">Stock Procurement</p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HOME VIEW: Mess Incharge Bento Grid (6 Modules)                           */}
      {/* ========================================================================= */}
      {activeView === 'home' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[18px] font-bold text-[#1D1D1F] tracking-tight">Catering Operations & Menu Modules</h2>
              <p className="text-[13px] text-[#86868B]">Tap any mess operations module below to manage meals, groceries, and kitchen staff.</p>
            </div>
            <span className="text-[11px] font-semibold text-[#FF9500] bg-[#FF9500]/10 px-2.5 py-1 rounded-full border border-[#FF9500]/20">
              6 Active Modules
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 1. Student Complaints */}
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
                    openComplaints.length > 0 ? 'bg-[#FF3B30]/10 text-[#FF3B30]' : 'bg-[#34C759]/10 text-[#34C759]'
                  }`}>
                    {openComplaints.length} Open Tickets
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#FF3B30] transition-colors">
                  Food Complaints & SLA
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Inspect direct student grievances regarding meal taste, undercooked items, dal consistency, and hygiene.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#FF3B30]/10 text-[#FF3B30] px-2 py-0.5 rounded-full font-medium tabular-nums">
                    {complaints.filter(c => c.category === 'mess_food' && c.isBreached).length} Breached SLA
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#FF3B30]">
                <span>Resolve Complaints</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 2. Menu & Diet Plan */}
            <div 
              onClick={() => openModule('menu')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#FF9500]/10 text-[#FF9500] flex items-center justify-center">
                    <Utensils className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#FF9500] bg-[#FF9500]/10 px-2 py-0.5 rounded-full">
                    Weekly Nutrition
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#FF9500] transition-colors">
                  7-Day Menu & Diet Plan
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Design breakfast, lunch, snacks, and dinner with calories, protein targets, and dietary tags.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#E8E8ED] text-[#1D1D1F] px-2 py-0.5 rounded-full font-medium">
                    7 Days Configured • 4 Meals/Day
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#FF9500]">
                <span>Edit Menu & Recipes</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 3. Grocery Indents */}
            <div 
              onClick={() => openModule('grocery')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
                    <ShoppingCart className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#007AFF] bg-[#007AFF]/10 px-2 py-0.5 rounded-full">
                    {groceries.length} Indents
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#007AFF] transition-colors">
                  Grocery Permissions (Warden)
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Submit procurement indents for bulk grains, pulses, dairy, and spices directly to Chief Warden for financial approval.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#007AFF]/10 text-[#007AFF] px-2 py-0.5 rounded-full font-medium tabular-nums">
                    {groceries.filter(g => g.status === 'pending_warden_approval').length} Awaiting Approval
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#007AFF]">
                <span>Manage Requisitions</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 4. Duty Members & Cooks */}
            <div 
              onClick={() => openModule('duty')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#34C759]/10 text-[#34C759] flex items-center justify-center">
                    <Users className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#34C759] bg-[#34C759]/10 px-2 py-0.5 rounded-full">
                    {dutyMembers.length} Kitchen Staff
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#34C759] transition-colors">
                  Kitchen Staff Duty Roster
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Shift scheduling for Head Chefs, Assistant Cooks, Choppers, and Dishwashers across Morning & Evening kitchen shifts.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-2 py-0.5 rounded-full font-medium">
                    {dutyMembers.filter(d => d.status === 'on_duty').length} Staff Currently Active
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#34C759]">
                <span>Manage Duty Shifts</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 5. AI Helper & Polls */}
            <div 
              onClick={() => openModule('ai')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#AF52DE]/10 text-[#AF52DE] flex items-center justify-center">
                    <Bot className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#AF52DE] bg-[#AF52DE]/10 px-2 py-0.5 rounded-full">
                    Democratic AI
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#AF52DE] transition-colors">
                  Democratic AI Polls & Advisory
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Automatic student menu voting aggregation, instant adoption into the live menu, and AI recipe advisory.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#AF52DE]/10 text-[#AF52DE] px-2 py-0.5 rounded-full font-medium">
                    {menuPolls.length} Active Polls
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#AF52DE]">
                <span>Launch AI Helper</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* 6. Food Quality Inspection */}
            <div 
              onClick={() => openModule('inspection')}
              className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-apple hover:shadow-apple-hover transition-all cursor-pointer apple-press flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
                    <Eye className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#007AFF] bg-[#007AFF]/10 px-2 py-0.5 rounded-full">
                    {foodInspections.length} Audit Logs
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-[#1D1D1F] mt-3 tracking-tight group-hover:text-[#007AFF] transition-colors">
                  Food Quality Inspection
                </h3>
                <p className="text-[12px] text-[#86868B] mt-1 line-clamp-2">
                  Formal daily inspection logging: oil quality score, vegetable freshness, core food temperature, and sample retention.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] bg-[#34C759]/10 text-[#34C759] px-2 py-0.5 rounded-full font-medium">
                    Daily Safety Compliance
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(0,0,0,0.04)] flex items-center justify-between text-[12px] font-medium text-[#007AFF]">
                <span>Inspect Kitchen Logs</span>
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
                {currentUser.loginId}
              </span>
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-9 h-9 rounded-full object-cover border border-[rgba(0,0,0,0.08)] shadow-2xs"
              />
            </div>
          </div>

          <div className="max-w-5xl mx-auto space-y-6">
            {/* Horizontal Apple Segmented Tab Switcher for In-Drill Switching */}
            <div className="bg-[#E8E8ED]/80 backdrop-blur-md rounded-2xl sm:rounded-full p-1.5 border border-[rgba(0,0,0,0.04)] flex flex-wrap gap-1 shadow-2xs">
              <button
                onClick={() => openModule('complaints')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'complaints' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-[#FF3B30]" strokeWidth={1.75} />
                <span>1. Complaints ({openComplaints.length})</span>
              </button>

              <button
                onClick={() => openModule('menu')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'menu' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <Utensils className="w-3.5 h-3.5 text-[#FF9500]" strokeWidth={1.75} />
                <span>2. 7-Day Menu</span>
              </button>

              <button
                onClick={() => openModule('grocery')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'grocery' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <ShoppingCart className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} />
                <span>3. Groceries</span>
              </button>

              <button
                onClick={() => openModule('duty')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'duty' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <Users className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={1.75} />
                <span>4. Duty Cooks ({dutyMembers.length})</span>
              </button>

              <button
                onClick={() => openModule('ai')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'ai' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <Bot className="w-3.5 h-3.5 text-[#AF52DE]" strokeWidth={1.75} />
                <span>5. Democratic AI</span>
              </button>

              <button
                onClick={() => openModule('inspection')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all apple-press ${
                  activeTab === 'inspection' ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-sm' : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/40'
                }`}
              >
                <Eye className="w-3.5 h-3.5 text-[#007AFF]" strokeWidth={1.75} />
                <span>6. Inspection</span>
              </button>
            </div>

      {/* ========================================================================= */}
      {/* TAB 1: COMPLAINTS RAISED BY STUDENTS (Direct Food Grievances)            */}
      {/* ========================================================================= */}
      {activeTab === 'complaints' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-amber-600" />
                  <span>Student Food Grievances (Directly Assigned to Mess Incharge)</span>
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  When students report tasteless, raw, or cold food, complaints land directly in your queue with an SLA countdown.
                </p>
              </div>
              <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
                {openComplaints.length} Pending Actions
              </span>
            </div>

            {/* AI Majority Grievance Intelligence & Bulk Resolver */}
            {complaintClusters.filter(c => c.category === 'mess_food' || c.targetInchargeRole === 'mess_incharge').length > 0 && (
              <div className="bg-gradient-to-r from-purple-50 via-indigo-50 to-blue-50 p-5 rounded-2xl border-2 border-purple-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-purple-200/60 pb-3">
                  <div>
                    <span className="bg-purple-600 text-white text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded flex items-center gap-1 w-fit">
                      <Sparkles className="w-3 h-3" />
                      AI Grievance Intelligence (Majority Detection)
                    </span>
                    <h3 className="font-bold text-gray-900 text-sm mt-1">
                      Student Majority Food Clusters ({complaintClusters.filter(c => c.category === 'mess_food').length} Active Issues)
                    </h3>
                    <p className="text-xs text-gray-600">
                      AI grouped individual student feedback into high-impact majority clusters. Mass-resolve in 1 click!
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {complaintClusters
                    .filter(c => c.category === 'mess_food' || c.targetInchargeRole === 'mess_incharge')
                    .map(cluster => {
                      const isClusterResolved = cluster.status === 'resolved';

                      return (
                        <div key={cluster.id} className="bg-white p-4 rounded-xl border border-purple-200 shadow-xs space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="bg-red-100 text-red-800 text-[10px] font-bold px-2 py-0.5 rounded">
                                {cluster.affectedStudentsCount} Students Majority ({cluster.majorityScore}% Severity)
                              </span>
                              <h4 className="font-bold text-gray-900 text-sm">{cluster.title}</h4>
                            </div>

                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                              isClusterResolved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {isClusterResolved ? '✓ Cluster Resolved' : 'Needs Corrective Action'}
                            </span>
                          </div>

                          <div className="text-xs space-y-1 bg-gray-50 p-3 rounded-lg border border-gray-100">
                            <p><strong className="text-gray-900">Root Cause:</strong> <span className="text-gray-700">{cluster.rootCause}</span></p>
                            <p><strong className="text-gray-900">AI Suggested Action:</strong> <span className="text-purple-700 font-semibold">{cluster.suggestedAction}</span></p>
                            {cluster.resolutionNotes && (
                              <p className="text-emerald-800 font-semibold pt-1 border-t border-gray-200 mt-1">
                                ✓ Resolution Applied: {cluster.resolutionNotes}
                              </p>
                            )}
                          </div>

                          {!isClusterResolved && (
                            <div className="flex items-center justify-between pt-1">
                              <span className="text-[11px] text-gray-500">
                                Will automatically close all {cluster.affectedStudentsCount} student grievances.
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const fix = prompt(
                                    `Enter resolution action for ${cluster.affectedStudentsCount} students:`,
                                    cluster.suggestedAction
                                  );
                                  if (fix) {
                                    resolveComplaintClusterWithAi(cluster.id, fix);
                                    alert(`✓ Resolved cluster for ${cluster.affectedStudentsCount} students!`);
                                  }
                                }}
                                className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-3.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 shadow-xs"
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
            )}

            <div className="space-y-3">
              {messComplaints.map(comp => {
                const isResolved = comp.status === 'resolved';

                return (
                  <div 
                    key={comp.id}
                    className={`p-4 rounded-xl border transition-all ${
                      isResolved ? 'bg-gray-50/50 border-gray-200 opacity-80' : 
                      comp.isBreached ? 'bg-red-50/40 border-red-300' : 'bg-white border-amber-200 shadow-xs'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="space-y-1.5 flex-1 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                            {comp.ticketNumber}
                          </span>
                          <span className="text-gray-500">Student: <strong>{comp.studentName}</strong> (Room {comp.roomNumber})</span>
                          <span className="text-blue-700 font-semibold">• {comp.upvotes.length} students upvoted</span>
                          {comp.isBreached && (
                            <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                              ⚠️ SLA Breached (Reported to Chief Warden)
                            </span>
                          )}
                        </div>

                        <h3 className="font-bold text-gray-900 text-sm">{comp.title}</h3>
                        <p className="text-gray-600 leading-relaxed">{comp.description}</p>

                        {isResolved && (
                          <div className="p-2.5 bg-emerald-50 rounded-lg text-emerald-900 font-medium">
                            ✓ Resolved: {comp.resolutionNotes}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row items-end gap-2 shrink-0">
                        {!isResolved && (
                          <>
                            <button
                              onClick={() => updateComplaintStatus(comp.id, 'in_progress')}
                              className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-3 py-1.5 rounded-lg"
                            >
                              Mark In Progress
                            </button>
                            <button
                              onClick={() => setResolvingCompId(comp.id)}
                              className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg shadow-xs"
                            >
                              Resolve with Action Notes
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: GENERATE / UPDATE MENU                                            */}
      {/* ========================================================================= */}
      {activeTab === 'menu' && (
        <div className="space-y-6">
          {/* Democratic Student Majority Menu Voting Adoption Panel */}
          <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/5 p-5 rounded-2xl border-2 border-amber-300 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-200 pb-3">
              <div>
                <span className="bg-amber-600 text-white text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded flex items-center gap-1 w-fit">
                  <Vote className="w-3 h-3" />
                  Democratic Menu Decision System
                </span>
                <h3 className="font-bold text-gray-900 text-sm mt-1">
                  Student Majority Menu Polls ({menuPolls.length} Polls Active)
                </h3>
                <p className="text-xs text-gray-600">
                  Students vote on upcoming dishes. Mess incharge can adopt majority choices individually or use AI to auto-adopt all winners!
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const count = aiAutoAdoptAllWinningVotes();
                  alert(`✨ AI adopted ${count} winning student majority dishes into the official Weekly Menu!`);
                }}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>🤖 AI Auto-Adopt All Student Majority Winners</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {menuPolls.map(poll => {
                const totalVotes = poll.totalVotes || 1;
                const winnerOption = [...poll.options].sort((a, b) => b.votesCount - a.votesCount)[0];
                const isAdopted = poll.status === 'adopted';

                return (
                  <div key={poll.id} className="bg-white p-4 rounded-xl border border-amber-200 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                          {poll.day} • {poll.mealType.toUpperCase()}
                        </span>
                        <h4 className="font-bold text-gray-900 text-sm mt-1">{poll.title}</h4>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                        isAdopted ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {isAdopted ? '✓ Menu Updated' : 'Voting Open'}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {poll.options.map(opt => {
                        const pct = Math.round((opt.votesCount / totalVotes) * 100);
                        const isLeading = winnerOption && winnerOption.id === opt.id && opt.votesCount > 0;

                        return (
                          <div key={opt.id} className="text-xs p-2 rounded-lg bg-gray-50 border border-gray-100 space-y-1">
                            <div className="flex justify-between font-semibold">
                              <span className="flex items-center gap-1">
                                {opt.dishName}
                                {isLeading && <span className="text-[9px] bg-amber-500 text-slate-950 px-1 py-0.2 rounded font-bold">Leading</span>}
                              </span>
                              <span className="font-mono text-gray-600">{opt.votesCount} votes ({pct}%)</span>
                            </div>
                            <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className={`h-full ${isLeading ? 'bg-amber-500' : 'bg-gray-400'}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
                      <span className="text-gray-500 text-[11px]">
                        Leader: <strong>{winnerOption?.dishName || 'None'}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          adoptWinningVoteIntoMenu(poll.id);
                          alert(`✓ Adopted "${winnerOption?.dishName}" into ${poll.day} ${poll.mealType}!`);
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 shadow-xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Adopt Majority Choice</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-emerald-600" />
                  <span>Generate & Customize Weekly Diet Menu</span>
                </h2>
                <p className="text-xs text-gray-500">
                  Provide nutritious, high-protein recipes to stop tasteless food complaints.
                </p>
              </div>

              <button
                onClick={handleOpenEditMenu}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Selected Meal</span>
              </button>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs">
              {(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as DayOfWeek[]).map(day => (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                    selectedDay === day ? 'bg-amber-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>

            <div className="flex gap-2 text-xs border-b pb-2">
              {(['breakfast', 'lunch', 'snacks', 'dinner'] as MealType[]).map(type => (
                <button
                  key={type}
                  onClick={() => setSelectedMealType(type)}
                  className={`font-semibold capitalize px-2 py-1 rounded ${
                    selectedMealType === type ? 'text-amber-800 border-b-2 border-amber-600 font-bold' : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* Selected Meal Preview */}
            {(() => {
              const currentDayData = weeklyMenu.find(m => m.day === selectedDay) || weeklyMenu[0];
              const meal = currentDayData[selectedMealType];
              return (
                <div className="p-4 rounded-xl bg-amber-50/40 border border-amber-100 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900 text-sm capitalize">{selectedDay} {selectedMealType}</span>
                    <span className="font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                      {meal.calories} kcal • {meal.protein} Protein
                    </span>
                  </div>
                  <p className="text-gray-700 leading-relaxed">{meal.description}</p>
                  <div className="pt-2">
                    <span className="font-semibold text-gray-600">Dishes:</span>
                    <ul className="list-disc list-inside mt-1 space-y-0.5 text-gray-800 font-medium">
                      {meal.items.map((it, i) => (
                        <li key={i}>{it}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: GROCERY REQUISITIONS (Warden Permission)                          */}
      {/* ========================================================================= */}
      {activeTab === 'grocery' && (
        <div className="space-y-6">

          {/* LIVE MESS HEADCOUNT GAUGE & AUTO-REQUISITION SCALER CARD */}
          {(() => {
            const totalResidents = users.filter(u => u.role === 'student').length || 462;
            const skipEntriesCount = Object.keys(skippedMeals).length;
            const actualSkips = skipEntriesCount > 0 ? skipEntriesCount : 44;
            const expectedDiners = Math.max(totalResidents - actualSkips, 100);
            const grainSavedKg = Math.round(actualSkips * 0.42);
            const costSaved = Math.round(actualSkips * 65);

            const getScaledItems = () => {
              switch (selectedScalerDish) {
                case 'chicken_biryani':
                  return [
                    { name: 'Fresh Broiler Chicken (Curry Cut)', quantity: `${Math.round(expectedDiners * 0.20)} kg`, category: 'Vegetables' as const, estimatedCost: Math.round(expectedDiners * 0.20 * 220) },
                    { name: 'Aged Daawat Basmati Rice', quantity: `${Math.round(expectedDiners * 0.12)} kg`, category: 'Grains & Pulses' as const, estimatedCost: Math.round(expectedDiners * 0.12 * 95) },
                    { name: 'Biryani Whole Spices & Saffron', quantity: `${Math.round(expectedDiners * 0.035)} kg`, category: 'Spices & Oil' as const, estimatedCost: Math.round(expectedDiners * 0.035 * 600) },
                    { name: 'Fresh Buffalo Curd / Dahi', quantity: `${Math.round(expectedDiners * 0.10)} Litres`, category: 'Dairy & Paneer' as const, estimatedCost: Math.round(expectedDiners * 0.10 * 80) },
                    { name: 'Pure Desi Ghee & Mustard Oil', quantity: `${Math.round(expectedDiners * 0.04)} Litres`, category: 'Spices & Oil' as const, estimatedCost: Math.round(expectedDiners * 0.04 * 450) }
                  ];
                case 'paneer_butter':
                  return [
                    { name: 'Fresh Malai Paneer (Diced Cubes)', quantity: `${Math.round(expectedDiners * 0.11)} kg`, category: 'Dairy & Paneer' as const, estimatedCost: Math.round(expectedDiners * 0.11 * 360) },
                    { name: 'Aged Daawat Basmati Rice', quantity: `${Math.round(expectedDiners * 0.12)} kg`, category: 'Grains & Pulses' as const, estimatedCost: Math.round(expectedDiners * 0.12 * 95) },
                    { name: 'Farm Fresh Ripe Tomatoes & Onions', quantity: `${Math.round(expectedDiners * 0.15)} kg`, category: 'Vegetables' as const, estimatedCost: Math.round(expectedDiners * 0.15 * 40) },
                    { name: 'Fresh Dairy Cooking Cream', quantity: `${Math.round(expectedDiners * 0.035)} Litres`, category: 'Dairy & Paneer' as const, estimatedCost: Math.round(expectedDiners * 0.035 * 240) },
                    { name: 'Amul Table Butter & Pure Ghee', quantity: `${Math.round(expectedDiners * 0.03)} kg`, category: 'Dairy & Paneer' as const, estimatedCost: Math.round(expectedDiners * 0.03 * 540) }
                  ];
                case 'dal_tadka':
                default:
                  return [
                    { name: 'Yellow Moong & Arhar Dal', quantity: `${Math.round(expectedDiners * 0.10)} kg`, category: 'Grains & Pulses' as const, estimatedCost: Math.round(expectedDiners * 0.10 * 140) },
                    { name: 'Sharbati Whole Wheat Atta', quantity: `${Math.round(expectedDiners * 0.14)} kg`, category: 'Grains & Pulses' as const, estimatedCost: Math.round(expectedDiners * 0.14 * 45) },
                    { name: 'Aged Basmati Rice', quantity: `${Math.round(expectedDiners * 0.12)} kg`, category: 'Grains & Pulses' as const, estimatedCost: Math.round(expectedDiners * 0.12 * 95) },
                    { name: 'Desi Ghee & Cumin / Hing Tadka', quantity: `${Math.round(expectedDiners * 0.025)} Litres`, category: 'Spices & Oil' as const, estimatedCost: Math.round(expectedDiners * 0.025 * 600) },
                    { name: 'Fresh Coriander, Ginger & Green Chillies', quantity: `${Math.round(expectedDiners * 0.02)} kg`, category: 'Vegetables' as const, estimatedCost: Math.round(expectedDiners * 0.02 * 80) }
                  ];
              }
            };

            const scaledItems = getScaledItems();
            const totalEstimatedCost = scaledItems.reduce((acc, i) => acc + i.estimatedCost, 0);

            return (
              <div className="bg-white rounded-2xl p-6 border border-[rgba(0,0,0,0.06)] shadow-apple space-y-5">
                {/* Gauge Top Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[rgba(0,0,0,0.04)] pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#FF9500]/10 text-[#FF9500] flex items-center justify-center">
                      <Scale className="w-6 h-6 stroke-[1.75]" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-[18px] font-bold text-[#1D1D1F] tracking-tight">
                          Live Diner Headcount Gauge & Auto-Requisition Scaler
                        </h2>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#34C759]/10 text-[#34C759]">
                          Anti-Food Waste AI
                        </span>
                      </div>
                      <p className="text-[13px] text-[#86868B]">
                        Real-time headcount synchronized with student 1-tap meal skips. Automatically scales raw grocery indents.
                      </p>
                    </div>
                  </div>

                  <span className="px-3 py-1.5 rounded-full text-[12px] font-bold bg-[#FF9500]/10 text-[#FF9500] tabular-nums self-start sm:self-auto">
                    {expectedDiners} Expected Diners
                  </span>
                </div>

                {/* 3 Metric Tiles Inset */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-xl bg-[#F5F5F7] border border-black/[0.04] space-y-1">
                    <span className="text-[11px] font-medium text-[#86868B] uppercase tracking-wider block">
                      Live Expected Diners
                    </span>
                    <div className="text-[24px] font-bold text-[#1D1D1F] tabular-nums font-mono">
                      {expectedDiners} Diners
                    </div>
                    <span className="text-[11px] text-[#FF9500] font-medium">
                      ({actualSkips} Students Opted Out via 1-Tap Skip)
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#34C759]/10 border border-[#34C759]/20 space-y-1">
                    <span className="text-[11px] font-semibold text-[#34C759] uppercase tracking-wider block flex items-center gap-1">
                      <TrendingDown className="w-3.5 h-3.5" />
                      Food Waste Prevented
                    </span>
                    <div className="text-[24px] font-bold text-[#34C759] tabular-nums font-mono">
                      ~{grainSavedKg} kg Saved
                    </div>
                    <span className="text-[11px] text-[#34C759]/90 font-medium">
                      Raw grains & pulses saved from wastage
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#0071E3]/10 border border-[#0071E3]/20 space-y-1">
                    <span className="text-[11px] font-semibold text-[#0071E3] uppercase tracking-wider block">
                      Catering Cost Saved
                    </span>
                    <div className="text-[24px] font-bold text-[#0071E3] tabular-nums font-mono">
                      ₹{costSaved.toLocaleString()} Saved
                    </div>
                    <span className="text-[11px] text-[#0071E3]/90 font-medium">
                      Budget retained in hostel treasury
                    </span>
                  </div>
                </div>

                {/* Auto Scaler Section */}
                <div className="space-y-3 pt-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-[13px] font-semibold text-[#1D1D1F]">
                      Select Today's Main Course to Auto-Scale Indent:
                    </label>

                    {/* Dish Pills */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { id: 'chicken_biryani' as const, label: '🍗 Chicken Biryani' },
                        { id: 'paneer_butter' as const, label: '🧀 Shahi Paneer Masala' },
                        { id: 'dal_tadka' as const, label: '🥣 Dal Tadka & Phulkas' }
                      ].map(d => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setSelectedScalerDish(d.id)}
                          className={`px-3 py-1.5 rounded-full text-[12px] font-medium transition-all ${
                            selectedScalerDish === d.id
                              ? 'bg-[#007AFF] text-white shadow-xs font-semibold'
                              : 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-black/5'
                          }`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Scaled Ingredients Grid */}
                  <div className="p-4 rounded-xl bg-[#F5F5F7] border border-black/[0.04] space-y-3">
                    <div className="flex items-center justify-between text-[12px] text-[#86868B] border-b border-black/[0.04] pb-2">
                      <span>Ingredient Required for {expectedDiners} Diners</span>
                      <span>Scaled Quantity & Cost</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-[12px]">
                      {scaledItems.map((item, idx) => (
                        <div key={idx} className="p-2.5 rounded-lg bg-white border border-black/[0.04] flex items-center justify-between">
                          <span className="font-medium text-[#1D1D1F] truncate pr-2">{item.name}</span>
                          <span className="font-mono font-bold text-[#007AFF] tabular-nums shrink-0">
                            {item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-black/[0.04]">
                      <span className="text-[13px] font-bold text-[#1D1D1F]">
                        Total Requisition Estimate: ₹{totalEstimatedCost.toLocaleString()}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          const req = submitGroceryRequisition(scaledItems);
                          setAutoDispatchFeedback(`✓ Scaled Requisition (${req.indentNumber}) for ${expectedDiners} Diners dispatched directly to Chief Warden Dr. S. Kulkarni's approval inbox!`);
                        }}
                        className="px-5 py-2.5 rounded-full bg-[#FF9500] hover:bg-[#E08500] text-white font-semibold text-[13px] flex items-center gap-1.5 shadow-sm transition-all apple-press"
                      >
                        <Zap className="w-4 h-4 fill-white" />
                        <span>Auto-Generate & Dispatch to Warden Inbox</span>
                      </button>
                    </div>
                  </div>

                  {autoDispatchFeedback && (
                    <div className="p-3.5 rounded-xl bg-[#34C759]/10 border border-[#34C759]/20 text-[#34C759] text-[13px] font-semibold flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{autoDispatchFeedback}</span>
                      </div>
                      <button onClick={() => setAutoDispatchFeedback(null)} className="text-[#34C759]">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-amber-600" />
                  <span>Grocery Requisitions (Warden Approval Workflow)</span>
                </h2>
                <p className="text-xs text-gray-500">
                  Mess Incharge prepares grocery indents for fresh vegetables, paneer, and milk. 
                  <strong> Chief Warden approves purchases and allocates official budget.</strong>
                </p>
              </div>

              <button
                onClick={() => setShowGroceryModal(true)}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ New Grocery Indent</span>
              </button>
            </div>

            <div className="space-y-3">
              {groceries.map(indent => (
                <div key={indent.id} className="p-4 rounded-xl border border-gray-200 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                        {indent.indentNumber}
                      </span>
                      <span className="text-gray-500">Date: {indent.requestedDate}</span>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                      indent.status === 'approved_by_warden' ? 'bg-emerald-100 text-emerald-800' :
                      indent.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      'bg-amber-100 text-amber-800 animate-pulse'
                    }`}>
                      {indent.status === 'approved_by_warden' ? '✓ Warden Approved' : indent.status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    {indent.items.map(item => (
                      <div key={item.id} className="p-2 rounded bg-gray-50 border border-gray-100">
                        <span className="font-medium text-gray-800 block">{item.name}</span>
                        <span className="text-gray-500 text-[11px]">{item.quantity} • ₹{item.estimatedCost}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-100 font-bold">
                    <span>Total Cost: ₹{indent.totalCost}</span>
                    {indent.wardenNotes && (
                      <span className="text-gray-600 font-normal">Warden Remark: {indent.wardenNotes}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: DUTY MEMBERS & COOKS ROSTER                                       */}
      {/* ========================================================================= */}
      {activeTab === 'duty' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-600" />
                  <span>Kitchen Duty Members & Shifts</span>
                </h2>
                <p className="text-xs text-gray-500">
                  Track cooks, helpers, and dishwashers on duty to enforce meal punctuality and hygiene.
                </p>
              </div>

              <button
                onClick={() => setShowDutyModal(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Staff Member</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {dutyMembers.filter(dm => dm.department === 'mess').map(member => (
                <div key={member.id} className="p-4 rounded-xl border border-gray-200 bg-gray-50/40 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900 text-sm">{member.name}</span>
                    <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                      {member.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  <p className="text-amber-800 font-semibold">{member.role}</p>
                  <p className="text-gray-500">Shift: {member.shift}</p>
                  <p className="text-gray-400 text-[11px]">Phone: {member.contact}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: AI HELPER (Smart Diet & Recipe Assistant)                         */}
      {/* ========================================================================= */}
      {activeTab === 'ai' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white p-6 rounded-2xl shadow-md space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="w-6 h-6 text-purple-300" />
                <h2 className="text-xl font-bold">HostelVoice AI Mess & Diet Assistant</h2>
              </div>
              <span className="text-[10px] bg-purple-400/20 text-purple-200 border border-purple-400/30 px-2.5 py-0.5 rounded-full font-mono">
                Unrestricted AI
              </span>
            </div>
            <p className="text-xs text-purple-200 max-w-2xl leading-relaxed">
              Use smart AI algorithms to formulate healthy diet menus, calculate exact grocery quantities based on student skip attendance, draft resolution notes for complaints, or ask any custom kitchen question!
            </p>

            {/* Free-form Custom Prompt Form */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                if (customAiPrompt.trim()) {
                  runAiHelper(customAiPrompt.trim());
                }
              }}
              className="flex items-center gap-2 pt-1"
            >
              <input
                type="text"
                placeholder="Ask anything (e.g. '7-day low-cost dinner plan for 200 students' or 'how to improve dal aroma')..."
                value={customAiPrompt}
                onChange={(e) => setCustomAiPrompt(e.target.value)}
                className="flex-1 rounded-xl bg-white/10 border border-white/20 px-3.5 py-2.5 text-xs text-white placeholder:text-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
              <button
                type="submit"
                disabled={isAiLoading || !customAiPrompt.trim()}
                className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ask AI</span>
              </button>
            </form>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                onClick={() => runAiHelper('diet')}
                className="bg-white/15 hover:bg-white/25 text-white font-semibold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 border border-white/10 transition-colors"
              >
                <Sparkles className="w-3 h-3 text-purple-300" />
                <span>Balanced Diet Recipe</span>
              </button>

              <button
                onClick={() => runAiHelper('grocery')}
                className="bg-white/15 hover:bg-white/25 text-white font-semibold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 border border-white/10 transition-colors"
              >
                <ShoppingCart className="w-3 h-3 text-purple-300" />
                <span>Estimate Groceries from Skips</span>
              </button>

              <button
                onClick={() => runAiHelper('complaint')}
                className="bg-white/15 hover:bg-white/25 text-white font-semibold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 border border-white/10 transition-colors"
              >
                <CheckSquare className="w-3 h-3 text-purple-300" />
                <span>Draft Grievance Resolution</span>
              </button>

              <button
                onClick={() => runAiHelper('Suggest creative ways to repurpose 15 kg excess boiled rice into delicious evening snacks without waste.')}
                className="bg-white/15 hover:bg-white/25 text-white font-semibold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 border border-white/10 transition-colors"
              >
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>Repurpose Surplus Food</span>
              </button>
            </div>
          </div>

          {/* AI Response Output */}
          {isAiLoading && (
            <div className="bg-white rounded-2xl p-8 border border-gray-200 text-center text-xs text-gray-500">
              <Sparkles className="w-6 h-6 text-purple-600 animate-spin mx-auto mb-2" />
              <p className="font-semibold">AI Assistant is analyzing hostel parameters and generating formulation...</p>
            </div>
          )}

          {aiResponse && !isAiLoading && (
            <div className="bg-white rounded-2xl p-6 border-2 border-purple-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="font-bold text-purple-900 text-xs uppercase flex items-center gap-1.5">
                  <Bot className="w-4 h-4 text-purple-600" /> AI Recommendation & Advice
                </span>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(aiResponse);
                      alert('✓ AI recommendation copied to clipboard!');
                    }} 
                    className="text-xs text-purple-700 hover:text-purple-900 bg-purple-50 hover:bg-purple-100 px-2.5 py-1 rounded-lg border border-purple-200 font-medium"
                  >
                    Copy Output
                  </button>
                  <button onClick={() => setAiResponse(null)} className="text-gray-400 hover:text-gray-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <pre className="text-xs text-gray-800 whitespace-pre-wrap font-sans leading-relaxed pt-1">
                {aiResponse}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: FOOD QUALITY INSPECTION                                           */}
      {/* ========================================================================= */}
      {activeTab === 'inspection' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-emerald-600" />
                  <span>Daily Food Quality & Hygiene Inspections</span>
                </h2>
                <p className="text-xs text-gray-500">
                  Inspect oil freshness, serving temperature, and taste before meals are served to students.
                </p>
              </div>

              <button
                onClick={() => setShowInspectionModal(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log New Inspection</span>
              </button>
            </div>

            <div className="space-y-3">
              {foodInspections.map(insp => (
                <div key={insp.id} className="p-4 rounded-xl border border-gray-200 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900 text-sm capitalize">
                      {insp.mealType} ({insp.inspectionDate})
                    </span>
                    <span className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase ${
                      insp.isHygienePassed ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {insp.isHygienePassed ? '✓ Passed Inspection' : 'Flagged Warning'}
                    </span>
                  </div>

                  <p className="text-gray-700">{insp.remarks}</p>

                  {insp.locationCoords && (
                    <div className="flex items-center gap-1.5 text-blue-700 font-mono text-[11px] bg-blue-50 px-2 py-1 rounded-lg w-fit">
                      <MapPin className="w-3 h-3 text-blue-600 shrink-0" />
                      <span>Audit Geolocation: {insp.locationCoords}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-gray-100 text-gray-600">
                    <div>Oil Quality: <strong>{insp.oilQualityScore}/5</strong></div>
                    <div>Veg Freshness: <strong>{insp.vegetableFreshnessScore}/5</strong></div>
                    <div>Temperature: <strong>{insp.foodTemperatureC}°C</strong></div>
                    <div>Tasted: <strong>{insp.tastedByIncharge ? 'Yes ✓' : 'No'}</strong></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
          </div>
        </div>
      )}

      {/* RESOLUTION MODAL */}
      {resolvingCompId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-gray-900 text-base">Resolve Food Grievance</h3>
            <form onSubmit={handleResolveComplaint} className="space-y-4 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-gray-700 uppercase">
                    Action Taken:
                  </label>
                  <button
                    type="button"
                    onClick={async () => {
                      const comp = complaints.find(c => c.id === resolvingCompId);
                      const title = comp ? comp.title : 'Food Grievance';
                      setIsDraftingAiNote(true);
                      try {
                        const res = await fetch('/api/ai/generate', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            prompt: `Draft a specific, professional, and courteous resolution action note for a hostel mess incharge resolving this complaint: "${title}". State what corrective action was taken in the kitchen. Keep it under 3 sentences.`,
                            role: 'mess_incharge'
                          })
                        });
                        const data = await res.json();
                        if (data.response) setResolutionNotes(data.response);
                      } finally {
                        setIsDraftingAiNote(false);
                      }
                    }}
                    className="text-[10px] text-purple-700 hover:text-purple-900 bg-purple-50 hover:bg-purple-100 px-2 py-0.5 rounded-lg flex items-center gap-1 font-semibold border border-purple-200 transition-colors shadow-2xs"
                  >
                    <Sparkles className="w-3 h-3 text-purple-600 animate-pulse" />
                    <span>{isDraftingAiNote ? 'Drafting...' : '✨ AI Draft Action Note'}</span>
                  </button>
                </div>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Added cumin-mustard tadka to dal batch, replaced hard rotis with fresh hot wheat rotis (or click ✨ AI Draft Action Note)."
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResolvingCompId(null)}
                  className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl"
                >
                  Mark Resolved
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MENU MODAL */}
      {editingMenuModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-gray-900 text-base">
              Edit {selectedDay} {selectedMealType.toUpperCase()}
            </h3>

            <form onSubmit={handleSaveMenu} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  Menu Items (One per line):
                </label>
                <textarea
                  required
                  rows={4}
                  value={editItemsText}
                  onChange={(e) => setEditItemsText(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 uppercase mb-1">Calories (kcal):</label>
                  <input
                    type="number"
                    value={editCalories}
                    onChange={(e) => setEditCalories(Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-xl px-3 py-1.5"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 uppercase mb-1">Protein grams:</label>
                  <input
                    type="text"
                    value={editProtein}
                    onChange={(e) => setEditProtein(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-1.5"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingMenuModal(false)}
                  className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-amber-600 text-white font-bold px-5 py-2 rounded-xl"
                >
                  Save Menu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW GROCERY INDENT MODAL */}
      {showGroceryModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-gray-900 text-base">Submit Grocery Requisition to Warden</h3>
            <p className="text-xs text-gray-500">Chief Warden Dr. Kulkarni must grant official purchase permission.</p>

            <form onSubmit={handleCreateGrocerySubmit} className="space-y-3 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-gray-700 uppercase">Receiving Store Room / Pantry Spot:</label>
                  <button
                    type="button"
                    onClick={() => handleAutofillLocation(setGrocDeliveryLocation, 'Mess Pantry Store')}
                    className="text-[10px] font-bold text-amber-700 hover:text-amber-900 bg-amber-50 px-2 py-0.5 rounded flex items-center gap-1 transition-all"
                  >
                    <Navigation className="w-2.5 h-2.5" />
                    <span>Autofill Current Location</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={grocDeliveryLocation}
                  onChange={(e) => setGrocDeliveryLocation(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-1.5"
                />
              </div>

              <div className="space-y-2">
                {grocItems.map((item, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Item Name"
                      value={item.name}
                      onChange={(e) => {
                        const updated = [...grocItems];
                        updated[idx].name = e.target.value;
                        setGrocItems(updated);
                      }}
                      className="flex-2 border border-gray-300 rounded-lg px-2.5 py-1.5"
                    />
                    <input
                      type="text"
                      placeholder="Quantity"
                      value={item.quantity}
                      onChange={(e) => {
                        const updated = [...grocItems];
                        updated[idx].quantity = e.target.value;
                        setGrocItems(updated);
                      }}
                      className="flex-1 border border-gray-300 rounded-lg px-2.5 py-1.5"
                    />
                    <input
                      type="number"
                      placeholder="Cost ₹"
                      value={item.estimatedCost}
                      onChange={(e) => {
                        const updated = [...grocItems];
                        updated[idx].estimatedCost = Number(e.target.value);
                        setGrocItems(updated);
                      }}
                      className="flex-1 border border-gray-300 rounded-lg px-2.5 py-1.5"
                    />
                  </div>
                ))}
              </div>

              <div className="p-3 bg-amber-50 rounded-xl text-amber-900 font-medium">
                Total Budget Requested: ₹{grocItems.reduce((acc, it) => acc + it.estimatedCost, 0)}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowGroceryModal(false)}
                  className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-amber-600 text-white font-bold px-4 py-2 rounded-xl"
                >
                  Submit Indent to Warden
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FOOD INSPECTION MODAL */}
      {showInspectionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-gray-900 text-base">Record Daily Food Quality Inspection</h3>
            <form onSubmit={handleInspectionSubmit} className="space-y-3 text-xs">
              {/* Kitchen & Mess Location Verification */}
              <LocationBadge 
                autoRequest={true}
                watchMode={true}
                label="Kitchen & Dining Audit Live GPS Stream"
                onLocationUpdate={(loc) => setInspLocation(loc)}
              />

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-gray-700 uppercase">Inspection Spot / Cooking Counter:</label>
                  <button
                    type="button"
                    onClick={() => handleAutofillLocation(setInspCustomLocation, 'Central Kitchen Cook Area')}
                    className="text-[10px] font-bold text-amber-700 hover:text-amber-900 bg-amber-50 px-2 py-0.5 rounded flex items-center gap-1 transition-all"
                  >
                    <Navigation className="w-2.5 h-2.5" />
                    <span>Autofill Current Location</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={inspCustomLocation}
                  onChange={(e) => setInspCustomLocation(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-1.5"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">Meal Inspected:</label>
                <select
                  value={inspMealType}
                  onChange={(e) => setInspMealType(e.target.value as any)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 bg-white"
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 uppercase mb-1">Oil Freshness (1-5):</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={inspOilScore}
                    onChange={(e) => setInspOilScore(Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-xl px-3 py-1.5"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 uppercase mb-1">Serving Temp (°C):</label>
                  <input
                    type="number"
                    value={inspTemp}
                    onChange={(e) => setInspTemp(Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-xl px-3 py-1.5"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">Inspection Remarks:</label>
                <textarea
                  rows={2}
                  value={inspRemarks}
                  onChange={(e) => setInspRemarks(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInspectionModal(false)}
                  className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl"
                >
                  Log Inspection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DUTY MEMBER MODAL */}
      {showDutyModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-gray-900 text-base">Add Kitchen Staff Member</h3>
            <form onSubmit={handleAddDutySubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">Staff Name:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Cook"
                  value={dutyName}
                  onChange={(e) => setDutyName(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">Role:</label>
                <select
                  value={dutyRole}
                  onChange={(e) => setDutyRole(e.target.value as any)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 bg-white"
                >
                  <option value="Head Chef">Head Chef</option>
                  <option value="Assistant Cook">Assistant Cook</option>
                  <option value="Helper / Chopper">Helper / Chopper</option>
                  <option value="Dishwasher">Dishwasher</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">Shift:</label>
                <select
                  value={dutyShift}
                  onChange={(e) => setDutyShift(e.target.value as any)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 bg-white"
                >
                  <option value="Morning (06:00 - 14:00)">Morning (06:00 - 14:00)</option>
                  <option value="Evening (13:00 - 21:00)">Evening (13:00 - 21:00)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDutyModal(false)}
                  className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl"
                >
                  Add Duty Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
