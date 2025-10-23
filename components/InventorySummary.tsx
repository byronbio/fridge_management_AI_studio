import React, { useMemo } from 'react';
import { InventoryItem, FoodCategory } from '../types/inventory';
import { getExpirationInfo } from '../utils/formatting';
import { categoryStyles, categoryTranslations } from '../constants/categories';
import { ChartPieIcon, ExclamationTriangleIcon, ArchiveBoxIcon } from './icons/Icons';
import { ExpirationFilterOption } from '../types/ui';
import { useInventoryContext } from '../contexts/InventoryContext';
import { useInventoryFilterContext } from '../contexts/InventoryFilterContext';

interface InventorySummaryProps {
  onSummaryClick: () => void;
}

const StatCard: React.FC<{
    title: string;
    value: number | string;
    icon: React.ReactNode;
    colorClasses: { container: string; text: string; iconContainer: string; ring: string };
    onClick: () => void;
    isActive: boolean;
}> = ({ title, value, icon, colorClasses, onClick, isActive }) => (
    <button
        onClick={onClick}
        className={`p-4 rounded-xl flex items-center gap-4 w-full text-left transition-all duration-300 transform shadow-md ${colorClasses.container} ${
            isActive ? `ring-4 ring-offset-2 ${colorClasses.ring}` : 'hover:shadow-xl hover:-translate-y-1'
        }`}
        aria-pressed={isActive}
    >
        <div className={`p-3 rounded-full ${colorClasses.iconContainer}`}>
            {icon}
        </div>
        <div>
            <p className="text-xl font-semibold text-gray-600">{title}</p>
            <p className={`text-2xl font-bold ${colorClasses.text}`}>{value}</p>
        </div>
    </button>
);

const CategoryBar: React.FC<{ 
    category: FoodCategory; 
    count: number; 
    maxCount: number; 
    onClick: () => void;
    isActive: boolean;
}> = ({ category, count, maxCount, onClick, isActive }) => {
    const style = categoryStyles[category] || categoryStyles.Other;
    const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;

    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-2 text-sm w-full rounded-md transition-colors p-1.5 ${
                isActive ? `${style.bg} bg-opacity-30 ring-2 ${style.ring}` : 'hover:bg-gray-100'
            }`}
            aria-pressed={isActive}
        >
            <span className={`w-24 font-semibold truncate text-right ${isActive ? style.text : 'text-gray-700'}`}>{categoryTranslations[category] || category}</span>
            <div className="flex-1 bg-gray-200 rounded-full h-5 overflow-hidden group">
                <div
                    className={`${style.bg} h-full rounded-full flex items-center justify-end px-2.5 transition-all duration-700 ease-out group-hover:brightness-110`}
                    style={{ width: `${percentage}%` }}
                    aria-label={`${categoryTranslations[category] || category}: ${count} 項`}
                >
                    <span className={`text-sm font-bold ${style.text}`}>{count}</span>
                </div>
            </div>
        </button>
    );
};

export const InventorySummary: React.FC<InventorySummaryProps> = ({ 
    onSummaryClick,
}) => {
    const { inventory: items } = useInventoryContext();
    const { 
      activeCategory, 
      setActiveCategory, 
      expirationFilter, 
      setExpirationFilter, 
      setSearchQuery 
    } = useInventoryFilterContext();

    const summaryData = useMemo(() => {
        if (items.length === 0) return null;

        let expiringSoonCount = 0;
        let expiredCount = 0;
        const categoryCounts: Record<string, number> = {};

        items.forEach(item => {
            const expInfo = getExpirationInfo(item.expirationDate);
            if (expInfo) {
                if (expInfo.text.includes('已過期')) {
                    expiredCount++;
                } else if (expInfo.text.includes('天後到期') || expInfo.text.includes('今天到期')) {
                    expiringSoonCount++;
                }
            }

            categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
        });
        
        const sortedCategories = Object.entries(categoryCounts).sort(([, countA], [, countB]) => countB - countA);
        const maxCategoryCount = sortedCategories.length > 0 ? sortedCategories[0][1] : 0;


        return {
            uniqueItemCount: items.length,
            expiringSoonCount,
            expiredCount,
            sortedCategories,
            maxCategoryCount
        };
    }, [items]);

    if (!summaryData) {
        return null;
    }

    const {
        uniqueItemCount,
        expiringSoonCount,
        expiredCount,
        sortedCategories,
        maxCategoryCount
    } = summaryData;

    const handleStatCardClick = (filter: ExpirationFilterOption) => {
        setExpirationFilter(expirationFilter === filter ? 'all' : filter);
        setActiveCategory('All');
        setSearchQuery('');
        onSummaryClick();
    };
    
    const handleCategoryClick = (category: string) => {
        setActiveCategory(activeCategory === category ? 'All' : category);
        setExpirationFilter('all');
        onSummaryClick();
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-4xl mx-auto mb-8 animate-fade-in-down">
            <div className="flex items-center gap-3 mb-6 border-b pb-4">
                <ChartPieIcon className="w-7 h-7 text-indigo-500" />
                <h2 className="text-2xl font-bold text-gray-800">庫存總覽</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                 <StatCard 
                    title="所有食材種類" 
                    value={uniqueItemCount}
                    icon={<ArchiveBoxIcon className="w-6 h-6" />}
                    colorClasses={{ container: 'bg-blue-100', text: 'text-blue-800', iconContainer: 'bg-blue-200 text-blue-600', ring: 'ring-blue-400' }}
                    onClick={() => {
                        setExpirationFilter('all');
                        setActiveCategory('All');
                        setSearchQuery('');
                        onSummaryClick();
                    }}
                    isActive={expirationFilter === 'all' && activeCategory === 'All'}
                />
                <StatCard 
                    title="即將到期 (3日內)" 
                    value={expiringSoonCount}
                    icon={<ExclamationTriangleIcon className="w-6 h-6" />}
                    colorClasses={{ container: 'bg-yellow-100', text: 'text-yellow-800', iconContainer: 'bg-yellow-200 text-yellow-600', ring: 'ring-yellow-400' }}
                    onClick={() => handleStatCardClick('expiringSoon')}
                    isActive={expirationFilter === 'expiringSoon'}
                />
                 <StatCard 
                    title="已過期" 
                    value={expiredCount}
                    icon={<ExclamationTriangleIcon className="w-6 h-6" />}
                    colorClasses={{ container: 'bg-red-100', text: 'text-red-800', iconContainer: 'bg-red-200 text-red-600', ring: 'ring-red-400' }}
                    onClick={() => handleStatCardClick('expired')}
                    isActive={expirationFilter === 'expired'}
                />
            </div>

            <div>
                <h3 className="text-lg font-semibold text-gray-700 mb-4 text-center">品項類別分佈</h3>
                <div className="space-y-1 max-w-md mx-auto">
                    {sortedCategories.map(([category, count]) => (
                         <CategoryBar
                            key={category}
                            category={category as FoodCategory}
                            count={count}
                            maxCount={maxCategoryCount}
                            onClick={() => handleCategoryClick(category)}
                            isActive={activeCategory === category}
                        />
                    ))}
                </div>
            </div>
            <style>{`
                @keyframes fade-in-down {
                    from {
                        opacity: 0;
                        transform: translateY(-15px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-fade-in-down {
                    animation: fade-in-down 0.4s ease-out forwards;
                }
            `}</style>
        </div>
    );
};
