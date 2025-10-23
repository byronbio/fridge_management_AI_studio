
import React from 'react';

interface ImportOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMerge: () => void;
  onReplace: () => void;
  itemCount: number;
  title: string;
  mergeText: string;
  replaceText: string;
  bodyText: (count: number) => React.ReactNode;
}

export const ImportOptionsModal: React.FC<ImportOptionsModalProps> = ({ 
  isOpen, 
  onClose, 
  onMerge, 
  onReplace, 
  itemCount, 
  title, 
  mergeText, 
  replaceText, 
  bodyText 
}) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4 transition-opacity duration-300" 
      aria-modal="true" 
      role="dialog"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale" 
        onClick={(e) => e.stopPropagation()}
        style={{ animationFillMode: 'forwards' }}
      >
        <h2 className="text-2xl font-bold text-gray-800 mb-4">{title}</h2>
        <div className="text-gray-600 mb-8">
          {bodyText(itemCount)}
        </div>
        <div className="flex flex-col gap-4">
          <button
            onClick={onMerge}
            className="w-full px-5 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            {mergeText}
          </button>
          <button
            onClick={onReplace}
            className="w-full px-5 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            {replaceText}
          </button>
          <button
            onClick={onClose}
            className="w-full px-5 py-3 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 mt-2"
          >
            取消
          </button>
        </div>
      </div>
      <style>{`
        @keyframes fade-in-scale {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-fade-in-scale { animation-name: fade-in-scale; animation-duration: 0.2s; animation-timing-function: ease-out; }
      `}</style>
    </div>
  );
};
