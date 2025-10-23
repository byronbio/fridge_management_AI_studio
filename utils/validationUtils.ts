
import { InventoryItem, FoodCategory } from '../types/inventory';
import { ShoppingListItem } from '../types/ui';
import { foodCategories } from '../constants/categories';

export const isValidInventoryArray = (data: any): data is InventoryItem[] => {
    if (!Array.isArray(data)) return false;
    return data.every(item => 
      typeof item === 'object' && item !== null &&
      typeof item.id === 'string' &&
      typeof item.name === 'string' &&
      typeof item.name_zh === 'string' &&
      typeof item.quantity === 'number' &&
      typeof item.unit === 'string' &&
      typeof item.unit_zh === 'string' &&
      typeof item.category === 'string' &&
      foodCategories.includes(item.category as FoodCategory) &&
      (item.expirationDate === undefined || typeof item.expirationDate === 'string')
    );
};

export const isValidShoppingListArray = (data: any): data is ShoppingListItem[] => {
    if (!Array.isArray(data)) return false;
    return data.every(item => 
      typeof item === 'object' && item !== null &&
      typeof item.id === 'string' &&
      typeof item.name_zh === 'string' &&
      typeof item.category === 'string' &&
      foodCategories.includes(item.category as FoodCategory) &&
      typeof item.isChecked === 'boolean'
    );
};
