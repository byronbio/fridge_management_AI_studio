
import React, { useMemo, useState, useRef, useCallback, memo } from 'react';
import { NoSymbolIcon, ArrowUpTrayIcon, ArrowDownTrayIcon } from './icons/Icons';
import { InventoryItem, ApiInventoryItem } from '../types/inventory';
import { InventoryItemCard } from './InventoryItemCard';
import { categoryStyles, categoryTranslations } from '../constants/categories';
import { InventoryControls } from './InventoryControls';
import { useInventoryContext } from '../contexts/InventoryContext';
import { useInventoryFilterContext } from '../contexts/InventoryFilterContext';
import { AIQueryModal } from './AIQueryModal';
import { ImportOptionsModal } from './ImportOptionsModal';
import { ImportSourceModal } from './ImportSourceModal';
import { isValidInventoryArray } from '../utils/validationUtils';

interface InventoryListProps {}

// Sub-component for displaying items in groups by category
const GroupedListView: React.FC<{ groupedItems: Record<string, InventoryItem[]> }> = memo(({ groupedItems }) => (
    <div className="space-y-8">
        {Object.entries(groupedItems).map(([category, categoryItems]: [string, InventoryItem[]]) => {
            const style = categoryStyles[category as keyof typeof categoryStyles];
            return (
                <section key={category}>
                    <div className={`flex items-center gap-3 mb-4 pb-2 border-b-2 ${style.border}`}>
                        <h3 className={`text-xl font-bold ${style.text}`}>{categoryTranslations[category as keyof typeof categoryTranslations] || category}</h3>
                        <span className={`px-2.5 py-0.5 text-sm font-semibold rounded-full ${style.bg} ${style.text}`}>{categoryItems.length}</span>
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {categoryItems.map((item) => (
                            <InventoryItemCard key={item.id} item={item} />
                        ))}
                    </ul>
                </section>
            )
        })}
    </div>
));

// Sub-component for displaying items in a simple grid
const GridListView: React.FC<{ items: InventoryItem[] }> = memo(({ items }) => (
    <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((item) => (
            <InventoryItemCard key={item.id} item={item} />
        ))}
    </ul>
));

export const InventoryList = React.forwardRef<HTMLDivElement, InventoryListProps>((props, ref) => {
  const { inventory, requestClearAll, addItems, replaceInventory } = useInventoryContext();
  const { filteredItems, activeCategory, sortOption } = useInventoryFilterContext();

  const [isAIQueryModalOpen, setIsAIQueryModalOpen] = useState(false);
  const [isImportOptionsModalOpen, setIsImportOptionsModalOpen] = useState(false);
  const [isImportSourceModalOpen, setIsImportSourceModalOpen] = useState(false);
  const [importedData, setImportedData] = useState<InventoryItem[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openAIQueryModal = useCallback(() => setIsAIQueryModalOpen(true), []);

  const groupedItems = useMemo(() => {
    if (activeCategory !== 'All' || sortOption !== 'category') return null;

    const sortedByCategory = [...filteredItems].sort((a,b) => a.category.localeCompare(b.category) || a.name_zh.localeCompare(b.name_zh, 'zh-Hant'));

    return sortedByCategory.reduce((acc, item) => {
      const category = item.category;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(item);
      return acc;
    }, {} as Record<string, InventoryItem[]>);
  }, [filteredItems, activeCategory, sortOption]);

  const handleExport = () => {
    if (inventory.length === 0) return;
    const dataStr = JSON.stringify(inventory, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const dateString = `${year}${month}${day}`;

    const linkElement = document.createElement('a');
    linkElement.href = url;
    linkElement.download = `inventory_${dateString}.json`;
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
        // Trim the text to remove potential Byte Order Marks (BOM) or whitespace.
        const data = JSON.parse(text.trim());

        if (isValidInventoryArray(data)) {
          setImportedData(data);
          setIsImportOptionsModalOpen(true);
        } else {
          alert("檔案格式不正確或已損毀。請確認檔案內容符合庫存格式。");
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
    const itemsToMerge: ApiInventoryItem[] = importedData.map(({ id, ...rest }) => rest);
    addItems(itemsToMerge);
    setIsImportOptionsModalOpen(false);
    setImportedData(null);
  };
  
  const handleReplaceImport = () => {
    if (!importedData) return;
    replaceInventory(importedData);
    setIsImportOptionsModalOpen(false);
    setImportedData(null);
  };

  const mainContent = inventory.length === 0 ? (
      <div ref={ref} className="text-center py-16 px-6 bg-white rounded-2xl shadow-lg">
        <h2 className="text-2xl font-semibold text-gray-800">您的冰箱是空的！</h2>
        <p className="mt-2 text-gray-500">使用上方的表單來新增您的第一個物品，或從檔案匯入。</p>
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
              aria-label="匯入庫存"
            >
              <ArrowDownTrayIcon className="w-5 h-5" />
              <span>從檔案匯入</span>
            </button>
        </div>
      </div>
    ) : (
      <div ref={ref} className="bg-white p-6 rounded-2xl shadow-lg">
          <div className="flex justify-between items-center mb-4 border-b pb-4 flex-wrap gap-4">
              <h2 className="text-2xl font-bold text-gray-800">冰箱裡有什麼？</h2>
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
                    className="flex items-center gap-2 px-3 py-2 text-base font-semibold text-blue-600 bg-blue-100 rounded-lg hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200"
                    aria-label="匯入庫存"
                  >
                    <ArrowDownTrayIcon className="w-5 h-5" />
                    <span>匯入</span>
                  </button>
                  <button
                    onClick={handleExport}
                    className="flex items-center gap-2 px-3 py-2 text-base font-semibold text-green-600 bg-green-100 rounded-lg hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors duration-200"
                    aria-label="匯出庫存"
                  >
                    <ArrowUpTrayIcon className="w-5 h-5" />
                    <span>匯出</span>
                  </button>
                  <button
                      onClick={requestClearAll}
                      className="flex items-center gap-2 px-3 py-2 text-base font-semibold text-red-600 bg-red-100 rounded-lg hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors duration-200"
                      aria-label="清除所有庫存物品"
                  >
                      <NoSymbolIcon className="w-5 h-5" />
                      <span>全部清除</span>
                  </button>
              </div>
          </div>

          <InventoryControls 
              onOpenAIQueryModal={openAIQueryModal}
          />

          {filteredItems.length === 0 ? (
              <div className="text-center py-10 px-6 bg-gray-50 rounded-lg">
                  <h3 className="text-xl font-semibold text-gray-700">找不到物品</h3>
                  <p className="mt-1 text-gray-500">試著調整您的搜尋或篩選條件。</p>
              </div>
          ) : groupedItems ? (
              <GroupedListView groupedItems={groupedItems} />
          ) : (
              <GridListView items={filteredItems} />
          )}
      </div>
    );

  return (
    <>
      {mainContent}
      <ImportSourceModal
        isOpen={isImportSourceModalOpen}
        onClose={() => setIsImportSourceModalOpen(false)}
        onTriggerLocalFile={handleTriggerLocalFile}
        title="從何處匯入庫存？"
      />
      <ImportOptionsModal
        isOpen={isImportOptionsModalOpen}
        onClose={() => setIsImportOptionsModalOpen(false)}
        onMerge={handleMergeImport}
        onReplace={handleReplaceImport}
        itemCount={importedData?.length || 0}
        title="匯入庫存"
        mergeText="合併至現有庫存"
        replaceText="取代現有庫存"
        bodyText={(count) => (
            <>
                <p>在匯入的檔案中找到了 <span className="font-bold text-blue-600">{count}</span> 個項目。</p>
                <p className="mt-2">您希望如何處理這些項目？</p>
            </>
        )}
      />
      <AIQueryModal
        isOpen={isAIQueryModalOpen}
        onClose={() => setIsAIQueryModalOpen(false)}
        inventory={inventory}
      />
    </>
  );
});
