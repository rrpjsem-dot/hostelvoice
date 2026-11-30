'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Building2, CheckCircle2, X, Plus, Sparkles, Shield, User, Calendar, MapPin, Phone, Mail, Navigation, Image as ImageIcon, Globe } from 'lucide-react';
import { LocationBadge } from '@/components/LocationBadge';
import { DateInput } from './ui/DateInput';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateHostelModal({ isOpen, onClose }: Props) {
  const { createHostel } = useApp();

  const [name, setName] = useState('Sir M. Visvesvaraya Institute of Technology Hostel');
  const [trustName, setTrustName] = useState('Sri Krishnadevaraya Educational Trust');
  const [affiliation, setAffiliation] = useState('Affiliated to VTU-Belagavi, Recognized by AICTE and Accredited by NAAC');
  const [website, setWebsite] = useState('www.sirmvit.edu');
  const [establishedYear, setEstablishedYear] = useState('1986');
  const [emblemLogoUrl, setEmblemLogoUrl] = useState('/sirmvit_emblem.png');
  const [campusImageUrl, setCampusImageUrl] = useState('/sirmvit_building.jpg');

  const [campus, setCampus] = useState('Sir MVIT Main Campus, Hunasamaranahalli');
  const [address, setAddress] = useState('Krishnadevarayanagar, International Airport Road, Bengaluru - 562157');
  const [isLocating, setIsLocating] = useState(false);
  
  const [totalUnits, setTotalUnits] = useState(2);
  const [floorsPerUnit, setFloorsPerUnit] = useState(3);
  const [roomsPerFloor, setRoomsPerFloor] = useState(16);
  
  const [wardenName, setWardenName] = useState('Dr. Vikram Malhotra');
  const [wardenDob, setWardenDob] = useState('1970-05-15');
  const [wardenContact, setWardenContact] = useState('+91 98555 66778');
  const [wardenEmail, setWardenEmail] = useState('chief.warden@sirmvit.edu');

  if (!isOpen) return null;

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

  const handleSubmit = (e: React.FormEvent) => {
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
    alert(`Hostel "${name}" created successfully!\n\nTrust: ${trustName}\nUnits generated: ${totalUnits}\nRooms generated: ${totalUnits * floorsPerUnit * roomsPerFloor}\n\nWarden Login ID: WARDEN-01\nPassword (DOB): ${wardenDob}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto space-y-5">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Create New Institutional Hostel</h2>
              <p className="text-xs text-gray-500">Configure institutional identity, trust branding, room structure, and Chief Warden login.</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Institutional Branding */}
          <div className="space-y-3 bg-purple-50/50 p-4 rounded-2xl border border-purple-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-purple-900 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-purple-600" />
              1. Institutional Identity & Trust Branding
            </h3>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Hostel Name:</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sir M. Visvesvaraya Institute of Technology Hostel"
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Trust / Governing Body Name:</label>
                <input
                  type="text"
                  required
                  value={trustName}
                  onChange={(e) => setTrustName(e.target.value)}
                  placeholder="e.g. Sri Krishnadevaraya Educational Trust"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Established Year:</label>
                <input
                  type="text"
                  required
                  value={establishedYear}
                  onChange={(e) => setEstablishedYear(e.target.value)}
                  placeholder="e.g. 1986"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 bg-white font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">University Affiliation & Accreditation:</label>
                <input
                  type="text"
                  required
                  value={affiliation}
                  onChange={(e) => setAffiliation(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-purple-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Official Website:</label>
                <input
                  type="text"
                  required
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-purple-500 bg-white font-mono"
                />
              </div>
            </div>

            {/* Emblem & Photo Presets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Institutional Emblem / Logo URL:</label>
                <div className="flex items-center gap-2">
                  <img src={emblemLogoUrl} alt="Emblem" className="w-8 h-8 object-contain rounded border border-slate-200" />
                  <input
                    type="text"
                    required
                    value={emblemLogoUrl}
                    onChange={(e) => setEmblemLogoUrl(e.target.value)}
                    className="flex-1 border border-gray-300 rounded-lg px-2 py-1 text-xs bg-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Campus Hero Building Image URL:</label>
                <div className="flex items-center gap-2">
                  <img src={campusImageUrl} alt="Campus" className="w-8 h-8 object-cover rounded border border-slate-200" />
                  <input
                    type="text"
                    required
                    value={campusImageUrl}
                    onChange={(e) => setCampusImageUrl(e.target.value)}
                    className="flex-1 border border-gray-300 rounded-lg px-2 py-1 text-xs bg-white font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Live Campus GPS Location Badge */}
            <LocationBadge 
              label="Hostel Campus Live GPS Geolocation"
              autoRequest={true}
              onLocationUpdate={(loc) => {
                if (!address.includes("GPS")) {
                  setAddress(`Sir MVIT Campus, International Airport Road, Bengaluru [${loc}]`);
                }
              }}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Campus Location:</label>
                <input
                  type="text"
                  required
                  value={campus}
                  onChange={(e) => setCampus(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 bg-white"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-gray-700">Address / Landmark:</label>
                  <button
                    type="button"
                    onClick={handleAutofillLocation}
                    disabled={isLocating}
                    className="text-[10px] bg-purple-100 hover:bg-purple-200 text-purple-700 px-2 py-0.5 rounded-md font-bold flex items-center gap-1 transition-all"
                  >
                    <Navigation className="w-2.5 h-2.5" />
                    <span>{isLocating ? 'Locating...' : 'Autofill Current Location'}</span>
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 bg-white"
                />
              </div>
            </div>
          </div>

          {/* Units & Rooms Structure */}
          <div className="space-y-3 bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-blue-600" />
              2. Units & Rooms Configuration
            </h3>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Total Units / Blocks:</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  required
                  value={totalUnits}
                  onChange={(e) => setTotalUnits(Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 bg-white"
                />
                <span className="text-[10px] text-gray-400">e.g. Unit 1 (Block-A), Unit 2 (Block-B)</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Floors per Unit:</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  required
                  value={floorsPerUnit}
                  onChange={(e) => setFloorsPerUnit(Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 bg-white"
                />
                <span className="text-[10px] text-gray-400">e.g. 3 floors</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Rooms per Floor:</label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  required
                  value={roomsPerFloor}
                  onChange={(e) => setRoomsPerFloor(Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 bg-white"
                />
                <span className="text-[10px] text-gray-400">e.g. 16 rooms</span>
              </div>
            </div>

            <div className="p-3 bg-white rounded-xl border border-blue-200 text-xs text-blue-900 flex items-center justify-between">
              <span>Total Generated Rooms: <strong>{totalUnits * floorsPerUnit * roomsPerFloor} rooms</strong></span>
              <span>Total Capacity: <strong>{(totalUnits * floorsPerUnit * roomsPerFloor) * 2} beds</strong></span>
            </div>
          </div>

          {/* Warden Identity & Password */}
          <div className="space-y-3 bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-emerald-600" />
              3. Chief Warden Administrative Master Account
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Chief Warden Full Name:</label>
                <input
                  type="text"
                  required
                  value={wardenName}
                  onChange={(e) => setWardenName(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 bg-white"
                />
              </div>

              <div>
                <DateInput
                  label="Warden Date of Birth (Used as Master Password):"
                  required
                  value={wardenDob}
                  onChange={setWardenDob}
                  inputClassName="rounded-xl py-2 text-sm focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Contact Mobile Number:</label>
                <input
                  type="text"
                  required
                  value={wardenContact}
                  onChange={(e) => setWardenContact(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 bg-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Official Email Address:</label>
                <input
                  type="email"
                  required
                  value={wardenEmail}
                  onChange={(e) => setWardenEmail(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 bg-white"
                />
              </div>
            </div>

            <div className="p-3 bg-emerald-100/60 rounded-xl text-xs text-emerald-950 flex items-center justify-between">
              <div>
                <span className="font-bold block">Warden Login ID: WARDEN-01</span>
                <span className="text-[11px] text-emerald-800">Master Password: Date of Birth ({wardenDob})</span>
              </div>
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 text-xs font-semibold hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-md transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Create Institutional Hostel</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
