import React from 'react';
import { ThemeConfig, AppConfig, MenuItem } from '../types';

interface DesignPanelProps {
    activeTab: string;
    designForm: ThemeConfig;
    setDesignForm: React.Dispatch<React.SetStateAction<ThemeConfig>>;
    onUpdateAppConfig: (version: string, url: string, theme?: ThemeConfig) => void;
    appConfig: AppConfig;
}

const DesignPanel: React.FC<DesignPanelProps> = ({
    activeTab, designForm, setDesignForm, onUpdateAppConfig, appConfig
}) => {
    const handleSaveDesign = () => {
        onUpdateAppConfig(appConfig.latestVersion, appConfig.downloadUrl, designForm);
    };

    const updateField = (field: keyof ThemeConfig, value: any) => {
        setDesignForm(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-[#db2777]/5 to-transparent">
                    <div>
                        <h3 className="text-2xl font-black text-gray-800 tracking-tight">Website Customization</h3>
                        <p className="text-sm text-gray-500 font-medium mt-1">Personalize your store's look and feel</p>
                    </div>
                    <button 
                        onClick={handleSaveDesign}
                        className="bg-[#db2777] text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-[#db2777]/20 hover:scale-105 transition-all active:scale-95 flex items-center gap-2"
                    >
                        <i className="fas fa-save"></i>
                        Save Changes
                    </button>
                </div>

                <div className="p-8">
                    {activeTab === 'general' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Website Name</label>
                                <input 
                                    type="text" 
                                    value={designForm.siteName} 
                                    onChange={e => updateField('siteName', e.target.value)}
                                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#db2777] outline-none transition-all font-bold text-gray-800"
                                    placeholder="e.g. Smart Shop"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Base Font Size (px)</label>
                                <div className="flex items-center gap-4">
                                    <input 
                                        type="range" 
                                        min="12" 
                                        max="20" 
                                        value={parseInt(designForm.fontSize || '16')} 
                                        onChange={e => updateField('fontSize', e.target.value + 'px')}
                                        className="flex-1 accent-[#db2777]"
                                    />
                                    <span className="text-sm font-bold w-12">{designForm.fontSize}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'colors' && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                { label: 'Primary Brand Color', field: 'primaryColor' },
                                { label: 'Secondary Accent', field: 'secondaryColor' },
                                { label: 'Page Background', field: 'backgroundColor' },
                                { label: 'Main Text Color', field: 'textColor' },
                                { label: 'Header Background', field: 'headerBgColor' },
                                { label: 'Header Text', field: 'headerTextColor' },
                                { label: 'Footer Background', field: 'footerBgColor' },
                                { label: 'Footer Text', field: 'footerTextColor' },
                            ].map((item, idx) => (
                                <div key={idx} className="space-y-3 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">{item.label}</label>
                                    <div className="flex items-center gap-3">
                                        <input 
                                            type="color" 
                                            value={(designForm as any)[item.field]} 
                                            onChange={e => updateField(item.field as any, e.target.value)}
                                            className="w-12 h-12 rounded-xl border-none cursor-pointer bg-transparent"
                                        />
                                        <input 
                                            type="text" 
                                            value={(designForm as any)[item.field]} 
                                            onChange={e => updateField(item.field as any, e.target.value)}
                                            className="flex-1 p-2 bg-white border border-gray-200 rounded-lg text-xs font-mono font-bold uppercase"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'layout' && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                { label: 'Product Card Margin (px)', field: 'productMargin', min: 0, max: 40 },
                                { label: 'Product Card Padding (px)', field: 'productPadding', min: 0, max: 40 },
                                { label: 'Global Border Radius (px)', field: 'borderRadius', min: 0, max: 50 },
                            ].map((item, idx) => (
                                <div key={idx} className="space-y-4 p-6 bg-gray-50 rounded-2xl border border-gray-100">
                                    <div className="flex justify-between items-center">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.label}</label>
                                        <span className="text-sm font-black text-[#db2777]">{(designForm as any)[item.field]}px</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min={item.min} 
                                        max={item.max} 
                                        value={(designForm as any)[item.field]} 
                                        onChange={e => updateField(item.field as any, parseInt(e.target.value))}
                                        className="w-full accent-[#db2777]"
                                    />
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'menu' && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h4 className="font-bold text-gray-800">Navigation Menu Items</h4>
                                <button 
                                    onClick={() => {
                                        const newItem: MenuItem = { id: Date.now().toString(), label: 'New Link', view: 'home', icon: 'fas fa-link' };
                                        updateField('menuItems', [...(designForm.menuItems || []), newItem]);
                                    }}
                                    className="bg-[#db2777] text-white px-4 py-2 rounded-xl text-xs font-bold"
                                >
                                    Add Menu Item
                                </button>
                            </div>
                            <div className="grid grid-cols-1 gap-4">
                                {(designForm.menuItems || []).map((item, idx) => (
                                    <div key={item.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col sm:flex-row gap-4 items-center">
                                        <div className="flex-1 w-full">
                                            <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Label</label>
                                            <input 
                                                value={item.label} 
                                                onChange={e => {
                                                    const newItems = [...(designForm.menuItems || [])];
                                                    newItems[idx].label = e.target.value;
                                                    updateField('menuItems', newItems);
                                                }}
                                                className="w-full p-2 border rounded-lg text-sm"
                                                placeholder="Label"
                                            />
                                        </div>
                                        <div className="w-full sm:w-40">
                                            <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Page/View</label>
                                            <select 
                                                value={item.view} 
                                                onChange={e => {
                                                    const newItems = [...(designForm.menuItems || [])];
                                                    newItems[idx].view = e.target.value;
                                                    updateField('menuItems', newItems);
                                                }}
                                                className="w-full p-2 border rounded-lg text-sm"
                                            >
                                                <option value="home">Home</option>
                                                <option value="category">Categories</option>
                                                <option value="cart">Cart</option>
                                                <option value="account">Account</option>
                                                <option value="orders">Orders</option>
                                                <option value="wishlist">Wishlist</option>
                                            </select>
                                        </div>
                                        <div className="flex-1 w-full">
                                            <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Icon Class</label>
                                            <input 
                                                value={item.icon || ''} 
                                                onChange={e => {
                                                    const newItems = [...(designForm.menuItems || [])];
                                                    newItems[idx].icon = e.target.value;
                                                    updateField('menuItems', newItems);
                                                }}
                                                className="w-full p-2 border rounded-lg text-sm"
                                                placeholder="Icon (fas fa-...)"
                                            />
                                        </div>
                                        <button 
                                            onClick={() => {
                                                const newItems = (designForm.menuItems || []).filter(i => i.id !== item.id);
                                                updateField('menuItems', newItems);
                                            }}
                                            className="text-red-500 hover:text-red-700 pt-5"
                                        >
                                            <i className="fas fa-trash"></i>
                                        </button>
                                    </div>
                                ))}
                                {(designForm.menuItems || []).length === 0 && (
                                    <div className="p-12 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center text-center bg-gray-50/50">
                                        <p className="text-sm text-gray-500">No menu items added yet. Click "Add Menu Item" to start.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DesignPanel;
