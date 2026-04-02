

import React, { useState, useEffect } from 'react';
import { CartItem, User } from '../types';
import { LOCATION_DATA } from '../locations'; // Import location data
import { TRANSLATIONS } from '../constants';

interface CheckoutScreenProps {
    items: CartItem[];
    user: User | null; // Added User prop
    onBack: () => void;
    onPlaceOrder: (customerData: any) => void;
    language: 'English' | 'Bangla';
}

const CheckoutScreen: React.FC<CheckoutScreenProps> = ({ items, user, onBack, onPlaceOrder, language }) => {
    const [mode, setMode] = useState<'direct' | 'summary'>('direct');
    const [paymentMethod, setPaymentMethod] = useState('cod');
    const [transactionId, setTransactionId] = useState('');
    const [shippingFee, setShippingFee] = useState(140); // Default to outside Dhaka (140)
    const t = TRANSLATIONS[language];

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        emergency: '',
        district: 'Dhaka Division',
        upazila: '', 
        city: '',
        address: '',
        deliveryMethod: 'Office',
        note: ''
    });

    // Update Shipping Fee based on Location
    useEffect(() => {
        // "Dhaka" key under Dhaka Division in LOCATION_DATA represents Dhaka City
        // If the selected city (which matches keys in LOCATION_DATA[Division]) is "Dhaka", fee is 70
        // Otherwise 140
        if (formData.district === 'Dhaka Division' && formData.city === 'Dhaka') {
            setShippingFee(70);
        } else {
            setShippingFee(140);
        }
    }, [formData.district, formData.city]);

    // Auto-fill from User Data
    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                name: user.name || '',
                phone: user.phone || '', // Might be empty for Google Auth
            }));
        }
    }, [user]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePlaceOrderClick = () => {
        // Basic Validation
        if (!formData.name || !formData.phone || !formData.address) {
            alert("Please fill in Name, Phone, and Address.");
            return;
        }
        if ((paymentMethod === 'bkash' || paymentMethod === 'nagad') && !transactionId) {
            alert("Please enter the Transaction ID for your payment.");
            return;
        }

        onPlaceOrder({
            ...formData,
            shippingFee,
            paymentMethod,
            transactionId: paymentMethod === 'cod' ? '' : transactionId
        });
    };

    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal + shippingFee;

    return (
        <div className="bg-gray-50 min-h-screen pb-24 flex flex-col items-center">
            <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col">
                <div className="bg-white px-4 pb-2 sticky top-14 md:top-20 z-10 shadow-sm mb-2">
                    <div className="flex bg-gray-100 p-1 rounded-lg">
                    <button onClick={() => setMode('direct')} className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${mode === 'direct' ? 'bg-white text-[#138596] shadow-sm' : 'text-gray-500'}`}>{t.directOrder}</button>
                    <button onClick={() => setMode('summary')} className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${mode === 'summary' ? 'bg-white text-[#138596] shadow-sm' : 'text-gray-500'}`}>{t.standardCheckout}</button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {mode === 'direct' ? (
                    <div className="space-y-4 animate-fade-in">
                        <div className="bg-white p-5 rounded-xl shadow-sm space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-red-500 mb-1">* {t.name}</label>
                                    <input type="text" name="name" placeholder="Enter your name" value={formData.name} onChange={handleInputChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#138596] bg-gray-50" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-red-500 mb-1">* {t.phone}</label>
                                    <input type="tel" name="phone" placeholder="01xxxxxxxxx" value={formData.phone} onChange={handleInputChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#138596] bg-gray-50" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Emergency Number</label>
                                    <input type="tel" name="emergency" placeholder="e.g. 017xxxxxxxx" value={formData.emergency} onChange={handleInputChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#138596] bg-gray-50" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-red-500 mb-1">* {t.district}</label>
                                    <select 
                                        name="district" 
                                        value={formData.district} 
                                        onChange={(e) => {
                                            setFormData(prev => ({
                                                ...prev, 
                                                district: e.target.value,
                                                city: '', // Reset District
                                                upazila: '' // Reset Upazila
                                            }));
                                        }} 
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#138596] bg-gray-50"
                                    >
                                        <option value="">Select Division</option>
                                        {Object.keys(LOCATION_DATA).map(div => (
                                            <option key={div} value={div}>{div}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-red-500 mb-1">* {t.city}</label>
                                    <select 
                                        name="city" 
                                        value={formData.city} 
                                        onChange={(e) => {
                                            setFormData(prev => ({
                                                ...prev, 
                                                city: e.target.value,
                                                upazila: '' // Reset Upazila
                                            }));
                                        }}
                                        disabled={!formData.district}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#138596] bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
                                    >
                                        <option value="">Select District</option>
                                        {formData.district && LOCATION_DATA[formData.district] ? (
                                            Object.keys(LOCATION_DATA[formData.district]).map(dist => (
                                                <option key={dist} value={dist}>{dist}</option>
                                            ))
                                        ) : null}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-red-500 mb-1">* {t.upazila}</label>
                                    <select 
                                        name="upazila" 
                                        value={formData.upazila} 
                                        onChange={handleInputChange} 
                                        disabled={!formData.city}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#138596] bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
                                    >
                                        <option value="">Select Upazila</option>
                                        {formData.district && formData.city && LOCATION_DATA[formData.district]?.[formData.city] ? (
                                            LOCATION_DATA[formData.district][formData.city].map((upz: string) => (
                                                <option key={upz} value={upz}>{upz}</option>
                                            ))
                                        ) : null}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-red-500 mb-1">* {t.address}</label>
                                    <input type="text" name="address" placeholder="Enter full address details (House/Road)" value={formData.address} onChange={handleInputChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#138596] bg-gray-50" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-red-500 mb-1">* {t.deliveryMethod}</label>
                                    <select name="deliveryMethod" value={formData.deliveryMethod} onChange={handleInputChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#138596] bg-gray-50">
                                        <option value="Office">Office Delivery</option>
                                        <option value="Home">Home Delivery</option>
                                        <option value="Pickup">Pickup Point</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Note</label>
                                    <input type="text" name="note" placeholder="Enter your note" value={formData.note} onChange={handleInputChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#138596] bg-gray-50" />
                                </div>
                            </div>
                        </div>
                        
                        {/* Payment Method Section */}
                        <div className="bg-white p-5 rounded-xl shadow-sm">
                            <h3 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-2">
                                <i className="fas fa-wallet text-[#138596]"></i> {t.paymentMethod}
                            </h3>
                            <div className="space-y-3">
                                {/* COD */}
                                <label className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-[#138596] bg-cyan-50/50' : 'border-gray-200 hover:bg-gray-50'}`}>
                                    <input type="radio" name="payment" className="accent-[#138596] w-4 h-4" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                                    <div className="flex items-center gap-2">
                                        <i className="fas fa-money-bill-wave text-[#138596]"></i>
                                        <span className="text-sm font-medium text-gray-800">{t.cod}</span>
                                    </div>
                                </label>

                                {/* bKash */}
                                <div className={`border rounded-lg overflow-hidden transition-all ${paymentMethod === 'bkash' ? 'border-[#e2136e] bg-pink-50/20' : 'border-gray-200'}`}>
                                    <label className="flex items-center gap-3 p-3 cursor-pointer hover:bg-gray-50">
                                        <input type="radio" name="payment" className="accent-[#e2136e] w-4 h-4" checked={paymentMethod === 'bkash'} onChange={() => setPaymentMethod('bkash')} />
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-extrabold text-[#e2136e]">bKash</span>
                                            <span className="text-xs text-gray-500">(Personal)</span>
                                        </div>
                                    </label>
                                    {paymentMethod === 'bkash' && (
                                        <div className="px-3 pb-3 pl-9 animate-fade-in">
                                            <p className="text-xs text-gray-700 mb-2">Send money to <strong className="text-[#e2136e]">01611065415</strong></p>
                                            <input 
                                                type="text" 
                                                placeholder="Enter Transaction ID" 
                                                value={transactionId}
                                                onChange={(e) => setTransactionId(e.target.value)}
                                                className="w-full border border-gray-300 rounded p-2 text-xs focus:border-[#e2136e] outline-none bg-white"
                                            />
                                        </div>
                                    )}
                                </div>

                                {/* Nagad */}
                                <div className={`border rounded-lg overflow-hidden transition-all ${paymentMethod === 'nagad' ? 'border-[#ec1d24] bg-orange-50/20' : 'border-gray-200'}`}>
                                    <label className="flex items-center gap-3 p-3 cursor-pointer hover:bg-gray-50">
                                        <input type="radio" name="payment" className="accent-[#ec1d24] w-4 h-4" checked={paymentMethod === 'nagad'} onChange={() => setPaymentMethod('nagad')} />
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-extrabold text-[#ec1d24]">Nagad</span>
                                            <span className="text-xs text-gray-500">(Personal)</span>
                                        </div>
                                    </label>
                                    {paymentMethod === 'nagad' && (
                                        <div className="px-3 pb-3 pl-9 animate-fade-in">
                                            <p className="text-xs text-gray-700 mb-2">Send money to <strong className="text-[#ec1d24]">01611065415</strong></p>
                                            <input 
                                                type="text" 
                                                placeholder="Enter Transaction ID" 
                                                value={transactionId}
                                                onChange={(e) => setTransactionId(e.target.value)}
                                                className="w-full border border-gray-300 rounded p-2 text-xs focus:border-[#ec1d24] outline-none bg-white"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
                             <div className="bg-gray-50 px-4 py-2 border-b border-gray-100 flex justify-between items-center">
                                <span className="text-xs font-bold text-gray-700">{t.orderItems}</span>
                             </div>
                             <div className="p-4 space-y-4">
                                {items.map((item, idx) => (
                                    <div key={idx} className="flex gap-3">
                                        <img src={item.image} className="w-12 h-12 rounded object-cover border border-gray-100" />
                                        <div className="flex-1">
                                            <h4 className="text-sm text-gray-800 font-medium line-clamp-2">{item.title}</h4>
                                            <div className="flex justify-between mt-1 text-xs">
                                                <div className="text-right">
                                                    <p className="font-medium text-gray-800">{item.quantity} x ৳{item.price}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                             </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4 animate-fade-in">
                         {/* Summary Mode Layout */}
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                            <h3 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-2"><i className="fas fa-map-marker-alt text-[#138596]"></i> {t.address}</h3>
                            <div className="pl-6 border-l-2 border-gray-100">
                                <input type="text" name="name" placeholder="Name" value={formData.name} onChange={handleInputChange} className="w-full border-b mb-2 text-sm focus:outline-none" />
                                <input type="text" name="phone" placeholder="Phone" value={formData.phone} onChange={handleInputChange} className="w-full border-b mb-2 text-sm focus:outline-none" />
                                <input type="text" name="address" placeholder="Address" value={formData.address} onChange={handleInputChange} className="w-full border-b text-sm focus:outline-none" />
                            </div>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                            <h3 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-2"><i className="fas fa-box text-[#138596]"></i> {t.orderItems} ({items.length})</h3>
                            <div className="space-y-3">
                                {items.map((item) => (
                                    <div key={item.id} className="flex gap-3 bg-gray-50 p-2 rounded">
                                        <img src={item.image} alt={item.title} className="w-12 h-12 object-cover rounded bg-white" />
                                        <div className="flex-1">
                                            <h4 className="text-xs text-gray-700 line-clamp-1">{item.title}</h4>
                                            <div className="flex justify-between items-center mt-1">
                                                <span className="text-xs font-bold text-gray-800">৳ {item.price}</span>
                                                <span className="text-xs text-gray-500">x{item.quantity}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm mb-4">
                            <div className="space-y-2 text-xs">
                                <div className="flex justify-between text-gray-600"><span>{t.subtotal}</span><span>৳ {subtotal}</span></div>
                                <div className="flex justify-between text-gray-600"><span>{t.shippingFee}</span><span>৳ {shippingFee}</span></div>
                                <div className="border-t border-dashed border-gray-200 my-2 pt-2 flex justify-between font-bold text-sm text-gray-800"><span>{t.grandTotal}</span><span className="text-[#db2777]">৳ {total}</span></div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="bg-white border-t border-gray-100 p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] sticky bottom-0 z-20">
                <div className="flex items-center justify-between gap-4">
                     <div className="text-left">
                        <span className="text-xs text-gray-500 block">Total Payment</span>
                        <span className="text-lg font-bold text-[#db2777]">৳ {total}</span>
                        {shippingFee === 70 ? (
                            <span className="text-[10px] text-green-600 block bg-green-50 px-1 rounded w-fit">Inside Dhaka</span>
                        ) : (
                            <span className="text-[10px] text-orange-600 block bg-orange-50 px-1 rounded w-fit">Outside Dhaka</span>
                        )}
                    </div>
                    <button onClick={handlePlaceOrderClick} className="flex-1 bg-[#138596] text-white px-6 py-3 rounded-xl font-bold text-sm shadow-md hover:bg-[#0f6c7a] active:scale-95 transition-all flex items-center justify-center gap-2">
                        <span>{t.placeOrder}</span>
                        <i className="fas fa-arrow-right"></i>
                    </button>
                </div>
            </div>
        </div>
    </div>
);
};

export default CheckoutScreen;