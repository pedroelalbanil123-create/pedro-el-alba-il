import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, Trophy, Award, Landmark } from 'lucide-react';
import { INITIAL_BANNERS } from '../data';

interface HeroProps {
  onExplore: () => void;
}

export default function Hero({ onExplore }: HeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % INITIAL_BANNERS.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % INITIAL_BANNERS.length);
  };

  const prevSlide = () => {
    setActiveIndex((prev) => (prev - 1 + INITIAL_BANNERS.length) % INITIAL_BANNERS.length);
  };

  return (
    <div className="relative h-[480px] md:h-[650px] w-full overflow-hidden bg-black" id="hero-slider">
      {/* Visual background atmospheric elements */}
      <div className="absolute inset-0 bg-radial-gradient from-transparent to-[#0b0b0b] z-10 pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0b0b0b] to-transparent z-10 pointer-events-none" />
      
      {/* Ambient background particles simulator */}
      <div className="absolute top-12 left-1/4 w-96 h-96 rounded-full bg-[#bd00ff]/5 blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-20 right-1/4 w-96 h-96 rounded-full bg-[#00e5ff]/5 blur-[120px] pointer-events-none z-0" />

      {/* Slide instances */}
      {INITIAL_BANNERS.map((banner, index) => {
        const isActive = index === activeIndex;
        return (
          <div
            key={banner.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            {/* Slide Image with Ken Burns pan effect */}
            <div className="absolute inset-0 bg-[#080808]">
              <img
                src={banner.imageUrl}
                alt={banner.title}
                className={`w-full h-full object-cover opacity-45 transition-transform duration-[6000ms] ${
                  isActive ? 'scale-105' : 'scale-100'
                }`}
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-transparent" />
            </div>

            {/* Slide Content */}
            <div className="absolute inset-0 flex items-center px-6 md:px-16 lg:px-24">
              <div className="max-w-3xl space-y-4 md:space-y-6">
                
                {/* Decorative Kanji Symbol and subtitle */}
                <div className="flex items-center gap-3">
                  <span className="text-gold-400 text-xs tracking-[0.25em] uppercase font-mono font-bold flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-gold-400 animate-pulse" />
                    EDICIÓN MUSEO LIMITADA
                  </span>
                  <div className="h-px w-12 bg-gold-400/30" />
                  <span className="text-xs text-white/50 font-display font-light">
                    最高品質のコレクション
                  </span>
                </div>

                {/* Subtitle Accent */}
                <p className="text-white text-xs md:text-sm font-display tracking-[0.3em] font-medium text-[#00e5ff] uppercase">
                  {banner.subtitle}
                </p>

                {/* Big Display Title */}
                <h2 className="font-serif text-3xl md:text-6xl lg:text-7xl font-black text-white leading-tight tracking-wider">
                  {banner.title.split(' ').map((word, i) => (
                    <span key={i} className={i % 2 === 1 ? 'text-gold-400 italic block md:inline md:ml-3' : 'block md:inline'}>
                      {word}{' '}
                    </span>
                  ))}
                </h2>

                {/* Aesthetic Japanese design details list */}
                <div className="hidden sm:flex items-center gap-6 text-xs text-gray-400 pt-2 font-display">
                  <span className="flex items-center gap-1.5"><Trophy className="w-4 h-4 text-gold-500" /> Certificado Real</span>
                  <span className="flex items-center gap-1.5"><Award className="w-4 h-4 text-gold-500" /> Edición Numerada</span>
                  <span className="flex items-center gap-1.5"><Landmark className="w-4 h-4 text-gold-500" /> Envío de Alta Seguridad</span>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-4 pt-4">
                  <button
                    onClick={onExplore}
                    className="relative px-8 py-3.5 bg-gradient-to-r from-gold-600 to-gold-400 text-black font-display text-xs uppercase tracking-widest font-black rounded shadow-[0_0_20px_rgba(197,141,43,0.3)] hover:shadow-[0_0_35px_rgba(197,141,43,0.6)] hover:scale-102 transition duration-300"
                    id="hero-cta-explore"
                  >
                    {banner.linkText}
                  </button>
                  <button
                    onClick={onExplore}
                    className="px-6 py-3.5 bg-black/40 border border-white/20 text-white font-display text-xs uppercase tracking-widest font-bold hover:bg-white/10 hover:border-white/40 transition rounded backdrop-blur-sm"
                    id="hero-cta-secondary"
                  >
                    Ver Exclusivos
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Manual Slider Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full border border-white/10 bg-black/30 text-white hover:bg-gold-500 hover:text-black hover:border-gold-500 transition-all cursor-pointer"
        aria-label="Previous Slide"
        id="hero-prev-slide"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full border border-white/10 bg-black/30 text-white hover:bg-gold-500 hover:text-black hover:border-gold-500 transition-all cursor-pointer"
        aria-label="Next Slide"
        id="hero-next-slide"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Slider Indicators dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {INITIAL_BANNERS.map((_, index) => (
          <button
            key={index}
            onClick={() => setActiveIndex(index)}
            className={`w-8 h-1 rounded-full transition-all ${
              index === activeIndex ? 'bg-gold-400 w-12' : 'bg-white/20 hover:bg-white/40'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
