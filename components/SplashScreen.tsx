
import React from 'react';

const SplashScreen: React.FC = () => {
    return (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white">
            <div className="flex flex-col items-center animate-pulse">
                <div className="flex flex-col items-center">
                    <span className="text-4xl md:text-6xl font-black text-[#138596] tracking-tighter italic animate-bounce">Smart</span>
                    <span className="text-4xl md:text-6xl font-black text-[#138596] tracking-tighter italic">Ecomarce</span>
                    <div className="mt-4 h-1.5 w-24 bg-[#138596] rounded-full animate-pulse"></div>
                </div>
            </div>
        </div>
    );
};

export default SplashScreen;
