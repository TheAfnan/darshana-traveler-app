import React, { useState } from 'react';
import { 
  Sparkles, 
  ShieldCheck, 
  Star, 
  Compass, 
  ArrowRight, 
  CheckCircle2,
  ChevronDown
} from 'lucide-react';
import { Link,useSearchParams } from 'react-router-dom';

import DestinationsSection from '../components/travelhub/DestinationsSection';
import ReviewsSection from '../components/travelhub/ReviewsSection';
import TourPackagesSection, { TourCategory } from '../components/travelhub/TourPackagesSection';

const CANONICAL_CATEGORIES: { id: TourCategory; label: string }[] = [
  { id: 'all', label: 'All Expeditions' },
  { id: 'wellness', label: '🌿 Wellness & Ayurveda' },
  { id: 'royal', label: '👑 Royal & Palaces' },
  { id: 'himalayan', label: '🏔️ Himalayan Expeditions' },
  { id: 'workcation', label: '💻 Workcation & Solo' },
  { id: 'family', label: '🐅 Family & Wildlife' },
  { id: 'spiritual', label: '🪔 Sacred Pilgrimage' }
];

const TravelHub: React.FC = () => {
  const [params]=useSearchParams()
  const category=CANONICAL_CATEGORIES.find(c=>c.id===params.get('category'))?.id||'all'
  const [activeCategory,setActiveCategory]=useState<TourCategory>(category)
  React.useEffect(()=>setActiveCategory(category),[category])

  const scrollToPackages = () => {
    const el = document.getElementById('packages');
    if (el) {
      const navOffset = 70;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const handleSelectCategory = (category: TourCategory) => {
    setActiveCategory(category);
    setTimeout(scrollToPackages, 50);
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-[#faf8f5] text-stone-800 font-sans">
      
      {/* 1. CINEMATIC FULL-BLEED VIDEO HERO SECTION (Zero gap under navbar) */}
      <div className="relative -mt-20 sm:-mt-24 min-h-[620px] lg:min-h-[700px] flex items-center justify-center overflow-hidden bg-slate-950 text-white">
        
        {/* Full-bleed AutoPlay Looping Video */}
        <video 
          autoPlay 
          loop 
          muted 
          playsInline 
          className="absolute inset-0 w-full h-full object-cover scale-105"
        >
          <source src="/videos/travel-hero.mp4" type="video/mp4" />
          <source src="/videos/travel-hero.webm" type="video/webm" />
          <source src="https://videos.pexels.com/video-files/4133023/4133023-hd_1920_1080_30fps.mp4" type="video/mp4" />
        </video>

        {/* Cinematic Vignette & Atmospheric Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-slate-950" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_25%,_rgba(0,0,0,0.65)_100%)]" />

        {/* Hero Content Container with Top Padding for Transparent Navbar Clearance */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 pt-28 sm:pt-36 pb-16">
          
          {/* Top Golden Badge */}
          <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-400/50 px-4 py-1.5 rounded-full backdrop-blur-md shadow-lg">
            <Sparkles size={14} className="text-amber-300" />
            <span className="text-xs font-bold uppercase tracking-widest text-amber-200">
              EXTRAORDINARY INDIAN JOURNEYS
            </span>
          </div>

          {/* Main Cinematic Title */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold font-serif text-white tracking-tight leading-[1.12] drop-shadow-2xl">
            Discover India with <span className="text-amber-400">DarShana</span> Travel Hub
          </h1>

          {/* Subtitle */}
          <p className="text-stone-100 text-base sm:text-lg max-w-2xl mx-auto font-normal leading-relaxed drop-shadow-md">
            Handcrafted cultural itineraries, boutique royal stays, private AC transit, and authentic culinary trails across India.
          </p>

          {/* Canonical Floating Glassmorphism Theme Bar */}
          <div className="pt-4 max-w-4xl mx-auto">
            <div className="bg-black/55 backdrop-blur-xl border border-white/20 p-2 sm:p-2.5 rounded-2xl sm:rounded-full shadow-2xl flex flex-wrap items-center justify-center gap-2">
              {CANONICAL_CATEGORIES.map((tab) => {
                const isActive = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleSelectCategory(tab.id)}
                    className={`px-4 py-2 rounded-xl sm:rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer border ${
                      isActive
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-lg shadow-amber-500/30 scale-105'
                        : 'bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-amber-200 hover:border-white/40'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Trust Strip */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 pt-4 text-xs text-stone-200">
            <span className="flex items-center gap-1.5 font-medium drop-shadow-sm">
              <ShieldCheck size={15} className="text-amber-400" /> 100% Verified Boutique Stays
            </span>
            <span className="hidden sm:inline text-stone-400">•</span>
            <span className="flex items-center gap-1.5 font-medium drop-shadow-sm">
              <Star size={14} className="text-amber-400 fill-amber-400" /> 4.95/5 Traveler Rating
            </span>
            <span className="hidden sm:inline text-stone-400">•</span>
            <span className="flex items-center gap-1.5 font-medium drop-shadow-sm">
              <CheckCircle2 size={15} className="text-emerald-400" /> Free Date Rescheduling
            </span>
          </div>

        </div>

        {/* Bottom Scroll Indicator */}
        <button 
          type="button"
          aria-label="Scroll to Explore Packages"
          onClick={scrollToPackages}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 text-amber-300 flex flex-col items-center gap-1 opacity-90 hover:opacity-100 hover:scale-105 transition-all cursor-pointer z-20 bg-black/40 hover:bg-black/70 px-5 py-2 rounded-full border border-amber-400/40 backdrop-blur-md shadow-lg" 
        >
          <span className="text-[11px] uppercase tracking-widest font-bold drop-shadow-sm flex items-center gap-1.5">
            <span>Explore Packages</span>
            <ChevronDown size={14} className="animate-bounce text-amber-400" />
          </span>
        </button>
      </div>

      {/* 2. MAIN FOCUSED CONTENT SECTIONS */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20 space-y-16">
        
        {/* 1. Curated Tour Packages with Real Booking Engine & Reactive Filtering */}
        <TourPackagesSection 
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
        />

        {/* 2. Popular Destinations */}
        <DestinationsSection />

        {/* 3. Verified Traveler Reviews */}
        <ReviewsSection />

      </div>

    </div>
  );
};

export default TravelHub;
