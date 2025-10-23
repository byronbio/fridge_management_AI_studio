import React from 'react';
import { InventoryItem } from '../types/inventory';
import { ExclamationTriangleIcon, XMarkIcon } from './icons/Icons';

interface ExpiringItemsNotificationProps {
  items: InventoryItem[];
  onDismiss: () => void;
}

export const ExpiringItemsNotification: React.FC<ExpiringItemsNotificationProps> = ({ items, onDismiss }) => {
  if (items.length === 0) {
    return null;
  }

  const itemsToShow = 3;
  const firstItems = items.slice(0, itemsToShow).map(item => item.name_zh).join('、');
  const remainingCount = items.length - itemsToShow;

  return (
    <div className="mb-8 p-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 rounded-r-lg shadow-md flex items-start justify-between animate-fade-in">
      <div className="flex items-start">
        <ExclamationTriangleIcon className="h-6 w-6 text-yellow-500 mr-4 flex-shrink-0" />
        <div>
          <p className="font-bold text-xl">注意！有 {items.length} 項物品即將到期。</p>
          <p className="text-xl mt-1">
            別忘了使用您的 <span className="font-semibold">{firstItems}</span>
            {remainingCount > 0 && ` 及其他 ${remainingCount} 項物品`}。
          </p>
        </div>
      </div>
      <button
        onClick={onDismiss}
        className="ml-4 p-1.5 rounded-full text-yellow-600 hover:bg-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:ring-offset-yellow-100"
        aria-label="關閉通知"
      >
        <XMarkIcon className="w-5 h-5" />
      </button>
      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};