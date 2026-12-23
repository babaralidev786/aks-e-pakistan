import React, { useState } from 'react';
import { Camera, Compass, BookOpen, Globe2, MessageSquare, Users, Menu, X } from 'lucide-react';

export type ActiveTab = 'gallery' | 'atlas' | 'tours' | 'reviews' | 'blog' | 'about';

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onBookTourClick: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string; mobileLabel: string; icon: React.ReactNode }[] = [
  { id: 'gallery', label: 'Gallery', mobileLabel: 'Gallery', icon: <Camera className="w-5 h-5" /> },
  { id: 'atlas', label: 'Live Map', mobileLabel: 'Map', icon: <Globe2 className="w-5 h-5" /> },
  { id: 'tours', label: 'Tours', mobileLabel: 'Tours', icon: <Compass className="w-5 h-5" /> },
  { id: 'reviews', label: 'Reviews', mobileLabel: 'Reviews', icon: <MessageSquare className="w-5 h-5" /> },
  { id: 'blog', label: 'Blog', mobileLabel: 'Blog', icon: <BookOpen className="w-5 h-5" /> },
  { id: 'about', label: 'Editorial', mobileLabel: 'Team', icon: <Users className="w-5 h-5" /> },
];

export function Navbar({ activeTab, onSelectTab, onBookTourClick }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (tab: ActiveTab) => {
    setMobileMenuOpen(false);
    onSelectTab(tab);
  };

  return (
    <>
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-[#f8f7f4]/90 dark:bg-[#0a0a0c]/90 border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10 h-14 md:h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleSelect('gallery')}
            className="font-serif text-lg sm:text-xl lg:text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9a45b] rounded-md px-1"
          >
            Aks-e-Pakistan
          </button>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-3.5 lg:gap-6 min-w-0"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`relative py-2 text-[13px] lg:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9a45b] rounded ${
                    isActive
                      ? 'text-neutral-950 dark:text-white'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#d9a45b] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Drawer Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onBookTourClick();
              }}
              className="px-3 sm:px-4 py-2 min-h-[40px] rounded-lg bg-[#d9a45b] text-[#0a0a0c] text-xs lg:text-sm font-semibold whitespace-nowrap shrink-0 hover:bg-[#e3b36e] active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9a45b] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0a0a0c]"
            >
              Book a Tour
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-top-nav-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden min-w-[40px] min-h-[40px] rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white/80 dark:bg-[#141418]/80 text-neutral-800 dark:text-neutral-100 flex items-center justify-center hover:border-[#d9a45b] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9a45b]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Collapsible Mobile Top Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            id="mobile-top-nav-drawer"
            aria-label="Mobile Top Navigation"
            className="md:hidden border-t border-neutral-200 dark:border-neutral-800 bg-[#f8f7f4] dark:bg-[#0a0a0c] px-3 py-2 grid grid-cols-2 gap-1.5"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2.5 transition-colors ${
                    isActive
                      ? 'bg-[#d9a45b]/15 text-[#9a6318] dark:text-[#d9a45b] border border-[#d9a45b]/40'
                      : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/60 dark:hover:bg-neutral-800/70'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Mobile Bottom Thumb-Zone Navigation (56px height -> combined sticky <= 13.5% on 844px screen) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#f8f7f4]/95 dark:bg-[#0a0a0c]/95 backdrop-blur-xl border-t border-neutral-200 dark:border-neutral-800 grid grid-cols-6 items-center"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                isActive
                  ? 'text-[#b57c2e] dark:text-[#d9a45b]'
                  : 'text-neutral-500 dark:text-neutral-400'
              }`}
            >
              {item.icon}
              <span>{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}


