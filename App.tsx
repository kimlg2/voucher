import React, { useState, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import CustomerList from './components/CustomerList';
import CustomerDetail from './components/CustomerDetail';
import Settings from './components/Settings';
import BulkSendModal from './components/BulkSendModal';
import { kakaoService } from './services/kakaoService';
import type { Customer, View, MessageLog, KakaoSession } from './types';
import { customers as mockCustomers } from './data/mockData';

const App: React.FC = () => {
  const [view, setView] = useState<View>('dashboard');
  const [customers, setCustomers] = useState<Customer[]>(mockCustomers);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [kakaoSession, setKakaoSession] = useState<KakaoSession>({
    isLoggedIn: false,
    apiKey: null,
    channelId: null,
    channelName: null,
  });
  const [selectedCustomerIds, setSelectedCustomerIds] = useState<string[]>([]);
  const [isBulkSendModalOpen, setIsBulkSendModalOpen] = useState(false);

  const handleKakaoLogin = async (apiKey: string, channelId: string) => {
    const result = await kakaoService.login(apiKey, channelId);
    if (result.success) {
      setKakaoSession({
        isLoggedIn: true,
        apiKey,
        channelId,
        channelName: result.channelName,
      });
    }
    return result;
  };

  const handleKakaoLogout = () => {
    setKakaoSession({
      isLoggedIn: false,
      apiKey: null,
      channelId: null,
      channelName: null,
    });
  };


  const handleSelectCustomer = (customerId: string) => {
    setSelectedCustomerId(customerId);
    setView('customers');
  };

  const handleBackToList = () => {
    setSelectedCustomerId(null);
  };

  const handleUpdateCustomer = (updatedCustomer: Customer) => {
    setCustomers(prevCustomers =>
      prevCustomers.map(c =>
        c.customerId === updatedCustomer.customerId ? updatedCustomer : c
      )
    );
  };
  
  const handleBulkUpdateCustomers = (customerIds: string[], messageTitle: string) => {
    const newLog: MessageLog = {
        date: "오늘",
        time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
        message: `${messageTitle} (대량 발송)`,
        status: 'success'
    };

    setCustomers(prevCustomers =>
        prevCustomers.map(c => 
            customerIds.includes(c.customerId) 
            ? { ...c, messageHistory: [newLog, ...c.messageHistory] }
            : c
        )
    );
};

  const selectedCustomer = useMemo(() => {
    return customers.find(c => c.customerId === selectedCustomerId) || null;
  }, [selectedCustomerId, customers]);

  const selectedCustomersForBulkSend = useMemo(() => {
    return customers.filter(c => selectedCustomerIds.includes(c.customerId));
  }, [selectedCustomerIds, customers]);


  const renderContent = () => {
    switch (view) {
      case 'dashboard':
        return <Dashboard onSelectCustomer={handleSelectCustomer} />;
      case 'customers':
        if (selectedCustomer) {
            return <CustomerDetail 
                        customer={selectedCustomer} 
                        onBack={handleBackToList} 
                        onUpdateCustomer={handleUpdateCustomer} 
                        kakaoSession={kakaoSession}
                    />;
        }
        return <CustomerList 
                    customers={customers} 
                    onSelectCustomer={handleSelectCustomer} 
                    selectedCustomerIds={selectedCustomerIds}
                    setSelectedCustomerIds={setSelectedCustomerIds}
                    onOpenBulkSend={() => setIsBulkSendModalOpen(true)}
                />;
      case 'settings':
        return <Settings 
                  session={kakaoSession} 
                  onLogin={handleKakaoLogin} 
                  onLogout={handleKakaoLogout} 
               />;
      default:
        return <Dashboard onSelectCustomer={handleSelectCustomer} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      <Sidebar 
        currentView={view} 
        setView={(v) => {
          setSelectedCustomerId(null); // Clear selected customer on view change
          setView(v);
        }} 
      />
      <main className="flex-1 overflow-y-auto p-8">
        {renderContent()}
      </main>
       {isBulkSendModalOpen && (
            <BulkSendModal
                customers={selectedCustomersForBulkSend}
                onClose={() => {
                    setIsBulkSendModalOpen(false);
                    setSelectedCustomerIds([]);
                }}
                onBulkSend={handleBulkUpdateCustomers}
                kakaoSession={kakaoSession}
            />
        )}
    </div>
  );
};

export default App;