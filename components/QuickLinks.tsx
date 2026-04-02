

import React from 'react';
import { QuickLink } from '../types';

interface QuickLinksProps {
    links?: QuickLink[];
}

const QuickLinks: React.FC<QuickLinksProps> = ({ links }) => {
    // Default fallback links if none are provided
    const displayLinks = links && links.length > 0 ? links : [
        {
            id: '1',
            title: 'SKYONE',
            subtitle: 'এক পিস পণ্য কিনুন',
            icon: '',
            color: 'text-orange-500'
        },
        {
            id: '2',
            title: 'Sky Ship',
            subtitle: 'দ্রুত ও নির্ভরযোগ্য শিপমেন্ট',
            icon: 'fas fa-globe-asia',
            color: 'text-sky-600'
        }
    ];

    return (
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 px-2 mb-4 w-full">
            {displayLinks.map((link) => (
                <button 
                    key={link.id} 
                    className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300 active:scale-[0.98] group"
                >
                    <div className={`w-12 h-12 md:w-16 md:h-16 rounded-full bg-gray-50 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300`}>
                         <i className={`${link.icon || 'fas fa-star'} ${link.color} text-xl md:text-3xl`}></i>
                    </div>
                    <h3 className={`${link.color} font-bold text-sm md:text-lg mb-1`}>
                        {link.title}
                    </h3>
                    <p className="text-[10px] md:text-xs text-gray-500 font-medium">{link.subtitle}</p>
                </button>
            ))}
        </section>
    );
};

export default QuickLinks;
