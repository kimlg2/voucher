
import React from 'react';
import Card from './Card';
import Icon from './Icon';
import { customers } from '../data/mockData';

interface DashboardProps {
    onSelectCustomer: (customerId: string) => void;
}


const Dashboard: React.FC<DashboardProps> = ({onSelectCustomer}) => {
    const recentActivity = [
        { time: '14:30', text: '김민수님 헤어컷 완료', customerId: 'cust_001' },
        { time: '14:25', text: '이영희님 알림톡 발송 완료', customerId: 'cust_002' },
        { time: '14:20', text: '박철수님 회수권 3회 남음', customerId: 'cust_003' },
        { time: '13:50', text: '최유리님 알림톡 발송 실패', customerId: 'cust_004' },
    ];

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-800 mb-6">대시보드</h2>
      
      {/* Today's Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card title="오늘 방문" icon={<Icon name="users" className="w-8 h-8"/>}>
          <p className="text-4xl font-bold text-brand-primary">23<span className="text-lg ml-2 font-medium text-gray-500">명</span></p>
        </Card>
        <Card title="회수권 사용" icon={<Icon name="card" className="w-8 h-8"/>}>
          <p className="text-4xl font-bold text-brand-primary">18<span className="text-lg ml-2 font-medium text-gray-500">회</span></p>
        </Card>
        <Card title="적립금 적립" icon={<Icon name="money" className="w-8 h-8"/>}>
          <p className="text-4xl font-bold text-brand-primary">245,000<span className="text-lg ml-1 font-medium text-gray-500">원</span></p>
        </Card>
        <Card title="발송된 알림" icon={<Icon name="bell" className="w-8 h-8"/>}>
          <p className="text-4xl font-bold text-brand-primary">23<span className="text-lg ml-2 font-medium text-gray-500">건</span></p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer Search & Recent Activity */}
        <div className="lg:col-span-1">
          <Card title="고객 검색" className="mb-6">
            <input 
              type="text" 
              placeholder="이름 또는 전화번호 입력"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary"
            />
          </Card>
          <Card title="최근 활동" icon={<Icon name="activity" className="w-6 h-6" />}>
            <ul className="space-y-4">
              {recentActivity.map((activity, index) => (
                <li key={index} className="flex items-start text-sm">
                  <span className="font-semibold text-gray-500 w-16">{activity.time}</span>
                  <p 
                    className="text-gray-700 flex-1 hover:text-brand-primary cursor-pointer"
                    onClick={() => onSelectCustomer(activity.customerId)}
                   >
                    {activity.text}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
        
        {/* Analytics */}
        <div className="lg:col-span-2">
            <Card title="알림톡 성과 분석" className="h-full">
                <div className="mb-6">
                    <h4 className="font-semibold text-gray-700 mb-2">이번 달 발송 현황</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div>
                            <p className="text-2xl font-bold">1,247건</p>
                            <p className="text-sm text-gray-500">총 발송</p>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-green-600">98.2%</p>
                            <p className="text-sm text-gray-500">성공률</p>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-blue-600">87.3%</p>
                            <p className="text-sm text-gray-500">오픈율</p>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-purple-600">23.1%</p>
                            <p className="text-sm text-gray-500">클릭률</p>
                        </div>
                    </div>
                </div>

                <div>
                    <h4 className="font-semibold text-gray-700 mb-3">메시지 유형별 성과</h4>
                    <div className="space-y-3">
                        <div className="p-3 bg-gray-50 rounded-lg">
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-medium">방문완료 (856건)</span>
                                <span className="text-sm font-bold text-blue-600">오픈율 91%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2.5">
                                <div className="bg-blue-600 h-2.5 rounded-full" style={{width: '91%'}}></div>
                            </div>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-lg">
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-medium">회수권부족 (234건)</span>
                                <span className="text-sm font-bold text-purple-600">클릭율 45%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2.5">
                                <div className="bg-purple-600 h-2.5 rounded-full" style={{width: '45%'}}></div>
                            </div>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-lg">
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-medium">적립금안내 (157건)</span>
                                <span className="text-sm font-bold text-purple-600">클릭율 31%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2.5">
                                <div className="bg-purple-600 h-2.5 rounded-full" style={{width: '31%'}}></div>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
