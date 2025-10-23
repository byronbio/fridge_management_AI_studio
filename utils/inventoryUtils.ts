
import { InventoryItem, ApiInventoryItem } from '../types/inventory';

/**
 * Merges new items into the existing inventory, updating quantities or adding new entries.
 * @param prevInventory The current list of inventory items.
 * @param newItems The new items to be added.
 * @returns A new, sorted array of inventory items.
 */
export const mergeInventory = (
  prevInventory: InventoryItem[],
  newItems: ApiInventoryItem[]
): InventoryItem[] => {
  const updatedInventory = [...prevInventory];

  newItems.forEach((newItem) => {
    const existingItemIndex = updatedInventory.findIndex(
      (item) =>
        item.name.toLowerCase() === newItem.name.toLowerCase() &&
        item.unit.toLowerCase() === newItem.unit.toLowerCase() &&
        item.expirationDate === newItem.expirationDate
    );

    if (existingItemIndex > -1) {
      updatedInventory[existingItemIndex].quantity += newItem.quantity;
    } else {
      updatedInventory.push({
        ...newItem,
        id: `${Date.now()}-${newItem.name}-${Math.random()}`,
      });
    }
  });

  // Sort the final list
  return updatedInventory.sort((a, b) => {
    const aDate = a.expirationDate ? new Date(a.expirationDate).getTime() : Infinity;
    const bDate = b.expirationDate ? new Date(b.expirationDate).getTime() : Infinity;

    if (aDate < bDate) return -1;
    if (aDate > bDate) return 1;

    return a.name.localeCompare(b.name);
  });
};
