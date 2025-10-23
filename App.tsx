
import React, { useState } from 'react';
import { ConfirmationModal } from './components/ConfirmationModal';
import { Header } from './components/Header';
import { InventoryProvider, useInventoryContext } from './contexts/InventoryContext';
import { InventoryFilterProvider } from './contexts/InventoryFilterContext';
import { ShoppingListProvider, useShoppingListContext } from './contexts/ShoppingListContext';
import { ShoppingListFilterProvider } from './contexts/ShoppingListFilterContext';
import { ViewSwitcher } from './components/ViewSwitcher';
import { InventoryView } from './components/InventoryView';
import { ShoppingListView } from './components/ShoppingListView';


const AppContent: React.FC = () => {
  const { modalState, closeModal, confirmModal, addPurchasedItems, isProcessing: isInventoryProcessing } = useInventoryContext();
  const { shoppingList, clearPurchased } = useShoppingListContext();
  const [activeView, setActiveView] = useState<'inventory' | 'shopping'>('inventory');
  const [shouldScrollToInventory, setShouldScrollToInventory] = useState(false);
  
  const handlePurchaseComplete = () => {
    setActiveView('inventory');
    setShouldScrollToInventory(true);
  };

  const handleMoveItems = async () => {
    const purchasedItems = shoppingList.filter(i => i.isChecked);
    const itemNames = purchasedItems.map(i => i.name_zh);
    
    if (itemNames.length === 0) return;
    
    await addPurchasedItems(itemNames);
    clearPurchased();
    handlePurchaseComplete();
  };

  return (
    <>
      <div className="min-h-screen bg-gray-50 font-sans text-gray-800 flex flex-col items-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-4xl mx-auto">
          <Header />
          <main>
            <ViewSwitcher 
              activeView={activeView}
              setActiveView={setActiveView}
              shoppingItemCount={shoppingList.filter(i => !i.isChecked).length}
            />
            
            {activeView === 'inventory' ? (
              <InventoryView 
                shouldScroll={shouldScrollToInventory}
                onScrollComplete={() => setShouldScrollToInventory(false)}
              />
            ) : (
              <ShoppingListView 
                onMoveItems={handleMoveItems}
                isMovingItems={isInventoryProcessing}
              />
            )}
          </main>
        </div>
      </div>
      <ConfirmationModal
        isOpen={!!modalState}
        onClose={closeModal}
        onConfirm={confirmModal}
        title={modalState?.type === 'clearAll' ? "確認刪除" : `刪除 ${modalState?.item?.name_zh}？`}
        confirmText={modalState?.type === 'clearAll' ? '全部刪除' : '刪除'}
      >
        <p>
          {modalState?.type === 'clearAll'
              ? "您確定要刪除庫存中的所有物品嗎？此操作無法復原。"
              : `您確定要刪除 ${modalState?.item?.name_zh} (${modalState?.item?.quantity} ${modalState?.item?.unit_zh}) 嗎？此操作無法復原。`
          }
        </p>
      </ConfirmationModal>
    </>
  );
};

const App: React.FC = () => {
  return (
    <InventoryProvider>
      <ShoppingListProvider>
        <InventoryFilterProvider>
          <ShoppingListFilterProvider>
            <AppContent />
          </ShoppingListFilterProvider>
        </InventoryFilterProvider>
      </ShoppingListProvider>
    </InventoryProvider>
  );
};

export default App;