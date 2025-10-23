import React from 'react';
import { RefrigeratorIcon, ListBulletIcon } from './icons/Icons';

interface ViewSwitcherProps {
  activeView: 'inventory' | 'shopping';
  setActiveView: (view: 'inventory' | 'shopping') => void;
  shoppingItemCount: number;
}

export const ViewSwitcher: React.FC<ViewSwitcherProps> = ({ activeView, setActiveView, shoppingItemCount }) => {
  const baseClasses = "flex-1 flex justify-center items-center gap-2 px-4 py-3 font-semibold text-lg rounded-lg transition-all duration-300 transform focus:outline-none focus:ring-2 focus:ring-offset-2";
  const activeClasses = "bg-blue-600 text-white shadow-lg scale-105";
  const inactiveClasses = "bg-white text-gray-600 hover:bg-gray-100 hover:text-gray-800";
  const ringColor = "focus:ring-blue-500";

  return (
    <div className="w-full max-w-lg mx-auto bg-gray-200 p-1.5 rounded-xl grid grid-cols-2 gap-2 mb-8 shadow-inner">
      <button
        onClick={() => setActiveView('inventory')}
        className={`${baseClasses} ${activeView === 'inventory' ? activeClasses : inactiveClasses} ${ringColor}`}
        aria-pressed={activeView === 'inventory'}
      >
        <RefrigeratorIcon className="w-6 h-6" />
        <span>我的冰箱</span>
      </button>
      <button
        onClick={() => setActiveView('shopping')}
        className={`${baseClasses} ${activeView === 'shopping' ? activeClasses : inactiveClasses} ${ringColor}`}
        aria-pressed={activeView === 'shopping'}
      >
        <ListBulletIcon className="w-6 h-6" />
        <div className="relative">
          <span>購物清單</span>
          {shoppingItemCount > 0 && (
            <span className="absolute -top-2 -right-3 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold">
              {shoppingItemCount}
            </span>
          )}
        </div>
      </button>
    </div>
  );
};
