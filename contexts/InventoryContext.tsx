

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { InventoryItem, ApiInventoryItem } from '../types/inventory';
import { useInventory } from '../hooks/useInventory';
import { ModalState } from '../types/ui';
import { useExpiringItems } from '../hooks/useExpiringItems';
import { parseItemsFromPrompt } from '../services/geminiService';

interface InventoryContextType {
  inventory: InventoryItem[];
  addItems: (items: ApiInventoryItem[]) => void;
  replaceInventory: (newInventory: InventoryItem[]) => void;
  requestDeleteItem: (id: string) => void;
  updateItemQuantity: (id: string, newQuantity: number) => void;
  updateItemName: (id: string, newNameZh: string) => Promise<void>;
  requestClearAll: () => void;
  modalState: ModalState | null;
  confirmModal: () => void;
  closeModal: () => void;
  expiringItems: InventoryItem[];
  isNotificationDismissed: boolean;
  dismissNotification: () => void;
  processInput: (prompt: string) => Promise<void>;
  addPurchasedItems: (itemNames: string[]) => Promise<void>;
  isProcessing: boolean;
  error: string | null;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export const InventoryProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const storageKey = 'fridgeInventory';
  
  const {
    inventory,
    addItems,
    updateItemQuantity,
    updateItemName,
    requestDeleteItem,
    requestClearAll,
    modalState,
    confirmModal,
    closeModal,
    replaceInventory,
  } = useInventory(storageKey);

  const {
    expiringItems,
    isNotificationDismissed,
    dismissNotification,
  } = useExpiringItems(inventory);

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processInput = useCallback(async (prompt: string) => {
    if (!prompt.trim()) return;

    setIsProcessing(true);
    setError(null);

    try {
      const newItems: ApiInventoryItem[] = await parseItemsFromPrompt(prompt);
      if (newItems.length > 0) {
        addItems(newItems);
      } else if (prompt.trim()) {
        setError("無法從您的輸入中識別任何物品。請嘗試不同的描述，例如：'3 顆蘋果'。");
      }
    } catch (err) {
      console.error("Error processing input:", err);
      setError("抱歉，無法處理您的請求。請再試一次。");
    } finally {
      setIsProcessing(false);
    }
  }, [addItems]);

  const addPurchasedItems = useCallback(async (itemNames: string[]) => {
    if (itemNames.length === 0) return;
    // For purchased items, we create a simple prompt.
    // The Gemini model is smart enough to parse this.
    const prompt = itemNames.join('、');
    await processInput(prompt);
  }, [processInput]);

  const value = {
    inventory,
    addItems,
    replaceInventory,
    requestDeleteItem,
    updateItemQuantity,
    updateItemName,
    requestClearAll,
    modalState,
    confirmModal,
    closeModal,
    expiringItems,
    isNotificationDismissed,
    dismissNotification,
    processInput,
    addPurchasedItems,
    isProcessing,
    error,
  };

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventoryContext = () => {
  const context = useContext(InventoryContext);
  if (context === undefined) {
    throw new Error('useInventoryContext must be used within an InventoryProvider');
  }
  return context;
};