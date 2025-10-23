import { FoodCategory } from '../types/inventory';

export const foodCategories: FoodCategory[] = [
  'Fruit',
  'Vegetable',
  'Dairy',
  'Meat',
  'Egg',
  'Legume',
  'Carbohydrate',
  'Bakery',
  'Beverages',
  'Condiments',
  'Pantry',
  'Leftovers',
  'Other',
];

export const categoryStyles: Record<FoodCategory, { bg: string, text: string, border: string, ring: string }> = {
    Fruit:       { bg: 'bg-green-100',   text: 'text-green-800',   border: 'border-green-300', ring: 'ring-green-300' },
    Vegetable:   { bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-300', ring: 'ring-emerald-300' },
    Dairy:       { bg: 'bg-sky-100',     text: 'text-sky-800',     border: 'border-sky-300', ring: 'ring-sky-300' },
    Meat:        { bg: 'bg-rose-100',    text: 'text-rose-800',    border: 'border-rose-300', ring: 'ring-rose-300' },
    Egg:         { bg: 'bg-yellow-100',  text: 'text-yellow-800',  border: 'border-yellow-300', ring: 'ring-yellow-300' },
    Legume:      { bg: 'bg-lime-100',    text: 'text-lime-800',    border: 'border-lime-300', ring: 'ring-lime-300' },
    Carbohydrate:{ bg: 'bg-orange-100',  text: 'text-orange-800',  border: 'border-orange-300', ring: 'ring-orange-300' },
    Bakery:      { bg: 'bg-amber-100',   text: 'text-amber-800',   border: 'border-amber-300', ring: 'ring-amber-300' },
    Beverages:   { bg: 'bg-blue-100',    text: 'text-blue-800',    border: 'border-blue-300', ring: 'ring-blue-300' },
    Condiments:  { bg: 'bg-purple-100',  text: 'text-purple-800',  border: 'border-purple-300', ring: 'ring-purple-300' },
    Pantry:      { bg: 'bg-stone-100',   text: 'text-stone-800',   border: 'border-stone-300', ring: 'ring-stone-300' },
    Leftovers:   { bg: 'bg-violet-100',  text: 'text-violet-800',  border: 'border-violet-300', ring: 'ring-violet-300' },
    Other:       { bg: 'bg-slate-100',   text: 'text-slate-800',   border: 'border-slate-300', ring: 'ring-slate-300' },
};

export const categoryTranslations: Record<FoodCategory | 'All', string> = {
    'All': '全部',
    'Fruit': '水果',
    'Vegetable': '蔬菜',
    'Dairy': '乳製品',
    'Meat': '肉類',
    'Egg': '蛋類',
    'Legume': '豆製品',
    'Carbohydrate': '碳水化合物',
    'Bakery': '烘焙',
    'Beverages': '飲品',
    'Condiments': '調味品',
    'Pantry': '食品櫃',
    'Leftovers': '剩菜',
    'Other': '其他',
};
