import React, { useState } from 'react';
import Card from './Card';
import Icon from './Icon';
import type { KakaoSession } from '../types';

interface SettingsProps {
  session: KakaoSession;
  onLogin: (apiKey: string, channelId: string) => Promise<{ success: boolean; error?: string }>;
  onLogout: () => void;
}

const Settings: React.FC<SettingsProps> = ({ session, onLogin, onLogout }) => {
  const [apiKey, setApiKey] = useState('');
  const [channelId, setChannelId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    const result = await onLogin(apiKey, channelId);
    if (!result.success) {
      setError(result.error || '로그인에 실패했습니다.');
    } else {
      setApiKey('');
      setChannelId('');
    }
    setIsLoading(false);
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-800 mb-6">설정</h2>
      
      <Card title="카카오톡 연동 설정" icon={<Icon name="settings" className="w-6 h-6"/>}>
        {!session.isLoggedIn ? (
            <div className="p-6">
                <div className="text-center mb-6">
                    <div className="mx-auto w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center mb-4">
                        <svg className="w-10 h-10 text-gray-800" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12.892.232a1.055 1.055 0 0 0-.5.232l-1.336.935-1.002.7-.43.3c-2.455 1.72-4.223 3.99-5.22 6.63-.44 1.163-.66 2.39-.66 3.65 0 2.5.83 4.67 2.45 6.43a8.91 8.91 0 0 0 6.3 2.92c.3 0 .6-.02.85-.05.3-.04.5-.06.75-.12 1.3-.2 2.5-.6 3.6-1.25 1.1-.6 2.1-1.3 3-2.2.4-.4.7-.8 1-1.2.1-.1.2-.2.3-.3l.3-.4c.3-.4.6-.8.8-1.2.2-.4.4-.8.5-1.2.1-.4.2-.8.2-1.2 0-.2 0-.4.05-.6v-.15c0-.2 0-.4 0-.6 0-2.4-1-4.6-2.6-6.3-1.4-1.5-3.2-2.7-5.2-3.4-.6-.2-1.2-.4-1.8-.6-.6-.1-1.1-.2-1.7-.2h-.1zM9.5 12.3c-.6 0-1.2-.5-1.2-1.1 0-.6.5-1.1 1.2-1.1s1.2.5 1.2 1.1c0 .6-.5 1.1-1.2 1.1zm5 0c-.6 0-1.2-.5-1.2-1.1 0-.6.5-1.1 1.2-1.1s1.2.5 1.2 1.1c0 .6-.5 1.1-1.2 1.1z"></path>
                        </svg>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">카카오 채널 연동</h3>
                    <p className="text-gray-600">
                        발급받은 API Key와 채널 ID를 입력하여 실시간 알림톡 발송 기능을 활성화하세요.
                    </p>
                </div>
                <form onSubmit={handleLogin} className="max-w-md mx-auto space-y-4">
                    <div>
                        <label htmlFor="api-key" className="block text-sm font-medium text-gray-700">API Key</label>
                        <input 
                            type="text" 
                            id="api-key"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-brand-primary focus:border-brand-primary"
                            placeholder="kko_api_xxxxxxxxxxxxxxxx"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="channel-id" className="block text-sm font-medium text-gray-700">채널 ID</label>
                        <input 
                            type="text" 
                            id="channel-id"
                            value={channelId}
                            onChange={(e) => setChannelId(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-brand-primary focus:border-brand-primary"
                            placeholder="@my_channel_name"
                            required
                        />
                    </div>
                    {error && <p className="text-sm text-red-600">{error}</p>}
                    <button 
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-800 font-bold py-3 px-4 rounded-lg inline-flex items-center justify-center transition-colors disabled:bg-gray-300"
                    >
                        {isLoading ? (
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : null}
                        {isLoading ? '연동 중...' : '연동하기'}
                    </button>
                </form>
            </div>
        ) : (
             <div className="p-4">
                <div className="flex items-center justify-between p-4 border rounded-lg bg-green-50 shadow-sm mb-4">
                    <div>
                        <h4 className="font-semibold text-lg text-green-800 flex items-center">
                            <Icon name="check" className="w-5 h-5 mr-2" />
                            연동 활성화 완료
                        </h4>
                        <p className="text-sm text-green-700 mt-1">
                           연동된 채널: <span className="font-bold">{session.channelName}</span> (ID: {session.channelId})
                        </p>
                    </div>
                     <button 
                        onClick={onLogout}
                        className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
                    >
                        로그아웃
                    </button>
                </div>
            </div>
        )}

         <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
            <h5 className="font-semibold mb-2 text-gray-700">연동 기능 안내</h5>
            <p className="text-sm text-gray-600 mb-4">
                카카오 채널 연동이 활성화되면 아래 기능들이 모두 준비 상태가 됩니다.
            </p>
            <ul className="list-disc list-inside text-sm text-gray-700 space-y-2">
                <li><span className="font-semibold text-brand-primary">즉시 발송:</span> 고객 상세 화면의 [알림톡 발송] 기능이 실제 카카오톡 메시지를 보냅니다.</li>
                <li><span className="font-semibold text-brand-primary">발송 기록:</span> 모든 발송 내역(성공/실패)은 고객의 최근 기록에 자동으로 저장됩니다.</li>
                <li><span className="font-semibold text-brand-primary">에러 처리:</span> 발송 실패 시, 시스템은 자동으로 원인을 기록합니다. (시뮬레이션)</li>
                <li><span className="font-semibold text-brand-primary">대량 발송:</span> 고객 목록의 [대량 발송] 기능이 활성화됩니다.</li>
            </ul>
         </div>
      </Card>
    </div>
  );
};

export default Settings;
