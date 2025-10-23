
import React, { createContext, useContext, ReactNode, useCallback, useState } from 'react';
import { useShoppingList } from '../hooks/useShoppingList';
import { ShoppingListItem } from '../types/ui';
import { parseShoppingListFromPrompt, ParsedShoppingListItem } from '../services/geminiService';
import { FoodCategory } from '../types/inventory';

interface NewShoppingItem {
    name_zh: string;
    category: FoodCategory;
}

interface ShoppingListContextType {
  shoppingList: ShoppingListItem[];
  addItemToShoppingList: (item: NewShoppingItem) => void;
  addItemsToShoppingList: (items: ParsedShoppingListItem[]) => void;
  toggleItem: (id: string) => void;
  deleteItem: (id: string) => void;
  clearPurchased: () => void;
  clearAll: () => void;
  replaceShoppingList: (items: ShoppingListItem[]) => void;
  processShoppingListInput: (prompt: string) => Promise<void>;
  isProcessing: boolean;
  error: string | null;
}

const ShoppingListContext = createContext<ShoppingListContextType | undefined>(undefined);

export const ShoppingListProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const storageKey = 'shoppingList';
  const shoppingListManager = useShoppingList(storageKey);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processShoppingListInput = useCallback(async (prompt: string) => {
    if (!prompt.trim()) return;

    setIsProcessing(true);
    setError(null);
    try {
        const itemNames = await parseShoppingListFromPrompt(prompt);
        shoppingListManager.addItemsToShoppingList(itemNames);
    } catch (err) {
        console.error("Error processing shopping list input:", err);
        setError("抱歉，無法處理您的請求。請再試一次。");
    } finally {
        setIsProcessing(false);
    }
  }, [shoppingListManager]);

  const value = {
      ...shoppingListManager,
      processShoppingListInput,
      isProcessing,
      error
  };

  return (
    <ShoppingListContext.Provider value={value}>
      {children}
    </ShoppingListContext.Provider>
  );
};

export const useShoppingListContext = () => {
  const context = useContext(ShoppingListContext);
  if (context === undefined) {
    throw new Error('useShoppingListContext must be used within a ShoppingListProvider');
  }
  return context;
};
