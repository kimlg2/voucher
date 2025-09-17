import type { Customer, KakaoSession } from '../types';

export interface KakaoSendResult {
  success: boolean;
  messageId: string;
  timestamp: string;
  error?: string;
}

// Simulate network delay
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

// Fake Kakao API Service
export const kakaoService = {
  async login(apiKey: string, channelId: string): Promise<{ success: boolean; channelName: string; error?: string }> {
    await delay(1500);
    if (!apiKey || !channelId) {
      return { success: false, channelName: '', error: 'API Key와 채널 ID를 모두 입력해주세요.' };
    }
    if (apiKey.toLowerCase() === 'fail') {
      return { success: false, channelName: '', error: '유효하지 않은 API Key 입니다.' };
    }
    return { success: true, channelName: 'My Beauty Salon' };
  },

  async sendMessage(customer: Customer, message: string, session: KakaoSession): Promise<KakaoSendResult> {
    await delay(500 + Math.random() * 500); // 0.5-1s delay

    if (!session.isLoggedIn) {
      return { success: false, messageId: '', timestamp: '', error: 'Not logged in' };
    }
    
    // Simulate a failure case for a specific customer
    if (customer.phone.endsWith('3333')) {
        return { 
            success: false, 
            messageId: '', 
            timestamp: new Date().toISOString(),
            error: '번호 오류: 카카오톡 채널에 가입되지 않은 번호입니다.' 
        };
    }

    return {
      success: true,
      messageId: `msg_kko_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
      timestamp: new Date().toISOString(),
    };
  },
  
  async bulkSendMessage(
    customers: Customer[],
    messageTemplate: { title: string; content: string },
    session: KakaoSession,
    onProgress: (progress: { sent: number; failed: number; total: number }) => void
  ): Promise<{ successCount: number; failedCount: number }> {
     if (!session.isLoggedIn) {
      throw new Error("Not logged in");
    }

    let sent = 0;
    let failed = 0;
    const total = customers.length;

    for (const customer of customers) {
      // The message content doesn't matter for the simulation, just the act of sending
      const result = await this.sendMessage(customer, "bulk message", session);
      if (result.success) {
        sent++;
      } else {
        failed++;
      }
      onProgress({ sent, failed, total });
    }

    return { successCount: sent, failedCount: failed };
  }
};
