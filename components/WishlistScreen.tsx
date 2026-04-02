import React from 'react';
import { Product } from '../types';
import ProductCard from './ProductCard';

interface WishlistScreenProps {
    items: Product[];
    onProductClick: (product: Product) => void;
    onRemoveItem: (id: number | string) => void;
    onBack: () => void;
}

const WishlistScreen: React.FC<WishlistScreenProps> = ({ items, onProductClick, onRemoveItem, onBack }) => {
    return (
        <div className="bg-gray-50 min-h-screen pb-24 flex flex-col items-center">
            <div className="w-full max-w-4xl mx-auto p-4 space-y-6">
                <div className="mb-2">
                    <h1 className="text-2xl font-black text-gray-900 uppercase tracking-tight">My Wishlist ({items.length})</h1>
                    <p className="text-xs text-gray-400 font-medium mt-1">Products you have saved for later</p>
                </div>

                {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center mt-20 text-gray-400 opacity-70">
                        <i className="far fa-heart text-6xl mb-4"></i>
                        <p className="text-sm font-medium">Your wishlist is empty</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
                        {items.map((product) => (
                            <div key={product.id} className="relative">
                                <div onClick={() => onProductClick(product)}>
                                    <ProductCard product={product} />
                                </div>
                                <button 
                                    onClick={() => onRemoveItem(product.id)}
                                    className="absolute top-2 right-2 w-7 h-7 bg-white/80 rounded-full flex items-center justify-center text-red-500 shadow-sm z-10"
                                >
                                    <i className="fas fa-trash-alt text-xs"></i>
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default WishlistScreen;