import React from 'react';

interface SidebarContentProps {
    mainMode: 'sales' | 'design';
    activeTab: string;
    setActiveTab: (tab: any) => void;
    setMainMode: (mode: 'sales' | 'design') => void;
    setSidebarOpen: (open: boolean) => void;
    onLoadDemoData: () => void;
    onBack: () => void;
}

const SidebarContent: React.FC<SidebarContentProps> = ({
    mainMode, activeTab, setActiveTab, setMainMode, setSidebarOpen, onLoadDemoData, onBack
}) => (
    <>
        <div className="h-20 flex items-center gap-3 px-6 border-b border-gray-800 bg-[#111827]">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#138596] rounded-lg flex items-center justify-center text-white font-black italic">S</div>
                <h1 className="font-black text-xl text-white tracking-tighter italic">Smart Admin</h1>
            </div>
        </div>

        <div className="p-4 border-b border-gray-800">
            <div className="flex bg-gray-900 p-1 rounded-xl border border-gray-800">
                <button 
                    onClick={() => { setMainMode('sales'); setActiveTab('dashboard'); }}
                    className={`flex-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${mainMode === 'sales' ? 'bg-[#138596] text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
                >
                    Sales
                </button>
                <button 
                    onClick={() => { setMainMode('design'); setActiveTab('general'); }}
                    className={`flex-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${mainMode === 'design' ? 'bg-[#db2777] text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
                >
                    Design
                </button>
            </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
            {mainMode === 'sales' ? (
                [
                    { id: 'dashboard', label: 'Dashboard', icon: 'fas fa-tachometer-alt' },
                    { id: 'orders', label: 'Orders', icon: 'fas fa-shopping-cart' },
                    { id: 'products', label: 'Products', icon: 'fas fa-box' },
                    { id: 'categories', label: 'Categories', icon: 'fas fa-list' },
                    { id: 'subcategories', label: 'Sub Categories', icon: 'fas fa-indent' },
                    { id: 'users', label: 'Users', icon: 'fas fa-users' },
                    { id: 'website', label: 'Website Content', icon: 'fas fa-globe' },
                    { id: 'ai-tools', label: 'AI Magic Tools', icon: 'fas fa-wand-magic-sparkles' },
                    { id: 'app-update', label: 'App Update', icon: 'fas fa-mobile-alt' },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => { setActiveTab(tab.id as any); setSidebarOpen(false); }}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-lg text-sm font-medium transition-all ${
                            activeTab === tab.id ? 'text-white bg-[#138596]' : 'text-gray-400 hover:bg-gray-800'
                        }`}
                    >
                        <i className={tab.icon}></i>
                        {tab.label}
                    </button>
                ))
            ) : (
                [
                    { id: 'general', label: 'General Info', icon: 'fas fa-info-circle' },
                    { id: 'colors', label: 'Colors & Theme', icon: 'fas fa-palette' },
                    { id: 'layout', label: 'Layout & Spacing', icon: 'fas fa-th-large' },
                    { id: 'menu', label: 'Menu Builder', icon: 'fas fa-bars' },
                    { id: 'typography', label: 'Typography', icon: 'fas fa-font' },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => { setActiveTab(tab.id as any); setSidebarOpen(false); }}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-lg text-sm font-medium transition-all ${
                            activeTab === tab.id ? 'text-white bg-[#db2777]' : 'text-gray-400 hover:bg-gray-800'
                        }`}
                    >
                        <i className={tab.icon}></i>
                        {tab.label}
                    </button>
                ))
            )}
        </nav>
        <div className="p-4 border-t border-gray-800 space-y-2">
            <button onClick={onLoadDemoData} className="w-full bg-orange-600/20 text-orange-400 text-xs py-2 rounded border border-orange-600/30 font-bold">Load Demo Data</button>
            <button onClick={onBack} className="w-full bg-gray-800 text-white py-2 rounded text-xs font-bold">Back to Shop</button>
        </div>
    </>
);

export default SidebarContent;
