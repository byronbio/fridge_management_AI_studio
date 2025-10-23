
import React, { useEffect, useRef } from 'react';
import { SearchIcon, MicrophoneIcon, StopCircleIcon, XMarkIcon } from './icons/Icons';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useShoppingListFilterContext } from '../contexts/ShoppingListFilterContext';

export const ShoppingListControls: React.FC = () => {
    const {
        searchQuery,
        setSearchQuery,
    } = useShoppingListFilterContext();

    const { 
        isRecording, 
        transcript, 
        isSupported, 
        startRecording, 
        stopRecording 
    } = useSpeechRecognition();
    const searchInputRef = useRef<HTMLInputElement>(null);


    useEffect(() => {
        if (transcript) {
            setSearchQuery(transcript);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [transcript]);

    const toggleRecording = () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    const clearSearch = () => {
        setSearchQuery('');
        searchInputRef.current?.focus();
    };

    const prClass = isSupported
      ? (searchQuery ? 'pr-24' : 'pr-16')
      : (searchQuery ? 'pr-12' : 'pr-4');

    return (
        <div className="mb-6 w-full max-w-3xl mx-auto animate-fade-in">
            <div className="relative">
                <label htmlFor="search-shopping-items" className="sr-only">搜尋購物清單</label>
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <SearchIcon className="w-5 h-5 text-gray-400" />
                </div>
                <input
                    ref={searchInputRef}
                    id="search-shopping-items"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="搜尋購物清單..."
                    className={`w-full h-full pl-10 py-3 text-lg border border-gray-700 bg-gray-800 text-white placeholder-gray-400 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition ${prClass}`}
                    />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center gap-2">
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={clearSearch}
                            className="p-1 bg-gray-600 text-gray-300 hover:bg-gray-500 rounded-full transition-colors"
                            aria-label="清除搜尋"
                        >
                            <XMarkIcon className="w-5 h-5" />
                        </button>
                    )}
                    {isSupported && (
                        <button
                            type="button"
                            onClick={toggleRecording}
                            className={`p-2 rounded-full transition-colors duration-200 ${isRecording ? 'text-red-500 animate-pulse' : 'text-gray-400 hover:text-white'}`}
                            aria-label={isRecording ? '停止語音搜尋' : '開始語音搜尋'}
                        >
                            {isRecording ? <StopCircleIcon className="w-7 h-7" /> : <MicrophoneIcon className="w-7 h-7" />}
                        </button>
                    )}
                </div>
            </div>
             <style>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
            `}</style>
        </div>
    );
};