import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Heart,
  X,
} from 'lucide-react';
import type { VerifiedPhoto } from '../data/verifiedPhotos';
import { buildAttributionText } from '../utils/archiveUtils';

interface LightboxModalProps {
  photo: VerifiedPhoto | null;
  currentIndex: number;
  totalCount: number;
  isFavorite: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleFavorite: (photoId: string) => void;
}

export function LightboxModal({
  photo,
  currentIndex,
  totalCount,
  isFavorite,
  onClose,
  onPrev,
  onNext,
  onToggleFavorite,
}: LightboxModalProps) {
  const [copied, setCopied] = useState(false);
  const [thumbLoaded, setThumbLoaded] = useState(false);
  const [highResLoaded, setHighResLoaded] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setThumbLoaded(false);
    setHighResLoaded(false);
    setCopied(false);
  }, [photo?.id]);

  useEffect(() => {
    if (!photo) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') onPrev();
      else if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [photo, onClose, onPrev, onNext]);

  if (!photo) return null;

  const attributionText = buildAttributionText(photo);

  const handleCopyAttribution = async () => {
    try {
      await navigator.clipboard.writeText(attributionText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`High-resolution viewer for ${photo.title}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.changedTouches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(dx) < 40) return;
        if (dx < 0) onNext();
        else onPrev();
      }}
      className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-2 sm:p-6"
    >
      {/* Counter */}
      <div className="fixed top-4 left-4 z-50 px-3 py-1.5 rounded-lg bg-black/60 text-white text-xs font-medium border border-white/15 tabular-nums">
        {currentIndex + 1} / {totalCount}
      </div>

      {/* Close Button */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close high-resolution viewer"
        className="fixed top-4 right-4 z-50 min-w-[44px] min-h-[44px] rounded-full bg-black/60 hover:bg-white/20 text-white border border-white/20 flex items-center justify-center"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Prev / Next Navigation */}
      {totalCount > 1 && (
        <>
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous photograph"
            className="fixed left-2 sm:left-5 top-1/2 -translate-y-1/2 z-50 min-w-[44px] min-h-[44px] rounded-full bg-black/65 hover:bg-black/90 text-white border border-white/20 flex items-center justify-center"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next photograph"
            className="fixed right-2 sm:right-5 top-1/2 -translate-y-1/2 z-50 min-w-[44px] min-h-[44px] rounded-full bg-black/65 hover:bg-black/90 text-white border border-white/20 flex items-center justify-center"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Content Container */}
      <div className="w-full max-w-6xl max-h-[92vh] bg-[#0e0e12] border border-white/15 rounded-2xl overflow-hidden flex flex-col lg:flex-row">
        {/* Media Viewport */}
        <div className="flex-1 bg-black relative flex items-center justify-center p-4">
          <div className="relative w-full h-[42vh] lg:h-[82vh] flex items-center justify-center">
            {!thumbLoaded && !highResLoaded && (
              <div className="absolute inset-4 rounded-lg bg-white/5 animate-pulse" />
            )}
            <img
              key={`thumb-${photo.id}`}
              src={photo.thumbUrl}
              alt={`${photo.title} — ${photo.location}`}
              referrerPolicy="no-referrer"
              onLoad={() => setThumbLoaded(true)}
              className={`absolute inset-0 w-full h-full object-contain rounded-lg transition-opacity duration-200 ${
                thumbLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
            {photo.fullUrl !== photo.thumbUrl && (
              <img
                key={`full-${photo.id}`}
                src={photo.fullUrl}
                alt={`${photo.title} — ${photo.location}`}
                referrerPolicy="no-referrer"
                onLoad={(e) => {
                  const img = e.currentTarget;
                  if (typeof img.decode === 'function') {
                    img
                      .decode()
                      .then(() => setHighResLoaded(true))
                      .catch(() => setHighResLoaded(true));
                  } else {
                    setHighResLoaded(true);
                  }
                }}
                className={`absolute inset-0 w-full h-full object-contain rounded-lg transition-opacity duration-300 ${
                  highResLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}
          </div>
        </div>

        {/* Attribution & Download Sidebar */}
        <aside className="w-full lg:w-[410px] p-5 sm:p-6 text-white overflow-y-auto border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col justify-between gap-5">
          <div>
            <p className="text-xs text-[#d9a45b] font-medium">
              {photo.province} · {photo.category} · Verified Archive
            </p>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-white mt-1.5">
              {photo.title}
            </h2>
            <p className="text-sm text-neutral-300 mt-3 leading-relaxed">
              {photo.description}
            </p>

            {/* Technical & Attribution Details */}
            <dl className="mt-5 pt-4 border-t border-white/10 space-y-2.5 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-neutral-400">Location</dt>
                <dd className="text-neutral-100 text-right">{photo.location}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-neutral-400">Resolution</dt>
                <dd className="text-neutral-100 tabular-nums text-right">
                  {photo.width} × {photo.height} px
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-neutral-400">Photographer</dt>
                <dd className="text-neutral-100 text-right font-medium">{photo.artist}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-neutral-400">License</dt>
                <dd className="text-right">
                  <a
                    href={photo.licenseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#d9a45b] hover:underline inline-flex items-center gap-1"
                  >
                    {photo.license}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </dd>
              </div>
            </dl>

            {/* Ready-to-Use Credit Line */}
            <div className="mt-4 p-3.5 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-medium text-neutral-300">
                  Required Attribution Credit
                </span>
                <button
                  type="button"
                  onClick={handleCopyAttribution}
                  className="text-xs font-medium text-[#d9a45b] hover:underline inline-flex items-center gap-1 min-h-[28px]"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Credit
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed break-words">
                {attributionText}
              </p>
            </div>
          </div>

          {/* Primary Download & Save Actions */}
          <div className="space-y-2.5 pt-2">
            <a
              href={`/api/download/${photo.id}`}
              download
              className="w-full min-h-[46px] px-4 py-3 rounded-xl bg-[#d9a45b] hover:bg-[#e3b36e] text-[#0a0a0c] text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download High-Res ({photo.width}×{photo.height})</span>
            </a>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={`/api/attribution/${photo.id}`}
                download
                className="min-h-[44px] px-3 py-2.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-medium text-white flex items-center justify-center gap-1.5 transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Attribution (.txt)</span>
              </a>

              <button
                type="button"
                onClick={() => onToggleFavorite(photo.id)}
                className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                  isFavorite
                    ? 'border-rose-400/60 bg-rose-600/20 text-rose-200'
                    : 'border-white/15 bg-white/5 hover:bg-white/10 text-white'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
                <span>{isFavorite ? 'Saved' : 'Save Photo'}</span>
              </button>
            </div>

            <a
              href={photo.commonsPage}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2 text-center text-xs text-neutral-400 hover:text-white inline-flex items-center justify-center gap-1"
            >
              <span>Verify original record on Wikimedia Commons</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
