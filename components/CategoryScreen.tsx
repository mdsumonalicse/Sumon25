
import React, { useState, useEffect } from 'react';
import { Category, SubCategory } from '../types';

interface CategoryScreenProps {
    categories: Category[];
    subCategories: SubCategory[];
    onSubCategoryClick: (subCategory: SubCategory) => void;
    onCategoryProductClick: (category: Category) => void;
    initialCategory?: string | number;
}

const CategoryScreen: React.FC<CategoryScreenProps> = ({ 
    categories, 
    subCategories, 
    onSubCategoryClick, 
    onCategoryProductClick,
    initialCategory = 'all' 
}) => {
    // Determine initial selected ID
    const startId = initialCategory === 'all' && categories.length > 0 ? categories[0].id : initialCategory;
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | number>(startId);

    // Update selection if initialCategory prop changes externally
    useEffect(() => {
        if (initialCategory !== 'all') {
            setSelectedCategoryId(initialCategory);
        } else if (categories.length > 0 && selectedCategoryId === 'all') {
             setSelectedCategoryId(categories[0].id);
        }
    }, [initialCategory, categories]);

    // Find currently selected category object
    const selectedCategory = categories.find(c => String(c.id) === String(selectedCategoryId)) || categories[0];

    // Filter subcategories based on selection
    const displaySubCategories = subCategories.filter(sub => String(sub.categoryId) === String(selectedCategoryId));

    return (
        <div className="bg-white h-[calc(100vh-130px)] flex w-full">
            
            {/* Left Sidebar: Categories List */}
            <div className="w-[100px] md:w-[140px] bg-gray-100 overflow-y-auto h-full flex-shrink-0 no-scrollbar border-r border-gray-200">
                {categories.map((cat) => {
                    const isSelected = String(cat.id) === String(selectedCategoryId);
                    return (
                        <div 
                            key={cat.id}
                            onClick={() => setSelectedCategoryId(cat.id)}
                            className={`flex flex-col items-center justify-center py-4 px-2 cursor-pointer transition-all border-b border-gray-200 ${
                                isSelected 
                                ? 'bg-white text-[#138596] font-bold border-l-4 border-l-[#138596]' 
                                : 'bg-gray-100 text-gray-500 hover:bg-gray-200 border-l-4 border-l-transparent'
                            }`}
                        >
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1 ${isSelected ? 'bg-cyan-50' : 'bg-gray-200'}`}>
                                <i className={`${cat.icon} ${isSelected ? 'text-lg' : 'text-sm'}`}></i>
                            </div>
                            <span className="text-[10px] text-center leading-tight">{cat.name}</span>
                        </div>
                    );
                })}
            </div>

            {/* Right Content: Subcategories */}
            <div className="flex-1 h-full overflow-y-auto bg-white p-3">
                {selectedCategory && (
                    <div className="mb-4">
                        {/* "All Category" Banner Link */}
                        <div 
                            onClick={() => onCategoryProductClick(selectedCategory)}
                            className="flex justify-between items-center bg-cyan-50 p-3 rounded-lg border border-[#138596]/20 cursor-pointer active:scale-[0.98] transition-transform group"
                        >
                            <div className="flex items-center gap-3">
                                <span className="font-bold text-[#138596] text-sm">All {selectedCategory.name}</span>
                            </div>
                            <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-[#138596] shadow-sm group-hover:bg-[#138596] group-hover:text-white transition-colors">
                                <i className="fas fa-chevron-right text-xs"></i>
                            </div>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-x-2 gap-y-4">
                    {displaySubCategories.map((sub) => (
                        <div 
                            key={sub.id} 
                            onClick={() => onSubCategoryClick(sub)}
                            className="flex flex-col items-center cursor-pointer group"
                        >
                            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden mb-2 group-hover:border-[#138596] transition-colors shadow-sm">
                                {sub.image ? (
                                    <img src={sub.image} alt={sub.name} className="w-full h-full object-cover" />
                                ) : (
                                    <i className="fas fa-th-large text-gray-300 text-xl"></i>
                                )}
                            </div>
                            <span className="text-[10px] md:text-xs text-center text-gray-600 font-medium leading-tight group-hover:text-[#138596] line-clamp-2 px-1">
                                {sub.name}
                            </span>
                        </div>
                    ))}
                </div>

                {displaySubCategories.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                        <i className="fas fa-box-open text-2xl mb-2 opacity-30"></i>
                        <p className="text-xs">No subcategories</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CategoryScreen;
