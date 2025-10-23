import React from 'react';
import { useShoppingListContext } from '../contexts/ShoppingListContext';
import { useShoppingListFilterContext } from '../contexts/ShoppingListFilterContext';
import { InputArea } from './InputArea';
import { ShoppingList } from './ShoppingList';

interface ShoppingListViewProps {
  onMoveItems: () => Promise<void>;
  isMovingItems: boolean;
}

export const ShoppingListView: React.FC<ShoppingListViewProps> = ({ onMoveItems, isMovingItems }) => {
  const {
    processShoppingListInput,
    isProcessing,
    error,
  } = useShoppingListContext();
  const {
    filteredItems,
  } = useShoppingListFilterContext();

  return (
    <>
      <InputArea
        onSubmit={processShoppingListInput}
        isProcessing={isProcessing}
        view="shopping"
      />
      {error && (
          <div className="my-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-center">
              {error}
          </div>
      )}
      <ShoppingList
        onMoveItems={onMoveItems}
        isMovingItems={isMovingItems}
        items={filteredItems}
      />
    </>
  );
};