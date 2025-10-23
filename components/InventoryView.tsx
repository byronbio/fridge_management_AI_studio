import React, { useRef } from 'react';
import { useInventoryContext } from '../contexts/InventoryContext';
import { InputArea } from './InputArea';
import { InventorySummary } from './InventorySummary';
import { ExpiringItemsNotification } from './ExpiringItemsNotification';
import { InventoryList } from './InventoryList';

interface InventoryViewProps {
  shouldScroll: boolean;
  onScrollComplete: () => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({ shouldScroll, onScrollComplete }) => {
  const {
    inventory,
    expiringItems,
    isNotificationDismissed,
    dismissNotification,
    error,
    processInput,
    isProcessing,
  } = useInventoryContext();
  const inventoryListRef = useRef<HTMLDivElement>(null);

  const scrollToInventoryList = () => {
    setTimeout(() => {
      inventoryListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  React.useEffect(() => {
    if (shouldScroll) {
      scrollToInventoryList();
      onScrollComplete();
    }
  }, [shouldScroll, onScrollComplete]);

  return (
    <>
      <InputArea
        onSubmit={processInput}
        isProcessing={isProcessing}
        view="inventory"
      />
      {inventory.length > 0 && (
        <InventorySummary 
          onSummaryClick={scrollToInventoryList}
        />
      )}
      {expiringItems.length > 0 && !isNotificationDismissed && (
        <ExpiringItemsNotification
          items={expiringItems}
          onDismiss={dismissNotification}
        />
      )}
      {error && (
        <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-center">
          {error}
        </div>
      )}
      <InventoryList
        ref={inventoryListRef}
      />
    </>
  );
};
