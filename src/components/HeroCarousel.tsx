import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Search, X } from 'lucide-react';
import type { VerifiedPhoto } from '../data/verifiedPhotos';

interface HeroCarouselProps {
  slides: VerifiedPhoto[];
  totalVerifiedCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onInspectPhoto: (photo: VerifiedPhoto) => void;
}

export function HeroCarousel({
  slides,
  totalVerifiedCount,
  searchQuery,
  onSearchChange,
  onInspectPhoto,
}: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [isPaused, slides.length]);

  const current = slides[activeIndex] || slides[0];
  if (!current) return null;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % slides.length);

  return (
    <section
      aria-label="Featured Pakistani Landmarks"
      onTouchStart={(e) => {
        touchStartX.current = e.changedTouches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) < 40) return;
        if (delta < 0) goNext();
        else goPrev();
      }}
      className="relative mt-4 sm:mt-6 rounded-2xl sm:rounded-3xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-900 min-h-[430px] sm:min-h-[500px] flex flex-col justify-between"
    >
      {/* Background Verified Slides */}
      {slides.map((slide, idx) => (
        <img
          key={slide.id}
          src={slide.thumbUrl}
          alt={`${slide.title} — ${slide.location}`}
          referrerPolicy="no-referrer"
          loading={idx === 0 ? 'eager' : 'lazy'}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
            idx === activeIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />
      ))}

      {/* Measured Scrim for 4.5:1+ Text Contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/30 z-10"
      />

      {/* 3-Second Auto-Advance Progress Indicator */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-white/15 z-20">
        {!isPaused && (
          <div
            key={`${activeIndex}-${isPaused}`}
            className="h-full bg-[#d9a45b] hero-progress-bar"
          />
        )}
      </div>

      {/* Top Controls inside Hero */}
      <div className="relative z-20 flex items-center justify-between gap-3 px-4 sm:px-8 pt-4 sm:pt-6">
        <div className="text-xs text-neutral-200 font-medium tabular-nums truncate">
          <span>
            {totalVerifiedCount} <span className="hidden sm:inline">Verified Pakistani </span>Photos
          </span>
          <span className="hidden sm:inline mx-2 text-white/40" aria-hidden="true">
            ·
          </span>
          <button
            type="button"
            onClick={() => onInspectPhoto(current)}
            className="hidden sm:inline underline decoration-[#d9a45b]/70 underline-offset-4 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9a45b] rounded"
          >
            Credit: {current.artist}
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
            className="min-w-[40px] min-h-[40px] px-2.5 rounded-full bg-black/50 hover:bg-black/70 text-white border border-white/20 flex items-center justify-center transition-colors"
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous featured landmark"
            className="min-w-[40px] min-h-[40px] rounded-full bg-black/50 hover:bg-black/70 text-white border border-white/20 flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next featured landmark"
            className="min-w-[40px] min-h-[40px] rounded-full bg-black/50 hover:bg-black/70 text-white border border-white/20 flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center Hero Headline + Search + Thumbnail Strip */}
      <div className="relative z-20 px-4 sm:px-8 pb-6 sm:pb-10 pt-10 text-center max-w-3xl mx-auto w-full">
        <p className="text-xs sm:text-sm text-[#d9a45b] font-medium tracking-wide mb-2">
          {current.location} · {current.category}
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-white leading-[1.12] text-balance mb-3">
          Stories of Mountains, Heritage &amp; Living Culture
        </h1>
        <p className="text-sm sm:text-base text-neutral-200 max-w-xl mx-auto mb-6 line-clamp-2">
          {current.title} — verified high-resolution photography with full attribution, local tours, and field guides across Pakistan.
        </p>

        {/* Search Bar */}
        <div className="relative max-w-2xl mx-auto">
          <label htmlFor="archive-search-input" className="sr-only">
            Search Pakistani photographs by city, landmark, photographer, or province
          </label>
          <Search
            aria-hidden="true"
            className="w-4 h-4 text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            id="archive-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by city, landmark, or province (e.g. Hunza, Lahore, Makli, Gwadar)..."
            className="w-full min-h-[48px] pl-11 pr-11 py-3 rounded-full bg-white/95 dark:bg-[#141418]/95 border border-white/30 dark:border-neutral-700 text-sm sm:text-base text-neutral-900 dark:text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#d9a45b]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
              className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Hero Thumbnail Selector Strip */}
        <div className="mt-5 flex items-center justify-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View featured slide ${idx + 1}: ${slide.title}`}
              className={`shrink-0 w-14 h-10 sm:w-16 sm:h-11 rounded-lg overflow-hidden border-2 transition-all ${
                idx === activeIndex
                  ? 'border-[#d9a45b] scale-105 opacity-100'
                  : 'border-white/40 opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={slide.thumbUrl}
                alt={slide.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
