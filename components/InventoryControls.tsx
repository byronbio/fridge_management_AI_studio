
import React, { useEffect, useRef, memo } from 'react';
import { SearchIcon, ArrowDownUpIcon, MicrophoneIcon, StopCircleIcon, XMarkIcon, SparklesIcon } from './icons/Icons';
import { SortOption } from '../types/ui';
import { FoodCategory } from '../types/inventory';
import { categoryStyles, categoryTranslations } from '../constants/categories';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useInventoryFilterContext } from '../contexts/InventoryFilterContext';

interface InventoryControlsProps {
    onOpenAIQueryModal: () => void;
}

export const InventoryControls: React.FC<InventoryControlsProps> = memo(({
    onOpenAIQueryModal,
}) => {
    const {
        searchQuery,
        setSearchQuery,
        sortOption,
        setSortOption,
        availableCategories,
        activeCategory,
        setActiveCategory,
        expirationFilter,
        setExpirationFilter,
    } = useInventoryFilterContext();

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

    const filterText = {
        'expiringSoon': '即將到期物品',
        'expired': '已過期物品'
    };

    return (
        <div className="mb-6 space-y-4">
            {expirationFilter !== 'all' && (
                <div className="flex items-center justify-between gap-2 p-3 bg-indigo-100 text-indigo-800 rounded-lg animate-fade-in-down text-base">
                    <span className="font-semibold">
                        啟用篩選：{filterText[expirationFilter]}
                    </span>
                    <button
                        onClick={() => setExpirationFilter('all')}
                        className="flex items-center gap-1.5 px-2 py-1 text-sm bg-indigo-200 hover:bg-indigo-300 rounded-md transition-colors"
                        aria-label="清除篩選"
                    >
                        <XMarkIcon className="w-4 h-4" />
                        清除
                    </button>
                </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                <div className="relative sm:col-span-2">
                    <label htmlFor="search-items" className="sr-only">搜尋物品</label>
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <SearchIcon className="w-5 h-5 text-gray-400" />
                    </div>
                    <input
                        ref={searchInputRef}
                        id="search-items"
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="搜尋物品..."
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
                <div className="relative sm:col-span-2">
                    <label htmlFor="sort-items" className="sr-only">排序物品</label>
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <ArrowDownUpIcon className="w-5 h-5 text-gray-400" />
                    </div>
                    <select
                        id="sort-items"
                        value={sortOption}
                        onChange={(e) => setSortOption(e.target.value as SortOption)}
                        className="w-full h-full pl-10 pr-4 py-3 text-lg border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition appearance-none bg-white"
                    >
                        <option value="expiration">按到期日排序</option>
                        <option value="name">按名稱排序 (A-Z)</option>
                        <option value="category">按類別排序</option>
                    </select>
                </div>
                <button
                    onClick={onOpenAIQueryModal}
                    className="sm:col-span-1 flex items-center justify-center gap-2 w-full h-full px-4 py-3 text-lg font-semibold bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:from-blue-600 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                    aria-label="問問 AI 助理"
                >
                    <SparklesIcon className="w-6 h-6" />
                    <span className="hidden lg:inline">問問 AI</span>
                    <span className="lg:hidden">問 AI</span>
                </button>
            </div>

            {availableCategories.length > 2 && (
                <div>
                    <p className="text-base font-semibold text-gray-600 mb-2">按類別篩選：</p>
                    <div className="flex gap-2 flex-wrap">
                        {availableCategories.map(category => {
                            const isActive = activeCategory === category;
                            const style = categoryStyles[category as FoodCategory] || categoryStyles.Other;
                            return (
                                <button
                                    key={category}
                                    onClick={() => setActiveCategory(category)}
                                    className={`px-3 py-1.5 text-base font-semibold rounded-full transition-all duration-200 ${
                                        isActive
                                        ? `${style.bg} ${style.text} ring-2 ring-offset-2 ${style.ring}`
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                >
                                    {categoryTranslations[category as FoodCategory | 'All'] || category}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
            <style>{`
                @keyframes fade-in-down {
                    from {
                        opacity: 0;
                        transform: translateY(-10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-fade-in-down {
                    animation: fade-in-down 0.3s ease-out forwards;
                }
            `}</style>
        </div>
    );
});
