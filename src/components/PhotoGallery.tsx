import React, { useEffect, useState } from 'react';
import { Heart, Download, Moon, Sun, LogIn, LogOut, ImageOff } from 'lucide-react';
import type { PhotoCategory, ProvinceName, VerifiedPhoto } from '../data/verifiedPhotos';

const CATEGORIES: ('All' | PhotoCategory)[] = [
  'All',
  'Architecture',
  'Heritage',
  'Mountains & Valleys',
  'Lakes & Rivers',
  'Coastal & Deserts',
  'Culture & Heritage',
  'Wildlife & Nature',
];

const PROVINCES: ('All Regions' | ProvinceName)[] = [
  'All Regions',
  'Punjab',
  'Sindh',
  'Gilgit-Baltistan',
  'KPK',
  'Balochistan',
  'AJK',
  'Islamabad',
];

interface PhotoGalleryProps {
  photos: VerifiedPhoto[];
  activeCategory: 'All' | PhotoCategory;
  activeProvince: 'All Regions' | ProvinceName;
  favoritesOnly: boolean;
  favoriteIds: Set<string>;
  isDark: boolean;
  userEmail: string | null;
  onCategoryChange: (cat: 'All' | PhotoCategory) => void;
  onProvinceChange: (prov: 'All Regions' | ProvinceName) => void;
  onToggleFavoritesOnly: () => void;
  onToggleFavorite: (photoId: string) => void;
  onToggleTheme: () => void;
  onAuthClick: () => void;
  onOpenPhoto: (photo: VerifiedPhoto) => void;
  onResetFilters: () => void;
}

const PAGE_SIZE = 24;

function PhotoCard({
  photo,
  isFavorite,
  onToggleFavorite,
  onOpen,
}: {
  photo: VerifiedPhoto;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onOpen: (photo: VerifiedPhoto) => void;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="group flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 transition-transform duration-200 hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] bg-neutral-200 dark:bg-neutral-900 overflow-hidden">
        {!imgError ? (
          <button
            type="button"
            onClick={() => onOpen(photo)}
            aria-label={`Open high-resolution view of ${photo.title}`}
            className="w-full h-full block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#d9a45b]"
          >
            <img
              src={photo.thumbUrl}
              alt={`${photo.title} — ${photo.location}`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onOpen(photo)}
            className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-neutral-200 to-neutral-300 dark:from-neutral-800 dark:to-neutral-900 text-neutral-600 dark:text-neutral-300"
          >
            <ImageOff className="w-6 h-6 mb-2 opacity-60" />
            <span className="font-serif text-sm font-medium line-clamp-2">{photo.title}</span>
            <span className="text-xs opacity-75 mt-1">{photo.province}</span>
          </button>
        )}

        {/* Top-Right Touch Action Overlay */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(photo.id);
            }}
            aria-label={isFavorite ? `Remove ${photo.title} from saved` : `Save ${photo.title}`}
            className={`min-w-[40px] min-h-[40px] rounded-full backdrop-blur-md border flex items-center justify-center transition-colors ${
              isFavorite
                ? 'bg-rose-600/90 border-rose-400 text-white'
                : 'bg-black/50 border-white/20 text-white hover:bg-black/75'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
          <a
            href={`/api/download/${photo.id}`}
            download
            onClick={(e) => e.stopPropagation()}
            aria-label={`Download high-resolution ${photo.title}`}
            className="min-w-[40px] min-h-[40px] rounded-full bg-black/50 hover:bg-[#d9a45b] hover:text-black border border-white/20 text-white backdrop-blur-md flex items-center justify-center transition-colors"
          >
            <Download className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Unboxed Editorial Metadata Footer (Zero-Pill Discipline) */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-2">
        <div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
            {photo.province} · {photo.category}
          </p>
          <button
            type="button"
            onClick={() => onOpen(photo)}
            className="mt-1 text-left font-serif text-base sm:text-lg font-semibold text-neutral-900 dark:text-neutral-100 hover:text-[#b57c2e] dark:hover:text-[#d9a45b] line-clamp-2 transition-colors"
          >
            {photo.title}
          </button>
        </div>

        <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
          <span className="truncate">By {photo.artist}</span>
          <span className="shrink-0 tabular-nums font-medium">
            {photo.width}×{photo.height}
          </span>
        </div>
      </div>
    </article>
  );
}

export function PhotoGallery({
  photos,
  activeCategory,
  activeProvince,
  favoritesOnly,
  favoriteIds,
  isDark,
  userEmail,
  onCategoryChange,
  onProvinceChange,
  onToggleFavoritesOnly,
  onToggleFavorite,
  onToggleTheme,
  onAuthClick,
  onOpenPhoto,
  onResetFilters,
}: PhotoGalleryProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeCategory, activeProvince, favoritesOnly, photos.length]);

  const displayedPhotos = photos.slice(0, visibleCount);
  const remaining = Math.max(0, photos.length - displayedPhotos.length);

  return (
    <section aria-label="Verified Pakistani Photography Gallery" className="mt-8">
      {/* Utility & Workspace Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <div className="text-sm text-neutral-600 dark:text-neutral-400">
          Showing{' '}
          <span className="font-semibold text-neutral-950 dark:text-white tabular-nums">
            {photos.length}
          </span>{' '}
          verified photographs
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleFavoritesOnly}
            aria-pressed={favoritesOnly}
            className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
              favoritesOnly
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 border-neutral-900 dark:border-white'
                : 'bg-white dark:bg-[#141418] border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:border-[#d9a45b]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-current' : ''}`} />
            <span>Saved ({favoriteIds.size})</span>
          </button>

          <button
            type="button"
            onClick={onAuthClick}
            className="min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#141418] text-neutral-700 dark:text-neutral-200 hover:border-[#d9a45b] flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            {userEmail ? (
              <>
                <LogOut className="w-3.5 h-3.5" />
                <span className="max-w-[120px] truncate">{userEmail.split('@')[0]}</span>
              </>
            ) : (
              <>
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="min-w-[40px] min-h-[40px] p-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#141418] text-neutral-700 dark:text-[#d9a45b] hover:border-[#d9a45b] flex items-center justify-center transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Interactive Category Segmented Controls */}
      <div className="mt-5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2">
        {CATEGORIES.map((category) => {
          const isActive = !favoritesOnly && activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryChange(category)}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-[#0a0a0c]'
                  : 'bg-neutral-200/70 dark:bg-[#141418] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-300/70 dark:hover:bg-neutral-800'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Interactive Province Filter Tabs */}
      <div className="mt-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2">
        {PROVINCES.map((province) => {
          const isActive = !favoritesOnly && activeProvince === province;
          return (
            <button
              key={province}
              type="button"
              onClick={() => onProvinceChange(province)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                isActive
                  ? 'bg-[#d9a45b] text-[#0a0a0c] border-[#d9a45b] font-semibold'
                  : 'border-neutral-300 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              {province}
            </button>
          );
        })}
      </div>

      {/* Responsive Grid */}
      {displayedPhotos.length > 0 ? (
        <>
          <div
            data-testid="photo-grid"
            className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          >
            {displayedPhotos.map((photo) => (
              <PhotoCard
                key={photo.id}
                photo={photo}
                isFavorite={favoriteIds.has(photo.id)}
                onToggleFavorite={onToggleFavorite}
                onOpen={onOpenPhoto}
              />
            ))}
          </div>

          {remaining > 0 && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 36)}
                className="min-h-[44px] px-6 py-2.5 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-[#0a0a0c] text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Load More Photographs ({remaining} remaining)
              </button>
              {remaining > 36 && (
                <button
                  type="button"
                  onClick={() => setVisibleCount(photos.length)}
                  className="min-h-[44px] px-5 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-700 text-sm font-medium text-neutral-700 dark:text-neutral-200 hover:border-[#d9a45b] transition-colors"
                >
                  Show All {photos.length}
                </button>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="py-16 text-center rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] mt-6">
          <h3 className="font-serif text-2xl font-medium mb-2">No photographs match your current filter</h3>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-5">
            Try clearing your search keyword or resetting the category and province filters.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#d9a45b] text-[#0a0a0c] text-sm font-semibold"
          >
            Reset Filters
          </button>
        </div>
      )}
    </section>
  );
}
