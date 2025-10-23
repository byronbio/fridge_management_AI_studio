
import React, { createContext, useContext, ReactNode } from 'react';
import { useShoppingListFilter } from '../hooks/useShoppingListFilter';
import { useShoppingListContext } from './ShoppingListContext';
import { ShoppingListItem } from '../types/ui';

interface ShoppingListFilterContextType {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filteredItems: ShoppingListItem[];
}

const ShoppingListFilterContext = createContext<ShoppingListFilterContextType | undefined>(undefined);

export const ShoppingListFilterProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { shoppingList } = useShoppingListContext();
  const filterManager = useShoppingListFilter(shoppingList);

  return (
    <ShoppingListFilterContext.Provider value={filterManager}>
      {children}
    </ShoppingListFilterContext.Provider>
  );
};

export const useShoppingListFilterContext = () => {
  const context = useContext(ShoppingListFilterContext);
  if (context === undefined) {
    throw new Error('useShoppingListFilterContext must be used within a ShoppingListFilterProvider');
  }
  return context;
};