'use client';

import React, { useState, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  RefreshCw, 
  ShieldCheck, 
  User, 
  CreditCard, 
  Phone, 
  Mail, 
  Building, 
  X, 
  FileSpreadsheet, 
  Image as ImageIcon,
  Check,
  AlertCircle
} from 'lucide-react';
import { ExtractedAdmissionData, FieldConfidence } from '@/types';
import { parseStudentAdmissionDoc } from '@/lib/aiService';

interface Props {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function SmartAdmissionUpload({ onSuccess, onCancel }: Props) {
  const { users, rooms, units, createStudent } = useApp();

  const [dragActive, setDragActive] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'pdf' | 'image' | 'csv' | 'doc'>('pdf');
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedData, setExtractedData] = useState<ExtractedAdmissionData | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // Editable Form State
  const [formData, setFormData] = useState({
    fullName: '',
    usn: '',
    branch: '',
    semester: '1st Semester',
    phone: '',
    email: '',
    fatherName: '',
    motherName: '',
    guardianContact: '',
    roomPreference: '2-Sharing Bed (Attached Bath)',
    feeStatus: 'Paid in Full (₹90,250)',
    feeAmount: '₹90,250',
    bloodGroup: 'O+ve',
    address: ''
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const processFile = async (fileName: string, contentStr: string, base64Str?: string, mime: string = 'application/pdf') => {
    setSelectedFileName(fileName);
    setIsProcessing(true);
    setSaveSuccess(null);

    // Determine type for visual badge
    const lower = fileName.toLowerCase();
    if (lower.endsWith('.csv') || lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
      setFileType('csv');
    } else if (lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.jpeg')) {
      setFileType('image');
    } else if (lower.endsWith('.doc') || lower.endsWith('.docx')) {
      setFileType('doc');
    } else {
      setFileType('pdf');
    }

    try {
      // Cross-reference existing students for duplicate detection
      const existingStudentsList = users.map(u => ({
        usn: u.usn || u.rollNumber || u.loginId,
        loginId: u.loginId,
        name: u.name,
        email: u.email,
        roomNumber: u.roomNumber
      }));

      const parsed = await parseStudentAdmissionDoc({
        fileName,
        fileContent: contentStr,
        base64Data: base64Str,
        mimeType: mime,
        existingStudents: existingStudentsList
      });

      setExtractedData(parsed);
      setFormData({
        fullName: parsed.fullName.value,
        usn: parsed.usn.value,
        branch: parsed.branch.value,
        semester: parsed.semester.value,
        phone: parsed.phone.value,
        email: parsed.email.value,
        fatherName: parsed.fatherName.value,
        motherName: parsed.motherName.value,
        guardianContact: parsed.guardianContact.value,
        roomPreference: parsed.roomPreference.value,
        feeStatus: parsed.feeStatus.value,
        feeAmount: parsed.feeAmount.value,
        bloodGroup: parsed.bloodGroup.value,
        address: parsed.address.value
      });
    } catch (err) {
      console.error('File parsing error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      if (file.type.includes('image') || file.type.includes('pdf')) {
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1];
          processFile(file.name, `Scanned File: ${file.name} Size: ${file.size} bytes`, base64, file.type);
        };
        reader.readAsDataURL(file);
      } else {
        reader.onload = () => {
          processFile(file.name, reader.result as string, undefined, file.type || 'text/plain');
        };
        reader.readAsText(file);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      if (file.type.includes('image') || file.type.includes('pdf')) {
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1];
          processFile(file.name, `Scanned File: ${file.name} Size: ${file.size} bytes`, base64, file.type);
        };
        reader.readAsDataURL(file);
      } else {
        reader.onload = () => {
          processFile(file.name, reader.result as string, undefined, file.type || 'text/plain');
        };
        reader.readAsText(file);
      }
    }
  };

  const handleSampleLoad = (type: 'vtu_pdf' | 'id_scan' | 'csv_sheet') => {
    if (type === 'vtu_pdf') {
      const mockPdfText = `VISVESVARAYA TECHNOLOGICAL UNIVERSITY
INSTITUTIONAL HOSTEL ADMISSION SLIP (2026-27)
Candidate Name: Sneha Sundaram
USN: 1MV24CS188
Department: Computer Science & Engineering
Semester: 1st Semester BE
Contact: 9845211990
Email: sneha.cs24@sirmvit.edu
Father: Sundaram M. (Mobile: 9845099881)
Mother: Kalyani Sundaram
Guardian Address: #18, 4th Main, Yelahanka New Town, Bengaluru
Room Choice: 2-Sharing Attached Washroom
Fee Paid: Full Hostel Fee Rs 90,250 via HDFC NetBanking UTR: 489201992019
Blood Group: B+ve`;
      processFile('VTU_Hostel_Admission_Sneha_Sundaram.pdf', mockPdfText);
    } else if (type === 'id_scan') {
      const mockScanText = `COLLEGE ID CARD - SIR MVIT
Student: Rohan Nambiar
Roll / USN: 1MV24EC062
Branch: Electronics & Communication
Valid Thru: 2028
Emergency Contact: 9845133221
Email: rohan.nambiar@sirmvit.edu
Blood Group: A+ve`;
      processFile('Scanned_Student_ID_1MV24EC062.jpg', mockScanText);
    } else {
      const mockCsv = `FullName,USN,Branch,Semester,Phone,Email,FeePaid
Aditya Rao,1MV24IS014,Information Science,1st,9845344556,aditya.rao@sirmvit.edu,90250`;
      processFile('Student_Admissions_Batch_2026.csv', mockCsv);
    }
  };

  const handleSaveToDatabase = async () => {
    if (!formData.fullName || !formData.usn) return;

    try {
      // Find an available room
      const availableRoom = rooms.find(r => r.allocatedStudentIds.length < r.capacity) || rooms[0];
      const targetUnit = units.find(u => u.id === availableRoom?.unitId) || units[0];

      await createStudent({
        studentId: formData.usn.toUpperCase(),
        dateOfBirth: '2005-08-15', // Standard DOB password
        name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        age: 19,
        course: formData.branch,
        year: '1st Year',
        unitId: targetUnit?.id || 'unit_1',
        roomId: availableRoom?.id || rooms[0]?.id || 'r_101'
      });

      setSaveSuccess(`Student "${formData.fullName}" (${formData.usn}) successfully ingested and allocated to Room ${availableRoom?.roomNumber || '101'}!`);
      if (onSuccess) {
        setTimeout(onSuccess, 1500);
      }
    } catch (err: any) {
      console.error('Save to database error:', err);
    }
  };

  // Helper for Confidence Badges
  const renderConfidenceBadge = (field?: FieldConfidence) => {
    if (!field) return null;
    const pct = Math.round(field.confidence * 100);
    const isHigh = pct >= 90;
    const isMed = pct >= 75 && pct < 90;

    return (
      <span 
        className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
          isHigh ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
          isMed ? 'bg-amber-50 text-amber-700 border border-amber-200' :
          'bg-rose-50 text-rose-700 border border-rose-200'
        }`}
        title={`AI extraction confidence: ${pct}%`}
      >
        <Sparkles className="w-2.5 h-2.5" />
        {pct}%
      </span>
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Smart Admission Document Ingestion</h3>
              <p className="text-xs text-slate-500">
                AI extraction for PDFs, scanned ID photos, Word docs & CSVs with duplicate detection.
              </p>
            </div>
          </div>
        </div>

        {/* Quick Demo Formats */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-medium text-slate-400">Quick Test:</span>
          <button
            type="button"
            onClick={() => handleSampleLoad('vtu_pdf')}
            className="text-xs bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-lg transition"
          >
            VTU PDF
          </button>
          <button
            type="button"
            onClick={() => handleSampleLoad('id_scan')}
            className="text-xs bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-lg transition"
          >
            ID Card Scan
          </button>
          <button
            type="button"
            onClick={() => handleSampleLoad('csv_sheet')}
            className="text-xs bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-lg transition"
          >
            CSV Batch
          </button>
        </div>
      </div>

      {/* Upload Drag & Drop Zone */}
      {!extractedData && !isProcessing && (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition ${
            dragActive 
              ? 'border-indigo-500 bg-indigo-50/50' 
              : 'border-slate-300 hover:border-indigo-400 bg-slate-50/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.csv,.xlsx"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="max-w-md mx-auto space-y-3">
            <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Click to browse or drag & drop admission files
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Supports PDF admission slips, Aadhaar/ID photo scans, Word docs, and CSV/Excel tables.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 pt-1">
              <span className="flex items-center gap-1"><FileText className="w-3 h-3 text-red-500" /> PDF</span>
              <span>•</span>
              <span className="flex items-center gap-1"><ImageIcon className="w-3 h-3 text-blue-500" /> PNG/JPG</span>
              <span>•</span>
              <span className="flex items-center gap-1"><FileSpreadsheet className="w-3 h-3 text-emerald-600" /> CSV/Excel</span>
            </div>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {isProcessing && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center space-y-4 animate-pulse">
          <div className="w-12 h-12 bg-indigo-200 text-indigo-700 rounded-full flex items-center justify-center mx-auto animate-spin">
            <RefreshCw className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-800">AI Multimodal Ingestion in Progress...</h4>
            <p className="text-xs text-slate-500 mt-1">
              Extracting student USN, personal biodata, fee payment status, and cross-referencing duplicates.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-lg mx-auto pt-2">
            <div className="h-4 bg-slate-200 rounded"></div>
            <div className="h-4 bg-slate-200 rounded"></div>
            <div className="h-4 bg-slate-200 rounded"></div>
            <div className="h-4 bg-slate-200 rounded"></div>
          </div>
        </div>
      )}

      {/* Success Notification */}
      {saveSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <h5 className="text-sm font-bold text-emerald-900">Student Registered Successfully</h5>
            <p className="text-xs text-emerald-700 mt-0.5">{saveSuccess}</p>
          </div>
        </div>
      )}

      {/* Extracted Form Preview with Confidence Badges */}
      {extractedData && (
        <div className="space-y-5">
          {/* Top Banner: File Info & Duplicate Alert */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-xs">
                {fileType === 'pdf' && <FileText className="w-4 h-4 text-rose-600" />}
                {fileType === 'image' && <ImageIcon className="w-4 h-4 text-blue-600" />}
                {fileType === 'csv' && <FileSpreadsheet className="w-4 h-4 text-emerald-600" />}
                {fileType === 'doc' && <FileText className="w-4 h-4 text-indigo-600" />}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">{selectedFileName || 'Admission_Form.pdf'}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[11px] text-slate-500">Overall Accuracy:</span>
                  <span className="text-[11px] font-bold text-emerald-700">
                    {Math.round((extractedData.overallConfidence || 0.92) * 100)}%
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setExtractedData(null);
                setSelectedFileName(null);
                setSaveSuccess(null);
              }}
              className="text-xs text-slate-600 hover:text-slate-900 flex items-center gap-1 self-start sm:self-center"
            >
              <X className="w-3.5 h-3.5" /> Upload Different File
            </button>
          </div>

          {/* Duplicate Detection Alert */}
          {extractedData.isDuplicateDetected && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-rose-800">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-bold">Duplicate USN Detected:</span>{' '}
                {extractedData.duplicateMessage || `USN ${formData.usn} already exists in hostel records.`}
                <div className="mt-1 text-rose-600 font-medium">
                  Review the USN field below before committing to avoid overriding an existing student profile.
                </div>
              </div>
            </div>
          )}

          {/* Verification Form */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Full Name */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Student Full Name</label>
                {renderConfidenceBadge(extractedData.fullName)}
              </div>
              <input
                type="text"
                value={formData.fullName}
                onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full text-xs font-medium bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* USN */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">USN / Roll Number</label>
                {renderConfidenceBadge(extractedData.usn)}
              </div>
              <input
                type="text"
                value={formData.usn}
                onChange={e => setFormData({ ...formData, usn: e.target.value })}
                className={`w-full text-xs font-mono font-bold bg-white border rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 ${
                  extractedData.isDuplicateDetected 
                    ? 'border-rose-400 bg-rose-50/50 focus:ring-rose-500' 
                    : 'border-slate-300 focus:ring-indigo-500'
                }`}
              />
            </div>

            {/* Branch */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Branch / Department</label>
                {renderConfidenceBadge(extractedData.branch)}
              </div>
              <input
                type="text"
                value={formData.branch}
                onChange={e => setFormData({ ...formData, branch: e.target.value })}
                className="w-full text-xs font-medium bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Phone */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Student Mobile</label>
                {renderConfidenceBadge(extractedData.phone)}
              </div>
              <input
                type="text"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Email */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Institutional Email</label>
                {renderConfidenceBadge(extractedData.email)}
              </div>
              <input
                type="email"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Guardian Contact */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Father / Guardian Phone</label>
                {renderConfidenceBadge(extractedData.guardianContact)}
              </div>
              <input
                type="text"
                value={formData.guardianContact}
                onChange={e => setFormData({ ...formData, guardianContact: e.target.value })}
                className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Room Preference */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Room Allocation Choice</label>
                {renderConfidenceBadge(extractedData.roomPreference)}
              </div>
              <select
                value={formData.roomPreference}
                onChange={e => setFormData({ ...formData, roomPreference: e.target.value })}
                className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Single Bed (Attached Bath)">Single Bed (Attached Bath)</option>
                <option value="2-Sharing Bed (Attached Bath)">2-Sharing Bed (Attached Bath)</option>
                <option value="3-Sharing Bed (Common Bath)">3-Sharing Bed (Common Bath)</option>
              </select>
            </div>

            {/* Fee Status */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Fee Payment Status</label>
                {renderConfidenceBadge(extractedData.feeStatus)}
              </div>
              <input
                type="text"
                value={formData.feeStatus}
                onChange={e => setFormData({ ...formData, feeStatus: e.target.value })}
                className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Blood Group */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Blood Group</label>
                {renderConfidenceBadge(extractedData.bloodGroup)}
              </div>
              <input
                type="text"
                value={formData.bloodGroup}
                onChange={e => setFormData({ ...formData, bloodGroup: e.target.value })}
                className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="text-xs px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl transition"
              >
                Cancel
              </button>
            )}
            <button
              type="button"
              onClick={handleSaveToDatabase}
              className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl shadow-xs transition flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              Verify & Ingest Student to Database
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
