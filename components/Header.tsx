
import React, { useState } from 'react';
import { TRANSLATIONS, NAV_ITEMS } from '../constants';
import { ThemeConfig } from '../types';

interface HeaderProps {
    showBack?: boolean;
    onBack?: () => void;
    onSearch?: (query: string) => void;
    language?: 'English' | 'Bangla';
    onNavigate?: (view: string) => void;
    currentView?: string;
    cartCount?: number;
    theme?: ThemeConfig;
}

const Header: React.FC<HeaderProps> = ({ 
    showBack, 
    onBack, 
    onSearch, 
    language = 'English',
    onNavigate,
    currentView,
    cartCount = 0,
    theme
}) => {
    const [searchText, setSearchText] = useState('');

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && onSearch) {
            onSearch(searchText);
        }
    };

    return (
        <header 
            className="bg-white sticky top-0 z-50 shadow-sm transition-all duration-300"
            style={{ paddingTop: 'env(safe-area-inset-top)' }}
        >
            <div className="flex items-center justify-between gap-4 h-14 md:h-20 w-full px-4 md:px-8">
                {/* Logo or Back Button */}
                <div className="flex items-center flex-shrink-0">
                    {showBack ? (
                        <button 
                            onClick={onBack}
                            className="text-gray-600 w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                        >
                            <i className="fas fa-arrow-left text-xl"></i>
                        </button>
                    ) : (
                        <div className="flex items-center gap-1 cursor-pointer" onClick={() => onNavigate && onNavigate('home')}>
                            <span style={{ color: theme?.primaryColor }} className="text-xl md:text-2xl font-black tracking-tighter italic leading-none py-2">
                                {theme?.siteName || 'Smart Ecomarce'}
                            </span>
                        </div>
                    )}
                </div>

                {/* Right Side Content: Nav + Search */}
                <div className="flex items-center gap-4 md:gap-10 flex-1 justify-end">
                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-6 lg:gap-8 h-full">
                        {(theme?.menuItems || NAV_ITEMS).map((item: any) => {
                            const isActive = currentView === item.view || currentView === item.id || (currentView === 'product_detail' && (item.view === 'home' || item.id === 'home'));
                            const label = TRANSLATIONS[language][(item.view || item.id) as keyof typeof TRANSLATIONS['English']] || item.label;
                            const badge = (item.view === 'cart' || item.id === 'cart') ? cartCount : item.badge;

                            return (
                                <button
                                    key={item.id}
                                    onClick={() => onNavigate && onNavigate(item.view || item.id)}
                                    className={`flex items-center gap-2 group relative h-full px-1 transition-all duration-300 ${isActive ? '' : 'text-gray-600'}`}
                                    style={{ color: isActive ? theme?.primaryColor : undefined }}
                                >
                                    <div className="relative flex items-center justify-center">
                                        <i className={`${item.icon} text-lg group-hover:scale-110 transition-transform`}></i>
                                        {badge && badge > 0 ? (
                                            <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[9px] border border-white font-bold">
                                                {badge}
                                            </span>
                                        ) : null}
                                    </div>
                                    <span className="text-xs font-bold tracking-tight uppercase leading-none">{label}</span>
                                    {isActive && (
                                        <div style={{ backgroundColor: theme?.primaryColor }} className="absolute bottom-0 left-0 right-0 h-1 rounded-t-full"></div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                    
                    {/* Search Bar */}
                    <div className="relative w-full max-w-[160px] md:max-w-[220px] flex-shrink-0 flex items-center">
                        <input 
                            type="text" 
                            placeholder={TRANSLATIONS[language].searchPlaceholder} 
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            onKeyDown={handleKeyDown}
                            className="w-full py-2.5 px-4 rounded-full text-xs md:text-sm focus:outline-none text-gray-700 bg-gray-100 border border-transparent focus:bg-white focus:border-[#138596] transition-all"
                        />
                        <button 
                            onClick={() => onSearch && onSearch(searchText)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#138596]"
                        >
                            <i className="fas fa-search text-xs md:text-sm"></i>
                        </button>
                    </div>

                    {/* Camera Icon (Mobile Only) */}
                    <button className="md:hidden bg-gray-100 p-1.5 rounded-full text-[#138596] hover:bg-[#138596] hover:text-white transition-colors w-9 h-9 flex items-center justify-center flex-shrink-0">
                        <i className="fas fa-camera text-base"></i>
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;
