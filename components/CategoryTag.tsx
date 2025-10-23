
import React, { memo } from 'react';
import { TagIcon } from './icons/Icons';
import { FoodCategory } from '../types/inventory';
import { categoryStyles, categoryTranslations } from '../constants/categories';

interface CategoryTagProps {
    category: FoodCategory;
}

export const CategoryTag: React.FC<CategoryTagProps> = memo(({ category }) => {
    const style = categoryStyles[category] || categoryStyles.Other;
    const translatedCategory = categoryTranslations[category] || category;
    return (
        <span className={`inline-flex items-center gap-1.5 text-sm font-semibold px-2 py-1 rounded-full ${style.bg} ${style.text}`}>
            <TagIcon className="w-3.5 h-3.5" />
            {translatedCategory}
        </span>
    );
});
