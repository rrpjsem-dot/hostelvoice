/**
 * Shared Hostel Payment Configuration & Redirect Helpers
 * Centralizes Hostel Merchant UPI ID, Hostel Bank Account Details,
 * UPI app deep-link generation, and official Net Banking portal URLs.
 */

export interface NetBankingBank {
  id: string;
  code: string;
  name: string;
  shortName: string;
  url: string;
}

export const HOSTEL_PAYMENT_DETAILS = {
  upiId: 'sirmvithostel@sbi',
  merchantName: 'SirMVITHostelTrust',
  beneficiaryName: 'Sir MVIT Hostel Trust',
  bankName: 'State Bank of India (SBI)',
  branch: 'Krishnadevarayanagar, Bengaluru',
  accountNumber: '98421004558291',
  ifscCode: 'SBIN0040214',
} as const;

export const NET_BANKING_BANKS: NetBankingBank[] = [
  {
    id: 'sbi',
    code: 'SBI',
    name: 'State Bank of India',
    shortName: 'SBI',
    url: 'https://retail.onlinesbi.sbi/retail/login.htm',
  },
  {
    id: 'hdfc',
    code: 'HDFC',
    name: 'HDFC Bank Ltd',
    shortName: 'HDFC',
    url: 'https://netbanking.hdfcbank.com/netbanking/',
  },
  {
    id: 'icici',
    code: 'ICICI',
    name: 'ICICI Bank',
    shortName: 'ICICI',
    url: 'https://www.icicibank.com/Personal-Banking/insta-banking/internet-banking/index.page',
  },
  {
    id: 'axis',
    code: 'AXIS',
    name: 'Axis Bank',
    shortName: 'Axis',
    url: 'https://omni.axisbank.co.in/axisretailbanking/',
  },
  {
    id: 'canara',
    code: 'CANARA',
    name: 'Canara Bank',
    shortName: 'Canara',
    url: 'https://online.canarabank.in/',
  },
  {
    id: 'union',
    code: 'UNION',
    name: 'Union Bank of India',
    shortName: 'Union',
    url: 'https://www.unionbankonline.co.in/',
  },
  {
    id: 'pnb',
    code: 'PNB',
    name: 'Punjab National Bank',
    shortName: 'PNB',
    url: 'https://netbanking.netpnb.com/',
  },
  {
    id: 'bob',
    code: 'BOB',
    name: 'Bank of Baroda',
    shortName: 'BOB',
    url: 'https://bobibanking.com/',
  },
];

export type UpiAppKey = 'upi' | 'gpay' | 'phonepe' | 'paytm' | 'bhim';

export const UPI_APPS: Array<{ key: UpiAppKey; label: string }> = [
  { key: 'gpay', label: 'Google Pay' },
  { key: 'phonepe', label: 'PhonePe' },
  { key: 'paytm', label: 'Paytm' },
  { key: 'bhim', label: 'BHIM UPI' },
];

export function buildUpiDeepLink(
  amount: number,
  note: string,
  appKey: UpiAppKey = 'upi'
): string {
  const safeAmount = Math.max(1, Number(amount) || 1).toFixed(2);
  const query = `pa=${encodeURIComponent(HOSTEL_PAYMENT_DETAILS.upiId)}&pn=${encodeURIComponent(
    HOSTEL_PAYMENT_DETAILS.merchantName
  )}&am=${safeAmount}&cu=INR&tn=${encodeURIComponent(note)}`;

  switch (appKey) {
    case 'gpay':
      return `tez://upi/pay?${query}`;
    case 'phonepe':
      return `phonepe://pay?${query}`;
    case 'paytm':
      return `paytmmp://pay?${query}`;
    case 'bhim':
    case 'upi':
    default:
      return `upi://pay?${query}`;
  }
}

export function launchUpiAppRedirect(
  amount: number,
  note: string,
  appKey: UpiAppKey = 'upi'
): string {
  const uri = buildUpiDeepLink(amount, note, appKey);
  if (typeof window !== 'undefined') {
    const a = document.createElement('a');
    a.href = uri;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
  return uri;
}

export function redirectToBankNetBanking(bank: NetBankingBank): void {
  if (typeof window !== 'undefined' && bank.url) {
    window.open(bank.url, '_blank', 'noopener,noreferrer');
  }
}
