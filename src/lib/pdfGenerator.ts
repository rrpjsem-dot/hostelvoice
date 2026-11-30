export interface ApplicationSlipData {
  applicationId: string;
  studentName: string;
  usn: string;
  roomPreference: string;
  submissionDate: string;
  feeStatus: string;
  feeAmount: number;
  transactionRef?: string;
  paymentMethod?: string;
  course?: string;
  guardianName?: string;
  guardianPhone?: string;
  hostelName?: string;
  officialEmail?: string;
  officialWhatsapp?: string;
}

/**
 * Sanitize text for single-byte WinAnsi / ASCII PDF text stream.
 */
function pdfSafeText(val: unknown): string {
  const raw = String(val ?? '')
    .replace(/₹/g, 'INR ')
    .replace(/•/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ');
  return raw
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .trim();
}

/**
 * Generate a 100% self-contained valid PDF 1.4 binary document for Student Hostel Application Slip.
 * Zero external network calls or tainted canvas CORS errors. Works across web and mobile browsers.
 */
export function buildApplicationSlipPdfBytes(input: ApplicationSlipData): Uint8Array {
  const safeData: ApplicationSlipData = {
    applicationId: pdfSafeText(input.applicationId || 'APP-2026-0001'),
    studentName: pdfSafeText(input.studentName || 'Student Resident'),
    usn: pdfSafeText(input.usn || 'N/A'),
    roomPreference: pdfSafeText(input.roomPreference || 'Room 101 (Block-A)'),
    submissionDate: pdfSafeText(input.submissionDate || new Date().toISOString().slice(0, 10)),
    feeStatus: pdfSafeText(input.feeStatus || 'Pending Verification'),
    feeAmount: Number.isFinite(input.feeAmount) ? input.feeAmount : 0,
    transactionRef: pdfSafeText(input.transactionRef || 'PENDING-REF'),
    paymentMethod: pdfSafeText(input.paymentMethod || 'Online'),
    course: pdfSafeText(input.course || 'Engineering Degree'),
    guardianName: pdfSafeText(input.guardianName || 'Parent / Local Guardian'),
    guardianPhone: pdfSafeText(input.guardianPhone || 'On Record'),
    hostelName: pdfSafeText(input.hostelName || 'Sir M. Visvesvaraya Institute of Technology Hostel'),
    officialEmail: pdfSafeText(input.officialEmail || 'warden@sirmvit.edu'),
    officialWhatsapp: pdfSafeText(input.officialWhatsapp || '+91 98555 66778')
  };

  // Build PDF drawing instructions on A4 (595 x 842 pts)
  const ops: string[] = [];

  // Top Header Navy Banner
  ops.push('0.07 0.14 0.30 rg');
  ops.push('36 720 523 86 re f');

  // Header Title
  const hostelTitle = (safeData.hostelName || 'Hostel Residence').slice(0, 56);
  ops.push('BT /F2 15 Tf 1 1 1 rg 52 778 Td (' + hostelTitle + ') Tj ET');
  ops.push('BT /F1 10 Tf 0.80 0.88 1 rg 52 758 Td (OFFICIAL HOSTEL ADMISSION APPLICATION SLIP) Tj ET');
  ops.push('BT /F2 10 Tf 0.45 0.90 0.65 rg 52 738 Td (Application ID: ' + safeData.applicationId + ') Tj ET');

  // Outer Border Box
  ops.push('0.82 0.85 0.90 RG 1 w');
  ops.push('36 160 523 550 re S');

  // Highlight Status Strip
  ops.push('0.94 0.96 1 rg');
  ops.push('48 665 499 34 re f');
  ops.push('BT /F2 11 Tf 0.08 0.25 0.55 rg 60 678 Td (APPLICATION STATUS: ' + safeData.feeStatus.toUpperCase() + ') Tj ET');

  // Helper row drawer
  const drawField = (x: number, y: number, label: string, value: string) => {
    ops.push(`BT /F1 9 Tf 0.42 0.46 0.52 rg ${x} ${y + 14} Td (${pdfSafeText(label).toUpperCase()}) Tj ET`);
    ops.push(`BT /F2 11 Tf 0.08 0.10 0.15 rg ${x} ${y} Td (${pdfSafeText(value).slice(0, 44)}) Tj ET`);
  };

  // Details Grid (Left & Right Columns)
  drawField(54, 620, 'Student Full Name', safeData.studentName);
  drawField(310, 620, 'USN / Registration ID', safeData.usn);

  ops.push('0.90 0.92 0.95 RG 0.5 w 48 602 m 547 602 l S');

  drawField(54, 565, 'Application ID', safeData.applicationId);
  drawField(310, 565, 'Submission Date', safeData.submissionDate);

  ops.push('0.90 0.92 0.95 RG 0.5 w 48 547 m 547 547 l S');

  drawField(54, 510, 'Room & Bed Preference', safeData.roomPreference);
  drawField(310, 510, 'Course / Academic Program', safeData.course || 'Engineering');

  ops.push('0.90 0.92 0.95 RG 0.5 w 48 492 m 547 492 l S');

  drawField(54, 455, 'Fee Status', safeData.feeStatus);
  drawField(310, 455, 'Fee Amount (INR)', `INR ${safeData.feeAmount.toLocaleString('en-IN')}`);

  ops.push('0.90 0.92 0.95 RG 0.5 w 48 437 m 547 437 l S');

  drawField(54, 400, 'Payment Channel', safeData.paymentMethod || 'Online');
  drawField(310, 400, 'Transaction Reference', safeData.transactionRef || 'N/A');

  ops.push('0.90 0.92 0.95 RG 0.5 w 48 382 m 547 382 l S');

  drawField(54, 345, 'Guardian Name', safeData.guardianName || 'Registered Guardian');
  drawField(310, 345, 'Guardian Contact', safeData.guardianPhone || 'On Record');

  // Official Verification Box
  ops.push('0.96 0.98 0.97 rg');
  ops.push('48 220 499 95 re f');
  ops.push('0.75 0.88 0.80 RG 1 w');
  ops.push('48 220 499 95 re S');

  ops.push('BT /F2 10 Tf 0.05 0.42 0.25 rg 62 292 Td (INSTITUTIONAL VERIFICATION & REPORTING INSTRUCTIONS) Tj ET');
  ops.push('BT /F1 9 Tf 0.20 0.24 0.30 rg 62 272 Td (1. Present this Application Slip with original Aadhaar / College ID at Hostel Office.) Tj ET');
  ops.push('BT /F1 9 Tf 0.20 0.24 0.30 rg 62 256 Td (2. Room & bed allotment is subject to Fee Incharge audit and Warden endorsement.) Tj ET');
  ops.push(`BT /F1 9 Tf 0.20 0.24 0.30 rg 62 240 Td (3. Official Contact: ${safeData.officialEmail} | WhatsApp: ${safeData.officialWhatsapp}) Tj ET`);

  // Footer Signature
  ops.push('BT /F1 9 Tf 0.40 0.44 0.50 rg 54 185 Td (Generated electronically by HostelVoice Institutional Portal) Tj ET');
  ops.push('BT /F2 9 Tf 0.08 0.10 0.15 rg 370 185 Td (Office of the Chief Warden - Verified) Tj ET');

  const contentStream = ops.join('\n');
  const encoder = new TextEncoder();

  // Assemble PDF Objects with exact byte offsets
  const parts: string[] = [];
  const offsets: number[] = [0]; // Object 0 is free head
  let currentOffset = 0;

  const pushStr = (s: string) => {
    parts.push(s);
    currentOffset += encoder.encode(s).length;
  };

  pushStr('%PDF-1.4\n');

  const addObj = (id: number, body: string) => {
    offsets[id] = currentOffset;
    pushStr(`${id} 0 obj\n${body}\nendobj\n`);
  };

  addObj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  addObj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  addObj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>');
  addObj(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  addObj(5, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
  addObj(6, `<< /Length ${encoder.encode(contentStream).length} >>\nstream\n${contentStream}\nendstream`);

  const xrefOffset = currentOffset;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  return encoder.encode(parts.join(''));
}

/**
 * Reliably download generated PDF bytes on both desktop and mobile browsers without broken blob timing.
 */
export function downloadApplicationSlipPdf(data: ApplicationSlipData): { success: boolean; filename: string } {
  const bytes = buildApplicationSlipPdfBytes(data);
  const safeUsn = (data.usn || 'STUDENT').replace(/[^a-zA-Z0-9_-]/g, '_');
  const safeApp = (data.applicationId || 'SLIP').replace(/[^a-zA-Z0-9_-]/g, '_');
  const filename = `Application_Slip_${safeUsn}_${safeApp}.pdf`;

  if (typeof window === 'undefined') {
    return { success: false, filename };
  }

  const bufferCopy = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(bufferCopy).set(bytes);
  const blob = new Blob([bufferCopy], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();

  // Delay revoking the object URL so mobile Chrome / Safari download managers don't abort early
  setTimeout(() => {
    try {
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch {
      // ignore cleanup errors
    }
  }, 15000);

  return { success: true, filename };
}
