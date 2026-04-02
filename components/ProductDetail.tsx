
import React, { useState } from 'react';
import { Product } from '../types';
import { PRODUCTS as FALLBACK_PRODUCTS, TRANSLATIONS } from '../constants';
import ProductCard from './ProductCard';

interface ProductDetailProps {
    product: Product;
    allProducts?: Product[];
    onBack: () => void;
    onProductClick?: (product: Product) => void;
    onAddToCart: (product: Product, color?: string, quantity?: number) => void;
    onBuyNow: (product: Product, color?: string, quantity?: number) => void;
    onAddToWishlist: (product: Product) => void;
    language: 'English' | 'Bangla';
}

const ProductDetail: React.FC<ProductDetailProps> = ({ 
    product, 
    allProducts = [], 
    onBack, 
    onProductClick, 
    onAddToCart, 
    onBuyNow, 
    onAddToWishlist, 
    language 
}) => {
    const [selectedImage, setSelectedImage] = useState(0);
    const images = product.images || [product.image];
    // If product has colors, select the first one, otherwise undefined
    const [selectedColor, setSelectedColor] = useState<string | undefined>(product.colors && product.colors.length > 0 ? product.colors[0] : undefined);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState('reviews');

    const t = TRANSLATIONS[language];

    // --- Recommendation Logic ---
    const sourceProducts = allProducts.length > 0 ? allProducts : FALLBACK_PRODUCTS;

    const categoryMatches = sourceProducts.filter(p => 
        String(p.id) !== String(product.id) && 
        String(p.categoryId) === String(product.categoryId)
    );

    const popularMatches = sourceProducts
        .filter(p => String(p.id) !== String(product.id) && !categoryMatches.find(c => String(c.id) === String(p.id)))
        .sort((a, b) => b.sold - a.sold)
        .slice(0, 10);

    const recommendedProducts = [...categoryMatches, ...popularMatches].slice(0, 8);

    const handleRecommendationClick = (prod: Product) => {
        if (onProductClick) {
            onProductClick(prod);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const discountPercentage = product.originalPrice 
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
        : 0;

    const stockLevel = product.stock ?? 20;
    let stockStatus = { label: t.inStock, color: 'text-green-600' };
    
    if (stockLevel === 0) {
        stockStatus = { label: t.outOfStock, color: 'text-gray-500' };
    } else if (stockLevel <= 5) {
        stockStatus = { label: t.lowStock, color: 'text-orange-600' };
    }

    // --- Reviews Logic ---
    const reviews = product.reviews || [];
    const averageRating = reviews.length > 0
        ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
        : (product.rating || 4.5).toString();
    
    // Calculate rating distribution
    const ratingCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(r => {
        if (r.rating >= 1 && r.rating <= 5) {
            ratingCounts[r.rating as keyof typeof ratingCounts]++;
        }
    });
    const totalReviews = reviews.length > 0 ? reviews.length : 0;

    const incrementQty = () => setQuantity(prev => prev + 1);
    const decrementQty = () => setQuantity(prev => Math.max(1, prev - 1));

    return (
        <div className="bg-gray-50 min-h-screen pb-24 md:pb-12 font-sans">
            
            <div className="w-full md:pt-8 md:px-6">
                 
                 {/* Main Content Grid */}
                 <div className="bg-white md:rounded-3xl shadow-xl overflow-hidden mb-10 border border-gray-100">
                     <div className="grid grid-cols-1 md:grid-cols-12 gap-0 md:gap-4">
                         
                         {/* Left Column: Images */}
                         <div className="md:col-span-6 lg:col-span-5 p-4 md:p-10 bg-white">
                             {/* Main Image */}
                             <div className="aspect-square bg-gray-50 rounded-2xl mb-6 flex items-center justify-center relative overflow-hidden group border border-gray-100/50 shadow-inner">
                                 {/* Back button for mobile */}
                                 <button onClick={onBack} className="md:hidden absolute top-4 left-4 w-10 h-10 bg-white/80 hover:bg-white text-gray-800 rounded-full flex items-center justify-center backdrop-blur-md transition-all z-10 shadow-lg">
                                    <i className="fas fa-arrow-left"></i>
                                 </button>
                                 <img 
                                    src={images[selectedImage]} 
                                    alt={product.title} 
                                    className="w-full h-full object-contain p-6 mix-blend-multiply transition-all duration-700 group-hover:scale-110" 
                                 />
                                 {discountPercentage > 0 && (
                                     <div className="absolute top-6 right-6 bg-red-500 text-white px-3 py-1.5 rounded-xl font-black text-sm shadow-xl animate-pulse">
                                         -{discountPercentage}%
                                     </div>
                                 )}
                             </div>
                             {/* Thumbnails */}
                             <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 px-1">
                                 {images.map((img, idx) => (
                                     <div 
                                        key={idx}
                                        onClick={() => setSelectedImage(idx)}
                                        className={`w-20 h-20 md:w-24 md:h-24 rounded-xl border-2 cursor-pointer bg-white p-2 flex-shrink-0 transition-all duration-300 transform hover:scale-105 ${selectedImage === idx ? 'border-[#138596] shadow-lg ring-2 ring-[#138596]/20' : 'border-gray-100 hover:border-[#138596]/50'}`}
                                     >
                                         <img src={img} className="w-full h-full object-contain" />
                                     </div>
                                 ))}
                             </div>
                         </div>
 
                         {/* Right Column: Info */}
                         <div className="md:col-span-6 lg:col-span-7 p-6 md:p-12 flex flex-col">
                             {/* Breadcrumb / Category (Desktop) */}
                             <div className="hidden md:flex items-center gap-3 text-xs font-bold text-gray-400 mb-6 uppercase tracking-widest">
                                 <span className="hover:text-[#138596] cursor-pointer transition-colors">Home</span> 
                                 <i className="fas fa-chevron-right text-[8px]"></i>
                                 <span className="hover:text-[#138596] cursor-pointer transition-colors">Product</span> 
                                 <i className="fas fa-chevron-right text-[8px]"></i>
                                 <span className="text-[#138596]">Details</span>
                             </div>
 
                             <h1 className="text-2xl md:text-4xl font-black text-gray-900 mb-4 leading-tight tracking-tight">{product.title}</h1>
                             
                             {/* Rating Row */}
                             <div className="flex items-center gap-4 mb-8 text-sm">
                                  <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1 rounded-full border border-yellow-100">
                                      <div className="flex text-yellow-400 text-[10px]">
                                          {[1,2,3,4,5].map(star => (
                                            <i key={star} className={`fas fa-star ${Number(averageRating) >= star ? 'text-yellow-400' : 'text-gray-200'}`}></i>
                                          ))}
                                      </div>
                                      <span className="text-yellow-700 font-black ml-1">{averageRating}</span>
                                  </div>
                                  <span className="text-gray-400 font-medium">|</span>
                                  <span className="text-gray-500 font-bold underline decoration-gray-200 underline-offset-4">{reviews.length} Reviews</span>
                                  <span className="text-gray-400 font-medium">|</span>
                                  <span className={`font-black uppercase tracking-wider text-[10px] px-2 py-1 rounded-md bg-opacity-10 ${stockStatus.color.replace('text-', 'bg-')} ${stockStatus.color}`}>{stockStatus.label}</span>
                             </div>
 
                             {/* Price Row */}
                             <div className="mb-8 bg-gray-50/50 p-6 md:p-8 rounded-3xl border border-gray-100 shadow-inner">
                                 <div className="flex items-center gap-4 flex-wrap">
                                     <span className="text-4xl md:text-5xl font-black text-[#138596]">৳{product.price}</span>
                                     {product.originalPrice && (
                                         <div className="flex items-center gap-3">
                                            <span className="text-xl text-gray-400 line-through font-medium">৳{product.originalPrice}</span>
                                            <span className="text-[10px] bg-red-500 text-white px-3 py-1 rounded-full font-black shadow-lg shadow-red-500/20 uppercase tracking-tighter">Save ৳{product.originalPrice - product.price}</span>
                                         </div>
                                     )}
                                 </div>
                             </div>
 
                             {/* Color Selection - ONLY SHOW IF COLORS EXIST */}
                             {product.colors && product.colors.length > 0 && (
                                 <div className="mb-8">
                                     <h3 className="text-sm font-black text-gray-900 mb-4 uppercase tracking-wider">Select Color</h3>
                                     <div className="flex flex-wrap gap-3">
                                         {product.colors.map((color) => (
                                            <button 
                                                key={color}
                                                onClick={() => setSelectedColor(color)}
                                                className={`px-6 py-3 text-sm rounded-2xl border-2 transition-all duration-300 ${selectedColor === color ? 'border-[#138596] bg-[#138596]/5 text-[#138596] font-black shadow-lg shadow-[#138596]/10' : 'border-gray-100 text-gray-500 hover:border-[#138596]/30 hover:bg-gray-50'}`}
                                            >
                                                {color}
                                            </button>
                                         ))}
                                     </div>
                                 </div>
                             )}
 
                             {/* Quantity & Actions Row */}
                             <div className="flex flex-col gap-6 mb-8 mt-auto">
                                 <div className="flex items-center gap-6">
                                     <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider">Quantity</h3>
                                     <div className="flex items-center border-2 border-gray-100 rounded-2xl bg-white overflow-hidden shadow-sm">
                                         <button onClick={decrementQty} className="w-12 h-12 flex items-center justify-center text-gray-400 hover:bg-gray-50 hover:text-[#138596] transition-all border-r border-gray-100">
                                            <i className="fas fa-minus text-xs"></i>
                                         </button>
                                         <input type="text" value={quantity} readOnly className="w-14 h-12 text-center outline-none text-gray-900 font-black text-base" />
                                         <button onClick={incrementQty} className="w-12 h-12 flex items-center justify-center text-gray-400 hover:bg-gray-50 hover:text-[#138596] transition-all border-l border-gray-100">
                                            <i className="fas fa-plus text-xs"></i>
                                         </button>
                                     </div>
                                 </div>
 
                                 {/* Desktop/Tablet Buttons - HIDDEN ON MOBILE */}
                                 <div className="hidden md:flex gap-4">
                                    <button 
                                        onClick={() => onAddToCart(product, selectedColor, quantity)} 
                                        className="flex-[2] bg-[#138596] text-white font-black rounded-2xl h-14 px-8 hover:bg-[#0e6b7a] hover:shadow-2xl hover:shadow-[#138596]/30 transition-all duration-300 flex items-center justify-center gap-3 transform hover:-translate-y-1 active:scale-95"
                                    >
                                        <i className="fas fa-shopping-cart text-lg"></i> Add to Cart
                                    </button>
                                    <button 
                                        onClick={() => onBuyNow(product, selectedColor, quantity)} 
                                        className="flex-[2] bg-gray-900 text-white font-black rounded-2xl h-14 px-8 hover:bg-black hover:shadow-2xl transition-all duration-300 flex items-center justify-center gap-3 transform hover:-translate-y-1 active:scale-95"
                                    >
                                        <i className="fas fa-bolt text-lg text-yellow-400"></i> Buy Now
                                    </button>
                                    <button 
                                        onClick={() => onAddToWishlist(product)} 
                                        className="w-14 h-14 border-2 border-gray-100 rounded-2xl flex items-center justify-center text-gray-400 hover:text-red-500 hover:border-red-100 hover:bg-red-50 transition-all duration-300 transform hover:-translate-y-1 active:scale-95 shadow-sm"
                                    >
                                        <i className="far fa-heart text-xl"></i>
                                    </button>
                                 </div>
                             </div>
 
                             {/* Meta Info */}
                             <div className="border-t border-gray-100 pt-6 flex flex-wrap gap-6 text-[10px] font-black uppercase tracking-widest text-gray-400">
                                 <div className="flex items-center gap-2">
                                     <i className="fas fa-hashtag text-[#138596]"></i>
                                     <span>ID: {product.id}</span>
                                 </div>
                                 <div className="flex items-center gap-2">
                                     <i className="fas fa-shopping-bag text-[#138596]"></i>
                                     <span>{product.sold} Sold</span>
                                 </div>
                                 <div className="flex items-center gap-2">
                                     <i className="fas fa-shield-alt text-[#138596]"></i>
                                     <span>Authentic Product</span>
                                 </div>
                             </div>
                         </div>
                     </div>
                 </div>
 
                 {/* Bottom Tabs Section */}
                 <div className="bg-white md:rounded-3xl shadow-xl overflow-hidden mb-12 border border-gray-100">
                     <div className="flex border-b border-gray-100 bg-gray-50/50 p-2">
                         <button 
                            onClick={() => setActiveTab('reviews')} 
                            className={`flex-1 md:flex-none px-10 py-5 font-black text-xs uppercase tracking-widest rounded-2xl transition-all duration-300 ${activeTab === 'reviews' ? 'bg-white text-[#138596] shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            Reviews ({reviews.length})
                         </button>
                         <button 
                            onClick={() => setActiveTab('desc')} 
                            className={`flex-1 md:flex-none px-10 py-5 font-black text-xs uppercase tracking-widest rounded-2xl transition-all duration-300 ${activeTab === 'desc' ? 'bg-white text-[#138596] shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            Description
                         </button>
                     </div>
                     
                     <div className="p-6 md:p-12">
                         {activeTab === 'desc' && (
                             <div className="prose max-w-4xl mx-auto text-base text-gray-600 leading-relaxed whitespace-pre-wrap font-medium">
                                 {product.description || "No description available for this product."}
                             </div>
                         )}
 
                         {activeTab === 'reviews' && (
                             <div className="max-w-4xl mx-auto">
                                 {/* Summary */}
                                <div className="flex flex-col md:flex-row items-center gap-12 mb-12 pb-12 border-b border-gray-100">
                                    <div className="text-center bg-gray-50 p-8 rounded-3xl border border-gray-100 shadow-inner w-full md:w-auto">
                                        <div className="text-6xl font-black text-gray-900 mb-2">{averageRating}</div>
                                        <div className="flex text-yellow-400 text-lg justify-center mb-2">
                                            {[1,2,3,4,5].map(star => (
                                                <i key={star} className={`fas fa-star ${Number(averageRating) >= star ? 'text-yellow-400' : 'text-gray-200'}`}></i>
                                            ))}
                                        </div>
                                        <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Based on {totalReviews} reviews</p>
                                    </div>
                                    <div className="flex-1 w-full space-y-3">
                                        {[5,4,3,2,1].map(star => {
                                            const count = ratingCounts[star as keyof typeof ratingCounts];
                                            const percent = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
                                            return (
                                                <div key={star} className="flex items-center gap-4 text-xs">
                                                    <span className="text-gray-900 font-black w-6">{star}★</span>
                                                    <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden shadow-inner">
                                                        <div className="h-full bg-yellow-400 rounded-full shadow-sm" style={{ width: `${percent}%` }}></div>
                                                    </div>
                                                    <span className="text-gray-400 w-10 text-right font-bold">{Math.round(percent)}%</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
 
                                <h3 className="font-black text-gray-900 text-xl mb-8 uppercase tracking-wider">Customer Feedback</h3>
                                <div className="space-y-10">
                                    {reviews.length === 0 ? (
                                        <div className="text-center py-10">
                                            <i className="far fa-comment-dots text-4xl text-gray-200 mb-4"></i>
                                            <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">No reviews yet. Be the first to review!</p>
                                        </div>
                                    ) : (
                                        reviews.map((review) => (
                                            <div key={review.id} className="group">
                                                <div className="flex items-start justify-between mb-4">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center text-[#138596] font-black text-lg shadow-sm">
                                                            {review.user.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <h5 className="font-black text-gray-900 text-sm">{review.user}</h5>
                                                            <div className="flex text-yellow-400 text-[10px] mt-1">
                                                                {[1,2,3,4,5].map(star => (
                                                                    <i key={star} className={`fas fa-star ${review.rating >= star ? 'text-yellow-400' : 'text-gray-200'}`}></i>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">{review.date}</span>
                                                </div>
                                                <p className="text-sm text-gray-600 leading-relaxed font-medium pl-16">{review.comment}</p>
                                                {review.image && (
                                                    <div className="mt-4 pl-16">
                                                         <img src={review.image} className="w-24 h-24 rounded-2xl border-2 border-gray-50 object-cover shadow-sm hover:shadow-lg transition-shadow cursor-pointer" alt="review" />
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                             </div>
                         )}
                     </div>
                 </div>
 
                 {/* Related Products */}
                 <div className="mb-16">
                    <div className="flex items-center gap-4 mb-8 px-1">
                        <h3 className="font-black text-gray-900 text-2xl uppercase tracking-tight">{t.youMayLike}</h3>
                        <div className="flex-1 h-[2px] bg-gray-100"></div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                        {recommendedProducts.map((prod) => (
                            <div key={prod.id} onClick={() => handleRecommendationClick(prod)}>
                                <ProductCard product={prod} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Mobile Fixed Bottom Action Bar (Hidden on Desktop) */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 w-full bg-white border-t p-2 flex items-center gap-3 z-50 shadow-[0_-2px_10px_rgba(0,0,0,0.1)]">
                <button 
                    onClick={() => onAddToWishlist(product)}
                    className="w-10 h-10 border border-gray-300 rounded flex items-center justify-center text-gray-500 hover:text-red-500 hover:border-red-500 active:bg-gray-50 transition-colors"
                >
                    <i className="far fa-heart"></i>
                </button>
                <button 
                    onClick={() => onAddToCart(product, selectedColor, 1)}
                    disabled={stockLevel === 0}
                    className={`flex-1 text-white py-2.5 rounded font-bold text-sm transition-colors active:scale-[0.98] ${
                        stockLevel === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#138596] hover:bg-[#10707e]'
                    }`}
                >
                    {stockLevel === 0 ? t.outOfStock : t.addToCart}
                </button>
                <button 
                    onClick={() => onBuyNow(product, selectedColor, 1)}
                    disabled={stockLevel === 0}
                    className={`flex-1 text-white py-2.5 rounded font-bold text-sm transition-colors active:scale-[0.98] ${
                        stockLevel === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#2dbcd1] hover:bg-[#25a9bc]'
                    }`}
                >
                    {t.buyNow}
                </button>
            </div>
        </div>
    );
};

export default ProductDetail;
