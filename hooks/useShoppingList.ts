
import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { ShoppingListItem } from '../types/ui';
import { FoodCategory } from '../types/inventory';

interface NewShoppingItem {
    name_zh: string;
    category: FoodCategory;
}

export const useShoppingList = (storageKey: string | null) => {
  const [shoppingList, setShoppingList] = useLocalStorage<ShoppingListItem[]>(storageKey, []);

  const addItemToShoppingList = useCallback((newItemData: NewShoppingItem) => {
    if (!newItemData.name_zh.trim()) return;
    const trimmedName = newItemData.name_zh.trim();
    
    setShoppingList(prev => {
      // Prevent duplicates using the most up-to-date state
      if (prev.some(item => item.name_zh === trimmedName)) {
        return prev;
      }
      const newItem: ShoppingListItem = {
        id: `${Date.now()}-${trimmedName}-${Math.random()}`,
        name_zh: trimmedName,
        category: newItemData.category,
        isChecked: false,
      };
      return [...prev, newItem].sort((a,b) => 
        a.category.localeCompare(b.category) || a.name_zh.localeCompare(b.name_zh, 'zh-Hant')
      );
    });
  }, [setShoppingList]);

  const addItemsToShoppingList = useCallback((newItems: NewShoppingItem[]) => {
    if (!newItems || newItems.length === 0) return;

    setShoppingList(prevList => {
        const existingNames = new Set(prevList.map(item => item.name_zh));

        const itemsToAdd: ShoppingListItem[] = [];
        newItems.forEach(newItem => {
            const trimmedName = newItem.name_zh.trim();
            if (trimmedName && !existingNames.has(trimmedName)) {
                itemsToAdd.push({
                    id: `${Date.now()}-${trimmedName}-${Math.random()}`,
                    name_zh: trimmedName,
                    category: newItem.category,
                    isChecked: false,
                });
                existingNames.add(trimmedName);
            }
        });
        
        if (itemsToAdd.length === 0) {
            return prevList;
        }

        return [...prevList, ...itemsToAdd].sort((a,b) => 
            a.category.localeCompare(b.category) || a.name_zh.localeCompare(b.name_zh, 'zh-Hant')
        );
    });
  }, [setShoppingList]);

  const toggleItem = useCallback((id: string) => {
    setShoppingList(prev =>
      prev.map(item =>
        item.id === id ? { ...item, isChecked: !item.isChecked } : item
      )
    );
  }, [setShoppingList]);

  const deleteItem = useCallback((id: string) => {
    setShoppingList(prev => prev.filter(item => item.id !== id));
  }, [setShoppingList]);

  const clearPurchased = useCallback(() => {
    setShoppingList(prev => prev.filter(item => !item.isChecked));
  }, [setShoppingList]);

  const clearAll = useCallback(() => {
    setShoppingList([]);
  }, [setShoppingList]);

  const replaceShoppingList = useCallback((newShoppingList: ShoppingListItem[]) => {
    setShoppingList(newShoppingList);
  }, [setShoppingList]);

  return {
    shoppingList,
    addItemToShoppingList,
    addItemsToShoppingList,
    toggleItem,
    deleteItem,
    clearPurchased,
    clearAll,
    replaceShoppingList,
  };
};
