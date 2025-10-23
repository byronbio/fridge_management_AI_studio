export type FoodCategory =
  | 'Fruit'
  | 'Vegetable'
  | 'Dairy'
  | 'Meat'
  | 'Egg'
  | 'Legume'
  | 'Carbohydrate'
  | 'Bakery'
  | 'Beverages'
  | 'Condiments'
  | 'Pantry'
  | 'Leftovers'
  | 'Other';

export interface InventoryItem {
  id: string;
  name: string;
  name_zh: string;
  quantity: number;
  unit: string;
  unit_zh: string;
  category: FoodCategory;
  expirationDate?: string; // Stored as "YYYY-MM-DD"
}

// The type from the Gemini API doesn't include the client-side ID.
export type ApiInventoryItem = Omit<InventoryItem, 'id'>;

// Type for the raw, unvalidated item from the API response
export type RawApiInventoryItem = {
  name?: string;
  name_zh?: string;
  quantity?: number;
  unit?: string;
  unit_zh?: string;
  category?: string;
  expirationDate?: string;
};
