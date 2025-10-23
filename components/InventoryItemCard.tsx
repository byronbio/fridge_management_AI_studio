

import React, { useState, memo, useRef, useEffect } from 'react';
import { TrashIcon, CalendarIcon, MinusIcon, PlusIcon, ShoppingCartIcon, CheckIcon, PencilIcon, SpinnerIcon } from './icons/Icons';
import { InventoryItem } from '../types/inventory';
import { getExpirationInfo } from '../utils/formatting';
import { CategoryTag } from './CategoryTag';
import { useInventoryContext } from '../contexts/InventoryContext';
import { useShoppingListContext } from '../contexts/ShoppingListContext';

interface InventoryItemCardProps {
    item: InventoryItem;
}

export const InventoryItemCard: React.FC<InventoryItemCardProps> = memo(({ item }) => {
    const { requestDeleteItem, updateItemQuantity, updateItemName } = useInventoryContext();
    const { addItemToShoppingList } = useShoppingListContext();
    const expirationInfo = getExpirationInfo(item.expirationDate);
    const itemClassName = expirationInfo ? expirationInfo.itemClassName : 'bg-white hover:bg-gray-50 border border-gray-200';
    const [isAdded, setIsAdded] = useState(false);

    const [isEditing, setIsEditing] = useState(false);
    const [editedName, setEditedName] = useState(item.name_zh);
    const [isUpdating, setIsUpdating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [isEditing]);

    const handleAddToCart = () => {
        addItemToShoppingList({ name_zh: item.name_zh, category: item.category });
        setIsAdded(true);
        setTimeout(() => setIsAdded(false), 2000); // Reset after 2s
    };

    const handleEditClick = () => {
        setEditedName(item.name_zh);
        setError(null);
        setIsEditing(true);
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditedName(item.name_zh);
        setError(null);
    };

    const handleSaveEdit = async () => {
        if (isUpdating) return;

        const newName = editedName.trim();
        if (!newName) {
            setError("名稱不能為空。");
            return;
        }

        if (newName === item.name_zh) {
            setIsEditing(false);
            return;
        }
        
        setIsUpdating(true);
        setError(null);
        try {
            await updateItemName(item.id, newName);
            setIsEditing(false);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "更新失敗");
            // Don't cancel edit on error, let the user fix it or cancel
        } finally {
            setIsUpdating(false);
        }
    };
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleSaveEdit();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            handleCancelEdit();
        }
    };

    return (
        <li
            className={`group flex flex-col justify-between p-4 rounded-xl shadow-sm transition-all duration-200 ${itemClassName}`}
        >
            <div>
                <div className="flex items-start justify-between w-full gap-2">
                    <div className="flex-grow">
                         {isEditing ? (
                            <div className="relative">
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={editedName}
                                    onChange={(e) => setEditedName(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    onBlur={handleCancelEdit} // Cancel on blur
                                    disabled={isUpdating}
                                    className={`font-medium text-xl text-gray-700 bg-white border rounded-md px-2 py-1 w-full focus:outline-none focus:ring-2 ${error ? 'border-red-500 ring-red-300' : 'border-blue-500 ring-blue-300'}`}
                                />
                                {isUpdating && <SpinnerIcon className="w-5 h-5 text-blue-500 absolute right-2 top-1/2 -translate-y-1/2" />}
                                {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={handleEditClick}
                                    className="p-1 rounded-full text-gray-400 hover:text-blue-500 hover:bg-blue-100 transition-colors flex-shrink-0"
                                    aria-label={`編輯 ${item.name_zh} 的名稱`}
                                >
                                    <PencilIcon className="w-5 h-5" />
                                </button>
                                <p className="font-medium text-xl text-gray-700 break-words">{item.name_zh}</p>
                            </div>
                        )}
                        <div className="flex items-center gap-2 text-gray-600 mt-2">
                            <button
                                onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                                className="p-1.5 rounded-full bg-gray-200/70 hover:bg-gray-300 text-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                                aria-label={`減少 ${item.name_zh} 的數量`}
                            >
                                <MinusIcon className="w-4 h-4" />
                            </button>
                            <span className="font-semibold text-center min-w-[5rem] text-lg">{`${item.quantity} ${item.unit_zh}`}</span>
                            <button
                                onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                                className="p-1.5 rounded-full bg-gray-200/70 hover:bg-gray-300 text-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                                aria-label={`增加 ${item.name_zh} 的數量`}
                            >
                                <PlusIcon className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        <button
                            onClick={() => requestDeleteItem(item.id)}
                            className="p-2 rounded-full text-gray-400 group-hover:text-red-500 group-hover:bg-red-100 transition-all duration-200 focus:ring-2 focus:ring-red-500"
                            aria-label={`刪除 ${item.name_zh}`}
                        >
                            <TrashIcon className="w-5 h-5" />
                        </button>
                        <button
                            onClick={handleAddToCart}
                            disabled={isAdded}
                            className="p-2 rounded-full text-gray-400 group-hover:text-blue-500 group-hover:bg-blue-100 transition-all duration-200 focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                            aria-label={`新增 ${item.name_zh} 到購物清單`}
                        >
                            {isAdded ? <CheckIcon className="w-5 h-5 text-green-500" /> : <ShoppingCartIcon className="w-5 h-5" />}
                        </button>
                    </div>
                </div>
                {expirationInfo && (
                    <div className="mt-3">
                        <span className={`inline-flex items-center gap-1.5 text-base font-semibold px-2 py-1 rounded-full ${expirationInfo.tagClassName}`}>
                            <CalendarIcon className="w-4 h-4" />
                            {expirationInfo.text}
                        </span>
                    </div>
                )}
            </div>

            <div className="mt-3 pt-3 border-t border-black/10 w-full">
                <CategoryTag category={item.category} />
            </div>
        </li>
    );
});