

import React from 'react';
import { CartItem } from '../types';
import { TRANSLATIONS } from '../constants';

interface CartScreenProps {
    cartItems: CartItem[];
    onBack: () => void;
    onUpdateQuantity: (id: number | string, delta: number) => void;
    onRemoveItem: (id: number | string) => void;
    onCheckout: (items: CartItem[]) => void;
    language: 'English' | 'Bangla';
}

const CartScreen: React.FC<CartScreenProps> = ({ 
    cartItems, 
    onBack, 
    onUpdateQuantity, 
    onRemoveItem,
    onCheckout,
    language
}) => {
    
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const estimatedShipping = 70; 
    const total = subtotal + estimatedShipping;
    const t = TRANSLATIONS[language];

    return (
        <div className="bg-gray-50 min-h-screen pb-24 md:pb-12 flex flex-col items-center font-sans">
            <div className="w-full max-w-6xl mx-auto p-4 md:p-8 flex-1">
                <div className="mb-8 flex justify-between items-end">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tight">{t.shoppingCart}</h1>
                        <p className="text-sm text-gray-400 font-medium mt-1">You have {cartItems.length} items in your cart</p>
                    </div>
                    {cartItems.length > 0 && (
                        <button className="hidden md:flex items-center gap-2 text-xs font-black text-red-500 hover:bg-red-50 px-4 py-2 rounded-xl transition-all uppercase tracking-widest">
                            <i className="far fa-trash-alt"></i>
                            <span>Clear Cart</span>
                        </button>
                    )}
                </div>

                {cartItems.length === 0 ? (
                    <div className="h-[60vh] flex flex-col items-center justify-center text-center animate-fade-in">
                        <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-xl mb-8 border border-gray-100">
                            <i className="fas fa-shopping-cart text-5xl text-[#138596]/20"></i>
                        </div>
                        <h2 className="text-2xl font-black text-gray-900 mb-2 uppercase tracking-tight">{t.emptyCart}</h2>
                        <p className="text-gray-400 font-medium mb-8 max-w-xs">Looks like you haven't added anything to your cart yet.</p>
                        <button onClick={onBack} className="bg-[#138596] text-white px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-[#138596]/20 hover:bg-[#0e6b7a] transition-all transform hover:-translate-y-1 active:scale-95">
                            Start Shopping
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {/* Left Column: Cart Items */}
                        <div className="lg:col-span-8 space-y-4">
                            {cartItems.map((item) => (
                                <div key={item.id} className="bg-white p-4 md:p-6 rounded-3xl shadow-sm border border-gray-100 flex gap-4 md:gap-6 animate-fade-in group hover:shadow-md transition-all">
                                    {/* Checkbox */}
                                    <div className="flex items-center">
                                        <div className="w-6 h-6 rounded-xl border-2 border-[#138596] flex items-center justify-center cursor-pointer shadow-sm">
                                            <div className="w-3 h-3 bg-[#138596] rounded-md"></div>
                                        </div>
                                    </div>
                                    
                                    {/* Image */}
                                    <div className="w-24 h-24 md:w-32 md:h-32 bg-gray-50 rounded-2xl overflow-hidden flex-shrink-0 border border-gray-100 p-2 group-hover:scale-105 transition-transform duration-500">
                                        <img src={item.image} alt={item.title} className="w-full h-full object-contain mix-blend-multiply" />
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 flex flex-col justify-between py-1">
                                        <div className="flex justify-between items-start gap-4">
                                            <div className="flex-1">
                                                <h3 className="text-base md:text-lg font-black text-gray-900 line-clamp-1 leading-tight mb-2 hover:text-[#138596] cursor-pointer transition-colors">{item.title}</h3>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 bg-gray-50 px-2 py-1 rounded-md border border-gray-100">{t.color}: {item.selectedColor || t.default}</span>
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 bg-gray-50 px-2 py-1 rounded-md border border-gray-100">In Stock</span>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => onRemoveItem(item.id)}
                                                className="w-10 h-10 flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                            >
                                                <i className="fas fa-times text-lg"></i>
                                            </button>
                                        </div>

                                        <div className="flex justify-between items-center mt-4">
                                            <div className="text-xl md:text-2xl font-black text-[#138596]">৳{item.price}</div>
                                            
                                            {/* Quantity Control */}
                                            <div className="flex items-center border-2 border-gray-100 rounded-2xl bg-white overflow-hidden shadow-sm">
                                                <button 
                                                    onClick={() => onUpdateQuantity(item.id, -1)}
                                                    className="w-10 h-10 flex items-center justify-center text-gray-400 hover:bg-gray-50 hover:text-[#138596] transition-all border-r border-gray-100"
                                                >
                                                    <i className="fas fa-minus text-[10px]"></i>
                                                </button>
                                                <div className="w-10 text-center text-sm font-black text-gray-900">{item.quantity}</div>
                                                <button 
                                                    onClick={() => onUpdateQuantity(item.id, 1)}
                                                    className="w-10 h-10 flex items-center justify-center text-gray-400 hover:bg-gray-50 hover:text-[#138596] transition-all border-l border-gray-100"
                                                >
                                                    <i className="fas fa-plus text-[10px]"></i>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Right Column: Order Summary (Desktop) */}
                        <div className="lg:col-span-4 sticky top-24">
                            <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
                                <h2 className="text-xl font-black text-gray-900 mb-8 uppercase tracking-tight">Order Summary</h2>
                                
                                <div className="space-y-6 mb-8">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-400 font-bold uppercase tracking-widest">Subtotal</span>
                                        <span className="text-gray-900 font-black">৳{subtotal}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-400 font-bold uppercase tracking-widest">Shipping Fee</span>
                                        <div className="text-right">
                                            <span className="text-gray-900 font-black block">৳{estimatedShipping}</span>
                                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">(Estimated)</span>
                                        </div>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-400 font-bold uppercase tracking-widest">Discount</span>
                                        <span className="text-green-500 font-black">-৳0</span>
                                    </div>
                                    <div className="pt-6 border-t-2 border-dashed border-gray-100 flex justify-between items-center">
                                        <span className="text-lg font-black text-gray-900 uppercase tracking-tight">Total Amount</span>
                                        <span className="text-3xl font-black text-[#138596]">৳{total}</span>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <button 
                                        onClick={() => onCheckout(cartItems)}
                                        className="w-full bg-[#138596] text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-[#138596]/20 hover:bg-[#0e6b7a] transition-all transform hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-3"
                                    >
                                        <i className="fas fa-lock text-xs"></i>
                                        {t.checkout}
                                    </button>
                                    <div className="flex items-center justify-center gap-4 pt-4">
                                        <i className="fab fa-cc-visa text-2xl text-gray-300"></i>
                                        <i className="fab fa-cc-mastercard text-2xl text-gray-300"></i>
                                        <i className="fab fa-cc-paypal text-2xl text-gray-300"></i>
                                        <i className="fas fa-shield-alt text-xl text-gray-300"></i>
                                    </div>
                                    <p className="text-[10px] text-center text-gray-400 font-bold uppercase tracking-widest mt-4">Secure Checkout Powered by SSL</p>
                                </div>
                            </div>

                            {/* Promo Code Card */}
                            <div className="mt-6 bg-white p-6 rounded-3xl shadow-lg border border-gray-100">
                                <h3 className="text-xs font-black text-gray-900 mb-4 uppercase tracking-widest">Have a Promo Code?</h3>
                                <div className="flex gap-2">
                                    <input type="text" placeholder="Enter code" className="flex-1 bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#138596]/30 transition-all font-bold" />
                                    <button className="bg-gray-900 text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-black transition-all">Apply</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Mobile Bottom Bar (Hidden on Desktop) */}
            {cartItems.length > 0 && (
                <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4 shadow-[0_-10px_20px_rgba(0,0,0,0.05)] z-40 flex items-center justify-between gap-4">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Amount</span>
                        <span className="text-2xl font-black text-[#138596]">৳{total}</span>
                    </div>
                    <button 
                        onClick={() => onCheckout(cartItems)}
                        className="bg-[#138596] text-white px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-[#138596]/20 hover:bg-[#0e6b7a] transition-all active:scale-95"
                    >
                        {t.checkout}
                    </button>
                </div>
            )}
        </div>
    );
};

export default CartScreen;