
import React, { useState } from 'react';
import { User, Product } from '../types';
import ProductCard from './ProductCard';
import { auth, db } from '../firebaseConfig';
import { updateProfile, updatePassword } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { TRANSLATIONS, APP_VERSION } from '../constants';

interface AccountScreenProps {
    user: User | null;
    products: Product[];
    browsingHistory: Product[];
    onProductClick: (product: Product) => void;
    onLoginGoogle: () => void;
    onLoginEmail: (identifier: string, pass: string) => void;
    onSignUpEmail: (name: string, identifier: string, pass: string) => void;
    onGuestLogin: () => void;
    onLogout: () => void;
    onBack: () => void;
    onNavigate: (view: string) => void;
    language: 'English' | 'Bangla';
    setLanguage: (lang: 'English' | 'Bangla') => void;
    latestVersion: string;
    updateUrl: string;
}

// --- SUB-COMPONENTS (Defined outside to adhere to Rules of Hooks) ---

const AddressManager: React.FC<{ user: User | null; onBack: () => void; language: 'English' | 'Bangla' }> = ({ user, onBack, language }) => {
    // Simple Local State for Address Management
    const [addresses, setAddresses] = useState<any[]>(() => {
        const saved = localStorage.getItem('skyBuyAddresses');
        return saved ? JSON.parse(saved) : [
            { id: 1, name: user?.name, phone: user?.phone || '01xxxxxxxxx', address: 'House 12, Road 5, Sector 10, Uttara, Dhaka', type: 'HOME', default: true }
        ];
    });
    const [showForm, setShowForm] = useState(false);
    const [newAddr, setNewAddr] = useState({ name: '', phone: '', address: '', type: 'HOME' });
    const t = TRANSLATIONS[language];

    const saveAddress = () => {
        if(!newAddr.address) return;
        const updated = [...addresses, { ...newAddr, id: Date.now(), default: addresses.length === 0 }];
        setAddresses(updated);
        localStorage.setItem('skyBuyAddresses', JSON.stringify(updated));
        setShowForm(false);
        setNewAddr({ name: '', phone: '', address: '', type: 'HOME' });
    };

    const deleteAddress = (id: number) => {
            const updated = addresses.filter(a => a.id !== id);
            setAddresses(updated);
            localStorage.setItem('skyBuyAddresses', JSON.stringify(updated));
    };

    return (
        <div className="bg-[#f1f5f9] min-h-screen pb-24 font-sans lg:bg-transparent lg:min-h-0 lg:pb-0 lg:col-span-12">
            <div className="bg-white p-6 shadow-sm sticky top-0 z-30 flex items-center justify-between border-b border-gray-100 lg:hidden">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-2xl hover:bg-gray-100 transition-all active:scale-90 text-gray-700">
                        <i className="fas fa-arrow-left"></i>
                    </button>
                    <h1 className="font-black text-xl text-gray-900 uppercase tracking-tight">{t.addressManager}</h1>
                </div>
                <button 
                    onClick={() => setShowForm(!showForm)}
                    className="hidden md:flex items-center gap-2 bg-[#138596] text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-[#138596]/20 hover:bg-[#0e6b7a] transition-all active:scale-95"
                >
                    <i className="fas fa-plus"></i> Add New Address
                </button>
            </div>

            <div className="w-full p-6 md:p-12 lg:p-0">
                <div className="flex justify-between items-center mb-10 hidden lg:flex">
                    <div>
                        <h1 className="font-black text-3xl text-gray-900 uppercase tracking-tight">{t.addressManager}</h1>
                        <p className="text-xs text-gray-400 font-medium mt-1">Manage your shipping and billing addresses</p>
                    </div>
                    <button 
                        onClick={() => setShowForm(!showForm)}
                        className="flex items-center gap-2 bg-[#138596] text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-[#138596]/20 hover:bg-[#0e6b7a] transition-all active:scale-95"
                    >
                        <i className="fas fa-plus"></i> Add New Address
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    
                    {/* Add New Button (Mobile Only) */}
                    <button 
                        onClick={() => setShowForm(!showForm)}
                        className="md:hidden w-full py-5 border-2 border-dashed border-[#138596]/30 text-[#138596] rounded-[2rem] font-black text-xs bg-cyan-50/50 flex items-center justify-center gap-3 uppercase tracking-widest hover:bg-cyan-50 transition-all"
                    >
                        <i className="fas fa-plus"></i> Add New Address
                    </button>

                    {/* Form Section */}
                    {showForm && (
                        <div className="md:col-span-2 bg-white p-8 md:p-12 rounded-[2.5rem] shadow-2xl border border-gray-100 animate-fade-in-up">
                            <div className="flex justify-between items-center mb-8">
                                <h3 className="font-black text-gray-900 text-xl uppercase tracking-tight">New Address Details</h3>
                                <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                                    <i className="fas fa-times"></i>
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Full Name</label>
                                    <input className="w-full bg-gray-50 border-2 border-gray-100 p-4 rounded-2xl text-sm font-bold focus:border-[#138596]/30 outline-none transition-all focus:bg-white" placeholder={t.name} value={newAddr.name} onChange={e=>setNewAddr({...newAddr, name: e.target.value})}/>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Phone Number</label>
                                    <input className="w-full bg-gray-50 border-2 border-gray-100 p-4 rounded-2xl text-sm font-bold focus:border-[#138596]/30 outline-none transition-all focus:bg-white" placeholder={t.phone} value={newAddr.phone} onChange={e=>setNewAddr({...newAddr, phone: e.target.value})}/>
                                </div>
                                <div className="md:col-span-2 space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Complete Address</label>
                                    <textarea className="w-full bg-gray-50 border-2 border-gray-100 p-4 rounded-2xl text-sm font-bold focus:border-[#138596]/30 outline-none transition-all focus:bg-white h-32" placeholder={t.address} value={newAddr.address} onChange={e=>setNewAddr({...newAddr, address: e.target.value})}/>
                                </div>
                            </div>
                            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                                <div className="flex bg-gray-100 rounded-2xl p-1.5 border border-gray-200/50 shadow-inner w-full md:w-auto">
                                    {['HOME', 'OFFICE'].map(typ => (
                                        <button key={typ} onClick={()=>setNewAddr({...newAddr, type: typ})} className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${newAddr.type===typ ? 'bg-white text-[#138596] shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}>{typ}</button>
                                    ))}
                                </div>
                                <button onClick={saveAddress} className="w-full md:w-auto bg-[#138596] text-white px-12 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-[#138596]/20 hover:bg-[#0e6b7a] transition-all active:scale-95">{t.save} Address</button>
                            </div>
                        </div>
                    )}
                    
                    {addresses.map(addr => (
                        <div key={addr.id} className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 relative group hover:shadow-2xl transition-all">
                            {addr.default && <span className="absolute top-8 right-8 text-[10px] bg-green-50 text-green-600 px-4 py-1.5 rounded-full font-black uppercase tracking-widest border border-green-100">DEFAULT</span>}
                            <div className="flex items-center gap-4 mb-6">
                                <div className={`w-12 h-12 ${addr.type === 'HOME' ? 'bg-blue-50 text-blue-500' : 'bg-purple-50 text-purple-500'} rounded-2xl flex items-center justify-center text-lg`}>
                                    <i className={addr.type === 'HOME' ? 'fas fa-home' : 'fas fa-briefcase'}></i>
                                </div>
                                <div>
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">{addr.type}</span>
                                    <h3 className="font-black text-gray-900 text-lg uppercase tracking-tight">{addr.name}</h3>
                                </div>
                            </div>
                            <div className="space-y-3 mb-8">
                                <div className="flex items-center gap-3 text-gray-500">
                                    <i className="fas fa-phone-alt text-xs"></i>
                                    <span className="text-sm font-bold">{addr.phone}</span>
                                </div>
                                <div className="flex items-start gap-3 text-gray-600">
                                    <i className="fas fa-map-marker-alt text-xs mt-1"></i>
                                    <p className="text-sm font-medium leading-relaxed">{addr.address}</p>
                                </div>
                            </div>
                            <div className="flex gap-4 pt-6 border-t border-gray-50">
                                <button className="flex-1 py-3 text-[10px] font-black text-[#138596] bg-[#138596]/5 rounded-xl uppercase tracking-widest hover:bg-[#138596] hover:text-white transition-all flex items-center justify-center gap-2">
                                    <i className="fas fa-pen"></i> {t.edit}
                                </button>
                                {!addr.default && (
                                    <button onClick={() => deleteAddress(addr.id)} className="flex-1 py-3 text-[10px] font-black text-red-500 bg-red-50 rounded-xl uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-2">
                                        <i className="fas fa-trash"></i> {t.delete}
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const VouchersView: React.FC<{ onBack: () => void; language: 'English' | 'Bangla' }> = ({ onBack, language }) => {
    const t = TRANSLATIONS[language];
    return (
        <div className="bg-[#f1f5f9] min-h-screen pb-24 font-sans lg:bg-transparent lg:min-h-0 lg:pb-0 lg:col-span-12">
            <div className="bg-white p-6 shadow-sm sticky top-0 z-30 flex items-center gap-4 border-b border-gray-100 lg:hidden">
                <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-2xl hover:bg-gray-100 transition-all active:scale-90 text-gray-700">
                    <i className="fas fa-arrow-left"></i>
                </button>
                <h1 className="font-black text-xl text-gray-900 uppercase tracking-tight">{t.vouchers}</h1>
            </div>

            <div className="w-full p-6 md:p-12 lg:p-0">
                <div className="mb-10 hidden lg:block">
                    <h1 className="font-black text-3xl text-gray-900 uppercase tracking-tight">{t.vouchers}</h1>
                    <p className="text-xs text-gray-400 font-medium mt-1">Available rewards and discount coupons</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Coupon 1 */}
                    <div className="bg-white rounded-[2rem] shadow-xl border border-gray-100 flex overflow-hidden relative group hover:shadow-2xl transition-all">
                        <div className="w-32 bg-[#138596] flex flex-col items-center justify-center text-white p-4 border-r-2 border-dashed border-white/30 relative">
                            <div className="absolute -right-3 top-0 w-6 h-6 bg-gray-50 rounded-full -mt-3"></div>
                            <div className="absolute -right-3 bottom-0 w-6 h-6 bg-gray-50 rounded-full -mb-3"></div>
                            <span className="text-4xl font-black tracking-tighter">10%</span>
                            <span className="text-[10px] font-black uppercase tracking-widest text-cyan-100">OFF</span>
                        </div>
                        <div className="flex-1 p-6 flex flex-col justify-between">
                            <div>
                                <h3 className="font-black text-gray-900 text-lg uppercase tracking-tight mb-1">Welcome Discount</h3>
                                <p className="text-[10px] font-black text-[#138596] bg-[#138596]/5 px-3 py-1 rounded-lg w-fit uppercase tracking-widest">Min. spend ৳500</p>
                            </div>
                            <div className="flex justify-between items-center mt-6">
                                <div className="flex flex-col">
                                    <span className="text-[8px] font-black text-gray-300 uppercase tracking-widest">Expires On</span>
                                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">30 Dec 2024</span>
                                </div>
                                <button className="text-[10px] bg-[#138596] px-6 py-3 rounded-xl text-white font-black uppercase tracking-widest shadow-lg shadow-[#138596]/20 hover:bg-[#0e6b7a] transition-all active:scale-95">COLLECT</button>
                            </div>
                        </div>
                    </div>

                    {/* Coupon 2 */}
                    <div className="bg-white rounded-[2rem] shadow-xl border border-gray-100 flex overflow-hidden relative group hover:shadow-2xl transition-all">
                        <div className="w-32 bg-orange-500 flex flex-col items-center justify-center text-white p-4 border-r-2 border-dashed border-white/30 relative">
                            <div className="absolute -right-3 top-0 w-6 h-6 bg-gray-50 rounded-full -mt-3"></div>
                            <div className="absolute -right-3 bottom-0 w-6 h-6 bg-gray-50 rounded-full -mb-3"></div>
                            <span className="text-3xl font-black tracking-tighter">FREE</span>
                            <span className="text-[10px] font-black uppercase tracking-widest text-orange-100">SHIPPING</span>
                        </div>
                        <div className="flex-1 p-6 flex flex-col justify-between">
                            <div>
                                <h3 className="font-black text-gray-900 text-lg uppercase tracking-tight mb-1">Flash Sale Bonus</h3>
                                <p className="text-[10px] font-black text-orange-500 bg-orange-50 px-3 py-1 rounded-lg w-fit uppercase tracking-widest">No Min. Spend</p>
                            </div>
                            <div className="flex justify-between items-center mt-6">
                                <div className="flex flex-col">
                                    <span className="text-[8px] font-black text-gray-300 uppercase tracking-widest">Expires On</span>
                                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">15 Jan 2025</span>
                                </div>
                                <button className="text-[10px] bg-orange-500 px-6 py-3 rounded-xl text-white font-black uppercase tracking-widest shadow-lg shadow-orange-500/20 hover:bg-orange-600 transition-all active:scale-95">COLLECT</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const HistoryView: React.FC<{ browsingHistory: Product[]; onProductClick: (p: Product) => void; onBack: () => void; language: 'English' | 'Bangla' }> = ({ browsingHistory, onProductClick, onBack, language }) => {
    const t = TRANSLATIONS[language];
    return (
        <div className="bg-[#f1f5f9] min-h-screen pb-24 font-sans lg:bg-transparent lg:min-h-0 lg:pb-0 lg:col-span-12">
            <div className="bg-white p-6 shadow-sm sticky top-0 z-30 flex items-center gap-4 border-b border-gray-100 lg:hidden">
                <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-2xl hover:bg-gray-100 transition-all active:scale-90 text-gray-700">
                    <i className="fas fa-arrow-left"></i>
                </button>
                <h1 className="font-black text-xl text-gray-900 uppercase tracking-tight">{t.history}</h1>
            </div>
            <div className="w-full p-6 md:p-12 lg:p-0">
                <div className="mb-10 hidden lg:block">
                    <h1 className="font-black text-3xl text-gray-900 uppercase tracking-tight">{t.history}</h1>
                    <p className="text-xs text-gray-400 font-medium mt-1">Products you have recently viewed</p>
                </div>
                {browsingHistory.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-32 bg-white rounded-[2.5rem] border-2 border-dashed border-gray-100">
                        <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 text-4xl mb-6">
                            <i className="fas fa-history opacity-30"></i>
                        </div>
                        <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight mb-2">No History Yet</h3>
                        <p className="text-gray-400 font-medium">Items you view will appear here.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                        {browsingHistory.map((product) => (
                            <div key={product.id} onClick={() => onProductClick(product)} className="transform hover:-translate-y-2 transition-all duration-300">
                                <ProductCard product={product} />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const HelpView: React.FC<{ onBack: () => void; language: 'English' | 'Bangla' }> = ({ onBack, language }) => {
    const t = TRANSLATIONS[language];
    return (
        <div className="bg-[#f1f5f9] min-h-screen pb-24 font-sans lg:bg-transparent lg:min-h-0 lg:pb-0 lg:col-span-12">
            <div className="bg-white p-6 shadow-sm sticky top-0 z-30 flex items-center gap-4 border-b border-gray-100 lg:hidden">
                <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-2xl hover:bg-gray-100 transition-all active:scale-90 text-gray-700">
                    <i className="fas fa-arrow-left"></i>
                </button>
                <h1 className="font-black text-xl text-gray-900 uppercase tracking-tight">{t.help}</h1>
            </div>
            <div className="w-full p-6 md:p-12 lg:p-0">
                <div className="mb-10 hidden lg:block">
                    <h1 className="font-black text-3xl text-gray-900 uppercase tracking-tight">{t.help}</h1>
                    <p className="text-xs text-gray-400 font-medium mt-1">Get in touch with our support team</p>
                </div>
                <div className="bg-white p-12 rounded-[2.5rem] shadow-2xl text-center border border-gray-100 mb-12 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-[#138596]/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                    <div className="relative z-10">
                        <div className="w-24 h-24 bg-[#138596]/10 rounded-full flex items-center justify-center mx-auto mb-8 text-[#138596] text-4xl shadow-inner">
                            <i className="fas fa-headset animate-bounce"></i>
                        </div>
                        <h3 className="font-black text-gray-900 text-3xl uppercase tracking-tight mb-4">How can we help?</h3>
                        <p className="text-sm text-gray-400 font-medium max-w-md mx-auto leading-relaxed mb-10">Our dedicated support team is available 10 AM - 10 PM to assist you with any queries or issues.</p>
                        
                        <button className="bg-[#138596] text-white px-12 py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-[#138596]/20 hover:bg-[#0e6b7a] transition-all transform hover:-translate-y-1 active:scale-95">
                            Start Live Chat
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        { icon: 'fas fa-phone-alt', label: 'Call Us', value: '01611065415', color: 'bg-green-50 text-green-500', href: 'tel:01611065415' },
                        { icon: 'fab fa-whatsapp', label: 'WhatsApp', value: '01611065415', color: 'bg-teal-50 text-teal-500', href: 'https://wa.me/8801611065415' },
                        { icon: 'fas fa-envelope', label: 'Email Us', value: 'sinhahatbari@gmail.com', color: 'bg-orange-50 text-orange-500', href: 'mailto:sinhahatbari@gmail.com' }
                    ].map((item, i) => (
                        <a key={i} href={item.href} target="_blank" rel="noopener noreferrer" className="bg-white p-8 rounded-[2rem] shadow-xl border border-gray-100 hover:shadow-2xl transition-all group flex flex-col items-center text-center">
                            <div className={`w-16 h-16 ${item.color} rounded-3xl flex items-center justify-center text-2xl mb-6 group-hover:scale-110 transition-all duration-300`}>
                                <i className={item.icon}></i>
                            </div>
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{item.label}</span>
                            <span className="text-sm font-black text-gray-900 uppercase tracking-tight">{item.value}</span>
                        </a>
                    ))}
                </div>
            </div>
        </div>
    );
};

const SettingsView: React.FC<{ user: User | null; onBack: () => void; language: 'English' | 'Bangla'; setLanguage: (l: 'English'|'Bangla') => void }> = ({ user, onBack, language, setLanguage }) => {
    const [editName, setEditName] = useState(user?.name || '');
    const [newPassword, setNewPassword] = useState('');
    const [updating, setUpdating] = useState(false);
    const [activeSection, setActiveSection] = useState<'none' | 'name' | 'password'>('none');
    const t = TRANSLATIONS[language];

    const handleUpdateName = async () => {
        if(!auth.currentUser) return;
        setUpdating(true);
        try {
            await updateProfile(auth.currentUser, { displayName: editName });
            await updateDoc(doc(db, "users", auth.currentUser.uid), { name: editName });
            alert("Profile name updated successfully!");
            setActiveSection('none');
        } catch (error: any) {
            alert("Failed to update name: " + error.message);
        }
        setUpdating(false);
    };

    const handleUpdatePassword = async () => {
        if(!auth.currentUser) return;
        if(newPassword.length < 6) {
            alert("Password must be at least 6 characters.");
            return;
        }
        setUpdating(true);
        try {
            await updatePassword(auth.currentUser, newPassword);
            alert("Password updated successfully!");
            setNewPassword('');
            setActiveSection('none');
        } catch (error: any) {
            if(error.code === 'auth/requires-recent-login') {
                alert("Security Check: Please log out and log in again to change your password.");
            } else {
                alert("Failed to update password: " + error.message);
            }
        }
        setUpdating(false);
    };

    return (
        <div className="bg-[#f1f5f9] min-h-screen pb-24 font-sans lg:bg-transparent lg:min-h-0 lg:pb-0 lg:col-span-12">
            <div className="bg-white p-6 shadow-sm sticky top-0 z-30 flex items-center gap-4 border-b border-gray-100 lg:hidden">
                <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-2xl hover:bg-gray-100 transition-all active:scale-90 text-gray-700">
                    <i className="fas fa-arrow-left"></i>
                </button>
                <h1 className="font-black text-xl text-gray-900 uppercase tracking-tight">{t.settings}</h1>
            </div>

            <div className="w-full p-6 md:p-12 lg:p-0 space-y-8">
                <div className="mb-10 hidden lg:block">
                    <h1 className="font-black text-3xl text-gray-900 uppercase tracking-tight">{t.settings}</h1>
                    <p className="text-xs text-gray-400 font-medium mt-1">Update your profile and account preferences</p>
                </div>
                {/* Account Security */}
                <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden">
                    <div className="bg-gray-50 px-8 py-4 border-b border-gray-100">
                        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Account Security</h4>
                    </div>
                    
                    {/* Update Name */}
                    <div className="p-8 border-b border-gray-50 group">
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Display Name</span>
                                {activeSection !== 'name' && <h3 className="font-black text-gray-900 text-lg uppercase tracking-tight">{user?.name || 'Not Set'}</h3>}
                            </div>
                            <button onClick={() => setActiveSection(activeSection === 'name' ? 'none' : 'name')} className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#f1f5f9] text-[#138596] hover:bg-[#138596] hover:text-white transition-all">
                                <i className={`fas ${activeSection === 'name' ? 'fa-times' : 'fa-pen'} text-xs`}></i>
                            </button>
                        </div>
                        {activeSection === 'name' && (
                            <div className="mt-4 animate-fade-in-up">
                                <input 
                                    type="text" 
                                    value={editName} 
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="w-full bg-gray-50 border-2 border-gray-100 p-4 rounded-2xl text-sm font-bold focus:border-[#138596]/30 outline-none transition-all focus:bg-white mb-4"
                                    placeholder="Enter your name"
                                />
                                <button 
                                    onClick={handleUpdateName}
                                    disabled={updating}
                                    className="bg-[#138596] text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-[#138596]/20 hover:bg-[#0e6b7a] transition-all active:scale-95 disabled:opacity-50"
                                >
                                    {updating ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Update Password */}
                    <div className="p-8 group">
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Password</span>
                                {activeSection !== 'password' && <h3 className="font-black text-gray-900 text-lg uppercase tracking-tight">••••••••••••</h3>}
                            </div>
                            <button onClick={() => setActiveSection(activeSection === 'password' ? 'none' : 'password')} className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#f1f5f9] text-[#138596] hover:bg-[#138596] hover:text-white transition-all">
                                <i className={`fas ${activeSection === 'password' ? 'fa-times' : 'fa-lock'} text-xs`}></i>
                            </button>
                        </div>
                        {activeSection === 'password' && (
                            <div className="mt-4 animate-fade-in-up">
                                <input 
                                    type="password" 
                                    placeholder="Enter new password"
                                    value={newPassword} 
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full bg-gray-50 border-2 border-gray-100 p-4 rounded-2xl text-sm font-bold focus:border-[#138596]/30 outline-none transition-all focus:bg-white mb-4"
                                />
                                <button 
                                    onClick={handleUpdatePassword}
                                    disabled={updating}
                                    className="bg-[#138596] text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-[#138596]/20 hover:bg-[#0e6b7a] transition-all active:scale-95 disabled:opacity-50"
                                >
                                    {updating ? 'Updating...' : 'Update Password'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
                
                {/* Preferences */}
                <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden">
                    <div className="bg-gray-50 px-8 py-4 border-b border-gray-100">
                        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Preferences</h4>
                    </div>
                    <div className="p-8 flex items-center justify-between border-b border-gray-50">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center">
                                <i className="fas fa-bell"></i>
                            </div>
                            <span className="text-sm font-black text-gray-900 uppercase tracking-tight">{t.pushNotif}</span>
                        </div>
                        <div className="w-12 h-6 bg-[#138596] rounded-full relative cursor-pointer shadow-inner">
                            <div className="w-4 h-4 bg-white rounded-full absolute right-1 top-1 shadow-sm"></div>
                        </div>
                    </div>
                    <div className="p-8 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-purple-50 text-purple-500 rounded-xl flex items-center justify-center">
                                <i className="fas fa-globe"></i>
                            </div>
                            <span className="text-sm font-black text-gray-900 uppercase tracking-tight">{t.language}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-gray-100 p-1.5 rounded-2xl border border-gray-200/50">
                            <button 
                                onClick={() => setLanguage('English')}
                                className={`text-[10px] font-black uppercase tracking-widest px-6 py-2.5 rounded-xl transition-all ${language === 'English' ? 'bg-white text-[#138596] shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                English
                            </button>
                            <button 
                                onClick={() => setLanguage('Bangla')}
                                className={`text-[10px] font-black uppercase tracking-widest px-6 py-2.5 rounded-xl transition-all ${language === 'Bangla' ? 'bg-white text-[#138596] shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                বাংলা
                            </button>
                        </div>
                    </div>
                </div>
                
                <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 p-8 flex items-center justify-between group hover:border-red-100 transition-all">
                    <div>
                        <h4 className="text-sm font-black text-gray-900 uppercase tracking-tight mb-1">{t.dangerZone}</h4>
                        <p className="text-[10px] font-medium text-gray-400">This action cannot be undone.</p>
                    </div>
                    <button className="text-red-500 text-[10px] font-black uppercase tracking-widest py-3 px-6 bg-red-50 rounded-xl hover:bg-red-500 hover:text-white transition-all flex items-center gap-2">
                        <i className="fas fa-trash"></i> {t.deleteAccount}
                    </button>
                </div>
            </div>
        </div>
    );
};

const FAQView: React.FC<{ onBack: () => void; language: 'English' | 'Bangla' }> = ({ onBack, language }) => {
    const t = TRANSLATIONS[language];
    return (
        <div className="bg-[#f1f5f9] min-h-screen pb-24 font-sans lg:bg-transparent lg:min-h-0 lg:pb-0 lg:col-span-12">
            <div className="bg-white p-6 shadow-sm sticky top-0 z-30 flex items-center gap-4 border-b border-gray-100 lg:hidden">
                <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-2xl hover:bg-gray-100 transition-all active:scale-90 text-gray-700">
                    <i className="fas fa-arrow-left"></i>
                </button>
                <h1 className="font-black text-xl text-gray-900 uppercase tracking-tight">{t.faq}</h1>
            </div>
            <div className="w-full p-6 md:p-12 lg:p-0">
                <div className="mb-10 hidden lg:block">
                    <h1 className="font-black text-3xl text-gray-900 uppercase tracking-tight">{t.faq}</h1>
                    <p className="text-xs text-gray-400 font-medium mt-1">Frequently asked questions and answers</p>
                </div>
                <div className="space-y-6">
                    {[
                        { q: "How do I place an order?", a: "Browse products, add them to your cart, and proceed to checkout. Enter your shipping details and confirm." },
                        { q: "How much is the delivery charge?", a: "We charge a flat rate of ৳60 for delivery anywhere in Bangladesh." },
                        { q: "What is the return policy?", a: "You can return products within 3 days if they are defective or not as described. Please contact support." },
                        { q: "Can I cancel my order?", a: "Yes, orders can be cancelled from the 'My Orders' section as long as they are still 'Pending'." },
                        { q: "Do you offer cash on delivery?", a: "Yes, we support Cash on Delivery (COD) for all locations." }
                    ].map((item, idx) => (
                        <div key={idx} className="bg-white p-8 rounded-[2rem] shadow-xl border border-gray-100 hover:shadow-2xl transition-all group">
                            <div className="flex items-start gap-6">
                                <div className="w-12 h-12 bg-[#138596]/10 rounded-2xl flex items-center justify-center text-[#138596] text-xl shrink-0">
                                    <i className="fas fa-question"></i>
                                </div>
                                <div>
                                    <h4 className="text-lg font-black text-gray-900 uppercase tracking-tight mb-3 group-hover:text-[#138596] transition-colors">{item.q}</h4>
                                    <p className="text-sm text-gray-500 font-medium leading-relaxed">{item.a}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};


const AccountScreen: React.FC<AccountScreenProps> = ({ 
    user, 
    products,
    browsingHistory,
    onProductClick,
    onLoginGoogle, 
    onLoginEmail,
    onSignUpEmail,
    onGuestLogin,
    onLogout, 
    onBack, 
    onNavigate,
    language,
    setLanguage,
    latestVersion,
    updateUrl
}) => {
    const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
    const [identifier, setIdentifier] = useState(''); // Email or Phone
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    
    // Sub-View State
    const [subView, setSubView] = useState<'main' | 'address' | 'vouchers' | 'history' | 'help' | 'settings' | 'faq'>('main');
    const t = TRANSLATIONS[language];

    // --- GUEST VIEW (LOGIN/SIGNUP) ---
    if (!user) {
        return (
            <div className="bg-[#f1f5f9] min-h-screen flex items-center justify-center p-4 md:p-8 font-sans">
                <div className="w-full max-w-5xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col md:flex-row border border-gray-100">
                    {/* Left Side: Branding/Promo (Desktop Only) */}
                    <div className="hidden md:flex md:w-1/2 bg-[#138596] p-12 flex-col justify-between text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full -ml-32 -mb-32 blur-3xl"></div>
                        
                        <div className="relative z-10">
                            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-8 border border-white/30 shadow-xl">
                                <i className="fas fa-shopping-bag text-3xl"></i>
                            </div>
                            <h2 className="text-4xl font-black mb-4 leading-tight uppercase tracking-tighter">Join the <br/>Premium <br/>Experience</h2>
                            <p className="text-cyan-100 font-medium text-lg max-w-xs leading-relaxed">Unlock exclusive deals, track your orders, and enjoy a smarter shopping journey with SkyBuy.</p>
                        </div>

                        <div className="relative z-10 flex items-center gap-4 pt-8 border-t border-white/20">
                            <div className="flex -space-x-3">
                                {[1,2,3].map(i => (
                                    <div key={i} className="w-10 h-10 rounded-full border-2 border-[#138596] bg-gray-200 overflow-hidden shadow-lg">
                                        <img src={`https://picsum.photos/seed/user${i}/100/100`} className="w-full h-full object-cover" />
                                    </div>
                                ))}
                            </div>
                            <span className="text-xs font-black uppercase tracking-widest text-cyan-50">10k+ Happy Shoppers</span>
                        </div>
                    </div>

                    {/* Right Side: Form */}
                    <div className="w-full md:w-1/2 p-8 md:p-16 flex flex-col justify-center items-center">
                        <div className="w-20 h-20 bg-[#138596]/10 rounded-3xl flex items-center justify-center text-[#138596] text-3xl mb-8 shadow-inner md:hidden">
                            <i className="fas fa-user"></i>
                        </div>
                        
                        <div className="text-center mb-10">
                            <h1 className="text-3xl font-black text-gray-900 mb-2 uppercase tracking-tight">{authMode === 'login' ? t.welcome : 'Create Account'}</h1>
                            <p className="text-gray-400 font-medium text-sm">{authMode === 'login' ? t.signinText : 'Join us for a better shopping experience'}</p>
                        </div>
                        
                        {/* Tabs */}
                        <div className="flex bg-gray-100 rounded-2xl p-1.5 mb-8 w-full max-w-sm border border-gray-200/50 shadow-inner">
                            <button 
                                onClick={() => setAuthMode('login')}
                                className={`flex-1 py-3 text-xs font-black rounded-xl transition-all uppercase tracking-widest ${authMode === 'login' ? 'bg-white text-[#138596] shadow-xl' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                {t.login}
                            </button>
                            <button 
                                onClick={() => setAuthMode('signup')}
                                className={`flex-1 py-3 text-xs font-black rounded-xl transition-all uppercase tracking-widest ${authMode === 'signup' ? 'bg-white text-[#138596] shadow-xl' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                {t.signUp}
                            </button>
                        </div>

                        {/* Form */}
                        <div className="w-full max-w-sm space-y-4 mb-8">
                            {authMode === 'signup' && (
                                <div className="relative group">
                                    <i className="far fa-user absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#138596] transition-colors"></i>
                                    <input 
                                        type="text" 
                                        placeholder="Full Name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-gray-100 text-sm font-bold focus:border-[#138596]/30 outline-none transition-all bg-gray-50/50 focus:bg-white"
                                    />
                                </div>
                            )}
                            <div className="relative group">
                                <i className="far fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#138596] transition-colors"></i>
                                <input 
                                    type="text" 
                                    placeholder="Email or Phone Number"
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-gray-100 text-sm font-bold focus:border-[#138596]/30 outline-none transition-all bg-gray-50/50 focus:bg-white"
                                />
                            </div>
                            <div className="relative group">
                                <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#138596] transition-colors"></i>
                                <input 
                                    type="password" 
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-gray-100 text-sm font-bold focus:border-[#138596]/30 outline-none transition-all bg-gray-50/50 focus:bg-white"
                                />
                            </div>
                            
                            <button 
                                onClick={() => authMode === 'login' ? onLoginEmail(identifier, password) : onSignUpEmail(name, identifier, password)}
                                className="w-full bg-[#138596] text-white font-black py-5 rounded-2xl shadow-xl shadow-[#138596]/20 hover:bg-[#0e6b7a] transition-all transform hover:-translate-y-1 active:scale-95 uppercase tracking-widest text-xs"
                            >
                                {authMode === 'login' ? t.login : t.signUp}
                            </button>
                        </div>

                        <div className="flex items-center gap-4 w-full max-w-sm mb-8">
                            <div className="h-[1px] bg-gray-100 flex-1"></div>
                            <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">OR</span>
                            <div className="h-[1px] bg-gray-100 flex-1"></div>
                        </div>

                        {/* Guest Login Button */}
                        <button 
                            onClick={onGuestLogin}
                            className="w-full max-w-sm bg-white border-2 border-gray-100 text-gray-700 font-black py-4 rounded-2xl shadow-sm hover:bg-gray-50 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-[10px] transform hover:-translate-y-1 active:scale-95"
                        >
                            <i className="fas fa-user-secret text-sm text-[#138596]"></i>
                            {t.guestLogin}
                        </button>

                        <p className="mt-10 text-[10px] text-gray-300 font-black uppercase tracking-widest">SkyBuy App v{APP_VERSION}</p>
                    </div>
                </div>
            </div>
        );
    }

    // --- RENDER CONTENT ---
    const renderContent = () => {
        if (subView === 'address') return <AddressManager user={user} onBack={() => setSubView('main')} language={language} />;
        if (subView === 'vouchers') return <VouchersView onBack={() => setSubView('main')} language={language} />;
        if (subView === 'history') return <HistoryView browsingHistory={browsingHistory} onProductClick={onProductClick} onBack={() => setSubView('main')} language={language} />;
        if (subView === 'help') return <HelpView onBack={() => setSubView('main')} language={language} />;
        if (subView === 'settings') return <SettingsView user={user} onBack={() => setSubView('main')} language={language} setLanguage={setLanguage} />;
        if (subView === 'faq') return <FAQView onBack={() => setSubView('main')} language={language} />;

        return (
            <div className="lg:col-span-12 space-y-10">
                
                {/* Order Dashboard */}
                <div className="bg-white rounded-[3rem] shadow-xl p-8 md:p-12 border border-gray-100">
                    <div className="flex justify-between items-center mb-12">
                        <div>
                            <h3 className="font-black text-gray-900 text-2xl uppercase tracking-tight">{t.myOrders}</h3>
                            <p className="text-xs text-gray-400 font-medium mt-1">Track and manage your recent purchases</p>
                        </div>
                        <button onClick={() => onNavigate('orders')} className="text-[10px] font-black text-[#138596] bg-[#138596]/5 px-6 py-3 rounded-2xl uppercase tracking-widest hover:bg-[#138596] hover:text-white transition-all shadow-sm">
                            {t.viewAll} <i className="fas fa-chevron-right ml-2"></i>
                        </button>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-12">
                        {[
                            { icon: 'fas fa-wallet', label: t.pending, color: 'bg-orange-50 text-orange-500', count: 0 },
                            { icon: 'fas fa-box', label: t.processing, color: 'bg-blue-50 text-blue-500', count: 0 },
                            { icon: 'fas fa-truck', label: t.shipped, color: 'bg-teal-50 text-teal-500', count: 0 },
                            { icon: 'fas fa-star', label: t.review, color: 'bg-purple-50 text-purple-500', count: 0 }
                        ].map((item, i) => (
                            <div key={i} className="flex flex-col items-center gap-4 cursor-pointer group" onClick={() => onNavigate('orders')}>
                                <div className={`w-20 h-20 md:w-24 md:h-24 ${item.color} rounded-[2rem] flex items-center justify-center text-3xl group-hover:scale-110 transition-all duration-500 shadow-sm group-hover:shadow-2xl relative`}>
                                    <i className={item.icon}></i>
                                    {item.count > 0 && <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center border-4 border-white">{item.count}</span>}
                                </div>
                                <span className="text-[11px] font-black text-gray-600 uppercase tracking-widest text-center group-hover:text-[#138596] transition-colors">{item.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Menu Grid (Mobile Only - Desktop uses Sidebar) */}
                <div className="md:hidden grid grid-cols-1 gap-4">
                    {user.type === 'admin' && (
                        <div onClick={() => onNavigate('admin')} className="bg-gray-900 p-6 rounded-3xl shadow-lg border border-gray-800 flex items-center justify-between cursor-pointer active:scale-95 transition-all text-white">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-xl text-yellow-400">
                                    <i className="fas fa-shield-alt"></i>
                                </div>
                                <span className="text-sm font-black uppercase tracking-widest">Admin Panel</span>
                            </div>
                            <i className="fas fa-chevron-right text-white/30 text-xs"></i>
                        </div>
                    )}
                    {menuItems.map((item, idx) => (
                        <div key={idx} onClick={() => handleMenuClick(item.action)} className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100 flex items-center justify-between cursor-pointer active:scale-95 transition-all">
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 ${item.color} rounded-2xl flex items-center justify-center text-xl`}>
                                    <i className={item.icon}></i>
                                </div>
                                <span className="text-sm font-black text-gray-900 uppercase tracking-widest">{item.label}</span>
                            </div>
                            <i className="fas fa-chevron-right text-gray-300 text-xs"></i>
                        </div>
                    ))}
                    {supportItems.map((item, idx) => (
                        <div key={idx} onClick={() => handleMenuClick(item.action)} className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100 flex items-center justify-between cursor-pointer active:scale-95 transition-all">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-[#f1f5f9] text-gray-400 rounded-2xl flex items-center justify-center text-xl">
                                    <i className={item.icon}></i>
                                </div>
                                <span className="text-sm font-black text-gray-900 uppercase tracking-widest">{item.label}</span>
                            </div>
                            <i className="fas fa-chevron-right text-gray-300 text-xs"></i>
                        </div>
                    ))}
                    <button onClick={onLogout} className="w-full bg-red-50 text-red-500 font-black py-5 rounded-3xl flex items-center justify-center gap-3 uppercase tracking-widest text-xs border border-red-100">
                        <i className="fas fa-sign-out-alt"></i> {t.logout}
                    </button>
                </div>

                {/* Desktop Featured Content */}
                <div className="hidden lg:grid grid-cols-2 gap-10">
                    <div className="bg-gradient-to-br from-[#138596] to-[#0e6b7a] rounded-[3rem] p-12 text-white relative overflow-hidden group shadow-2xl">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl group-hover:scale-110 transition-transform duration-700"></div>
                        <div className="relative z-10">
                            <h3 className="text-3xl font-black uppercase tracking-tighter mb-4">Premium Membership</h3>
                            <p className="text-cyan-100 font-medium mb-8 leading-relaxed max-w-xs">Enjoy free shipping on all orders and early access to flash sales.</p>
                            <button className="bg-white text-[#138596] px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-cyan-50 transition-all active:scale-95">Upgrade Now</button>
                        </div>
                    </div>
                    <div className="bg-white rounded-[3rem] p-12 border border-gray-100 shadow-xl flex flex-col justify-between">
                        <div className="flex items-center gap-6 mb-8">
                            <div className="w-20 h-20 bg-orange-50 text-orange-500 rounded-[2rem] flex items-center justify-center text-3xl shadow-inner">
                                <i className="fas fa-gift"></i>
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Invite Friends</h3>
                                <p className="text-sm text-gray-400 font-medium">Get ৳200 for every referral</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="flex-1 bg-[#f1f5f9] border-2 border-dashed border-gray-200 p-4 rounded-2xl text-center font-black text-[#138596] tracking-widest uppercase">SKYBUY-REF-2024</div>
                            <button className="bg-[#138596] text-white p-4 rounded-2xl hover:bg-[#0e6b7a] transition-all shadow-lg shadow-[#138596]/20">
                                <i className="fas fa-copy"></i>
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        );
    };


    // --- LOGGED IN MAIN VIEW ---
    const menuItems = [
        { icon: 'far fa-heart', label: t.wishlist, badge: 0, action: 'wishlist', color: 'bg-pink-50 text-pink-500' },
        { icon: 'fas fa-map-marker-alt', label: t.addressManager, action: 'address', color: 'bg-blue-50 text-blue-500' },
        { icon: 'fas fa-ticket-alt', label: t.vouchers, action: 'vouchers', color: 'bg-orange-50 text-orange-500' },
        { icon: 'fas fa-history', label: t.history, action: 'history', color: 'bg-purple-50 text-purple-500' },
    ];

    const supportItems = [
        { icon: 'fas fa-headset', label: t.help, action: 'help' },
        { icon: 'fas fa-cog', label: t.settings, action: 'settings' },
        { icon: 'fas fa-question-circle', label: t.faq, action: 'faq' },
    ];

    const handleMenuClick = (action: string) => {
        if (action === 'wishlist') {
            onNavigate('wishlist');
        } else if (['address', 'vouchers', 'history', 'help', 'settings', 'faq'].includes(action)) {
            setSubView(action as any);
        }
    };

    return (
        <div className="bg-[#f1f5f9] h-screen flex flex-col lg:flex-row font-sans overflow-hidden">
            {/* Sidebar for Desktop */}
            <aside className="hidden lg:flex w-80 bg-white border-r border-gray-100 flex-col shadow-2xl z-50">
                <div className="p-8 border-b border-gray-50 bg-[#138596] text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                    <div className="relative z-10 flex items-center gap-4">
                        <div className="w-14 h-14 bg-white rounded-2xl p-1 shadow-xl">
                            {user.photoURL ? (
                                <img src={user.photoURL} alt="User" className="w-full h-full rounded-xl object-cover" />
                            ) : (
                                <div className="w-full h-full bg-gray-100 flex items-center justify-center text-[#138596] text-xl rounded-xl">
                                    <i className="fas fa-user"></i>
                                </div>
                            )}
                        </div>
                        <div className="overflow-hidden">
                            <h2 className="font-black text-lg uppercase tracking-tighter truncate">{user.name}</h2>
                            <p className="text-[10px] font-bold text-cyan-100 uppercase tracking-widest truncate">{user.email || user.phone}</p>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 overflow-y-auto p-6 space-y-2 no-scrollbar">
                    <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 ml-2">Main Menu</div>
                    {menuItems.map((item, idx) => (
                        <button 
                            key={idx} 
                            onClick={() => handleMenuClick(item.action)}
                            className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all group ${subView === item.action ? 'bg-[#138596] text-white shadow-lg shadow-[#138596]/20' : 'hover:bg-gray-50 text-gray-600'}`}
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm ${subView === item.action ? 'bg-white/20' : item.color}`}>
                                    <i className={item.icon}></i>
                                </div>
                                <span className="text-xs font-black uppercase tracking-widest">{item.label}</span>
                            </div>
                            <i className={`fas fa-chevron-right text-[10px] transition-transform ${subView === item.action ? 'text-white' : 'text-gray-300 group-hover:translate-x-1'}`}></i>
                        </button>
                    ))}

                    <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-8 mb-4 ml-2">Support & Settings</div>
                    {supportItems.map((item, idx) => (
                        <button 
                            key={idx} 
                            onClick={() => handleMenuClick(item.action)}
                            className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all group ${subView === item.action ? 'bg-[#138596] text-white shadow-lg shadow-[#138596]/20' : 'hover:bg-gray-50 text-gray-600'}`}
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm ${subView === item.action ? 'bg-white/20' : 'bg-gray-100 text-gray-400'}`}>
                                    <i className={item.icon}></i>
                                </div>
                                <span className="text-xs font-black uppercase tracking-widest">{item.label}</span>
                            </div>
                            <i className={`fas fa-chevron-right text-[10px] transition-transform ${subView === item.action ? 'text-white' : 'text-gray-300 group-hover:translate-x-1'}`}></i>
                        </button>
                    ))}

                    {user.type === 'admin' && (
                        <button 
                            onClick={() => onNavigate('admin')}
                            className="w-full flex items-center justify-between p-4 rounded-2xl bg-gray-900 text-white mt-8 hover:bg-black transition-all shadow-xl"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-sm text-yellow-400">
                                    <i className="fas fa-shield-alt"></i>
                                </div>
                                <span className="text-xs font-black uppercase tracking-widest">Admin Panel</span>
                            </div>
                            <i className="fas fa-arrow-right text-[10px]"></i>
                        </button>
                    )}
                </nav>

                <div className="p-6 border-t border-gray-50">
                    <button onClick={onLogout} className="w-full bg-red-50 text-red-500 font-black py-4 rounded-2xl hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-[10px]">
                        <i className="fas fa-sign-out-alt"></i>
                        {t.logout}
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto no-scrollbar bg-[#f1f5f9]">
                {/* Mobile Header & Profile (only visible on mobile or if no sidebar) */}
                <div className="lg:hidden">
                    <div className="bg-[#138596] pt-8 pb-20 px-6 rounded-b-[3rem] relative shadow-2xl overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                        <div className="flex items-center justify-between mb-8 relative z-10">
                            <button onClick={onBack} className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white backdrop-blur-md border border-white/30">
                                <i className="fas fa-arrow-left"></i>
                            </button>
                            <h1 className="text-white font-black text-lg uppercase tracking-widest">{t.myProfile}</h1>
                            <button className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white backdrop-blur-md border border-white/30">
                                <i className="fas fa-bell"></i>
                            </button>
                        </div>
                        <div className="flex items-center gap-6 text-white relative z-10">
                            <div className="w-20 h-20 bg-white rounded-3xl p-1 shadow-2xl">
                                {user.photoURL ? (
                                    <img src={user.photoURL} alt="User" className="w-full h-full rounded-2xl object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-gray-100 flex items-center justify-center text-[#138596] text-3xl rounded-2xl">
                                        <i className="fas fa-user"></i>
                                    </div>
                                )}
                            </div>
                            <div>
                                <h2 className="text-2xl font-black uppercase tracking-tighter">{user.name}</h2>
                                <p className="text-[10px] font-bold text-cyan-100 uppercase tracking-widest">{user.email || user.phone}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content Wrapper */}
                <div className="w-full p-4 md:p-8 lg:p-12">
                    <div className="lg:grid lg:grid-cols-12 lg:gap-12">
                        {renderContent()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AccountScreen;
