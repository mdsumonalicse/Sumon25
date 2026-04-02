
import React, { useState, useEffect } from 'react';
import { BannerSlide } from '../types';

interface HeroBannerProps {
    slides: BannerSlide[];
    loading?: boolean;
}

const HeroBanner: React.FC<HeroBannerProps> = ({ slides, loading = false }) => {
    const [currentSlide, setCurrentSlide] = useState(0);

    useEffect(() => {
        if (slides.length === 0) return;
        
        // Reset current slide if it exceeds new length (e.g. after deletion)
        if (currentSlide >= slides.length) {
            setCurrentSlide(0);
        }

        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 4000); // Change slide every 4 seconds

        return () => clearInterval(timer);
    }, [slides, currentSlide]);

    if (loading) {
        return (
            <section className="p-2">
                <div className="w-full h-40 md:h-64 lg:h-80 rounded-xl bg-gray-200 animate-pulse relative overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center">
                        <i className="fas fa-image text-4xl text-gray-300"></i>
                    </div>
                </div>
            </section>
        );
    }

    if (slides.length === 0) return null;

    // Ensure safe access to current slide
    const slide = slides[currentSlide] || slides[0];

    return (
        <section className="p-2">
            <div className="w-full h-40 md:h-64 lg:h-80 rounded-xl relative overflow-hidden shadow-md group bg-gray-200">
                {/* Slides Container */}
                {slides.map((s, index) => (
                    <div 
                        key={s.id}
                        className={`absolute inset-0 transition-opacity duration-1000 ease-in-out flex items-center justify-center text-white ${!s.image ? `bg-gradient-to-r ${s.gradient}` : ''} ${index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
                    >
                         {/* Background Image if exists */}
                         {s.image && (
                            <img src={s.image} alt={s.title} className="absolute inset-0 w-full h-full object-cover z-0" />
                        )}

                        <div className="absolute inset-0 bg-black/10 z-0"></div>
                        
                        {/* Decorative circles (Only if no image) */}
                        {!s.image && (
                            <>
                                <div className="absolute -top-10 -left-10 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
                                <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
                            </>
                        )}

                        {/* Content - Hide text if it looks like user uploaded a full banner design (empty title/subtitle) */}
                        {(s.title || s.subtitle) && (
                            <div className="text-center z-20 relative px-4 max-w-2xl mx-auto">
                                <h2 className="text-3xl md:text-5xl lg:text-6xl font-extrabold mb-2 drop-shadow-lg tracking-tight leading-tight animate-fade-in-up">
                                    {s.title}
                                </h2>
                                <p className="text-base md:text-xl lg:text-2xl opacity-95 drop-shadow-md font-medium mb-6 animate-fade-in-up delay-100">
                                    {s.subtitle}
                                </p>
                                <button className="bg-white text-[#138596] px-8 py-3 rounded-full text-sm md:text-base font-bold shadow-2xl hover:bg-gray-100 hover:scale-105 active:scale-95 transition-all duration-300 animate-fade-in-up delay-200">
                                    {s.button}
                                </button>
                            </div>
                        )}
                    </div>
                ))}

                {/* Dots Indicators */}
                <div className="absolute bottom-3 left-0 right-0 z-30 flex justify-center gap-1.5">
                    {slides.map((_, idx) => (
                        <div 
                            key={idx} 
                            onClick={() => setCurrentSlide(idx)}
                            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer shadow-sm ${currentSlide === idx ? 'bg-white w-6' : 'bg-white/50 w-1.5'}`}
                        ></div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default HeroBanner;
