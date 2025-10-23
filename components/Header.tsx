
import React, { memo } from 'react';
import { RefrigeratorIcon } from './icons/Icons';

export const Header: React.FC = memo(() => {
  return (
    <header className="my-8">
        <div className="flex justify-center items-center gap-4 relative">
            <RefrigeratorIcon className="h-10 w-10 text-blue-500" />
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-blue-600">
            食在有料
            </h1>
        </div>
        <p className="mt-3 text-lg text-gray-500 text-center">
            智慧管理，餐餐有料。
        </p>
    </header>
  );
});
