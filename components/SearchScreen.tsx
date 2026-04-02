
import React from 'react';
import { Product } from '../types';
import ProductGrid from './ProductGrid';

interface SearchScreenProps {
    query: string;
    results: Product[];
    aiSuggestions?: string[];
    onProductClick: (product: Product) => void;
    onAddToCart?: (product: Product) => void;
    onBack: () => void;
    onSuggestionClick?: (suggestion: string) => void;
    isSearching?: boolean;
}

const SearchScreen: React.FC<SearchScreenProps> = ({ 
    query, 
    results, 
    aiSuggestions = [], 
    onProductClick, 
    onAddToCart, 
    onBack,
    onSuggestionClick,
    isSearching = false
}) => {
    return (
        <div className="bg-gray-50 min-h-screen pb-24 flex flex-col items-center">
            <div className="w-full max-w-4xl mx-auto p-4 space-y-6">
                <div className="mb-2">
                    <h1 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Search: "{query}"</h1>
                    {isSearching && <p className="text-[10px] text-[#138596] font-bold animate-pulse">AI is analyzing your query...</p>}
                </div>

                {aiSuggestions.length > 0 && (
                <div className="px-4 py-3 bg-white border-b border-gray-100 mb-4 overflow-x-auto whitespace-nowrap scrollbar-hide flex gap-2 items-center">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mr-2 flex-shrink-0">AI Suggestions:</span>
                    {aiSuggestions.map((suggestion, idx) => (
                        <button 
                            key={idx} 
                            onClick={() => onSuggestionClick?.(suggestion)}
                            className="px-3 py-1.5 bg-cyan-50 text-[#138596] text-xs font-bold rounded-full border border-cyan-100 hover:bg-cyan-100 transition-colors flex-shrink-0"
                        >
                            {suggestion}
                        </button>
                    ))}
                </div>
            )}

            {results.length > 0 ? (
                <ProductGrid 
                    title={`${results.length} Results Found`} 
                    products={results} 
                    onProductClick={onProductClick}
                    onAddToCart={onAddToCart}
                    icon="fas fa-search"
                />
            ) : (
                <div className="flex flex-col items-center justify-center mt-20 text-gray-400 opacity-70 px-8 text-center">
                    <i className="fas fa-search text-6xl mb-4"></i>
                    <p className="text-sm font-medium">No results found for "{query}"</p>
                    <p className="text-xs mt-2">Try different keywords or check our AI suggestions above.</p>
                </div>
                )}
            </div>
        </div>
    );
};

export default SearchScreen;
