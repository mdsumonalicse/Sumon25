
import React from 'react';
import { Product } from '../types';

interface ProductCardProps {
    product: Product;
    onAddToCart?: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
    // Calculate discount percentage
    const discountPercentage = product.originalPrice 
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
        : 0;

    return (
        <div 
            style={{ borderRadius: 'var(--border-radius)' }}
            className="bg-white shadow-sm overflow-hidden group cursor-pointer hover:shadow-xl hover:-translate-y-1.5 transition-all duration-500 border border-gray-100 flex flex-col h-full relative"
        >
            {/* Image Container - Aspect Square Enforced with consistent padding */}
            <div className="aspect-square w-full bg-white relative p-3 md:p-6 flex items-center justify-center overflow-hidden">
                {/* Discount Badge */}
                {discountPercentage > 0 && (
                    <div className="absolute top-3 left-3 bg-red-500 text-white text-[10px] md:text-xs font-bold px-2 py-1 rounded-lg z-10 shadow-lg animate-pulse">
                        -{discountPercentage}%
                    </div>
                )}
                
                <img 
                    src={product.image} 
                    alt={product.title} 
                    className="w-full h-full object-contain transform group-hover:scale-110 transition-transform duration-700 ease-out will-change-transform"
                    loading="lazy"
                />

                {/* Quick Add Overlay for Desktop */}
                <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden md:flex items-center justify-center">
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            if (onAddToCart) onAddToCart(product);
                        }}
                        className="bg-[#138596] text-white px-4 py-2 rounded-full text-xs font-bold shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 hover:bg-[#0e6b7a]"
                    >
                        Add to Cart
                    </button>
                </div>
            </div>
            
            {/* Content */}
            <div 
                style={{ padding: 'var(--product-padding)' }}
                className="flex flex-col flex-grow"
            >
                <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h4 style={{ color: 'var(--primary-color)' }} className="font-extrabold text-base md:text-xl">৳ {product.price}</h4>
                    {discountPercentage > 0 && product.originalPrice && (
                        <span className="text-[10px] md:text-xs text-gray-400 line-through decoration-gray-400 font-medium">
                            ৳ {product.originalPrice}
                        </span>
                    )}
                </div>

                <p className="text-[11px] md:text-sm text-gray-800 line-clamp-2 mt-1 leading-relaxed flex-grow font-semibold group-hover:opacity-70 transition-opacity">{product.title}</p>
                
                <div className="mt-3 flex justify-between items-center pt-3 border-t border-gray-50">
                    <div className="flex items-center gap-1">
                        <i className="fas fa-star text-yellow-400 text-[10px]"></i>
                        <span className="text-[10px] md:text-xs text-gray-500 font-bold">
                            {product.sold} Sold
                        </span>
                    </div>
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            if (onAddToCart) onAddToCart(product);
                        }}
                        style={{ color: 'var(--primary-color)' }}
                        className="md:hidden w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center transition-all shadow-sm active:scale-90 border border-gray-100"
                    >
                        <i className="fas fa-cart-plus text-xs"></i>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;
