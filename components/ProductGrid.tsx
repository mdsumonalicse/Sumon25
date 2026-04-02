
import React from 'react';
import ProductCard from './ProductCard';
import { Product } from '../types';

interface ProductGridProps {
    title: string;
    products: Product[];
    onProductClick: (product: Product) => void;
    onAddToCart?: (product: Product) => void;
    onViewAll?: () => void;
    icon?: string;
    iconColor?: string;
    scrollable?: boolean;
    loading?: boolean;
}

const ProductGrid: React.FC<ProductGridProps> = ({ title, products, onProductClick, onAddToCart, onViewAll, icon, iconColor = "text-gray-800", scrollable = false, loading = false }) => {
    
    // Skeleton Loader Component
    if (loading) {
        return (
            <section className="px-2 mb-3">
                <div className="flex items-center gap-2 mb-2 px-1 animate-pulse">
                    <div className="w-4 h-4 bg-gray-200 rounded"></div>
                    <div className="h-4 w-32 bg-gray-200 rounded"></div>
                    <div className="flex-1"></div>
                    <div className="h-3 w-12 bg-gray-200 rounded"></div>
                </div>
                
                <div className={scrollable ? "flex overflow-x-auto gap-2 no-scrollbar pb-2" : "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2"}>
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className={`bg-white rounded-lg p-2 border border-gray-100 ${scrollable ? "min-w-[140px] w-[140px]" : "w-full"}`}>
                            <div className="aspect-square bg-gray-200 rounded-md mb-2 animate-pulse"></div>
                            <div className="h-3 bg-gray-200 rounded w-1/2 mb-1 animate-pulse"></div>
                            <div className="h-3 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                            <div className="flex justify-between items-center mt-2">
                                <div className="h-3 bg-gray-200 rounded w-1/3 animate-pulse"></div>
                                <div className="h-6 w-6 bg-gray-200 rounded-full animate-pulse"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        );
    }

    if (!products || products.length === 0) return null;

    return (
        <section className="px-2 mb-3">
            <div className="flex items-center gap-2 mb-2 px-1">
                {icon && <i className={`${icon} ${iconColor} text-sm`}></i>}
                <h3 className="font-bold text-gray-800 text-sm md:text-base">{title}</h3>
                <div className="flex-1 h-[1px] bg-gray-100 ml-2"></div>
                <button 
                    onClick={onViewAll}
                    className="text-[10px] md:text-xs text-[#138596] font-medium hover:underline focus:outline-none"
                >
                    View All
                </button>
            </div>
            
            <div className={scrollable ? "flex overflow-x-auto no-scrollbar pb-2" : "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"} style={{ gap: 'var(--product-margin)' }}>
                {products.map((product) => (
                    <div key={product.id} onClick={() => onProductClick(product)} className={scrollable ? "min-w-[140px] w-[140px] h-full" : "h-full"}>
                        <ProductCard product={product} onAddToCart={onAddToCart} />
                    </div>
                ))}
            </div>
        </section>
    );
};

export default ProductGrid;
