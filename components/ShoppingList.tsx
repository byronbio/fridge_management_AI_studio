

import React, { useMemo, useState, useRef, memo } from 'react';
import { useShoppingListContext } from '../contexts/ShoppingListContext';
import { TrashIcon, NoSymbolIcon, ArrowUturnLeftIcon, SpinnerIcon, ChevronDownIcon, ArrowUpTrayIcon, ArrowDownTrayIcon, CheckIcon } from './icons/Icons';
import { ShoppingListItem } from '../types/ui';
import { ConfirmationModal } from './ConfirmationModal';
import { ShoppingListControls } from './ShoppingListControls';
import { categoryTranslations } from '../constants/categories';
import { ImportOptionsModal } from './ImportOptionsModal';
import { ImportSourceModal } from './ImportSourceModal';
import { isValidShoppingListArray } from '../utils/validationUtils';


interface ShoppingListProps {
  onMoveItems: () => Promise<void>;
  items: ShoppingListItem[];
  isMovingItems: boolean;
}

// Sub-component for a single item in the list
const ShoppingListItemCard: React.FC<{
    item: ShoppingListItem,
    onToggle: (id: string) => void,
    onDelete: (id: string) => void
}> = memo(({ item, onToggle, onDelete }) => (
    <li className="group bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-between p-4">
        <button 
            onClick={() => onToggle(item.id)}
            className="flex items-center gap-4 flex-grow text-left"
            aria-pressed={item.isChecked}
        >
            {/* Custom Checkbox */}
            <div 
                className={`relative w-7 h-7 flex-shrink-0 rounded-lg border-2 transition-all duration-200 flex items-center justify-center
                    ${item.isChecked 
                        ? 'bg-blue-600 border-blue-600' 
                        : 'bg-white border-gray-400 group-hover:border-blue-500'
                    }`}
            >
                <CheckIcon 
                    className={`w-5 h-5 text-white transition-transform duration-200 transform
                        ${item.isChecked ? 'scale-100' : 'scale-0'}`
                    } 
                />
            </div>

            {/* Item Name */}
            <span
                id={`item-name-${item.id}`}
                className={`text-xl font-medium
                    ${item.isChecked 
                        ? 'text-gray-400 line-through' 
                        : 'text-gray-800'
                    }`}
            >
                {item.name_zh}
            </span>
        </button>
        
        {/* Delete Button */}
        <button
            onClick={() => onDelete(item.id)}
            className="p-2 rounded-full text-gray-400 group-hover:text-red-500 group-hover:bg-red-100 transition-all duration-200 flex-shrink-0 ml-2"
            aria-label={`刪除 ${item.name_zh}`}
        >
            <TrashIcon className="w-5 h-5" />
        </button>
    </li>
));

// Sub-component for a category group
const CategoryGroup: React.FC<{
    category: string;
    items: ShoppingListItem[];
    onToggle: (id: string) => void;
    onDelete: (id: string) => void;
}> = memo(({ category, items, onToggle, onDelete }) => {
    const [isOpen, setIsOpen] = useState(true);

    if (items.length === 0) return null;

    const categoryName = categoryTranslations[category as keyof typeof categoryTranslations] || category;

    return (
        <div className="py-1">
            <button 
                onClick={() => setIsOpen(!isOpen)} 
                className="w-full flex justify-between items-center text-left py-2 px-1 rounded-lg hover:bg-gray-100 transition-colors"
                aria-expanded={isOpen}
            >
                <div className="flex items-center gap-3">
                    <h3 className="text-xl font-bold text-gray-700">{categoryName}</h3>
                    <span className="px-2.5 py-0.5 text-sm font-semibold rounded-full bg-blue-100 text-blue-800">{items.length}</span>
                </div>
                <ChevronDownIcon className={`w-6 h-6 text-gray-500 transition-transform duration-300 ${isOpen ? '' : '-rotate-90'}`} />
            </button>
            {isOpen && (
                <ul className="space-y-3 mt-2 animate-fade-in-down">
                    {items.map(item => (
                        <ShoppingListItemCard key={item.id} item={item} onToggle={onToggle} onDelete={onDelete} />
                    ))}
                </ul>
            )}
            <style>{`
                @keyframes fade-in-down {
                    from { opacity: 0; transform: translateY(-5px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-down { animation: fade-in-down 0.3s ease-out forwards; }
            `}</style>
        </div>
    );
});


export const ShoppingList: React.FC<ShoppingListProps> = ({ onMoveItems, items, isMovingItems }) => {
    const { 
        shoppingList, 
        toggleItem, 
        deleteItem, 
        clearPurchased, 
        clearAll,
        addItemsToShoppingList,
        replaceShoppingList
    } = useShoppingListContext();
    const [isClearAllModalOpen, setIsClearAllModalOpen] = useState(false);
    const [isImportOptionsModalOpen, setIsImportOptionsModalOpen] = useState(false);
    const [isImportSourceModalOpen, setIsImportSourceModalOpen] = useState(false);
    const [importedData, setImportedData] = useState<ShoppingListItem[] | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleMoveToFridge = async () => {
        await onMoveItems();
    };

    const purchasedCount = useMemo(() => shoppingList.filter(item => item.isChecked).length, [shoppingList]);
    
    const groupedItems = useMemo(() => {
        return items.reduce((acc, item) => {
            const category = item.category;
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push(item);
            return acc;
        }, {} as Record<string, ShoppingListItem[]>);
    }, [items]);
    
    const sortedCategories = useMemo(() => Object.keys(groupedItems).sort((a,b) => a.localeCompare(b)), [groupedItems]);

    const handleExport = () => {
        if (shoppingList.length === 0) return;
        const dataStr = JSON.stringify(shoppingList, null, 2);
        const blob = new Blob([dataStr], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const dateString = `${year}${month}${day}`;

        const linkElement = document.createElement('a');
        linkElement.href = url;
        linkElement.download = `shopping-list_${dateString}.json`;
        document.body.appendChild(linkElement);
        linkElement.click();
        document.body.removeChild(linkElement);
        URL.revokeObjectURL(url);
    };

    const handleTriggerLocalFile = () => {
        fileInputRef.current?.click();
    };

    const triggerImport = () => {
        setIsImportSourceModalOpen(true);
    };

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        const inputElement = event.target;
        if (!file) return;

        if (!file.name.toLowerCase().endsWith('.json')) {
            alert("請選擇一個 .json 檔案。");
            if (inputElement) {
                inputElement.value = '';
            }
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const text = e.target?.result;
            if (typeof text !== 'string') throw new Error("File is not readable");
            const data = JSON.parse(text.trim());

            if (isValidShoppingListArray(data)) {
              setImportedData(data);
              setIsImportOptionsModalOpen(true);
            } else {
              alert("檔案格式不正確或已損毀。請確認檔案內容符合購物清單格式。");
            }
          } catch (error) {
            console.error("Error parsing import file:", error);
            alert("無法讀取檔案。請確認檔案為正確的 JSON 格式。");
          } finally {
            if (inputElement) {
                inputElement.value = '';
            }
          }
        };
        reader.readAsText(file);
    };
      
    const handleMergeImport = () => {
        if (!importedData) return;
        const itemsToMerge = importedData.map(({ name_zh, category }) => ({ name_zh, category }));
        addItemsToShoppingList(itemsToMerge);
        setIsImportOptionsModalOpen(false);
        setImportedData(null);
    };
      
    const handleReplaceImport = () => {
        if (!importedData) return;
        replaceShoppingList(importedData);
        setIsImportOptionsModalOpen(false);
        setImportedData(null);
    };

    return (
        <>
            <div className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-3xl mx-auto animate-fade-in">
                <div className="flex justify-between items-center mb-4 gap-2 flex-wrap">
                    <h2 className="text-2xl font-bold text-gray-800">我的購物清單</h2>
                    {shoppingList.length > 0 && (
                        <div className="flex items-center gap-2 flex-wrap justify-end">
                             <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileSelect}
                                accept=".json"
                                className="hidden"
                            />
                            <button
                                onClick={triggerImport}
                                className="flex items-center gap-2 px-3 py-2 text-base font-semibold text-blue-600 bg-blue-100 rounded-lg hover:bg-blue-200"
                                aria-label="匯入購物清單"
                            >
                                <ArrowDownTrayIcon className="w-5 h-5" />
                                <span>匯入</span>
                            </button>
                            <button
                                onClick={handleExport}
                                className="flex items-center gap-2 px-3 py-2 text-base font-semibold text-green-600 bg-green-100 rounded-lg hover:bg-green-200"
                                aria-label="匯出購物清單"
                            >
                                <ArrowUpTrayIcon className="w-5 h-5" />
                                <span>匯出</span>
                            </button>
                            <button
                                onClick={clearPurchased}
                                className="px-3 py-2 text-base font-semibold text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                            >
                                清除已購
                            </button>
                            <button
                                onClick={() => setIsClearAllModalOpen(true)}
                                className="flex items-center gap-1.5 px-3 py-2 text-base font-semibold text-red-600 bg-red-100 rounded-lg hover:bg-red-200 transition-colors"
                            >
                                <NoSymbolIcon className="w-4 h-4" />
                                <span>全部清除</span>
                            </button>
                        </div>
                    )}
                </div>

                {shoppingList.length > 0 && <ShoppingListControls />}

                {shoppingList.length === 0 ? (
                    <div className="text-center py-16 px-6 bg-gray-50 rounded-2xl mt-4">
                        <h3 className="text-2xl font-semibold text-gray-800">您的購物清單是空的！</h3>
                        <p className="mt-2 text-gray-500">使用上方的表單新增物品，或從檔案匯入。</p>
                        <div className="mt-6">
                           <input
                              type="file"
                              ref={fileInputRef}
                              onChange={handleFileSelect}
                              accept=".json"
                              className="hidden"
                            />
                            <button
                              onClick={triggerImport}
                              className="flex items-center gap-2 px-4 py-2 text-base font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200 mx-auto"
                              aria-label="匯入購物清單"
                            >
                              <ArrowDownTrayIcon className="w-5 h-5" />
                              <span>從檔案匯入</span>
                            </button>
                        </div>
                    </div>
                ) : items.length === 0 ? (
                    <div className="text-center py-16 px-6 bg-gray-50 rounded-2xl mt-4">
                        <h3 className="text-2xl font-semibold text-gray-800">找不到符合的物品</h3>
                        <p className="mt-2 text-gray-500">試著調整您的搜尋條件。</p>
                    </div>
                ) : (
                    <>
                        <div className="space-y-2 mt-4 divide-y divide-gray-200">
                           {sortedCategories.map(category => (
                               <CategoryGroup 
                                   key={category}
                                   category={category}
                                   items={groupedItems[category]}
                                   onToggle={toggleItem}
                                   onDelete={deleteItem}
                               />
                           ))}
                        </div>
                        {purchasedCount > 0 && (
                             <div className="mt-8 pt-6 border-t">
                                <button
                                    onClick={handleMoveToFridge}
                                    disabled={purchasedCount === 0 || isMovingItems}
                                    className="w-full flex justify-center items-center gap-2 px-5 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 disabled:bg-green-300 disabled:cursor-not-allowed transition duration-200"
                                >
                                    {isMovingItems ? <SpinnerIcon className="w-6 h-6" /> : <ArrowUturnLeftIcon className="w-6 h-6" />}
                                    <span>將 {purchasedCount} 項已購物品移入冰箱</span>
                                </button>
                            </div>
                        )}
                    </>
                )}
                <style>{`
                    @keyframes fade-in {
                        from { opacity: 0; transform: translateY(10px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                    .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
                `}</style>
            </div>
            <ConfirmationModal
                isOpen={isClearAllModalOpen}
                onClose={() => setIsClearAllModalOpen(false)}
                onConfirm={() => {
                    clearAll();
                    setIsClearAllModalOpen(false);
                }}
                title="確認清除所有項目"
                confirmText="全部清除"
            >
                <p>您確定要清除購物清單中的所有項目嗎？此操作無法復原。</p>
            </ConfirmationModal>
            <ImportSourceModal
                isOpen={isImportSourceModalOpen}
                onClose={() => setIsImportSourceModalOpen(false)}
                onTriggerLocalFile={handleTriggerLocalFile}
                title="從何處匯入購物清單？"
            />
            <ImportOptionsModal
                isOpen={isImportOptionsModalOpen}
                onClose={() => setIsImportOptionsModalOpen(false)}
                onMerge={handleMergeImport}
                onReplace={handleReplaceImport}
                itemCount={importedData?.length || 0}
                title="匯入購物清單"
                mergeText="合併至現有清單"
                replaceText="取代現有清單"
                bodyText={(count) => (
                    <>
                        <p>在匯入的檔案中找到了 <span className="font-bold text-blue-600">{count}</span> 個項目。</p>
                        <p className="mt-2">您希望如何處理這些項目？</p>
                    </>
                )}
            />
        </>
    );
};
