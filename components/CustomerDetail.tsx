import React, { useState } from 'react';
import type { Customer, MessageLog, KakaoSession } from '../types';
import { VoucherStatus } from '../types';
import Card from './Card';
import Icon from './Icon';
import ToggleSwitch from './ToggleSwitch';
import { kakaoService } from '../services/kakaoService';

interface CustomerDetailProps {
  customer: Customer;
  onBack: () => void;
  onUpdateCustomer: (customer: Customer) => void;
  kakaoSession: KakaoSession;
}

const getStatusBadge = (status: VoucherStatus) => {
    switch(status) {
        case VoucherStatus.ACTIVE:
            return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">활성</span>;
        case VoucherStatus.EXPIRED:
            return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">만료</span>;
        case VoucherStatus.COMPLETED:
            return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">소진</span>;
    }
}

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

const CustomerDetail: React.FC<CustomerDetailProps> = ({ customer, onBack, onUpdateCustomer, kakaoSession }) => {
    const [isVoucherFormVisible, setIsVoucherFormVisible] = useState(false);
    const [newVoucher, setNewVoucher] = useState({ 
        type: '', 
        totalCount: '', 
        expiryDate: '',
        purchaseDate: new Date().toISOString().split('T')[0],
        price: '' 
    });
    const [pointsAmount, setPointsAmount] = useState<number | ''>('');
    const [pointsMemo, setPointsMemo] = useState('');
    
    const [modalStep, setModalStep] = useState<'compose' | 'confirm' | null>(null);
    const [selectedTemplate, setSelectedTemplate] = useState(Object.keys(messageTemplates)[0]);
    const [isSending, setIsSending] = useState(false);
    
    const handleAddVoucher = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newVoucher.type || !newVoucher.totalCount || !newVoucher.expiryDate || !newVoucher.purchaseDate || !newVoucher.price) {
            alert('모든 필드를 입력해주세요.');
            return;
        }

        const addedVoucher = {
            type: newVoucher.type,
            totalCount: parseInt(newVoucher.totalCount, 10),
            usedCount: 0,
            purchaseDate: newVoucher.purchaseDate,
            expiryDate: newVoucher.expiryDate,
            status: VoucherStatus.ACTIVE,
            price: parseInt(newVoucher.price, 10)
        };
        
        onUpdateCustomer({ ...customer, vouchers: [addedVoucher, ...customer.vouchers] });
        setNewVoucher({ type: '', totalCount: '', expiryDate: '', purchaseDate: new Date().toISOString().split('T')[0], price: '' });
        setIsVoucherFormVisible(false);
    };

    const handlePointsUpdate = (type: 'add' | 'use') => {
        const amount = Number(pointsAmount);
        if (isNaN(amount) || amount <= 0) {
            alert('유효한 금액을 입력해주세요.');
            return;
        }

        let updatedPoints = { ...customer.points };
        let logMessage = '';

        if (type === 'add') {
            updatedPoints.currentBalance += amount;
            updatedPoints.totalEarned += amount;
            logMessage = `+${amount.toLocaleString()}원 적립 (${pointsMemo || '메모 없음'})`;
        } else {
            if (amount > customer.points.currentBalance) {
                alert('잔여 적립금이 부족합니다.');
                return;
            }
            updatedPoints.currentBalance -= amount;
            updatedPoints.totalUsed += amount;
            logMessage = `-${amount.toLocaleString()}원 사용 (${pointsMemo || '메모 없음'})`;
        }
        updatedPoints.lastUpdate = new Date().toISOString().split('T')[0];

        const newLog: MessageLog = {
            date: "오늘",
            time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
            message: logMessage,
            status: 'success'
        };
        
        onUpdateCustomer({ ...customer, points: updatedPoints, messageHistory: [newLog, ...customer.messageHistory] });
        setPointsAmount('');
        setPointsMemo('');
    };

    const handleNotificationToggle = (key: keyof Customer['notifications'], value: boolean) => {
        onUpdateCustomer({
            ...customer,
            notifications: {
                ...customer.notifications,
                [key]: value
            }
        });
    };

    const handleOpenSendModal = () => {
        setModalStep('compose');
    };
    
    const handleFinalSendMessage = async () => {
        setIsSending(true);
        const messageTitle = messageTemplates[selectedTemplate].title;
        const personalizedContent = getPersonalizedMessage();

        const result = await kakaoService.sendMessage(customer, personalizedContent, kakaoSession);

        if (result.success) {
            const newLog: MessageLog = {
                date: "오늘",
                time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
                message: `${messageTitle} 알림 발송`,
                status: 'success'
            };
            onUpdateCustomer({ ...customer, messageHistory: [newLog, ...customer.messageHistory]});
            alert(`✅ 발송 완료!\n메시지 ID: ${result.messageId}\n발송 통계에 자동 기록되었습니다.`);
        } else {
            const newLog: MessageLog = {
                date: "오늘",
                time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
                message: `${messageTitle} 알림 발송 실패`,
                status: 'failed'
            };
            onUpdateCustomer({ ...customer, messageHistory: [newLog, ...customer.messageHistory]});
            alert(`❌ 발송 실패\n오류: ${result.error}`);
        }
        
        setIsSending(false);
        setModalStep(null);
    };


    const getPersonalizedMessage = () => {
        let content = messageTemplates[selectedTemplate].content;
        const activeVouchers = customer.vouchers.filter(v => v.status === 'active')
            .map(v => `- ${v.type}: ${v.totalCount - v.usedCount}회 남음`)
            .join('\n');

        return content
            .replace(/#{고객명}/g, customer.name)
            .replace(/#{적립금잔액}/g, customer.points.currentBalance.toLocaleString())
            .replace(/#{회수권정보}/g, activeVouchers || '보유 회수권 없음');
    };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
         <div className="flex items-center">
            <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-200 mr-4">
                <Icon name="back" className="w-6 h-6 text-gray-600" />
            </button>
            <h2 className="text-3xl font-bold text-gray-800">
                {customer.name} <span className="text-lg font-medium text-gray-500">({customer.phone})</span>
            </h2>
        </div>
        <button 
            onClick={handleOpenSendModal}
            className="bg-brand-primary text-white px-4 py-2 rounded-lg font-semibold flex items-center hover:bg-purple-700 transition-colors shadow-sm">
            <Icon name="bell" className="w-5 h-5 mr-2"/>
            알림톡 발송
        </button>
      </div>

      <div className="flex items-center space-x-6 text-sm text-gray-600 mb-8 border-b pb-4">
        <div className="flex items-center"><Icon name="calendar" className="w-4 h-4 mr-2" /> 가입일: {customer.joinDate}</div>
        <div className="flex items-center"><Icon name="activity" className="w-4 h-4 mr-2" /> 최근방문: {customer.lastVisit}</div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
            {/* Vouchers */}
            <Card title="보유 회수권" icon={<Icon name="card" className="w-6 h-6" />}>
                <div className="flex justify-between items-center mb-4 -mt-4">
                  <div></div>
                  <button onClick={() => setIsVoucherFormVisible(!isVoucherFormVisible)} className="text-sm font-semibold text-brand-primary hover:text-purple-800 flex items-center">
                    <Icon name={isVoucherFormVisible ? 'cross' : 'plus'} className="w-4 h-4 mr-1"/>
                    {isVoucherFormVisible ? '닫기' : '신규 회수권 등록'}
                  </button>
                </div>
                {isVoucherFormVisible && (
                    <form onSubmit={handleAddVoucher} className="p-4 bg-gray-50 rounded-lg mb-4 space-y-3">
                        <h4 className="font-semibold text-md text-gray-700">신규 회수권 정보</h4>
                        <input type="text" placeholder="회수권 이름 (예: 헤어컷 10회)" value={newVoucher.type} onChange={e => setNewVoucher({...newVoucher, type: e.target.value})} className="w-full p-2 border rounded"/>
                        <div className="grid grid-cols-2 gap-2">
                            <input type="number" placeholder="총 횟수" value={newVoucher.totalCount} onChange={e => setNewVoucher({...newVoucher, totalCount: e.target.value})} className="w-full p-2 border rounded"/>
                            <input type="number" placeholder="금액" value={newVoucher.price} onChange={e => setNewVoucher({...newVoucher, price: e.target.value})} className="w-full p-2 border rounded"/>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                           <div>
                             <label className="text-xs text-gray-500">등록일자</label>
                             <input type="date" value={newVoucher.purchaseDate} onChange={e => setNewVoucher({...newVoucher, purchaseDate: e.target.value})} className="w-full p-2 border rounded"/>
                           </div>
                           <div>
                             <label className="text-xs text-gray-500">만료일자</label>
                             <input type="date" value={newVoucher.expiryDate} onChange={e => setNewVoucher({...newVoucher, expiryDate: e.target.value})} className="w-full p-2 border rounded"/>
                           </div>
                        </div>
                        <div className="text-right">
                           <button type="submit" className="bg-brand-primary text-white px-4 py-2 text-sm rounded-lg">저장</button>
                        </div>
                    </form>
                )}
                <div className="space-y-4">
                    {customer.vouchers.map((voucher, index) => (
                        <div key={index} className="p-4 rounded-lg border border-gray-200">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-semibold text-gray-800">{voucher.type} - <span className="font-bold text-brand-primary">{voucher.price.toLocaleString()}원</span></p>
                                    <p className="text-sm text-gray-500">
                                        구매: {voucher.purchaseDate} | 만료: {voucher.expiryDate}
                                    </p>
                                </div>
                                {getStatusBadge(voucher.status)}
                            </div>
                            <div className="mt-3">
                                <div className="flex justify-between text-sm font-medium text-gray-600 mb-1">
                                    <span>사용 현황</span>
                                    <span>{voucher.totalCount - voucher.usedCount}/{voucher.totalCount}회 남음</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                    <div 
                                      className="bg-brand-primary h-2.5 rounded-full" 
                                      style={{width: `${((voucher.totalCount - voucher.usedCount) / voucher.totalCount) * 100}%`}}>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {customer.vouchers.length === 0 && !isVoucherFormVisible && <p className="text-gray-500 text-center py-4">보유한 회수권이 없습니다.</p>}
                </div>
            </Card>

             {/* Message History */}
             <Card title="최근 기록" icon={<Icon name="bell" className="w-6 h-6" />}>
                <ul className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
                    {customer.messageHistory.map((log, index) => (
                        <li key={index} className="py-3 flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-800">{log.message}</p>
                                <p className="text-xs text-gray-500">{log.date} {log.time}</p>
                            </div>
                             {log.message.includes('발송') ? (log.status === 'success' ? 
                                <span className="flex items-center text-green-600 text-sm"><Icon name="check" className="w-4 h-4 mr-1"/>성공</span> :
                                <span className="flex items-center text-red-600 text-sm"><Icon name="cross" className="w-4 h-4 mr-1"/>실패</span>
                            ) : (
                                <span className={`text-sm font-semibold ${log.message.includes('적립') ? 'text-blue-600' : 'text-red-600'}`}>
                                    {log.message.split(' ')[0]}
                                </span>
                            )}
                        </li>
                    ))}
                </ul>
            </Card>
        </div>

        <div className="lg:col-span-1 space-y-6">
            {/* Points */}
            <Card title="적립금" icon={<Icon name="money" className="w-6 h-6" />}>
                <p className="text-4xl font-bold text-brand-primary text-center mb-2">{customer.points.currentBalance.toLocaleString()}<span className="text-lg font-medium">원</span></p>
                 <div className="text-sm text-gray-500 divide-y divide-gray-200 mb-4">
                   <div className="flex justify-between py-2"><span>총 적립</span><span>{customer.points.totalEarned.toLocaleString()}원</span></div>
                   <div className="flex justify-between py-2"><span>총 사용</span><span>{customer.points.totalUsed.toLocaleString()}원</span></div>
                   <div className="flex justify-between pt-2"><span>최근 업데이트</span><span>{customer.points.lastUpdate}</span></div>
                </div>
                <div className="space-y-3 pt-3 border-t">
                     <input type="number" placeholder="금액 입력" value={pointsAmount} onChange={e => setPointsAmount(e.target.value === '' ? '' : Number(e.target.value))} className="w-full p-2 border rounded text-sm"/>
                     <input type="text" placeholder="메모 (예: 방문 적립)" value={pointsMemo} onChange={e => setPointsMemo(e.target.value)} className="w-full p-2 border rounded text-sm"/>
                     <div className="flex gap-2 items-center">
                        <button onClick={() => handlePointsUpdate('add')} className="w-1/2 text-sm bg-blue-500 text-white px-3 py-2 rounded-lg hover:bg-blue-600">적립</button>
                        <button onClick={() => handlePointsUpdate('use')} className="w-1/2 text-sm bg-red-500 text-white px-3 py-2 rounded-lg hover:bg-red-600">사용</button>
                    </div>
                </div>
            </Card>

            {/* Notification Settings */}
            <Card title="알림 설정" icon={<Icon name="settings" className="w-6 h-6" />}>
                <div className="space-y-3">
                    <div className="flex justify-between items-center">
                        <span className="font-medium text-gray-700">카카오톡</span>
                        <ToggleSwitch enabled={customer.notifications.kakaoEnabled} onChange={(val) => handleNotificationToggle('kakaoEnabled', val)} />
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="font-medium text-gray-700">문자 메시지</span>
                        <ToggleSwitch enabled={customer.notifications.smsEnabled} onChange={(val) => handleNotificationToggle('smsEnabled', val)} />
                    </div>
                     <div className="flex justify-between items-center">
                        <span className="font-medium text-gray-700">이메일</span>
                        <ToggleSwitch enabled={customer.notifications.emailEnabled} onChange={(val) => handleNotificationToggle('emailEnabled', val)} />
                    </div>
                    <div className="border-t my-2"></div>
                    <div className="flex justify-between items-center">
                        <span className="font-medium text-gray-700">마케팅 수신 동의</span>
                        <ToggleSwitch enabled={customer.notifications.marketingConsent} onChange={(val) => handleNotificationToggle('marketingConsent', val)} />
                    </div>
                </div>
            </Card>
        </div>
      </div>
      
      {/* KakaoTalk Modal */}
      {modalStep !== null && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
                  {modalStep === 'compose' && (
                    <>
                        <div className="p-6 border-b">
                            <h3 className="text-xl font-semibold">{customer.name}님에게 알림톡 발송</h3>
                        </div>
                        <div className="p-6 space-y-4">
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
                                <label className="font-medium text-sm text-gray-700">메시지 내용</label>
                                <textarea
                                    readOnly
                                    value={getPersonalizedMessage()}
                                    className="w-full mt-1 p-2 border rounded-lg bg-white text-gray-900 h-48 resize-none font-mono text-sm"
                                />
                            </div>
                        </div>
                        <div className="p-4 bg-gray-50 flex justify-end gap-2">
                            <button onClick={() => setModalStep(null)} className="px-4 py-2 bg-gray-200 rounded-lg text-gray-800">취소</button>
                            <button onClick={() => setModalStep('confirm')} className="px-4 py-2 bg-brand-primary text-white rounded-lg">다음</button>
                        </div>
                    </>
                  )}
                  {modalStep === 'confirm' && (
                      <>
                        <div className="p-6 border-b">
                            <h3 className="text-xl font-semibold">발송 확인</h3>
                        </div>
                        <div className="p-6 space-y-4">
                            <p className="text-sm text-gray-600">
                                아래 내용으로 <span className="font-bold">{customer.name}</span>님에게 실제 카카오톡 메시지가 발송됩니다.
                            </p>
                            <div className="p-4 border rounded-lg bg-white">
                                <h4 className="font-semibold text-gray-900 mb-2">{messageTemplates[selectedTemplate].title}</h4>
                                <p className="text-sm whitespace-pre-wrap text-gray-900">{getPersonalizedMessage()}</p>
                            </div>
                             {!kakaoSession.isLoggedIn && (
                                <div className="p-3 bg-red-100 text-red-800 rounded-lg text-sm flex items-center">
                                    <Icon name="cross" className="w-5 h-5 mr-3" />
                                    <span>카카오톡 연동이 비활성화 상태입니다. [설정]에서 로그인 후 시도해주세요.</span>
                                </div>
                            )}
                            <div className="p-3 bg-yellow-100 text-yellow-800 rounded-lg text-sm flex items-center">
                                <Icon name="bell" className="w-5 h-5 mr-3" />
                                <span>발송 후에는 취소할 수 없습니다. 내용을 다시 확인해주세요.</span>
                            </div>
                        </div>
                        <div className="p-4 bg-gray-50 flex justify-end gap-2">
                            <button onClick={() => setModalStep('compose')} className="px-4 py-2 bg-gray-200 rounded-lg text-gray-800">수정</button>
                            <button 
                                onClick={handleFinalSendMessage} 
                                disabled={!kakaoSession.isLoggedIn || isSending}
                                className={`px-4 py-2 text-white rounded-lg transition-colors w-28 text-center ${!kakaoSession.isLoggedIn || isSending ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'}`}>
                                {isSending ? '발송 중...' : '최종 발송'}
                            </button>
                        </div>
                      </>
                  )}
              </div>
          </div>
      )}
    </div>
  );
};

export default CustomerDetail;