import type { Customer } from '../types';
import { VoucherStatus } from '../types';

export const customers: Customer[] = [
  {
    customerId: "cust_001",
    name: "김민수",
    phone: "010-1234-5678",
    email: "minsu.kim@example.com",
    joinDate: "2024-01-15",
    lastVisit: "오늘",
    totalVisits: 12,
    vouchers: [
      {
        type: "헤어컷",
        totalCount: 10,
        usedCount: 3,
        purchaseDate: "2024-09-01",
        expiryDate: "2025-03-01",
        status: VoucherStatus.ACTIVE,
        price: 300000
      },
      {
        type: "헤드스파",
        totalCount: 5,
        usedCount: 2,
        purchaseDate: "2024-08-15",
        expiryDate: "2025-02-15",
        status: VoucherStatus.ACTIVE,
        price: 250000
      }
    ],
    points: {
      totalEarned: 50000,
      totalUsed: 15000,
      currentBalance: 35000,
      lastUpdate: "2024-10-26"
    },
    notifications: {
      kakaoEnabled: true,
      smsEnabled: false,
      emailEnabled: false,
      marketingConsent: true
    },
    messageHistory: [
        { date: "오늘", time: "14:30", message: "방문완료 알림 발송", status: 'success' },
        { date: "2024-09-10", time: "11:00", message: "회수권 부족 안내 발송", status: 'success' },
        { date: "2024-09-01", time: "18:20", message: "적립금 사용 안내 발송", status: 'success' },
    ]
  },
  {
    customerId: "cust_002",
    name: "이영희",
    phone: "010-8765-4321",
    email: "younghee.lee@example.com",
    joinDate: "2023-11-20",
    lastVisit: "2024-10-25",
    totalVisits: 25,
    vouchers: [
      {
        type: "네일아트",
        totalCount: 10,
        usedCount: 10,
        purchaseDate: "2024-05-01",
        expiryDate: "2024-11-01",
        status: VoucherStatus.COMPLETED,
        price: 500000
      },
      {
        type: "속눈썹 연장",
        totalCount: 3,
        usedCount: 1,
        purchaseDate: "2024-10-01",
        expiryDate: "2025-01-01",
        status: VoucherStatus.ACTIVE,
        price: 150000
      }
    ],
    points: {
      totalEarned: 120000,
      totalUsed: 80000,
      currentBalance: 40000,
      lastUpdate: "2024-10-25"
    },
    notifications: {
      kakaoEnabled: true,
      smsEnabled: true,
      emailEnabled: false,
      marketingConsent: true
    },
    messageHistory: [
        { date: "2024-10-25", time: "16:45", message: "방문완료 알림 발송", status: 'success' },
        { date: "2024-10-01", time: "12:15", message: "회수권 구매 감사 메시지", status: 'success' },
    ]
  },
  {
    customerId: "cust_003",
    name: "박철수",
    phone: "010-5555-9999",
    email: "cheolsu.park@example.com",
    joinDate: "2024-03-10",
    lastVisit: "2024-10-20",
    totalVisits: 8,
    vouchers: [
       {
        type: "PT 1:1",
        totalCount: 20,
        usedCount: 18,
        purchaseDate: "2024-07-01",
        expiryDate: "2024-11-30",
        status: VoucherStatus.ACTIVE,
        price: 1000000
      }
    ],
    points: {
      totalEarned: 15000,
      totalUsed: 5000,
      currentBalance: 10000,
      lastUpdate: "2024-10-20"
    },
    notifications: {
      kakaoEnabled: true,
      smsEnabled: false,
      emailEnabled: true,
      marketingConsent: false
    },
    messageHistory: [
      { date: "2024-10-20", time: "19:00", message: "방문완료 알림 발송", status: 'success' },
      { date: "2024-10-18", time: "10:00", message: "회수권 부족 안내 발송", status: 'success' },
    ]
  },
   {
    customerId: "cust_004",
    name: "최유리",
    phone: "010-2222-3333",
    email: "yuri.choi@example.com",
    joinDate: "2024-08-01",
    lastVisit: "2024-09-15",
    totalVisits: 3,
    vouchers: [],
    points: {
      totalEarned: 7500,
      totalUsed: 0,
      currentBalance: 7500,
      lastUpdate: "2024-09-15"
    },
    notifications: {
      kakaoEnabled: false,
      smsEnabled: true,
      emailEnabled: true,
      marketingConsent: true
    },
    messageHistory: [
        { date: "2024-09-15", time: "13:00", message: "방문완료 알림 발송", status: 'failed' },
    ]
  }
];