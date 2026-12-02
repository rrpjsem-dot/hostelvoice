'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Building2, 
  ShieldCheck, 
  Image as ImageIcon, 
  Upload, 
  Trash2, 
  MoveLeft, 
  MoveRight, 
  Plus, 
  CheckCircle2, 
  AlertTriangle, 
  RotateCcw, 
  Eye, 
  FileText, 
  Sparkles,
  ExternalLink,
  Layers,
  Camera,
  Check,
  Award
} from 'lucide-react';
import { BrandedFeeReceiptModal } from './BrandedFeeReceiptModal';
import { buildAuthHeaders, normalizeRole } from '@/lib/rbac';

export function WardenBrandingStudio() {
  const { 
    currentUser, 
    hostel, 
    updateHostelBranding, 
    addSliderImage, 
    removeSliderImage, 
    reorderSliderImages, 
    resetSliderImagesToDefault,
    updateReceiptConfig
  } = useApp();

  // Strict Frontend RBAC Check (normalized for WARDEN / chief_warden / WARDEN-01)
  const isWarden = !!currentUser && normalizeRole(currentUser.role, currentUser.loginId) === 'WARDEN';

  const [activeTab, setActiveTab] = useState<'emblem' | 'slider' | 'receipt'>('emblem');
  
  // Tab 1: Emblem & Branding Form State
  const [emblemUrl, setEmblemUrl] = useState(hostel.emblemLogoUrl || '/sirmvit_emblem.png');
  const [institutionName, setInstitutionName] = useState(hostel.name || 'Sir M. Visvesvaraya Institute of Technology Hostel');
  const [trustName, setTrustName] = useState(hostel.trustName || 'Sri Krishnadevaraya Educational Trust (Estd. 1986)');
  const [affiliation, setAffiliation] = useState(hostel.affiliation || '(Affiliated to VTU-Belagavi, Recognized by AICTE and Accredited by NAAC)');
  const [address, setAddress] = useState(hostel.address || 'Krishnadevarayanagar, Hunasamaranahalli, International Airport Road, Bengaluru - 562157');
  const [website, setWebsite] = useState(hostel.website || 'www.sirmvit.edu');

  // Tab 2: Slider Form State
  const [newSlideUrl, setNewSlideUrl] = useState('');
  const sliderImages = Array.isArray(hostel.campusSliderImages)
    ? hostel.campusSliderImages
    : ['/collegiate_campus_quad.jpg', '/sirmvit_campus_hero.jpg', '/sirmvit_building.jpg'];

  // Tab 3: Receipt Template Form State
  const initialReceipt = hostel.receiptConfig || {
    institutionName: hostel.name || 'Sir M. Visvesvaraya Institute of Technology',
    trustName: hostel.trustName || 'Sri Krishnadevaraya Educational Trust (Estd. 1986)',
    subHeader: 'Affiliated to VTU Belagavi • Approved by AICTE • Accredited by NAAC',
    addressText: hostel.address || 'Krishnadevarayanagar, Hunasamaranahalli, International Airport Road, Bengaluru - 562157',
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

  const [receiptForm, setReceiptForm] = useState(initialReceipt);
  const [showReceiptPreview, setShowReceiptPreview] = useState(false);

  // Toast feedback state
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  if (!isWarden) {
    return (
      <div className="p-8 text-center bg-rose-50 border border-rose-200 rounded-2xl space-y-3">
        <ShieldCheck className="w-10 h-10 text-rose-600 mx-auto" />
        <h3 className="text-base font-bold text-rose-900">403 Forbidden: Access Restricted</h3>
        <p className="text-xs text-rose-700 max-w-md mx-auto">
          Role-Based Access Control (RBAC) strictly restricts branding, slider media, and receipt template customization to the Chief Warden.
        </p>
      </div>
    );
  }

  // Handle Tab 1 Save
  const handleSaveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      emblemLogoUrl: emblemUrl.trim(),
      name: institutionName.trim(),
      trustName: trustName.trim(),
      affiliation: affiliation.trim(),
      address: address.trim(),
      website: website.trim()
    };
    const res = updateHostelBranding(payload);

    if (res.success) {
      try {
        await fetch('/api/admin/branding', {
          method: 'POST',
          headers: buildAuthHeaders(currentUser, hostel),
          body: JSON.stringify({ action: 'update_branding', ...payload })
        });
      } catch {}
      showToast('✓ Institutional emblem and branding saved across portal!');
    } else {
      showToast(res.message, 'error');
    }
  };

  // Handle Tab 2 Add Slide
  const handleAddSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlideUrl.trim()) return;

    const cleanUrl = newSlideUrl.trim();
    const res = addSliderImage(cleanUrl);
    if (res.success) {
      try {
        await fetch('/api/admin/branding', {
          method: 'POST',
          headers: buildAuthHeaders(currentUser, hostel),
          body: JSON.stringify({ action: 'add_slider_image', payload: { url: cleanUrl } })
        });
      } catch {}
      showToast('✓ Photo added to Home Page full-screen slider!');
      setNewSlideUrl('');
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleRemoveSlide = async (idx: number) => {
    const res = removeSliderImage(idx);
    if (res.success) {
      try {
        await fetch('/api/admin/branding', {
          method: 'POST',
          headers: buildAuthHeaders(currentUser, hostel),
          body: JSON.stringify({ action: 'remove_slider_image', payload: { index: idx } })
        });
      } catch {}
      showToast('✓ Photo removed from login page slider!');
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleReorderSlide = async (fromIndex: number, toIndex: number) => {
    const res = reorderSliderImages(fromIndex, toIndex);
    if (res.success) {
      try {
        await fetch('/api/admin/branding', {
          method: 'POST',
          headers: buildAuthHeaders(currentUser, hostel),
          body: JSON.stringify({ action: 'reorder_slider_images', payload: { fromIndex, toIndex } })
        });
      } catch {}
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        const resultUrl = uploadEvent.target?.result as string;
        if (resultUrl) {
          const res = addSliderImage(resultUrl);
          if (res.success) {
            showToast('✓ Uploaded image added to hero slider!');
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEmblemUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        const resultUrl = uploadEvent.target?.result as string;
        if (resultUrl) {
          setEmblemUrl(resultUrl);
          showToast('✓ Custom emblem loaded! Click "Save Branding" to commit.');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Tab 3 Save Receipt Config
  const handleSaveReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateReceiptConfig(receiptForm);
    if (res.success) {
      showToast('✓ Fee receipt template, signatures & seal updated!');
    } else {
      showToast(res.message, 'error');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
      
      {/* Toast Notification */}
      {toastMsg && (
        <div className={`p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between shadow-md transition-all animate-in fade-in slide-in-from-top-2 ${
          toastMsg.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
        }`}>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toastMsg.text}</span>
          </div>
          <button onClick={() => setToastMsg(null)} className="text-white/80 hover:text-white ml-3">✕</button>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                Hostel Branding, Media & Receipt Studio
              </h2>
              <p className="text-xs text-slate-500">
                Exclusive Chief Warden RBAC Portal. Manage the hostel emblem, hero photo slider, and official receipt template.
              </p>
            </div>
          </div>
        </div>

        {/* Tab Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100/90 rounded-xl border border-slate-200 text-xs font-semibold self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('emblem')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'emblem'
                ? 'bg-white text-blue-700 shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Emblem & Identity</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('slider')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'slider'
                ? 'bg-white text-blue-700 shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Hero Slider Photos ({sliderImages.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('receipt')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'receipt'
                ? 'bg-white text-blue-700 shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Fee Receipt Template</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: HOSTEL EMBLEM & INSTITUTIONAL IDENTITY                             */}
      {/* ========================================================================= */}
      {activeTab === 'emblem' && (
        <form onSubmit={handleSaveBranding} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Col: Emblem Preview Card */}
            <div className="p-6 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-4 text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Official Emblem Preview
              </span>
              
              <div className="w-28 h-28 mx-auto p-3 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-center">
                <img 
                  src={emblemUrl} 
                  alt="Emblem Preview" 
                  className="w-full h-full object-contain"
                  onError={() => setEmblemUrl('/sirmvit_emblem.png')}
                />
              </div>

              <div>
                <p className="text-xs font-bold text-slate-800">{institutionName}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">{trustName}</p>
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-center justify-center gap-2">
                <label className="cursor-pointer px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition">
                  <Upload className="w-3.5 h-3.5 text-blue-600" />
                  <span>Upload Logo</span>
                  <input type="file" accept="image/*" onChange={handleEmblemUpload} className="hidden" />
                </label>
                <button
                  type="button"
                  onClick={() => setEmblemUrl('/sirmvit_emblem.png')}
                  className="px-2.5 py-1.5 text-slate-500 hover:text-slate-800 text-xs font-medium"
                  title="Reset to Sir MVIT Logo"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Right 2 Cols: Form Inputs */}
            <div className="lg:col-span-2 space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Institutional Emblem / Crest Image URL:
                </label>
                <input
                  type="text"
                  required
                  value={emblemUrl}
                  onChange={(e) => setEmblemUrl(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 font-mono focus:ring-2 focus:ring-blue-500 outline-hidden"
                  placeholder="/sirmvit_emblem.png"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Reflected dynamically on Home Page, Top Navigation Header, ID Cards, and Branded Fee Receipts.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Hostel / Institution Title:</label>
                  <input
                    type="text"
                    required
                    value={institutionName}
                    onChange={(e) => setInstitutionName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-hidden font-medium"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Governing Trust / Society:</label>
                  <input
                    type="text"
                    required
                    value={trustName}
                    onChange={(e) => setTrustName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-hidden font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Accreditation & Affiliation Line:</label>
                <input
                  type="text"
                  value={affiliation}
                  onChange={(e) => setAffiliation(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Official Address:</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Official Website URL:</label>
                  <input
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-hidden"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-2"
                >
                  <Building2 className="w-4 h-4" />
                  <span>Save Branding Settings</span>
                </button>
              </div>
            </div>

          </div>
        </form>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: HERO PHOTO SLIDER GALLERY (REORDER, ADD, REMOVE)                    */}
      {/* ========================================================================= */}
      {activeTab === 'slider' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Home Page Full-Screen Slider Photo Gallery
              </h3>
              <p className="text-xs text-slate-500">
                These high-definition photos auto-play with smooth crossfades on the public landing screen.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                resetSliderImagesToDefault();
                showToast('✓ Restored default institutional campus photos.');
              }}
              className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Defaults</span>
            </button>
          </div>

          {/* Current Slides Grid with Reordering & Deletion */}
          {sliderImages.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 space-y-2">
              <p className="text-sm font-bold text-slate-700">No Login Page Background Photos</p>
              <p className="text-xs text-slate-500">
                All existing background photos were deleted. The login page now displays a clean gradient backdrop, or you can upload/add a new photo below.
              </p>
            </div>
          ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sliderImages.map((imgUrl, idx) => (
              <div 
                key={idx} 
                className="group relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 shadow-sm aspect-4/3 flex flex-col justify-between"
              >
                <img 
                  src={imgUrl} 
                  alt={`Slide ${idx + 1}`} 
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                
                {/* Dark gradient for controls contrast */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 pointer-events-none" />

                {/* Top: Slide Badge */}
                <div className="relative p-2.5 flex items-center justify-between text-white z-10">
                  <span className="bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-bold">
                    Slide #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSlide(idx)}
                    className="p-1.5 rounded-full bg-red-600/90 hover:bg-red-600 text-white transition cursor-pointer shadow-sm"
                    title="Delete Background Photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Bottom: Reordering Controls */}
                <div className="relative p-2.5 flex items-center justify-between text-white z-10">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleReorderSlide(idx, idx - 1)}
                      className="p-1.5 rounded-lg bg-black/60 hover:bg-black text-white text-xs disabled:opacity-30 cursor-pointer"
                      title="Move Left"
                    >
                      <MoveLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sliderImages.length - 1}
                      onClick={() => handleReorderSlide(idx, idx + 1)}
                      className="p-1.5 rounded-lg bg-black/60 hover:bg-black text-white text-xs disabled:opacity-30 cursor-pointer"
                      title="Move Right"
                    >
                      <MoveRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="text-[10px] text-white/80 font-mono truncate max-w-[120px]">
                    {imgUrl.split('/').pop()}
                  </span>
                </div>
              </div>
            ))}
          </div>
          )}

          {/* Add New Slide Form */}
          <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-4">
            <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-blue-600" />
              <span>Add New Hostel Slide Photo</span>
            </h4>

            <form onSubmit={handleAddSlide} className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div className="sm:col-span-3">
                <input
                  type="text"
                  placeholder="Paste direct Image URL (e.g. /sirmvit_campus_hero.jpg or https://...)"
                  value={newSlideUrl}
                  onChange={(e) => setNewSlideUrl(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 font-mono outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add URL</span>
                </button>
                <label className="py-2.5 px-3 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold rounded-xl shadow-xs transition cursor-pointer flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5 text-blue-600" />
                  <span>Upload</span>
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: OFFICIAL FEE RECEIPT TEMPLATE & DIGITAL SIGNATURES                 */}
      {/* ========================================================================= */}
      {activeTab === 'receipt' && (
        <form onSubmit={handleSaveReceipt} className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Official Fee Receipt Template & Digital Signatures
              </h3>
              <p className="text-xs text-slate-500">
                Configure signees, digital authorization stamps, and verification hash applied on all student receipts.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowReceiptPreview(true)}
              className="px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-semibold text-xs flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Live Receipt Modal</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            
            {/* Box 1: Chief Warden Signature Block */}
            <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3.5">
              <span className="font-bold text-slate-900 text-xs block border-b pb-2">
                Signee 1: Chief Warden Authorization
              </span>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Chief Warden Name:</label>
                <input
                  type="text"
                  required
                  value={receiptForm.wardenSigneeName}
                  onChange={(e) => setReceiptForm({ ...receiptForm, wardenSigneeName: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-medium"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Official Role / Designation:</label>
                <input
                  type="text"
                  required
                  value={receiptForm.wardenSigneeRole}
                  onChange={(e) => setReceiptForm({ ...receiptForm, wardenSigneeRole: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-medium"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Signature Facsimile Text:</label>
                <input
                  type="text"
                  required
                  value={receiptForm.wardenSignatureText}
                  onChange={(e) => setReceiptForm({ ...receiptForm, wardenSignatureText: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-serif italic text-sm"
                />
              </div>
            </div>

            {/* Box 2: Accounts Officer Signature Block */}
            <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3.5">
              <span className="font-bold text-slate-900 text-xs block border-b pb-2">
                Signee 2: Finance & Accounts Officer
              </span>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Accounts Officer Name:</label>
                <input
                  type="text"
                  required
                  value={receiptForm.accountsSigneeName}
                  onChange={(e) => setReceiptForm({ ...receiptForm, accountsSigneeName: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-medium"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Official Role / Designation:</label>
                <input
                  type="text"
                  required
                  value={receiptForm.accountsSigneeRole}
                  onChange={(e) => setReceiptForm({ ...receiptForm, accountsSigneeRole: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-medium"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Signature Facsimile Text:</label>
                <input
                  type="text"
                  required
                  value={receiptForm.accountsSignatureText}
                  onChange={(e) => setReceiptForm({ ...receiptForm, accountsSignatureText: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-serif italic text-sm"
                />
              </div>
            </div>

            {/* Box 3: Security & Cryptographic Stamp */}
            <div className="md:col-span-2 p-5 rounded-2xl border border-blue-100 bg-blue-50/50 space-y-3.5">
              <span className="font-bold text-blue-950 text-xs block border-b border-blue-200/60 pb-2">
                Tamper-Evident QR & Digital Verification Stamp
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Cryptographic SHA-256 Stamp:</label>
                  <input
                    type="text"
                    required
                    value={receiptForm.sha256Hash}
                    onChange={(e) => setReceiptForm({ ...receiptForm, sha256Hash: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-mono text-[11px]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Official Online Verification Portal:</label>
                  <input
                    type="text"
                    required
                    value={receiptForm.verificationUrl || 'https://sirmvit.edu/verify/fee-receipt'}
                    onChange={(e) => setReceiptForm({ ...receiptForm, verificationUrl: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-mono text-[11px]"
                  />
                </div>
              </div>
            </div>

          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              <span>Save Fee Receipt Template</span>
            </button>
          </div>
        </form>
      )}

      {/* Live Preview Modal */}
      {showReceiptPreview && (
        <BrandedFeeReceiptModal
          isOpen={showReceiptPreview}
          onClose={() => setShowReceiptPreview(false)}
          student={{
            name: 'Aarav Mehta (Sample Resident)',
            loginId: '1MV22CS001',
            roomNumber: '204',
            block: 'Block-A',
            department: 'B.E. Computer Science',
            semester: 5
          }}
          feeRecord={{
            receiptNumber: 'SIRMVIT/HSTL/2026/REC-PREVIEW',
            paidAmount: 90250,
            dueAmount: 0,
            paymentDate: '30-Nov-2026 10:15 IST',
            transactionId: 'AXIS20261199887711',
            paymentMode: 'Online NetBanking / UPI'
          }}
        />
      )}

    </div>
  );
}
