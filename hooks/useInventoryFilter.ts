import { useState, useMemo } from 'react';
import { InventoryItem } from '../types/inventory';
import { SortOption, ExpirationFilterOption } from '../types/ui';
import { getExpirationInfo } from '../utils/formatting';

type Sorter = (a: InventoryItem, b: InventoryItem) => number;

const expirationSorter: Sorter = (a, b) => {
  const getDateValue = (dateString: string | undefined): number => {
    // Return a very large number for items without an expiration date to sort them last.
    if (!dateString) return Infinity;
    // The 'T00:00:00' ensures the date is parsed in the user's local timezone.
    return new Date(`${dateString}T00:00:00`).getTime();
  };

  const timeA = getDateValue(a.expirationDate);
  const timeB = getDateValue(b.expirationDate);

  // Sort primarily by date in ascending order.
  // Expired items (smaller timestamp) will come first.
  if (timeA !== timeB) {
    return timeA - timeB;
  }
  
  // If dates are the same, sort by name as a secondary criterion.
  return a.name_zh.localeCompare(b.name_zh, 'zh-Hant');
};


const sorters: Record<SortOption, Sorter> = {
  expiration: expirationSorter,
  name: (a, b) => a.name_zh.localeCompare(b.name_zh, 'zh-Hant'),
  category: (a, b) => a.category.localeCompare(b.category) || a.name_zh.localeCompare(b.name_zh, 'zh-Hant'),
};


export const useInventoryFilter = (items: InventoryItem[]) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOption, setSortOption] = useState<SortOption>('expiration');
  const [expirationFilter, setExpirationFilter] = useState<ExpirationFilterOption>('all');
  
  const availableCategories = useMemo(() => {
    const categories = new Set(items.map(item => item.category));
    return ['All', ...Array.from(categories).sort()];
  }, [items]);

  const filteredItems = useMemo(() => {
    let processedItems = items.filter(item => {
        const categoryMatch = activeCategory === 'All' || item.category === activeCategory;
        
        const searchMatch = !searchQuery.trim() || 
                              item.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
                              item.name_zh.includes(searchQuery.trim());
        
        let expirationMatch = true;
        if (expirationFilter !== 'all') {
            const expInfo = getExpirationInfo(item.expirationDate);
            if (!expInfo) {
                expirationMatch = false;
            } else {
                if (expirationFilter === 'expired') {
                    expirationMatch = expInfo.text.includes('已過期');
                } else if (expirationFilter === 'expiringSoon') {
                    expirationMatch = (expInfo.text.includes('天後到期') || expInfo.text.includes('今天到期'));
                } else {
                  expirationMatch = false; 
                }
            }
        }
        
        return categoryMatch && searchMatch && expirationMatch;
    });

    const sorter = sorters[sortOption] || sorters.expiration;
    processedItems.sort(sorter);

    return processedItems;
  }, [items, activeCategory, searchQuery, sortOption, expirationFilter]);

  return {
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    availableCategories,
    filteredItems,
    sortOption,
    setSortOption,
    expirationFilter,
    setExpirationFilter,
  };
};