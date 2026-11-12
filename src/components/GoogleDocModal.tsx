'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  FileText, 
  X, 
  CheckCircle2, 
  ExternalLink, 
  Upload, 
  User, 
  Users, 
  CreditCard, 
  ShieldCheck, 
  Sparkles, 
  Check, 
  Building2, 
  Phone, 
  Mail, 
  Languages, 
  FileCheck,
  AlertCircle,
  Clock,
  Printer
} from 'lucide-react';
import { GoogleDocVerificationForm } from '@/types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  form: GoogleDocVerificationForm;
  readOnly?: boolean;
}

export function GoogleDocModal({ isOpen, onClose, form, readOnly = false }: Props) {
  const { submitGoogleDocVerificationForm } = useApp();

  const [formData, setFormData] = useState<Partial<GoogleDocVerificationForm>>({
    studentName: form.studentName || '',
    mobileNumber: form.mobileNumber || '',
    email: form.email || '',
    studentPhoto: form.studentPhoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
    fatherName: form.fatherName || '',
    motherName: form.motherName || '',
    parentsPhoto: form.parentsPhoto || 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=300&auto=format&fit=crop&q=80',
    parentsMobileNumber: form.parentsMobileNumber || '',
    localGuardianName: form.localGuardianName || '',
    localGuardianMobile: form.localGuardianMobile || '',
    localGuardianPhoto: form.localGuardianPhoto || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
    motherTongue: form.motherTongue || 'Hindi',
    collegeRegisterNumber: form.collegeRegisterNumber || '',
    collegeIdPhoto: form.collegeIdPhoto || 'https://images.unsplash.com/photo-1589386417686-0d34b5903d23?w=300&auto=format&fit=crop&q=80',
    proofOfIdentityType: form.proofOfIdentityType || 'Aadhaar Card',
    proofOfIdentityDocument: form.proofOfIdentityDocument || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=300&auto=format&fit=crop&q=80',
    feePaymentMethod: form.feePaymentMethod || 'Online',
    feePaymentProof: form.feePaymentProof || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=300&auto=format&fit=crop&q=80',
    feeAmount: form.feeAmount || 37000,
    transactionRef: form.transactionRef || 'UPI/2026/8841920'
  });

  const [isSubmitted, setIsSubmitted] = useState(form.status === 'submitted' || form.status === 'verified');

  if (!isOpen) return null;

  const handleAutofill = () => {
    setFormData({
      studentName: form.studentName || 'Vikram Malhotra',
      mobileNumber: '+91 98450 11223',
      email: form.email || 'vikram.m@college.edu',
      studentPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
      fatherName: 'Harish Malhotra',
      motherName: 'Sunita Malhotra',
      parentsPhoto: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=300&auto=format&fit=crop&q=80',
      parentsMobileNumber: '+91 98450 99887',
      localGuardianName: 'Mr. Rajesh Khanna (Uncle)',
      localGuardianMobile: '+91 98111 77665',
      localGuardianPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
      motherTongue: 'Hindi',
      collegeRegisterNumber: form.collegeRegisterNumber || '2026-ENG-309',
      collegeIdPhoto: 'https://images.unsplash.com/photo-1589386417686-0d34b5903d23?w=300&auto=format&fit=crop&q=80',
      proofOfIdentityType: 'Aadhaar Card',
      proofOfIdentityDocument: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=300&auto=format&fit=crop&q=80',
      feePaymentMethod: 'Online',
      feePaymentProof: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=300&auto=format&fit=crop&q=80',
      feeAmount: 37000,
      transactionRef: 'UPI/2026/8841920/HDFC'
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitGoogleDocVerificationForm(form.id, formData);
    setIsSubmitted(true);
    alert('✓ Google Document submitted successfully! It is now in the queue for the Fees Incharge to audit and verify. Once verified, your official student login credentials will be emailed from the hostel linked email.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-gray-200 overflow-hidden my-auto flex flex-col max-h-[92vh]">
        
        {/* Google Docs Authentic Header */}
        <div className="bg-white border-b border-gray-200 px-4 py-2.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-gray-900 leading-tight">
                  Hostel Resident Onboarding & Fee Verification Form
                </span>
                <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-1.5 py-0.5 rounded">
                  Google Docs Form
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-gray-500">
                <span>Allocated Room: <strong className="text-gray-800 font-mono">Room {form.allocatedRoomNumber} ({form.allocatedBlock})</strong></span>
                <span>•</span>
                <span className="text-emerald-700 font-medium">All edits saved to Cloud Drive</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!readOnly && (
              <button
                type="button"
                onClick={handleAutofill}
                className="bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-all"
                title="Autofill all 17 fields for rapid verification testing"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span className="hidden sm:inline">✨ Autofill 17 Details</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Callout */}
        <div className="bg-slate-50 border-b border-gray-200 px-5 py-2 flex flex-wrap items-center justify-between text-xs gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-600">Verification Lifecycle:</span>
            {form.status === 'verified' ? (
              <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Verified & Profile Activated
              </span>
            ) : isSubmitted || form.status === 'submitted' ? (
              <span className="bg-purple-100 text-purple-800 font-bold px-2 py-0.5 rounded flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-purple-600" /> Submitted — Pending Fee Incharge Audit
              </span>
            ) : (
              <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" /> Form Sent — Awaiting Student Fill
              </span>
            )}
          </div>

          <div className="text-[11px] text-gray-500 font-mono">
            Form ID: {form.id}
          </div>
        </div>

        {/* Scrollable Form Body with the 17 Required Questions */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 text-xs bg-slate-50/50">
          
          {/* Section A: Student Personal & Academic Details */}
          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
              <User className="w-4 h-4 text-blue-600" />
              <h3 className="font-bold text-gray-900 text-sm">Part 1: Student Identity & Academic Records</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* 1. Name of Student */}
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  1. Name of Student: <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  disabled={readOnly}
                  value={formData.studentName || ''}
                  onChange={e => setFormData({ ...formData, studentName: e.target.value })}
                  placeholder="e.g. Vikram Malhotra"
                  className="w-full p-2.5 border rounded-lg bg-gray-50 focus:bg-white text-xs font-semibold"
                />
              </div>

              {/* 2. Mobile Number */}
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  2. Student Mobile Number: <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  disabled={readOnly}
                  value={formData.mobileNumber || ''}
                  onChange={e => setFormData({ ...formData, mobileNumber: e.target.value })}
                  placeholder="e.g. +91 98450 11223"
                  className="w-full p-2.5 border rounded-lg bg-gray-50 focus:bg-white text-xs font-mono"
                />
              </div>

              {/* 3. Email */}
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  3. Student Official / Personal Email: <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  disabled={readOnly}
                  value={formData.email || ''}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. vikram.m@college.edu"
                  className="w-full p-2.5 border rounded-lg bg-gray-50 focus:bg-white text-xs font-mono"
                />
                <p className="text-[10px] text-gray-400 mt-0.5">Official login username and password will be sent to this email.</p>
              </div>

              {/* 11. Mother Tongue of Student */}
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  11. Mother Tongue of Student: <span className="text-red-500">*</span>
                </label>
                <select
                  disabled={readOnly}
                  value={formData.motherTongue || 'Hindi'}
                  onChange={e => setFormData({ ...formData, motherTongue: e.target.value })}
                  className="w-full p-2.5 border rounded-lg bg-gray-50 focus:bg-white text-xs font-semibold"
                >
                  <option value="Hindi">Hindi</option>
                  <option value="Telugu">Telugu</option>
                  <option value="Tamil">Tamil</option>
                  <option value="Kannada">Kannada</option>
                  <option value="Marathi">Marathi</option>
                  <option value="Bengali">Bengali</option>
                  <option value="Malayalam">Malayalam</option>
                  <option value="Gujarati">Gujarati</option>
                  <option value="Punjabi">Punjabi</option>
                  <option value="Odia">Odia</option>
                  <option value="Urdu">Urdu</option>
                  <option value="English">English</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* 12. College Registered Number */}
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  12. College Registered Number / Roll No: <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  disabled={readOnly}
                  value={formData.collegeRegisterNumber || ''}
                  onChange={e => setFormData({ ...formData, collegeRegisterNumber: e.target.value })}
                  placeholder="e.g. 2026-ENG-309"
                  className="w-full p-2.5 border rounded-lg bg-gray-50 focus:bg-white text-xs font-mono font-bold text-blue-900"
                />
              </div>

              {/* 4. Photo of Student */}
              <div className="sm:col-span-1">
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  4. Photo of Student: <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={formData.studentPhoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                    alt="Student"
                    className="w-14 h-14 rounded-xl object-cover border border-gray-300 shadow-xs shrink-0"
                  />
                  <div className="flex-1">
                    <input
                      type="text"
                      disabled={readOnly}
                      value={formData.studentPhoto || ''}
                      onChange={e => setFormData({ ...formData, studentPhoto: e.target.value })}
                      placeholder="Image URL or attachment preview"
                      className="w-full p-2 border rounded-lg bg-gray-50 text-[11px] font-mono"
                    />
                    <span className="text-[10px] text-gray-400">Formal passport size photograph</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section B: Parents & Family Details */}
          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
              <Users className="w-4 h-4 text-purple-600" />
              <h3 className="font-bold text-gray-900 text-sm">Part 2: Parents & Emergency Family Verification</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* 5. Father and Mother Name */}
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  5. Father Name: <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  disabled={readOnly}
                  value={formData.fatherName || ''}
                  onChange={e => setFormData({ ...formData, fatherName: e.target.value })}
                  placeholder="e.g. Harish Malhotra"
                  className="w-full p-2.5 border rounded-lg bg-gray-50 focus:bg-white text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  5. Mother Name: <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  disabled={readOnly}
                  value={formData.motherName || ''}
                  onChange={e => setFormData({ ...formData, motherName: e.target.value })}
                  placeholder="e.g. Sunita Malhotra"
                  className="w-full p-2.5 border rounded-lg bg-gray-50 focus:bg-white text-xs font-semibold"
                />
              </div>

              {/* 7. Mobile Number of Parents */}
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  7. Mobile Number of Parents: <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  disabled={readOnly}
                  value={formData.parentsMobileNumber || ''}
                  onChange={e => setFormData({ ...formData, parentsMobileNumber: e.target.value })}
                  placeholder="e.g. +91 98450 99887"
                  className="w-full p-2.5 border rounded-lg bg-gray-50 focus:bg-white text-xs font-mono"
                />
              </div>

              {/* 6. Photo of Parents */}
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  6. Photo of Parents (Family Photo): <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={formData.parentsPhoto || 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=150&auto=format&fit=crop&q=80'}
                    alt="Parents"
                    className="w-14 h-14 rounded-xl object-cover border border-gray-300 shadow-xs shrink-0"
                  />
                  <div className="flex-1">
                    <input
                      type="text"
                      disabled={readOnly}
                      value={formData.parentsPhoto || ''}
                      onChange={e => setFormData({ ...formData, parentsPhoto: e.target.value })}
                      placeholder="Parents image URL / photo link"
                      className="w-full p-2 border rounded-lg bg-gray-50 text-[11px] font-mono"
                    />
                    <span className="text-[10px] text-gray-400">Used for hostel visitor identification</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section C: Local Guardian Details */}
          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <h3 className="font-bold text-gray-900 text-sm">Part 3: Local Guardian (City Emergency Contact)</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* 8. Name of Local Guardian */}
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  8. Name of Local Guardian: <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  disabled={readOnly}
                  value={formData.localGuardianName || ''}
                  onChange={e => setFormData({ ...formData, localGuardianName: e.target.value })}
                  placeholder="e.g. Mr. Rajesh Khanna (Uncle / Relative)"
                  className="w-full p-2.5 border rounded-lg bg-gray-50 focus:bg-white text-xs font-semibold"
                />
              </div>

              {/* 9. Mobile Number of Local Guardian */}
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  9. Mobile Number of Local Guardian: <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  disabled={readOnly}
                  value={formData.localGuardianMobile || ''}
                  onChange={e => setFormData({ ...formData, localGuardianMobile: e.target.value })}
                  placeholder="e.g. +91 98111 77665"
                  className="w-full p-2.5 border rounded-lg bg-gray-50 focus:bg-white text-xs font-mono"
                />
              </div>

              {/* 10. Photo of Local Guardian */}
              <div className="sm:col-span-2">
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  10. Photo of Local Guardian: <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={formData.localGuardianPhoto || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'}
                    alt="Guardian"
                    className="w-14 h-14 rounded-xl object-cover border border-gray-300 shadow-xs shrink-0"
                  />
                  <div className="flex-1">
                    <input
                      type="text"
                      disabled={readOnly}
                      value={formData.localGuardianPhoto || ''}
                      onChange={e => setFormData({ ...formData, localGuardianPhoto: e.target.value })}
                      placeholder="Guardian photo URL / attachment"
                      className="w-full p-2 border rounded-lg bg-gray-50 text-[11px] font-mono"
                    />
                    <span className="text-[10px] text-gray-400">Required by security gate for emergency visit authorizations</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section D: Identity & College Documents */}
          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
              <FileCheck className="w-4 h-4 text-sky-600" />
              <h3 className="font-bold text-gray-900 text-sm">Part 4: College ID & Government Proof of Identity</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* 14. Proof of Identity Options */}
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  14. Proof of Identity Type: <span className="text-red-500">*</span>
                </label>
                <select
                  disabled={readOnly}
                  value={formData.proofOfIdentityType || 'Aadhaar Card'}
                  onChange={e => setFormData({ ...formData, proofOfIdentityType: e.target.value as any })}
                  className="w-full p-2.5 border rounded-lg bg-gray-50 focus:bg-white text-xs font-semibold"
                >
                  <option value="Aadhaar Card">Aadhaar Card</option>
                  <option value="PAN Card">PAN Card</option>
                  <option value="Voter ID">Voter ID Card</option>
                  <option value="Driving License">Driving License</option>
                  <option value="Passport">Passport</option>
                </select>
              </div>

              {/* 15. Photo or PDF of Proof of Identity */}
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  15. Photo / PDF of Proof of Identity: <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <img
                    src={formData.proofOfIdentityDocument || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=150&auto=format&fit=crop&q=80'}
                    alt="ID Doc"
                    className="w-12 h-12 rounded-lg object-cover border border-gray-300 shadow-xs shrink-0"
                  />
                  <input
                    type="text"
                    disabled={readOnly}
                    value={formData.proofOfIdentityDocument || ''}
                    onChange={e => setFormData({ ...formData, proofOfIdentityDocument: e.target.value })}
                    placeholder="Document link / soft-copy scan URL"
                    className="flex-1 p-2 border rounded-lg bg-gray-50 text-[11px] font-mono"
                  />
                </div>
              </div>

              {/* 13. College ID Photo */}
              <div className="sm:col-span-2">
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  13. College ID Card Photo: <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={formData.collegeIdPhoto || 'https://images.unsplash.com/photo-1589386417686-0d34b5903d23?w=150&auto=format&fit=crop&q=80'}
                    alt="College ID"
                    className="w-14 h-14 rounded-xl object-cover border border-gray-300 shadow-xs shrink-0"
                  />
                  <div className="flex-1">
                    <input
                      type="text"
                      disabled={readOnly}
                      value={formData.collegeIdPhoto || ''}
                      onChange={e => setFormData({ ...formData, collegeIdPhoto: e.target.value })}
                      placeholder="College ID card scan / image URL"
                      className="w-full p-2 border rounded-lg bg-gray-50 text-[11px] font-mono"
                    />
                    <span className="text-[10px] text-gray-400">Showing official college roll number and barcode</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section E: Hostel Fee Payment Proof */}
          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
              <CreditCard className="w-4 h-4 text-emerald-600" />
              <h3 className="font-bold text-gray-900 text-sm">Part 5: Hostel Fee Payment Method & Audit Proof</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* 16. Hostel Fee Payment Method Options */}
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  16. Hostel Fee Payment Method: <span className="text-red-500">*</span>
                </label>
                <select
                  disabled={readOnly}
                  value={formData.feePaymentMethod || 'Online'}
                  onChange={e => setFormData({ ...formData, feePaymentMethod: e.target.value as any })}
                  className="w-full p-2.5 border rounded-lg bg-gray-50 focus:bg-white text-xs font-semibold"
                >
                  <option value="Online">Online (UPI / QR / Net Banking)</option>
                  <option value="Cash">Cash (College Accounts Counter)</option>
                  <option value="Net Banking">Net Banking (IMPS / NEFT)</option>
                  <option value="Cheque or DD">Cheque or DD (Demand Draft)</option>
                </select>
                <span className="text-[10px] text-gray-500 mt-1 block">
                  Applicable Semester Fee: <strong>₹{Number(formData.feeAmount || 37000).toLocaleString()}</strong> (Rent + Mess + Maint.)
                </span>
              </div>

              {/* Transaction Ref / Receipt No */}
              <div>
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  Transaction Reference / UTR / Cheque No: <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  disabled={readOnly}
                  value={formData.transactionRef || ''}
                  onChange={e => setFormData({ ...formData, transactionRef: e.target.value })}
                  placeholder="e.g. UPI/2026/8841920 or DD #44921"
                  className="w-full p-2.5 border rounded-lg bg-gray-50 focus:bg-white text-xs font-mono font-bold text-emerald-900"
                />
              </div>

              {/* 17. Fee Payment Proof */}
              <div className="sm:col-span-2">
                <label className="block font-bold text-gray-700 uppercase mb-1">
                  17. Fee Payment Proof (Receipt / UTR Screenshot / Bank Slip): <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={formData.feePaymentProof || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=150&auto=format&fit=crop&q=80'}
                    alt="Payment Proof"
                    className="w-16 h-16 rounded-xl object-cover border border-emerald-300 shadow-xs shrink-0"
                  />
                  <div className="flex-1">
                    <input
                      type="text"
                      disabled={readOnly}
                      value={formData.feePaymentProof || ''}
                      onChange={e => setFormData({ ...formData, feePaymentProof: e.target.value })}
                      placeholder="Payment receipt image URL / transaction screenshot"
                      className="w-full p-2 border rounded-lg bg-gray-50 text-[11px] font-mono"
                    />
                    <span className="text-[10px] text-emerald-700 font-semibold">
                      This proof will be scrutinized by Accounts & Fee Incharge Mr. Satish Chandra before generating student login credentials.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          {!readOnly && (
            <div className="flex items-center justify-between pt-3 border-t border-gray-200">
              <div className="text-[11px] text-gray-500">
                17 required points verified by student declaration.
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border rounded-xl text-gray-700 font-bold hover:bg-gray-100 transition-all text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2 text-xs"
                >
                  <Check className="w-4 h-4" />
                  <span>Submit Google Document to Fees Incharge</span>
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
