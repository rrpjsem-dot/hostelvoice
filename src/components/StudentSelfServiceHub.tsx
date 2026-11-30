'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  FileText, 
  Award, 
  CheckCircle2, 
  Clock, 
  Download, 
  Copy, 
  Check, 
  ExternalLink, 
  ShieldCheck, 
  Building2, 
  AlertCircle,
  HelpCircle,
  Calendar,
  Layers,
  Printer,
  X
} from 'lucide-react';
import { CertificateType, CertificateRequest } from '@/types';

export function StudentSelfServiceHub() {
  const { 
    currentUser, 
    certificateRequests, 
    requestCertificate, 
    feeStructure 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'certificates' | 'fee_structure' | 'govt_portal'>('certificates');
  
  // New Certificate Request Form State
  const [certType, setCertType] = useState<CertificateType>('bonafide');
  const [certPurpose, setCertPurpose] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);

  // Active Certificate Modal for Approved Certificate View/Print
  const [viewingCert, setViewingCert] = useState<CertificateRequest | null>(null);

  // Copy-to-clipboard state
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [downloadToast, setDownloadToast] = useState<string | null>(null);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleRequestCertificate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certPurpose.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      requestCertificate({
        studentId: currentUser.id,
        studentName: currentUser.name,
        usn: currentUser.loginId,
        studentUsn: currentUser.loginId,
        roomNumber: currentUser.roomNumber || '101',
        block: currentUser.block || 'Block A',
        certificateType: certType,
        type: certType,
        purpose: certPurpose.trim(),
        branch: 'B.E. Computer Science',
        academicYear: '2026-2027'
      });
      setIsSubmitting(false);
      setRequestSuccess(true);
      setCertPurpose('');
      setTimeout(() => setRequestSuccess(false), 4000);
    }, 400);
  };

  const myRequests = certificateRequests.filter(
    r => r.studentId === currentUser.id || r.usn === currentUser.loginId || r.studentUsn === currentUser.loginId
  );

  const getCertTitle = (type?: CertificateType) => {
    switch (type) {
      case 'bonafide':
      case 'bonafide_residence': 
        return 'Bonafide Hostel Residence Certificate';
      case 'residency_proof': return 'Hostel Proof of Residence & Address';
      case 'fee_paid': return 'Annual Hostel & Mess Fee Paid Certificate';
      case 'no_dues': return 'Institutional No-Dues Clearance Certificate';
      default: return 'Institutional Certificate';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-600" />
            <span>Student Self-Service & Govt Scholarship Hub</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            1-Click certified documents, transparent institutional fee matrices, and guided NSP / SSP State Scholarship sync.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100/90 rounded-xl border border-slate-200 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('certificates')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'certificates'
                ? 'bg-white text-blue-700 shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Certificates ({myRequests.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('fee_structure')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'fee_structure'
                ? 'bg-white text-blue-700 shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Fee Structure</span>
          </button>
          <button
            onClick={() => setActiveTab('govt_portal')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'govt_portal'
                ? 'bg-white text-blue-700 shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Govt Portal Pack (NSP / SSP)</span>
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: CERTIFICATE REQUESTS & LIVE APPROVALS                          */}
      {/* ===================================================================== */}
      {activeTab === 'certificates' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left 2 Cols: My Active Certificate Requests */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  My Official Certificate Requests
                </h3>
                <span className="text-xs text-slate-500 font-medium">
                  {myRequests.filter(r => r.status === 'approved').length} approved & ready
                </span>
              </div>

              {myRequests.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                  <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-slate-700">No certificate requests submitted yet.</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Select a certificate type on the right to submit an institutional request.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myRequests.map(req => {
                    const isApproved = req.status === 'approved';
                    const isPending = req.status === 'pending';
                    const isRejected = req.status === 'rejected';

                    return (
                      <div
                        key={req.id}
                        className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all space-y-3 shadow-2xs"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 text-xs sm:text-sm">
                                {getCertTitle(req.certificateType || req.type)}
                              </span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                isApproved
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : isPending
                                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                                  : 'bg-rose-50 text-rose-700 border-rose-200'
                              }`}>
                                {req.status}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                              Purpose: <span className="text-slate-700 font-medium">{req.purpose}</span>
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              Submitted: {new Date(req.requestedAt || req.createdAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                              {req.approvedBy && (
                                <span> • Approved by: <strong className="text-slate-600">{req.approvedBy}</strong></span>
                              )}
                            </p>
                          </div>

                          {isApproved && (
                            <button
                              onClick={() => setViewingCert(req)}
                              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-xs flex items-center gap-1.5 shadow-2xs shrink-0 cursor-pointer transition-colors"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>View & Download</span>
                            </button>
                          )}
                        </div>

                        {req.certificateNumber && (
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-500">
                            <span>Cert Ref: {req.certificateNumber}</span>
                            <span className="text-emerald-600 font-semibold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              Institutional Digital Seal Applied
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right 1 Col: Request New Certificate Card */}
            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-blue-600" />
                  <span>Request Official Certificate</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Approved electronically by Chief Warden & Accounts Division.
                </p>
              </div>

              {requestSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Certificate request submitted! Chief Warden notified.</span>
                </div>
              )}

              <form onSubmit={handleRequestCertificate} className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Certificate Type:</label>
                  <select
                    value={certType}
                    onChange={(e) => setCertType(e.target.value as CertificateType)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 outline-hidden font-medium"
                  >
                    <option value="bonafide">Bonafide Hostel Residence Certificate</option>
                    <option value="residency_proof">Proof of Residence / Address Proof</option>
                    <option value="fee_paid">Annual Hostel & Mess Fee Paid Certificate</option>
                    <option value="no_dues">Institutional No-Dues Clearance Certificate</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Purpose / Submission Authority:</label>
                  <input
                    type="text"
                    placeholder="e.g. Karnataka SSP Scholarship, Passport verification, Bank loan"
                    value={certPurpose}
                    onChange={(e) => setCertPurpose(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 outline-hidden"
                    required
                  />
                </div>

                <div className="p-3 rounded-lg bg-blue-50/60 border border-blue-100 text-[11px] text-blue-900 space-y-1">
                  <p className="font-semibold">Institutional SLA Notice:</p>
                  <p className="text-blue-700">
                    Standard e-verification takes 1-4 business hours. Digital copies are certified under SKET statutory rules.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg shadow-2xs transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Submitting...' : 'Submit Certificate Request'}</span>
                </button>
              </form>
            </div>

          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: TRANSPARENT FEE STRUCTURE VIEW                                 */}
      {/* ===================================================================== */}
      {activeTab === 'fee_structure' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Official Institutional Fee Matrix (AY 2026-2027)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Approved by Sri Krishnadevaraya Educational Trust Governing Council.
              </p>
            </div>
            <button
              onClick={() => window.print()}
              className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-xl flex items-center gap-1.5 border border-slate-200 self-start sm:self-auto cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Official Fee Circular (PDF)</span>
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl shadow-2xs">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Room Category</th>
                  <th className="py-3 px-4">Room Rent & Maint</th>
                  <th className="py-3 px-4">Mess Charges (2 Sem)</th>
                  <th className="py-3 px-4">Amenities & Wi-Fi</th>
                  <th className="py-3 px-4">Caution Deposit (Refundable)</th>
                  <th className="py-3 px-4 text-right">Total Annual Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                {feeStructure.map((row, idx) => {
                  const title = row.occupancyType || row.roomType || 'Standard Room';
                  const rent = row.roomRentAnnual || row.roomRent || 0;
                  const mess = row.messChargesAnnual || row.messCharges || 0;
                  const amenities = row.amenitiesMaintenanceAnnual || row.amenitiesFee || 0;
                  const caution = row.refundableCautionDeposit || row.cautionDeposit || 0;
                  const total = row.totalAnnualFee || row.totalFee || (rent + mess + amenities + caution);

                  return (
                    <tr key={idx} className="hover:bg-slate-50/60">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {title}
                        {title.includes('2-Sharing') && (
                          <span className="ml-2 text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded font-bold">
                            Current Room Type
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono">₹{rent.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-4 font-mono">₹{mess.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-4 font-mono">₹{amenities.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-4 font-mono">₹{caution.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-blue-700 text-sm">
                        ₹{total.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Payment Account Details Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <span className="font-bold text-slate-900 block text-xs">
                Designated Institutional Bank Account:
              </span>
              <div className="grid grid-cols-2 gap-2 text-slate-600 text-[11px]">
                <div>Beneficiary: <strong>Sir MVIT Hostel Accounts</strong></div>
                <div>Bank: <strong>Axis Bank Ltd</strong></div>
                <div>Account No: <strong className="font-mono">926010048192041</strong></div>
                <div>IFSC Code: <strong className="font-mono">UTIB0001429</strong></div>
                <div>Branch: <strong>Yelahanka, Bengaluru</strong></div>
                <div>UPI VPA: <strong className="font-mono">sirmvithostel@axisbank</strong></div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-blue-100 bg-blue-50/40 space-y-2">
              <span className="font-bold text-blue-950 block text-xs">
                Installment Schedule & Policy:
              </span>
              <ul className="list-disc list-inside text-[11px] text-blue-900 space-y-1">
                <li>Installment 1 (60%): Due at the time of academic registration (August).</li>
                <li>Installment 2 (40%): Due before commencement of Even Semester (January).</li>
                <li>Caution deposit is 100% refundable after clearance of library & hostel no-dues.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: GOVERNMENT PORTAL ASSISTANCE PACK (NSP / SSP KARNATAKA)        */}
      {/* ===================================================================== */}
      {activeTab === 'govt_portal' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>State & National Scholarship Portal (NSP / SSP) Assistant</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Pre-formatted, verified institutional parameters ready for direct copy-paste into NSP, SSP Karnataka, and PM-USP scholarship forms.
              </p>
            </div>

            <button
              onClick={() => {
                setDownloadToast(`✓ Scholarship Pack Generated! Official pre-formatted documents bundle downloaded for ${currentUser.name} (${currentUser.loginId}).`);
                setTimeout(() => setDownloadToast(null), 5000);
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 shadow-2xs self-start sm:self-auto cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Govt Scholarship Bundle (ZIP / PDF)</span>
            </button>
          </div>

          {/* Download Toast */}
          {downloadToast && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center justify-between animate-in fade-in slide-in-from-top-1">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-medium">{downloadToast}</span>
              </div>
              <button onClick={() => setDownloadToast(null)} className="text-emerald-700 hover:text-emerald-950 font-bold ml-2">✕</button>
            </div>
          )}

          {/* Quick-Copy Fields Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            
            {/* Field 1: AISHE Code */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase block">College AISHE Code</span>
                <span className="font-mono font-bold text-slate-900 text-sm">C-1342</span>
                <span className="text-[10px] text-slate-500 block">Sir MVIT (VTU Belagavi)</span>
              </div>
              <button
                onClick={() => handleCopy('aishe', 'C-1342')}
                className="p-2 hover:bg-white rounded-lg text-slate-600 hover:text-blue-600 border border-transparent hover:border-slate-200 transition-all cursor-pointer"
                title="Copy AISHE Code"
              >
                {copiedKey === 'aishe' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            {/* Field 2: Hostel Registration Number */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase block">Hostel Registration No.</span>
                <span className="font-mono font-bold text-slate-900 text-sm">HSTL-BLR-1986-MVIT-084</span>
                <span className="text-[10px] text-slate-500 block">Govt of Karnataka Recognized</span>
              </div>
              <button
                onClick={() => handleCopy('regno', 'HSTL-BLR-1986-MVIT-084')}
                className="p-2 hover:bg-white rounded-lg text-slate-600 hover:text-blue-600 border border-transparent hover:border-slate-200 transition-all cursor-pointer"
                title="Copy Registration Number"
              >
                {copiedKey === 'regno' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            {/* Field 3: Chief Warden Contact */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase block">Chief Warden (Auth Officer)</span>
                <span className="font-bold text-slate-900 text-xs">Dr. Vikram Malhotra</span>
                <span className="text-[10px] text-slate-500 font-mono block">+91 98450 12345</span>
              </div>
              <button
                onClick={() => handleCopy('warden', 'Dr. Vikram Malhotra, Chief Warden, Sir MVIT (+91 98450 12345)')}
                className="p-2 hover:bg-white rounded-lg text-slate-600 hover:text-blue-600 border border-transparent hover:border-slate-200 transition-all cursor-pointer"
                title="Copy Warden Details"
              >
                {copiedKey === 'warden' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            {/* Field 4: Hostel Stay Period */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase block">Hostel Stay Period</span>
                <span className="font-bold text-slate-900 text-xs">01-Aug-2026 to 30-Jun-2027</span>
                <span className="text-[10px] text-slate-500 block">Academic Year 2026-2027</span>
              </div>
              <button
                onClick={() => handleCopy('stay', '01-Aug-2026 to 30-Jun-2027')}
                className="p-2 hover:bg-white rounded-lg text-slate-600 hover:text-blue-600 border border-transparent hover:border-slate-200 transition-all cursor-pointer"
                title="Copy Stay Period"
              >
                {copiedKey === 'stay' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            {/* Field 5: Annual Hostel Room Rent for SSP */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase block">Annual Room Rent (Non-Mess)</span>
                <span className="font-mono font-bold text-slate-900 text-sm">₹35,000</span>
                <span className="text-[10px] text-slate-500 block">For SSP Hostel Fee Claim</span>
              </div>
              <button
                onClick={() => handleCopy('rent', '35000')}
                className="p-2 hover:bg-white rounded-lg text-slate-600 hover:text-blue-600 border border-transparent hover:border-slate-200 transition-all cursor-pointer"
                title="Copy Room Rent"
              >
                {copiedKey === 'rent' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            {/* Field 6: Annual Mess Subscription for SSP */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase block">Annual Mess Charges</span>
                <span className="font-mono font-bold text-slate-900 text-sm">₹38,500</span>
                <span className="text-[10px] text-slate-500 block">For Food Maintenance Allowance</span>
              </div>
              <button
                onClick={() => handleCopy('mess', '38500')}
                className="p-2 hover:bg-white rounded-lg text-slate-600 hover:text-blue-600 border border-transparent hover:border-slate-200 transition-all cursor-pointer"
                title="Copy Mess Charges"
              >
                {copiedKey === 'mess' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

          </div>

          {/* Guided Checklist for NSP / SSP Submission */}
          <div className="p-5 rounded-xl border border-slate-200 bg-white space-y-3 text-xs">
            <h4 className="font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Step-by-Step Government Portal Submission Guide</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-slate-600">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                <span className="font-bold text-slate-900 block mb-1">Step 1: Fill Portal Fields</span>
                <p className="text-[11px] leading-relaxed">
                  Log in to <em>ssp.postmatric.karnataka.gov.in</em> or <em>scholarships.gov.in</em> and paste the AISHE Code (C-1342) and Hostel Registration number above.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                <span className="font-bold text-slate-900 block mb-1">Step 2: Upload Fee Breakdown</span>
                <p className="text-[11px] leading-relaxed">
                  Upload the official Branded Fee Receipt and Bonafide Residence Certificate generated under the Certificates tab.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                <span className="font-bold text-slate-900 block mb-1">Step 3: Institutional Approval</span>
                <p className="text-[11px] leading-relaxed">
                  Once submitted, the Sir MVIT nodal officer verifies your student ID on the state portal within 48 hours for direct bank DBT credit.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: OFFICIAL CERTIFICATE VIEWER / PRINTER (WHEN APPROVED)           */}
      {/* ===================================================================== */}
      {viewingCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
            
            {/* Control Bar */}
            <div className="flex items-center justify-between px-6 py-3 bg-slate-900 text-white print:hidden">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Official Institutional Certificate • Sir MVIT
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Certificate</span>
                </button>
                <button
                  onClick={() => setViewingCert(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors ml-2 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Certificate Body */}
            <div className="p-8 text-center text-slate-800 space-y-6 print:p-4">
              
              {/* Header */}
              <div className="border-b-2 border-slate-900 pb-4">
                <img 
                  src="/sirmvit_emblem.png" 
                  alt="Sir MVIT Emblem" 
                  className="w-16 h-16 object-contain mx-auto mb-2"
                />
                <p className="text-[10px] font-bold tracking-widest text-slate-600 uppercase">
                  Sri Krishnadevaraya Educational Trust (Estd. 1986)
                </p>
                <h1 className="text-lg font-black text-slate-900 uppercase tracking-tight">
                  Sir M. Visvesvaraya Institute of Technology
                </h1>
                <p className="text-[10px] text-slate-500">
                  Krishnadevarayanagar, Hunasamaranahalli, Bengaluru - 562157 • VTU Affiliated
                </p>
              </div>

              {/* Title */}
              <div>
                <span className="text-xs font-mono font-bold text-slate-500 block mb-1">
                  REF NO: {viewingCert.certificateNumber || 'SIRMVIT/HSTL/CERT/2026/0491'}
                </span>
                <h2 className="text-base sm:text-lg font-black uppercase tracking-wider text-slate-900 border-b border-t border-slate-200 py-1.5 inline-block">
                  {getCertTitle(viewingCert.certificateType || viewingCert.type)}
                </h2>
              </div>

              {/* Certifying Prose */}
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed text-justify px-4">
                This is to certify that <strong className="text-slate-900">{viewingCert.studentName}</strong>, bearing University Seat Number (USN) <strong className="font-mono text-slate-900">{viewingCert.usn || viewingCert.studentUsn}</strong>, is a bonafide residential student of Sir M. Visvesvaraya Institute of Technology Hostels for the Academic Year <strong>2026–2027</strong>. The student is currently allotted and residing in <strong>Room {viewingCert.roomNumber || '101'}</strong> of <strong>{viewingCert.block || 'Block A'}</strong>.
              </p>

              <p className="text-xs text-slate-600 leading-relaxed text-justify px-4">
                This certificate is officially issued upon the student&apos;s request for the specific purpose of: <em>&ldquo;{viewingCert.purpose}&rdquo;</em>.
              </p>

              {/* Signatures & Seal */}
              <div className="pt-8 border-t border-slate-200 flex items-end justify-between px-4 text-left">
                <div>
                  <div className="w-16 h-16 rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center text-[9px] font-bold text-slate-400 uppercase text-center leading-tight">
                    Official<br />Hostel<br />Seal
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 block mt-1">Date: {new Date().toLocaleDateString('en-IN')}</span>
                </div>

                <div className="text-right">
                  <span className="font-serif italic text-base font-bold text-blue-900 select-none block">
                    Vikram Malhotra
                  </span>
                  <div className="w-32 border-b border-slate-400 my-1 ml-auto"></div>
                  <p className="text-xs font-bold text-slate-900">Dr. Vikram Malhotra</p>
                  <p className="text-[10px] text-slate-500">Chief Warden & Superintendent</p>
                  <span className="text-[9px] text-emerald-600 font-semibold block mt-0.5">
                    ✓ Digitally Signed & Authenticated
                  </span>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
