

import { useState, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { InventoryItem, ApiInventoryItem } from '../types/inventory';
import { mergeInventory } from '../utils/inventoryUtils';
import { ModalState } from '../types/ui';
import { parseItemsFromPrompt } from '../services/geminiService';

export const useInventory = (storageKey: string | null) => {
  const [inventory, setInventory] = useLocalStorage<InventoryItem[]>(storageKey, []);
  const [modalState, setModalState] = useState<ModalState>(null);

  const addItems = useCallback((newItems: ApiInventoryItem[]) => {
    if (newItems.length > 0) {
      setInventory(prev => mergeInventory(prev, newItems));
    }
  }, [setInventory]);

  const updateItemQuantity = useCallback((id: string, newQuantity: number) => {
    const itemToUpdate = inventory.find(i => i.id === id);
    if (!itemToUpdate) return;

    if (newQuantity <= 0) {
      setModalState({ type: 'deleteItem', item: itemToUpdate });
    } else {
      setInventory(prev => prev.map(item =>
        item.id === id ? { ...item, quantity: newQuantity } : item
      ));
    }
  }, [inventory, setInventory]);

  const updateItemName = useCallback(async (id: string, newNameZh: string) => {
    // Use a simple prompt. "1" is a neutral quantity.
    const parsedItems = await parseItemsFromPrompt(`1 ${newNameZh}`);
  
    if (parsedItems.length === 0) {
      throw new Error("無法辨識新的物品名稱。");
    }
    const parsedInfo = parsedItems[0];
  
    setInventory(prev => prev.map(item => {
      if (item.id === id) {
        return {
          ...item, // Keep original id, quantity, expirationDate
          name: parsedInfo.name,
          name_zh: parsedInfo.name_zh,
          unit: parsedInfo.unit,
          unit_zh: parsedInfo.unit_zh,
          category: parsedInfo.category,
        };
      }
      return item;
    }));
  }, [setInventory]);

  const requestDeleteItem = useCallback((id: string) => {
    const item = inventory.find(i => i.id === id);
    if (item) {
      setModalState({ type: 'deleteItem', item });
    }
  }, [inventory]);

  const requestClearAll = useCallback(() => {
    if (inventory.length > 0) {
      setModalState({ type: 'clearAll' });
    }
  }, [inventory.length]);

  const confirmModal = useCallback(() => {
    if (!modalState) return;
    const { type, item } = modalState;

    if (type === 'clearAll') {
      setInventory([]);
    } else if (type === 'deleteItem' && item) {
      setInventory(prev => prev.filter(i => i.id !== item.id));
    }
    setModalState(null);
  }, [modalState, setInventory]);

  const closeModal = useCallback(() => {
    setModalState(null);
  }, []);

  const replaceInventory = useCallback((newInventory: InventoryItem[]) => {
    setInventory(newInventory);
  }, [setInventory]);

  return {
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
  };
};