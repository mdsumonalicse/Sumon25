
import React from 'react';
import { NAV_ITEMS, TRANSLATIONS } from '../constants';

interface BottomNavProps {
    currentView: string;
    onNavigate: (view: string) => void;
    cartCount?: number; 
    language: 'English' | 'Bangla';
}

const BottomNav: React.FC<BottomNavProps> = ({ currentView, onNavigate, cartCount = 0, language }) => {
    return (
        <nav className="fixed bottom-0 left-0 z-50 w-full bg-white border-t border-gray-200 flex justify-around py-2 text-xs text-gray-500 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] md:hidden">
            {NAV_ITEMS.map((item) => {
                const isActive = currentView === item.id || (currentView === 'product_detail' && item.id === 'home');
                const badgeCount = item.id === 'cart' ? cartCount : item.badge;
                
                // Get translated label
                const label = TRANSLATIONS[language][item.id as keyof typeof TRANSLATIONS['English']] || item.label;

                return (
                    <button 
                        key={item.id}
                        onClick={() => onNavigate(item.id)}
                        className={`flex flex-col items-center w-full relative transition-colors duration-200 ${isActive ? 'text-[#138596]' : 'hover:text-[#138596]'}`}
                    >
                        {item.id === 'account' ? (
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center mb-1 text-xs transition-colors ${isActive ? 'bg-[#138596] text-white' : 'bg-[#138596] text-white opacity-80'}`}>
                                <i className={item.icon}></i>
                            </div>
                        ) : (
                            <i className={`${item.icon} text-lg mb-1`}></i>
                        )}
                        
                        <span className={`font-medium ${isActive ? 'font-semibold' : ''}`}>{label}</span>
                        
                        {badgeCount && badgeCount > 0 ? (
                            <span className="absolute top-0 right-3 bg-red-500 text-white rounded-full w-3.5 h-3.5 flex items-center justify-center text-[9px] border border-white animate-bounce-short">
                                {badgeCount}
                            </span>
                        ) : null}
                    </button>
                );
            })}
        </nav>
    );
};

export default BottomNav;
