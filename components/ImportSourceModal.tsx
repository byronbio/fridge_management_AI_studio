import React from 'react';
import { XMarkIcon, ArrowDownTrayIcon, InformationCircleIcon } from './icons/Icons';

interface ImportSourceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onTriggerLocalFile: () => void;
    title: string;
}

export const ImportSourceModal: React.FC<ImportSourceModalProps> = ({ 
    isOpen, 
    onClose, 
    onTriggerLocalFile, 
    title 
}) => {
    if (!isOpen) return null;

    const handleLocalFileClick = () => {
        onTriggerLocalFile();
        onClose();
    };
    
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
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200 transition-colors" aria-label="關閉">
                        <XMarkIcon className="w-6 h-6 text-gray-600" />
                    </button>
                </div>
                
                <div className="space-y-4">
                    <button
                        onClick={handleLocalFileClick}
                        className="w-full flex items-center justify-center gap-3 px-5 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                        <ArrowDownTrayIcon className="w-6 h-6" />
                        從本機檔案匯入
                    </button>
                    
                    <div className="relative flex items-center">
                        <div className="flex-grow border-t border-gray-300"></div>
                        <span className="flex-shrink mx-4 text-gray-500 font-medium">或</span>
                        <div className="flex-grow border-t border-gray-300"></div>
                    </div>
                    
                    <div className="p-4 bg-blue-50 border-l-4 border-blue-400 text-blue-800 rounded-r-lg">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <InformationCircleIcon className="h-5 w-5 text-blue-500" aria-hidden="true" />
                            </div>
                            <div className="ml-3">
                                <p className="text-base font-bold">從 Google Drive 匯入？</p>
                                <div className="mt-2 text-base text-blue-700 space-y-1">
                                    <p>1. 在 Google Drive 中打開您的 <code className="bg-blue-100 px-1 py-0.5 rounded">.json</code> 檔案。</p>
                                    <p>2. 選擇 <span className="font-semibold">檔案 &gt; 下載</span> 將其儲存到您的電腦。</p>
                                    <p>3. 返回此處，點擊上方的「從本機檔案匯入」按鈕。</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
             <style>{`
                @keyframes fade-in-scale {
                from {
                    transform: scale(0.95);
                    opacity: 0;
                }
                to {
                    transform: scale(1);
                    opacity: 1;
                }
                }
                .animate-fade-in-scale {
                animation-name: fade-in-scale;
                animation-duration: 0.2s;
                animation-timing-function: ease-out;
                }
            `}</style>
        </div>
    );
};
