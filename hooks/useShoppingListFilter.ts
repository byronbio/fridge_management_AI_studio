
import { useState, useMemo } from 'react';
import { ShoppingListItem } from '../types/ui';

export const useShoppingListFilter = (items: ShoppingListItem[]) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) {
        return items;
    }

    const lowercasedQuery = searchQuery.trim().toLowerCase();

    return items.filter(item => 
        item.name_zh.toLowerCase().includes(lowercasedQuery)
    );
  }, [items, searchQuery]);

  return {
    searchQuery,
    setSearchQuery,
    filteredItems,
  };
};