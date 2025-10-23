import { InventoryItem, FoodCategory } from './inventory';

export type ModalState = { type: 'clearAll' | 'deleteItem'; item?: InventoryItem } | null;

export type SortOption = 'expiration' | 'name' | 'category';

export type ExpirationFilterOption = 'all' | 'expiringSoon' | 'expired';

export interface ShoppingListItem {
  id: string;
  name_zh: string;
  category: FoodCategory;
  isChecked: boolean;
}