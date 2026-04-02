
import React from 'react';
import { Category } from '../types';

interface CategoryListProps {
    categories: Category[];
    onViewAll?: () => void;
    onCategoryClick?: (category: Category) => void;
    loading?: boolean;
}

const CategoryList: React.FC<CategoryListProps> = ({ categories, onViewAll, onCategoryClick, loading = false }) => {
    
    if (loading) {
        return (
            <section className="px-2 mb-3">
                <div className="flex justify-between items-center mb-2 px-1 animate-pulse">
                    <div className="h-4 w-24 bg-gray-200 rounded"></div>
                    <div className="h-3 w-12 bg-gray-200 rounded"></div>
                </div>
                <div className="flex overflow-x-auto space-x-3 no-scrollbar pb-2">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="flex flex-col items-center min-w-[60px]">
                            <div className="w-11 h-11 bg-gray-200 rounded-full mb-1 animate-pulse"></div>
                            <div className="h-2 w-10 bg-gray-200 rounded animate-pulse"></div>
                        </div>
                    ))}
                </div>
            </section>
        );
    }

    return (
        <section className="px-2 mb-3">
            <div className="flex justify-between items-center mb-2 px-1">
                <h3 className="font-bold text-[#138596] text-sm">Categories</h3>
                <button 
                    onClick={onViewAll} 
                    className="text-[10px] text-gray-400 hover:text-[#138596] focus:outline-none"
                >
                    View All
                </button>
            </div>
            <div className="flex md:grid md:grid-cols-5 lg:grid-cols-10 overflow-x-auto md:overflow-x-visible space-x-3 md:space-x-0 md:gap-4 no-scrollbar pb-2">
                {categories.map((cat) => (
                    <div 
                        key={cat.id} 
                        onClick={() => onCategoryClick && onCategoryClick(cat)}
                        className="flex flex-col items-center min-w-[60px] md:min-w-0 cursor-pointer group"
                    >
                        <div className="w-12 h-12 md:w-16 md:h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-[#138596] mb-2 group-hover:bg-[#138596] group-hover:text-white group-hover:shadow-lg group-hover:-translate-y-1 transition-all duration-300">
                            <i className={`${cat.icon} text-lg md:text-2xl`}></i>
                        </div>
                        <span className="text-[10px] md:text-xs font-bold text-gray-600 group-hover:text-[#138596] transition-colors text-center">{cat.name}</span>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default CategoryList;
