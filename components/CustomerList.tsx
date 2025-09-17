import React, { useState, useMemo, useRef, useEffect } from 'react';
import type { Customer } from '../types';
import Card from './Card';
import Icon from './Icon';

interface CustomerListProps {
  customers: Customer[];
  onSelectCustomer: (customerId: string) => void;
  selectedCustomerIds: string[];
  setSelectedCustomerIds: (ids: string[]) => void;
  onOpenBulkSend: () => void;
}

const CustomerList: React.FC<CustomerListProps> = ({ customers, onSelectCustomer, selectedCustomerIds, setSelectedCustomerIds, onOpenBulkSend }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const headerCheckboxRef = useRef<HTMLInputElement>(null);

  const filteredCustomers = useMemo(() => {
    if (!searchTerm) {
      return customers;
    }
    return customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.phone.includes(searchTerm)
    );
  }, [customers, searchTerm]);

  useEffect(() => {
    if (headerCheckboxRef.current) {
      const filteredIds = filteredCustomers.map(c => c.customerId);
      const selectedInFilter = selectedCustomerIds.filter(id => filteredIds.includes(id));
      const allSelected = filteredIds.length > 0 && selectedInFilter.length === filteredIds.length;
      const someSelected = selectedInFilter.length > 0 && selectedInFilter.length < filteredIds.length;
      
      headerCheckboxRef.current.checked = allSelected;
      headerCheckboxRef.current.indeterminate = someSelected;
    }
  }, [selectedCustomerIds, filteredCustomers]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    const filteredIds = filteredCustomers.map(c => c.customerId);
    if (e.target.checked) {
      setSelectedCustomerIds([...new Set([...selectedCustomerIds, ...filteredIds])]);
    } else {
      setSelectedCustomerIds(selectedCustomerIds.filter(id => !filteredIds.includes(id)));
    }
  };

  const handleSelectOne = (customerId: string) => {
    if (selectedCustomerIds.includes(customerId)) {
      setSelectedCustomerIds(selectedCustomerIds.filter(id => id !== customerId));
    } else {
      setSelectedCustomerIds([...selectedCustomerIds, customerId]);
    }
  };


  return (
    <div>
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-gray-800">고객 목록</h2>
            {selectedCustomerIds.length > 0 && (
                <button
                    onClick={onOpenBulkSend}
                    className="bg-brand-primary text-white px-4 py-2 rounded-lg font-semibold flex items-center hover:bg-purple-700 transition-colors shadow-sm"
                >
                    <Icon name="send" className="w-5 h-5 mr-2" />
                    선택 고객 대량 발송 ({selectedCustomerIds.length}명)
                </button>
            )}
        </div>
        <Card>
            <div className="mb-4">
                <input
                    type="text"
                    placeholder="고객 이름 또는 전화번호로 검색..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="py-3 px-4 w-12">
                                <input 
                                    ref={headerCheckboxRef}
                                    type="checkbox"
                                    className="h-5 w-5 text-brand-primary rounded border-gray-300 focus:ring-brand-primary"
                                    onChange={handleSelectAll}
                                />
                            </th>
                            <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">이름</th>
                            <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">전화번호</th>
                            <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">최근 방문</th>
                            <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">보유 회수권</th>
                            <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">적립금</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {filteredCustomers.map((customer) => (
                            <tr 
                                key={customer.customerId} 
                                className={`cursor-pointer ${selectedCustomerIds.includes(customer.customerId) ? 'bg-purple-50' : 'hover:bg-gray-50'}`}
                                onClick={() => onSelectCustomer(customer.customerId)}
                            >
                                <td className="py-4 px-4" onClick={(e) => e.stopPropagation()}>
                                   <input 
                                        type="checkbox"
                                        className="h-5 w-5 text-brand-primary rounded border-gray-300 focus:ring-brand-primary"
                                        checked={selectedCustomerIds.includes(customer.customerId)}
                                        onChange={() => handleSelectOne(customer.customerId)}
                                    />
                                </td>
                                <td className="py-4 px-6 whitespace-nowrap font-medium text-gray-900">{customer.name}</td>
                                <td className="py-4 px-6 whitespace-nowrap text-gray-500">{customer.phone}</td>
                                <td className="py-4 px-6 whitespace-nowrap text-gray-500">{customer.lastVisit}</td>
                                <td className="py-4 px-6 whitespace-nowrap text-gray-500">{customer.vouchers.filter(v => v.status === 'active').length}개</td>
                                <td className="py-4 px-6 whitespace-nowrap text-gray-500 font-semibold">{customer.points.currentBalance.toLocaleString()}원</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {filteredCustomers.length === 0 && (
                    <div className="text-center py-10 text-gray-500">
                        <p>검색 결과가 없습니다.</p>
                    </div>
                )}
            </div>
        </Card>
    </div>
  );
};

export default CustomerList;