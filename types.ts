export type View = 'dashboard' | 'customers' | 'settings';

export enum VoucherStatus {
  ACTIVE = "active",
  EXPIRED = "expired",
  COMPLETED = "completed",
}

export interface Voucher {
  type: string;
  totalCount: number;
  usedCount: number;
  purchaseDate: string;
  expiryDate: string;
  status: VoucherStatus;
  price: number;
}

export interface Points {
  totalEarned: number;
  totalUsed: number;
  currentBalance: number;
  lastUpdate: string;
}

export interface Notifications {
  kakaoEnabled: boolean;
  smsEnabled: boolean;
  emailEnabled: boolean;
  marketingConsent: boolean;
}

export interface MessageLog {
    date: string;
    time: string;
    message: string;
    status: 'success' | 'failed';
}

export interface Customer {
  customerId: string;
  name: string;
  phone: string;
  email: string;
  joinDate: string;
  lastVisit: string;
  totalVisits: number;
  vouchers: Voucher[];
  points: Points;
  notifications: Notifications;
  messageHistory: MessageLog[];
}

export interface KakaoSession {
  isLoggedIn: boolean;
  apiKey: string | null;
  channelId: string | null;
  channelName: string | null;
}
