import { useState, useMemo, useEffect, useRef } from 'react';
import { InventoryItem } from '../types/inventory';

export const useExpiringItems = (inventory: InventoryItem[]) => {
  const [isNotificationDismissed, setIsNotificationDismissed] = useState(false);

  // Memoize the list of expiring items to prevent recalculation on every render
  const expiringItems = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return inventory
      .filter(item => {
        if (!item.expirationDate) return false;

        // Use local timezone parsing for consistency by appending 'T00:00:00'.
        const expirationDate = new Date(`${item.expirationDate}T00:00:00`);

        const diffTime = expirationDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        return diffDays <= 3;
      })
      .sort((a, b) => { // Sort them so the soonest to expire are first
        // Dates are already parsed as local, so direct comparison is fine.
        const dateA = new Date(`${a.expirationDate!}T00:00:00`).getTime();
        const dateB = new Date(`${b.expirationDate!}T00:00:00`).getTime();
        return dateA - dateB;
      });
  }, [inventory]);

  // Create a stable string of IDs to track changes in the expiring items list
  const expiringItemIds = useMemo(() => expiringItems.map(i => i.id).join(','), [expiringItems]);
  const prevExpiringItemIdsRef = useRef(expiringItemIds);

  // Show notification again if the list of expiring items changes
  useEffect(() => {
    if (expiringItemIds !== prevExpiringItemIdsRef.current) {
      setIsNotificationDismissed(false);
      prevExpiringItemIdsRef.current = expiringItemIds;
    }
  }, [expiringItemIds]);

  const dismissNotification = () => setIsNotificationDismissed(true);

  return {
    expiringItems,
    isNotificationDismissed,
    dismissNotification,
  };
};