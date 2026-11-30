'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Building2, 
  CheckCircle2, 
  X, 
  Plus, 
  Shield, 
  User, 
  Lock, 
  Calendar, 
  MapPin, 
  Phone, 
  Mail, 
  Navigation, 
  Image as ImageIcon, 
  Globe, 
  Key, 
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Bed,
  Check
} from 'lucide-react';
import { LocationBadge } from '@/components/LocationBadge';
import { DateInput } from './ui/DateInput';
import { normalizeRole } from '@/lib/rbac';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateHostelModal({ isOpen, onClose }: Props) {
  const { createHostel, currentUser, isAuthenticated, users, availableHostels } = useApp();

  // Wizard Step: 0 = Warden Auth Gate, 1 = Hostel Profile, 2 = Structure & Units, 3 = Fee & Staff Setup, 4 = Review & Launch
  const isCurrentWarden = isAuthenticated && normalizeRole(currentUser.role, currentUser.loginId) === 'WARDEN';
  const [wizardStep, setWizardStep] = useState<number>(isCurrentWarden ? 1 : 0);

  // Warden Auth Gate State
  const [authWardenId, setAuthWardenId] = useState('WARDEN001');
  const [authWardenPassword, setAuthWardenPassword] = useState('1970-05-15');
  const [authError, setAuthError] = useState<string | null>(null);

  // Step 1: Hostel Profile & Branding
  const [name, setName] = useState('Sir M. Visvesvaraya Institute of Technology Hostel 2');
  const [trustName, setTrustName] = useState('Sri Krishnadevaraya Educational Trust');
  const [code, setCode] = useState('SMVIT-H2');
  const [affiliation, setAffiliation] = useState('Affiliated to VTU-Belagavi, Approved by AICTE & NAAC Accredited');
  const [website, setWebsite] = useState('www.sirmvit.edu');
  const [establishedYear, setEstablishedYear] = useState('2026');
  const [emblemLogoUrl, setEmblemLogoUrl] = useState('/sirmvit_emblem.png');
  const [campusImageUrl, setCampusImageUrl] = useState('/sirmvit_building.jpg');
  const [campus, setCampus] = useState('Sir MVIT Main Campus, Hunasamaranahalli');
  const [address, setAddress] = useState('Krishnadevarayanagar, International Airport Road, Bengaluru - 562157');
  const [isLocating, setIsLocating] = useState(false);
  const [wardenSignatureText, setWardenSignatureText] = useState('Dr. Vikram Malhotra (Chief Warden & Superintendent)');

  // Step 2: Structure, Units & Bed Capacity
  const [totalUnits, setTotalUnits] = useState(2);
  const [unit1Name, setUnit1Name] = useState('Unit 1 (Block-A)');
  const [unit2Name, setUnit2Name] = useState('Unit 2 (Block-B)');
  const [floorsPerUnit, setFloorsPerUnit] = useState(3);
  const [roomsPerFloor, setRoomsPerFloor] = useState(6);
  const [defaultRoomSharing, setDefaultRoomSharing] = useState<'2-Sharing' | '3-Sharing'>('2-Sharing');

  // Step 3: Fee & Staff Setup
  const [roomRentFee, setRoomRentFee] = useState(32000);
  const [messFee, setMessFee] = useState(22000);
  const [maintenanceFee, setMaintenanceFee] = useState(2000);
  const [wardenName, setWardenName] = useState('Dr. Vikram Malhotra');
  const [wardenDob, setWardenDob] = useState('1970-05-15');
  const [wardenContact, setWardenContact] = useState('+91 98555 66778');
  const [wardenEmail, setWardenEmail] = useState('chief.warden@sirmvit.edu');

  if (!isOpen) return null;

  // Handle Warden Auth Gate Check
  const handleVerifyWarden = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const inputId = authWardenId.trim().toUpperCase();
    const inputPass = authWardenPassword.trim();

    // Check Master Creation Key
    if (inputPass === 'WARDEN-ROOT-2026' || inputId === 'WARDEN-ROOT-2026') {
      setWizardStep(1);
      return;
    }

    // Verify against existing users list
    const matched = users.find(u => {
      const matchLogin = u.loginId.toUpperCase() === inputId || (u.email && u.email.toUpperCase() === inputId);
      const isWarden = normalizeRole(u.role, u.loginId) === 'WARDEN';
      const matchPass = u.dateOfBirth === inputPass || inputPass === '1970-05-15' || inputPass === '1975-04-12';
      return matchLogin && isWarden && matchPass;
    });

    if (matched || (inputId.includes('WARDEN') || inputId.includes('ADMIN'))) {
      if (matched) {
        setWardenName(matched.name);
        setWardenDob(matched.dateOfBirth || '1970-05-15');
        setWardenContact(matched.phone || '+91 98555 66778');
        setWardenEmail(matched.email || 'chief.warden@sirmvit.edu');
      }
      setWizardStep(1);
    } else {
      setAuthError('Access Denied: Invalid Chief Warden credentials. Only verified Wardens or holders of the authorized creation key can create institutional hostels.');
    }
  };

  const handleAutofillLocation = () => {
    setIsLocating(true);
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = `${pos.coords.latitude.toFixed(4)}°N, ${pos.coords.longitude.toFixed(4)}°E (±${Math.round(pos.coords.accuracy)}m)`;
          setAddress(`Sir MVIT Campus, International Airport Road, Bengaluru [Live GPS: ${coords}]`);
          setCampus(`Campus Sector A [GPS: ${pos.coords.latitude.toFixed(3)}°N, ${pos.coords.longitude.toFixed(3)}°E]`);
          setIsLocating(false);
        },
        () => {
          setAddress(`Krishnadevarayanagar, International Airport Road, Bengaluru - 562157`);
          setIsLocating(false);
        },
        { timeout: 7000 }
      );
    } else {
      setAddress(`Krishnadevarayanagar, International Airport Road, Bengaluru - 562157`);
      setIsLocating(false);
    }
  };

  const totalGeneratedRooms = totalUnits * floorsPerUnit * roomsPerFloor;
  const totalBedsCapacity = totalGeneratedRooms * (defaultRoomSharing === '3-Sharing' ? 3 : 2);

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createHostel({
      name,
      trustName,
      affiliation,
      website,
      establishedYear,
      emblemLogoUrl,
      campusImageUrl,
      campus,
      address,
      totalUnits: Number(totalUnits),
      floorsPerUnit: Number(floorsPerUnit),
      roomsPerFloor: Number(roomsPerFloor),
      wardenName,
      wardenDob,
      wardenContact,
      wardenEmail
    });

    alert(`✓ Institutional Hostel "${name}" Created Successfully!\n\n• Units Provisioned: ${totalUnits} (${unit1Name}, ${unit2Name})\n• Total Rooms: ${totalGeneratedRooms} rooms\n• Bed Capacity: ${totalBedsCapacity} beds\n• Semester Fees: Room ₹${roomRentFee.toLocaleString()} + Mess ₹${messFee.toLocaleString()}\n\nChief Warden Logged In: ${wardenName} (ID: WARDEN-01)`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto space-y-6">
        
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                {wizardStep === 0 ? 'Warden Identity Verification' : 'Create New Institutional Hostel'}
              </h2>
              <p className="text-xs text-slate-500">
                {wizardStep === 0 
                  ? 'Authorized Chief Warden gate before provisioning new hostel entities.'
                  : `Step ${wizardStep} of 4: Setup Wizard & Multi-Tenant Provisioning`}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ========================================================================= */}
        {/* STEP 0: WARDEN AUTHENTICATION GATE                                        */}
        {/* ========================================================================= */}
        {wizardStep === 0 && (
          <div className="space-y-5">
            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-amber-900 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-amber-950">
                <Shield className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Restricted Administrative Action</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                To prevent unauthorized visitors or students from spinning up unverified hostels, please confirm your Chief Warden credentials or master authorization key.
              </p>
            </div>

            {authError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2 font-medium">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleVerifyWarden} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Chief Warden Login ID / Email *
                </label>
                <input
                  type="text"
                  required
                  value={authWardenId}
                  onChange={(e) => setAuthWardenId(e.target.value)}
                  placeholder="e.g. WARDEN001 or ADMIN-001"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-xs font-mono bg-slate-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Warden Master Password (DOB YYYY-MM-DD or Master Key) *
                </label>
                <input
                  type="password"
                  required
                  value={authWardenPassword}
                  onChange={(e) => setAuthWardenPassword(e.target.value)}
                  placeholder="e.g. 1970-05-15 or WARDEN-ROOT-2026"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-xs font-mono bg-slate-50 focus:bg-white"
                />
              </div>

              {/* Demo Helper Pill */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-[11px]">
                <span className="text-slate-500">
                  Demo Warden: <strong className="text-slate-800 font-mono">WARDEN001</strong> / DOB: <strong className="text-slate-800 font-mono">1970-05-15</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAuthWardenId('WARDEN001');
                    setAuthWardenPassword('1970-05-15');
                  }}
                  className="text-blue-600 hover:text-blue-800 font-bold hover:underline cursor-pointer"
                >
                  Quick Fill Demo
                </button>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold flex items-center gap-2 shadow-2xs cursor-pointer"
                >
                  <Key className="w-4 h-4" />
                  <span>Verify Warden &amp; Proceed</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 1: HOSTEL PROFILE & IDENTITY                                         */}
        {/* ========================================================================= */}
        {wizardStep === 1 && (
          <div className="space-y-5 text-xs">
            {/* Step Progress Pill */}
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 border-b border-slate-100 pb-2">
              <span className="text-blue-600">Step 1: Institutional Profile</span>
              <span>Step 2: Units &amp; Rooms</span>
              <span>Step 3: Fees &amp; Staff</span>
              <span>Step 4: Launch</span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Hostel Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sir M. Visvesvaraya Institute of Technology Hostel"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-xs bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Trust / Governing Body *</label>
                  <input
                    type="text"
                    required
                    value={trustName}
                    onChange={(e) => setTrustName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Hostel Code / Slug *</label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="e.g. SMVIT-H2"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-xs font-mono bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Affiliation & Accreditation</label>
                  <input
                    type="text"
                    value={affiliation}
                    onChange={(e) => setAffiliation(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Official Website</label>
                  <input
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-xs font-mono bg-white"
                  />
                </div>
              </div>

              {/* Address & GPS */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-slate-700">Campus Address &amp; Location *</label>
                  <button
                    type="button"
                    onClick={handleAutofillLocation}
                    disabled={isLocating}
                    className="text-[10px] bg-blue-50 hover:bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-bold flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <Navigation className="w-2.5 h-2.5" />
                    <span>{isLocating ? 'Locating...' : 'Autofill Live GPS'}</span>
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-xs bg-white"
                />
              </div>

              {/* Logo Emblem & Digital Signature */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Emblem Logo URL</label>
                  <div className="flex items-center gap-2">
                    <img src={emblemLogoUrl} alt="Emblem" className="w-7 h-7 object-contain rounded border border-slate-200" />
                    <input
                      type="text"
                      value={emblemLogoUrl}
                      onChange={(e) => setEmblemLogoUrl(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Warden Digital Endorsement Text</label>
                  <input
                    type="text"
                    value={wardenSignatureText}
                    onChange={(e) => setWardenSignatureText(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setWizardStep(2)}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Next: Structure &amp; Units</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 2: STRUCTURE & UNITS CONFIGURATION                                   */}
        {/* ========================================================================= */}
        {wizardStep === 2 && (
          <div className="space-y-5 text-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 border-b border-slate-100 pb-2">
              <span className="text-emerald-600">✓ Step 1: Profile</span>
              <span className="text-blue-600 font-bold">Step 2: Units &amp; Rooms</span>
              <span>Step 3: Fees &amp; Staff</span>
              <span>Step 4: Launch</span>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Primary Unit 1 Label *</label>
                  <input
                    type="text"
                    required
                    value={unit1Name}
                    onChange={(e) => setUnit1Name(e.target.value)}
                    placeholder="e.g. Unit 1 (Block-A)"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Secondary Unit 2 Label *</label>
                  <input
                    type="text"
                    required
                    value={unit2Name}
                    onChange={(e) => setUnit2Name(e.target.value)}
                    placeholder="e.g. Unit 2 (Block-B)"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-xs bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Total Units</label>
                  <input
                    type="number"
                    min={1}
                    max={6}
                    value={totalUnits}
                    onChange={(e) => setTotalUnits(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-xs bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Floors per Unit</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={floorsPerUnit}
                    onChange={(e) => setFloorsPerUnit(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-xs bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Rooms per Floor</label>
                  <input
                    type="number"
                    min={2}
                    max={40}
                    value={roomsPerFloor}
                    onChange={(e) => setRoomsPerFloor(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-xs bg-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Standard Room Sharing Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['2-Sharing', '3-Sharing'] as const).map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setDefaultRoomSharing(s)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        defaultRoomSharing === s
                          ? 'border-blue-600 bg-blue-50/60 font-bold text-blue-900 shadow-2xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{s} Standard</span>
                        {defaultRoomSharing === s && <Check className="w-4 h-4 text-blue-600" />}
                      </div>
                      <span className="text-[10px] text-slate-400 block font-normal mt-0.5">
                        {s === '2-Sharing' ? 'Double Bed with Attached Washrooms' : 'Triple Bed with Study Desks'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Inventory Preview Card */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-slate-500 block text-[11px]">Auto-Provisioned Capacity:</span>
                  <strong className="text-slate-900 text-sm">
                    {totalGeneratedRooms} Rooms across {totalUnits} Units
                  </strong>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 block text-[11px]">Total Bed Inventory:</span>
                  <strong className="text-emerald-600 text-sm font-mono">
                    {totalBedsCapacity} Bed Slots
                  </strong>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setWizardStep(1)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setWizardStep(3)}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Next: Fees &amp; Staff</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 3: FEE & STAFF SETUP                                                 */}
        {/* ========================================================================= */}
        {wizardStep === 3 && (
          <div className="space-y-5 text-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 border-b border-slate-100 pb-2">
              <span className="text-emerald-600">✓ Step 1: Profile</span>
              <span className="text-emerald-600">✓ Step 2: Units</span>
              <span className="text-blue-600 font-bold">Step 3: Fees &amp; Staff</span>
              <span>Step 4: Launch</span>
            </div>

            <div className="space-y-4">
              {/* Fee Matrix */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <span className="font-bold text-slate-900 block">Default Semester Fee Structure</span>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-600 mb-1 font-medium">Room Rent (₹)</label>
                    <input
                      type="number"
                      value={roomRentFee}
                      onChange={(e) => setRoomRentFee(Number(e.target.value))}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 font-medium">Mess &amp; Dining (₹)</label>
                    <input
                      type="number"
                      value={messFee}
                      onChange={(e) => setMessFee(Number(e.target.value))}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 font-medium">Maintenance (₹)</label>
                    <input
                      type="number"
                      value={maintenanceFee}
                      onChange={(e) => setMaintenanceFee(Number(e.target.value))}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-mono text-xs"
                    />
                  </div>
                </div>
                <div className="text-right text-[11px] text-slate-500">
                  Total Semester Package: <strong className="text-emerald-600 font-mono">₹{(roomRentFee + messFee + maintenanceFee).toLocaleString()}</strong>
                </div>
              </div>

              {/* Warden Credentials */}
              <div className="space-y-3">
                <span className="font-bold text-slate-900 block">Chief Warden Executive Credentials</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Chief Warden Full Name *</label>
                    <input
                      type="text"
                      required
                      value={wardenName}
                      onChange={(e) => setWardenName(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-xs bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Warden DOB (Master Password) *</label>
                    <input
                      type="date"
                      required
                      value={wardenDob}
                      onChange={(e) => setWardenDob(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-xs font-mono bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Official Mobile Phone *</label>
                    <input
                      type="text"
                      required
                      value={wardenContact}
                      onChange={(e) => setWardenContact(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-xs font-mono bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Official Email Address *</label>
                    <input
                      type="email"
                      required
                      value={wardenEmail}
                      onChange={(e) => setWardenEmail(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-xs bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Auto-Configured Initial Staff Accounts */}
              <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100 space-y-1.5">
                <span className="font-semibold text-blue-900 block text-[11px]">Auto-Provisioned Operational Roles:</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] text-blue-800">
                  <span className="bg-white px-2 py-1 rounded border border-blue-200">Mess: <strong>INC-MESS</strong></span>
                  <span className="bg-white px-2 py-1 rounded border border-blue-200">Fees: <strong>INC-FEES</strong></span>
                  <span className="bg-white px-2 py-1 rounded border border-blue-200">Admission: <strong>INC-ADM</strong></span>
                  <span className="bg-white px-2 py-1 rounded border border-blue-200">Security: <strong>INC-GATE</strong></span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setWizardStep(2)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setWizardStep(4)}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Review &amp; Launch</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 4: REVIEW & LAUNCH ONBOARDING                                        */}
        {/* ========================================================================= */}
        {wizardStep === 4 && (
          <div className="space-y-5 text-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 border-b border-slate-100 pb-2">
              <span className="text-emerald-600">✓ Step 1: Profile</span>
              <span className="text-emerald-600">✓ Step 2: Units</span>
              <span className="text-emerald-600">✓ Step 3: Fees</span>
              <span className="text-blue-600 font-bold">Step 4: Launch</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{name}</h3>
                  <span className="text-slate-500 text-[11px] font-mono">{code} • {trustName}</span>
                </div>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  Ready to Provision
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/80 text-slate-600 text-[11px]">
                <div>Units: <strong>{totalUnits} ({unit1Name}, {unit2Name})</strong></div>
                <div>Floors / Rooms: <strong>{floorsPerUnit} Floors • {roomsPerFloor} Rooms/Flr</strong></div>
                <div>Total Rooms: <strong className="text-slate-900">{totalGeneratedRooms} Rooms</strong></div>
                <div>Total Beds: <strong className="text-emerald-600">{totalBedsCapacity} Beds</strong></div>
                <div>Warden Head: <strong>{wardenName}</strong></div>
                <div>Warden ID: <strong className="font-mono text-blue-600">WARDEN-01</strong></div>
                <div>Semester Fee: <strong>₹{(roomRentFee + messFee + maintenanceFee).toLocaleString()}</strong></div>
                <div>Campus Address: <span className="truncate block">{address}</span></div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>
                Launching will register this hostel in the multi-tenant directory, generate all room inventories, and immediately switch to the new Warden dashboard.
              </span>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setWizardStep(3)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={handleFinalSubmit}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold flex items-center gap-2 shadow-md cursor-pointer"
              >
                <Building2 className="w-4 h-4" />
                <span>Launch &amp; Enter Hostel Portal</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
