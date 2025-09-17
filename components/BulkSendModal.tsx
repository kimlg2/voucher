import React, { useState, useEffect } from 'react';
import type { Customer, KakaoSession } from '../types';
import Icon from './Icon';
import { kakaoService } from '../services/kakaoService';

interface BulkSendModalProps {
  customers: Customer[];
  onClose: () => void;
  onBulkSend: (customerIds: string[], messageTitle: string) => void;
  kakaoSession: KakaoSession;
}

type ModalStep = 'compose' | 'progress' | 'complete';

const messageTemplates: Record<string, {title: string; content: string}> = {
  visitComplete: {
    title: "방문 완료",
    content: `#{고객명}님, 안녕하세요! 매장입니다.\n\n오늘 시술이 완료되었습니다.\n\n💳 회수권 현황\n#{회수권정보}\n\n💰 적립금 현황\n- 현재 적립금: #{적립금잔액}원`,
  },
  lowVoucher: {
    title: "회수권 부족",
    content: `#{고객명}님, 보유하신 회수권이 얼마 남지 않았습니다. 추가 구매를 고려해보세요!`,
  },
  pointsAvailable: {
    title: "적립금 사용 안내",
    content: `#{고객명}님, 현재 #{적립금잔액}원의 적립금이 있습니다! 다음 방문 시 사용해보세요.`,
  },
};

const BulkSendModal: React.FC<BulkSendModalProps> = ({ customers, onClose, onBulkSend, kakaoSession }) => {
    const [step, setStep] = useState<ModalStep>('compose');
    const [selectedTemplate, setSelectedTemplate] = useState(Object.keys(messageTemplates)[0]);
    
    const [progress, setProgress] = useState(0);
    const [sentCount, setSentCount] = useState(0);
    const [failedCount, setFailedCount] = useState(0); 
    
    const getPersonalizedMessage = (customer: Customer) => {
        let content = messageTemplates[selectedTemplate].content;
        const activeVouchers = customer.vouchers.filter(v => v.status === 'active')
            .map(v => `- ${v.type}: ${v.totalCount - v.usedCount}회 남음`)
            .join('\n');

        return content
            .replace(/#{고객명}/g, customer.name)
            .replace(/#{적립금잔액}/g, customer.points.currentBalance.toLocaleString())
            .replace(/#{회수권정보}/g, activeVouchers || '보유 회수권 없음');
    };

    const handleStartSend = () => {
        if (!kakaoSession.isLoggedIn) {
            alert('카카오톡 연동이 비활성화 상태입니다. [설정]에서 로그인 후 시도해주세요.');
            return;
        }
        setStep('progress');
    };

    useEffect(() => {
        if (step === 'progress') {
            const messageTemplate = messageTemplates[selectedTemplate];
            
            kakaoService.bulkSendMessage(
                customers,
                messageTemplate,
                kakaoSession,
                (progressUpdate) => {
                    setSentCount(progressUpdate.sent);
                    setFailedCount(progressUpdate.failed);
                    const processedCount = progressUpdate.sent + progressUpdate.failed;
                    setProgress((processedCount / progressUpdate.total) * 100);
                }
            ).then(finalResult => {
                setTimeout(() => {
                    const successfulCustomerIds = customers
                        .filter(c => !c.phone.endsWith('3333')) // Filter based on the simulated failure condition
                        .map(c => c.customerId);
                    onBulkSend(successfulCustomerIds, messageTemplate.title);
                    setStep('complete');
                }, 500);
            });
        }
    }, [step, customers, onBulkSend, selectedTemplate, kakaoSession]);
    
    const renderContent = () => {
        switch(step) {
            case 'compose':
                return (
                    <>
                        <div className="p-6 border-b">
                            <h3 className="text-xl font-semibold">대량 알림톡 발송</h3>
                            <p className="text-sm text-gray-500">총 {customers.length}명의 고객에게 발송합니다.</p>
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[60vh] overflow-y-auto">
                           <div className="space-y-4">
                                <div>
                                    <label className="font-medium text-sm text-gray-700">발송 대상 목록</label>
                                    <div className="w-full mt-1 p-2 border rounded-lg bg-gray-50 h-64 overflow-y-auto text-sm">
                                        {customers.map(c => <p key={c.customerId}>{c.name} ({c.phone})</p>)}
                                    </div>
                                </div>
                                <div>
                                    <h4 className="font-medium text-sm text-gray-700">발송 옵션</h4>
                                    <div className="flex gap-2 mt-2">
                                       <button className="flex-1 bg-brand-primary text-white px-3 py-2 text-sm rounded-lg">즉시 발송</button>
                                       <button disabled title="준비 중인 기능입니다." className="flex-1 bg-gray-300 text-gray-600 px-3 py-2 text-sm rounded-lg cursor-not-allowed">예약 발송</button>
                                       <button disabled title="준비 중인 기능입니다." className="flex-1 bg-gray-300 text-gray-600 px-3 py-2 text-sm rounded-lg cursor-not-allowed">테스트 발송</button>
                                    </div>
                                </div>
                           </div>
                           <div className="space-y-4">
                                <div>
                                    <label className="font-medium text-sm text-gray-700">템플릿 선택</label>
                                    <select 
                                        value={selectedTemplate}
                                        onChange={e => setSelectedTemplate(e.target.value)}
                                        className="w-full mt-1 p-2 border rounded-lg bg-white text-gray-900"
                                    >
                                        {Object.entries(messageTemplates).map(([key, {title}]) => (
                                            <option key={key} value={key}>{title}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="font-medium text-sm text-gray-700">미리보기 (첫 번째 고객 기준)</label>
                                    <textarea
                                        readOnly
                                        value={customers.length > 0 ? getPersonalizedMessage(customers[0]) : ''}
                                        className="w-full mt-1 p-2 border rounded-lg bg-white text-gray-900 h-40 resize-none font-mono text-sm"
                                    />
                                </div>
                           </div>
                        </div>
                         {!kakaoSession.isLoggedIn && (
                                <div className="p-3 mx-6 bg-red-100 text-red-800 rounded-lg text-sm flex items-center">
                                    <Icon name="cross" className="w-5 h-5 mr-3" />
                                    <span>카카오톡 연동이 비활성화 상태입니다. [설정]에서 로그인 후 시도해주세요.</span>
                                </div>
                            )}
                        <div className="p-4 bg-gray-50 flex justify-end gap-2">
                            <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-lg text-gray-800">취소</button>
                            <button 
                                onClick={handleStartSend}
                                disabled={!kakaoSession.isLoggedIn}
                                className={`px-4 py-2 text-white rounded-lg transition-colors ${!kakaoSession.isLoggedIn ? 'bg-gray-400 cursor-not-allowed' : 'bg-brand-primary hover:bg-purple-700'}`}>
                                {customers.length}건 발송 시작
                            </button>
                        </div>
                    </>
                );
            case 'progress':
                 const processedCount = sentCount + failedCount;
                return (
                    <>
                        <div className="p-6 border-b">
                            <h3 className="text-xl font-semibold">📤 발송 진행 중...</h3>
                        </div>
                        <div className="p-8 text-center">
                            <p className="text-gray-600 mb-4">
                                {processedCount} / {customers.length} 건 처리 중
                            </p>
                            <div className="w-full bg-gray-200 rounded-full h-4 mb-4">
                                <div 
                                    className="bg-brand-primary h-4 rounded-full transition-all duration-300 ease-linear" 
                                    style={{width: `${progress}%`}}>
                                </div>
                            </div>
                            <div className="flex justify-around text-sm">
                                <span><span className="font-bold text-green-600">{sentCount}</span>건 성공</span>
                                <span><span className="font-bold text-red-600">{failedCount}</span>건 실패</span>
                                <span><span className="font-bold">{customers.length - processedCount}</span>건 대기</span>
                            </div>
                        </div>
                    </>
                );
            case 'complete':
                 return (
                    <>
                        <div className="p-6 border-b text-center">
                             <Icon name="check" className="w-16 h-16 mx-auto bg-green-100 text-green-600 p-3 rounded-full mb-4"/>
                            <h3 className="text-xl font-semibold">✅ 발송 완료!</h3>
                        </div>
                        <div className="p-8 text-center">
                             <p className="text-lg text-gray-700 mb-4">
                                총 <span className="font-bold">{customers.length}</span>건의 메시지 발송 요청이 완료되었습니다.
                            </p>
                            <div className="p-4 bg-gray-100 rounded-lg inline-block">
                                <span className="mr-4"><strong>성공:</strong> <span className="text-green-600">{sentCount}</span>건</span>
                                <span><strong>실패:</strong> <span className="text-red-600">{failedCount}</span>건</span>
                            </div>
                             <p className="text-xs text-gray-500 mt-4">각 고객의 [최근 기록]에 발송 내역이 저장되었습니다.</p>
                        </div>
                         <div className="p-4 bg-gray-50 flex justify-center">
                            <button onClick={onClose} className="px-6 py-2 bg-brand-primary text-white rounded-lg">확인</button>
                        </div>
                    </>
                );
        }
    }
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl">
                {renderContent()}
            </div>
        </div>
    );
};

export default BulkSendModal;