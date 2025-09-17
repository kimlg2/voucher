import React from 'react';
import Icon from './Icon';
import type { View } from '../types';

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const navItems = [
    { id: 'dashboard', name: '대시보드', icon: 'dashboard' as const },
    { id: 'customers', name: '고객 관리', icon: 'users' as const },
    { id: 'settings', name: '설정', icon: 'settings' as const },
  ];

  return (
    <aside className="w-64 bg-brand-dark text-white flex flex-col">
      <div className="h-20 flex items-center justify-center border-b border-gray-700">
        <h1 className="text-2xl font-bold">Voucher Admin</h1>
      </div>
      <nav className="flex-1 px-4 py-6">
        <ul>
          {navItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => setView(item.id as View)}
                className={`flex items-center w-full px-4 py-3 my-1 rounded-lg transition-colors duration-200 ${
                  currentView === item.id
                    ? 'bg-brand-primary text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
                <Icon name={item.icon} className="w-5 h-5 mr-3" />
                <span>{item.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center">
            <div className="w-10 h-10 rounded-full bg-brand-primary flex items-center justify-center font-bold">A</div>
            <div className="ml-3">
                <p className="text-sm font-semibold">Admin User</p>
                <p className="text-xs text-gray-400">관리자</p>
            </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;