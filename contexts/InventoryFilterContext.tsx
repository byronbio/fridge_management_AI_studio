import React, { createContext, useContext, ReactNode } from 'react';
import { useInventoryFilter } from '../hooks/useInventoryFilter';
import { useInventoryContext } from './InventoryContext';
import { ExpirationFilterOption, SortOption } from '../types/ui';
import { InventoryItem } from '../types/inventory';

// Define the shape of the context data
interface InventoryFilterContextType {
  activeCategory: string;
  setActiveCategory: (category: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  availableCategories: string[];
  filteredItems: InventoryItem[];
  sortOption: SortOption;
  setSortOption: (option: SortOption) => void;
  expirationFilter: ExpirationFilterOption;
  setExpirationFilter: (filter: ExpirationFilterOption) => void;
}

const InventoryFilterContext = createContext<InventoryFilterContextType | undefined>(undefined);

// Create the provider component
export const InventoryFilterProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // The provider gets the full inventory list from the main InventoryContext...
  const { inventory } = useInventoryContext();
  // ...and uses the custom hook to manage all filtering logic.
  const filterManager = useInventoryFilter(inventory);

  return (
    <InventoryFilterContext.Provider value={filterManager}>
      {children}
    </InventoryFilterContext.Provider>
  );
};

// Create a custom hook for easy consumption of the context
export const useInventoryFilterContext = () => {
  const context = useContext(InventoryFilterContext);
  if (context === undefined) {
    throw new Error('useInventoryFilterContext must be used within an InventoryFilterProvider');
  }
  return context;
};
