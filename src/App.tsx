import React, { Component, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  VERIFIED_PAKISTAN_PHOTOS,
  type PhotoCategory,
  type ProvinceName,
  type VerifiedPhoto,
} from './data/verifiedPhotos';
import {
  HERO_PHOTO_IDS,
  LOCAL_TOURS,
  SEED_REVIEWS,
  TRAVEL_BLOG_POSTS,
  type CommunityReview,
} from './data/toursAndBlog';
import { filterPhotos } from './utils/archiveUtils';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './firebase';
import { Navbar, type ActiveTab } from './components/Navbar';
import { HeroCarousel } from './components/HeroCarousel';
import { PhotoGallery } from './components/PhotoGallery';
import { PakistanAtlasSection } from './components/PakistanAtlasSection';
import { LightboxModal } from './components/LightboxModal';
import { ToursSection, type TourBookingRecord } from './components/ToursSection';
import { ReviewsSection } from './components/ReviewsSection';
import { BlogSection } from './components/BlogSection';
import { EditorialAboutSection } from './components/EditorialAboutSection';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#f8f7f4] dark:bg-[#0a0a0c] text-neutral-900 dark:text-neutral-100">
          <div className="max-w-md w-full p-6 rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 text-center space-y-4">
            <h1 className="font-serif text-2xl font-semibold">Something went wrong</h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              {this.state.message || 'Please reload the page to restore Aks-e-Pakistan.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#d9a45b] text-[#0a0a0c] text-sm font-semibold"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AksApp() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('gallery');
  const [isDark, setIsDark] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Gallery filter state
  const [activeCategory, setActiveCategory] = useState<'All' | PhotoCategory>('All');
  const [activeProvince, setActiveProvince] = useState<'All Regions' | ProvinceName>('All Regions');
  const [searchQuery, setSearchQuery] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('aks_favorites_v2') || '[]');
      return new Set(Array.isArray(saved) ? saved : []);
    } catch {
      return new Set();
    }
  });

  // Lightbox state
  const [lightboxPhotoId, setLightboxPhotoId] = useState<string | null>(null);

  // Tour booking modal state
  const [selectedBookingTourId, setSelectedBookingTourId] = useState<string | null>(null);
  const [prefillBookingNotes, setPrefillBookingNotes] = useState<string>('');
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  // Firebase Auth state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  // Community reviews & bookings
  const [reviews, setReviews] = useState<CommunityReview[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('aks_local_reviews_v1') || '[]');
      return Array.isArray(saved) ? [...saved, ...SEED_REVIEWS] : SEED_REVIEWS;
    } catch {
      return SEED_REVIEWS;
    }
  });

  const [bookings, setBookings] = useState<TourBookingRecord[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('aks_local_bookings_v1') || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 2800);
  };

  // Sync HTML dark class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Listen for Google Maps Platform quota-exceeded notifications
  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Initial Firebase connection test + auth listener
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Load community reviews from server store + Firestore
  useEffect(() => {
    let cancelled = false;

    async function loadCommunityData() {
      const mergedReviews: CommunityReview[] = [];
      const seenIds = new Set<string>();

      // 1. Load Firestore public reviews
      try {
        const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'), limit(50));
        const snap = await getDocs(q);
        snap.forEach((docSnap) => {
          const data = docSnap.data();
          if (!seenIds.has(docSnap.id)) {
            seenIds.add(docSnap.id);
            mergedReviews.push({
              id: docSnap.id,
              authorUid: String(data.authorUid || ''),
              authorName: String(data.authorName || 'Traveler'),
              destination: String(data.destination || 'Pakistan'),
              province: (data.province as ProvinceName) || 'Punjab',
              rating: Number(data.rating || 5),
              title: String(data.title || ''),
              comment: String(data.comment || ''),
              visitSeason: String(data.visitSeason || 'Autumn'),
              createdAtLabel: 'Verified Cloud',
              source: 'firestore',
            });
          }
        });
      } catch {
        // Fallback smoothly if Firestore rules or offline mode restricts
      }

      // 2. Load server JSON store for guest submissions
      try {
        const res = await fetch('/api/community-data');
        if (res.ok) {
          const payload = (await res.json()) as {
            reviews?: CommunityReview[];
            bookings?: TourBookingRecord[];
          };
          if (!cancelled && Array.isArray(payload.reviews)) {
            for (const r of payload.reviews) {
              if (!seenIds.has(r.id)) {
                seenIds.add(r.id);
                mergedReviews.push(r);
              }
            }
          }
          if (!cancelled && Array.isArray(payload.bookings) && payload.bookings.length > 0) {
            setBookings((prev) => {
              const seenB = new Set(prev.map((b) => b.id));
              const extras = payload.bookings!.filter((b) => !seenB.has(b.id));
              return [...extras, ...prev];
            });
          }
        }
      } catch {
        // Ignore network errors
      }

      // 3. Merge seed reviews
      for (const seed of SEED_REVIEWS) {
        if (!seenIds.has(seed.id)) {
          seenIds.add(seed.id);
          mergedReviews.push(seed);
        }
      }

      if (!cancelled && mergedReviews.length > 0) {
        setReviews((prev) => {
          const localOnes = prev.filter((p) => p.source === 'local' && !seenIds.has(p.id));
          return [...localOnes, ...mergedReviews];
        });
      }
    }

    void loadCommunityData();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load owner-scoped Firestore bookings and favorites when authenticated
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;

    async function loadUserCloudData(uid: string) {
      try {
        const bookingsQuery = query(
          collection(db, 'bookings'),
          where('userId', '==', uid),
          limit(50)
        );
        const bookingSnap = await getDocs(bookingsQuery);
        const cloudBookings: TourBookingRecord[] = [];
        bookingSnap.forEach((docSnap) => {
          const d = docSnap.data();
          cloudBookings.push({
            id: docSnap.id,
            tourId: String(d.tourId || ''),
            tourTitle: String(d.tourTitle || ''),
            travelerName: String(d.travelerName || ''),
            travelerEmail: String(d.travelerEmail || ''),
            travelerPhone: String(d.travelerPhone || ''),
            preferredDate: String(d.preferredDate || ''),
            guests: Number(d.guests || 1),
            totalPkr: Number(d.totalPkr || 0),
            skillLevel: (d.skillLevel as TourBookingRecord['skillLevel']) || 'Enthusiast',
            notes: String(d.notes || ''),
            status: (d.status as TourBookingRecord['status']) || 'confirmed',
            createdAtLabel: 'Cloud Synced',
          });
        });
        if (cloudBookings.length > 0) {
          setBookings((prev) => {
            const seen = new Set(cloudBookings.map((b) => b.id));
            return [...cloudBookings, ...prev.filter((p) => !seen.has(p.id))];
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'bookings');
      }

      try {
        const favSnap = await getDocs(query(collection(db, `users/${uid}/favorites`), limit(200)));
        if (!favSnap.empty) {
          setFavoriteIds((prev) => {
            const next = new Set(prev);
            favSnap.forEach((docSnap) => next.add(docSnap.id));
            return next;
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, `users/${uid}/favorites`);
      }
    }

    void loadUserCloudData(user.uid);
  }, [authReady, user]);

  // Indexed photo lookup & Hero slides
  const photosById = useMemo(() => {
    const map = new Map<string, VerifiedPhoto>();
    for (const p of VERIFIED_PAKISTAN_PHOTOS) map.set(p.id, p);
    return map;
  }, []);

  const heroSlides = useMemo(() => {
    const picks = HERO_PHOTO_IDS.map((id) => photosById.get(id)).filter(
      (p): p is VerifiedPhoto => Boolean(p)
    );
    return picks.length > 0 ? picks : VERIFIED_PAKISTAN_PHOTOS.slice(0, 8);
  }, [photosById]);

  const filteredPhotos = useMemo(
    () =>
      filterPhotos(VERIFIED_PAKISTAN_PHOTOS, {
        category: activeCategory,
        province: activeProvince,
        searchQuery,
        favoritesOnly,
        favoriteIds,
      }),
    [activeCategory, activeProvince, searchQuery, favoritesOnly, favoriteIds]
  );

  const lightboxIndex = useMemo(() => {
    if (!lightboxPhotoId) return -1;
    return filteredPhotos.findIndex((p) => p.id === lightboxPhotoId);
  }, [filteredPhotos, lightboxPhotoId]);

  const activeLightboxPhoto =
    lightboxIndex >= 0
      ? filteredPhotos[lightboxIndex]
      : lightboxPhotoId
        ? photosById.get(lightboxPhotoId) || null
        : null;

  const handleToggleFavorite = async (photoId: string) => {
    const willAdd = !favoriteIds.has(photoId);
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (willAdd) next.add(photoId);
      else next.delete(photoId);
      try {
        localStorage.setItem('aks_favorites_v2', JSON.stringify([...next]));
      } catch {
        // ignore storage errors
      }
      return next;
    });

    if (user && user.emailVerified) {
      const path = `users/${user.uid}/favorites/${photoId}`;
      try {
        if (willAdd) {
          await setDoc(doc(db, 'users', user.uid, 'favorites', photoId), {
            userId: user.uid,
            photoId,
            createdAt: serverTimestamp(),
          });
        } else {
          await deleteDoc(doc(db, 'users', user.uid, 'favorites', photoId));
        }
      } catch (error) {
        handleFirestoreError(
          error,
          willAdd ? OperationType.CREATE : OperationType.DELETE,
          path
        );
      }
    }
  };

  const handleAuthClick = async () => {
    if (user) {
      await signOutUser();
      showToast('Signed out of cloud sync.');
      return;
    }
    try {
      await signInWithGoogle();
      showToast('Signed in with Google. Reviews and bookings sync to cloud.');
    } catch {
      showToast('Google sign-in popup was closed or unavailable in this browser.');
    }
  };

  const handleSubmitReview = async (input: {
    authorName: string;
    destination: string;
    province: ProvinceName;
    rating: number;
    title: string;
    comment: string;
    visitSeason: string;
  }) => {
    const reviewId = `rev_${Date.now()}`;
    const newReview: CommunityReview = {
      id: reviewId,
      authorUid: user?.uid || 'guest_visitor',
      ...input,
      createdAtLabel: 'Just now',
      source: user?.emailVerified ? 'firestore' : 'local',
    };

    if (user && user.emailVerified) {
      try {
        await setDoc(doc(db, 'reviews', reviewId), {
          authorUid: user.uid,
          authorName: input.authorName,
          destination: input.destination,
          province: input.province,
          rating: input.rating,
          title: input.title,
          comment: input.comment,
          visitSeason: input.visitSeason,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `reviews/${reviewId}`);
      }
    } else {
      try {
        await fetch('/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newReview),
        });
      } catch {
        // ignore network error, still saved to localStorage
      }
      try {
        const prevLocal = JSON.parse(localStorage.getItem('aks_local_reviews_v1') || '[]');
        localStorage.setItem(
          'aks_local_reviews_v1',
          JSON.stringify([newReview, ...(Array.isArray(prevLocal) ? prevLocal : [])])
        );
      } catch {
        // ignore storage errors
      }
    }

    setReviews((prev) => [newReview, ...prev]);
    showToast('Review published!');
  };

  const handleCreateBooking = async (
    input: Omit<TourBookingRecord, 'id' | 'status' | 'createdAtLabel'>
  ) => {
    const bookingId = `bk_${Date.now()}`;
    const record: TourBookingRecord = {
      ...input,
      id: bookingId,
      status: 'confirmed',
      createdAtLabel: 'Just now',
    };

    if (user && user.emailVerified) {
      try {
        await setDoc(doc(db, 'bookings', bookingId), {
          userId: user.uid,
          tourId: input.tourId,
          tourTitle: input.tourTitle,
          travelerName: input.travelerName,
          travelerEmail: input.travelerEmail,
          travelerPhone: input.travelerPhone,
          preferredDate: input.preferredDate,
          guests: input.guests,
          totalPkr: input.totalPkr,
          skillLevel: input.skillLevel,
          notes: input.notes,
          status: 'confirmed',
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `bookings/${bookingId}`);
      }
    } else {
      try {
        await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record),
        });
      } catch {
        // ignore network error
      }
      try {
        const prevLocal = JSON.parse(localStorage.getItem('aks_local_bookings_v1') || '[]');
        localStorage.setItem(
          'aks_local_bookings_v1',
          JSON.stringify([record, ...(Array.isArray(prevLocal) ? prevLocal : [])])
        );
      } catch {
        // ignore storage error
      }
    }

    setBookings((prev) => [record, ...prev]);
    showToast(`Tour reservation confirmed (${bookingId})!`);
  };

  const handleCancelBooking = async (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b))
    );

    if (user && user.emailVerified) {
      try {
        await updateDoc(doc(db, 'bookings', bookingId), { status: 'cancelled' });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
      }
    } else {
      try {
        const prevLocal = JSON.parse(localStorage.getItem('aks_local_bookings_v1') || '[]');
        if (Array.isArray(prevLocal)) {
          localStorage.setItem(
            'aks_local_bookings_v1',
            JSON.stringify(
              prevLocal.map((b: TourBookingRecord) =>
                b.id === bookingId ? { ...b, status: 'cancelled' } : b
              )
            )
          );
        }
      } catch {
        // ignore storage error
      }
    }
    showToast('Tour reservation cancelled.');
  };

  const handleResetFilters = () => {
    setActiveCategory('All');
    setActiveProvince('All Regions');
    setSearchQuery('');
    setFavoritesOnly(false);
  };

  return (
    <div className="min-h-screen bg-[#f8f7f4] dark:bg-[#0a0a0c] text-neutral-900 dark:text-neutral-100 transition-colors duration-200 pb-20 md:pb-12">
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onBookTourClick={() => {
          setPrefillBookingNotes('');
          setActiveTab('tours');
          setSelectedBookingTourId(LOCAL_TOURS[0].id);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {activeTab === 'gallery' && (
          <>
            <HeroCarousel
              slides={heroSlides}
              totalVerifiedCount={VERIFIED_PAKISTAN_PHOTOS.length}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onInspectPhoto={(photo) => setLightboxPhotoId(photo.id)}
            />

            <PhotoGallery
              photos={filteredPhotos}
              activeCategory={activeCategory}
              activeProvince={activeProvince}
              favoritesOnly={favoritesOnly}
              favoriteIds={favoriteIds}
              isDark={isDark}
              userEmail={user?.email || null}
              onCategoryChange={(cat) => {
                setFavoritesOnly(false);
                setActiveCategory(cat);
              }}
              onProvinceChange={(prov) => {
                setFavoritesOnly(false);
                setActiveProvince(prov);
              }}
              onToggleFavoritesOnly={() => setFavoritesOnly((prev) => !prev)}
              onToggleFavorite={handleToggleFavorite}
              onToggleTheme={() => setIsDark((d) => !d)}
              onAuthClick={handleAuthClick}
              onOpenPhoto={(photo) => setLightboxPhotoId(photo.id)}
              onResetFilters={handleResetFilters}
            />
          </>
        )}

        {activeTab === 'atlas' && (
          <PakistanAtlasSection
            photos={VERIFIED_PAKISTAN_PHOTOS}
            tours={LOCAL_TOURS}
            onOpenPhoto={(photo) => setLightboxPhotoId(photo.id)}
            onBookTourForLocation={(tourId, notes) => {
              setPrefillBookingNotes(notes);
              setActiveTab('tours');
              setSelectedBookingTourId(tourId);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'tours' && (
          <ToursSection
            tours={LOCAL_TOURS}
            photosById={photosById}
            bookings={bookings}
            selectedBookingTourId={selectedBookingTourId}
            prefillNotes={prefillBookingNotes}
            onSelectTourForBooking={setSelectedBookingTourId}
            onCreateBooking={handleCreateBooking}
            onCancelBooking={handleCancelBooking}
          />
        )}

        {activeTab === 'reviews' && (
          <ReviewsSection reviews={reviews} onSubmitReview={handleSubmitReview} />
        )}

        {activeTab === 'blog' && (
          <BlogSection articles={TRAVEL_BLOG_POSTS} photosById={photosById} />
        )}

        {activeTab === 'about' && (
          <EditorialAboutSection onMessageSent={(msg) => showToast(msg)} />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 mt-16 pt-8 border-t border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500 dark:text-neutral-400">
        <p>
          Aks-e-Pakistan · {VERIFIED_PAKISTAN_PHOTOS.length} Verified Pakistani Photographs with Open Attribution
        </p>
        <div className="flex flex-wrap items-center gap-5">
          <button
            type="button"
            onClick={() => {
              setActiveTab('atlas');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="hover:text-neutral-900 dark:hover:text-white transition-colors"
          >
            Live Pakistan Map
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('tours');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="hover:text-neutral-900 dark:hover:text-white transition-colors"
          >
            Local Tours
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('blog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="hover:text-neutral-900 dark:hover:text-white transition-colors"
          >
            Travel Tips
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('about');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="hover:text-neutral-900 dark:hover:text-white transition-colors"
          >
            Editorial Team
          </button>
        </div>
      </footer>

      {/* High-Resolution Lightbox Modal */}
      <LightboxModal
        photo={activeLightboxPhoto}
        currentIndex={Math.max(0, lightboxIndex)}
        totalCount={filteredPhotos.length || 1}
        isFavorite={activeLightboxPhoto ? favoriteIds.has(activeLightboxPhoto.id) : false}
        onClose={() => setLightboxPhotoId(null)}
        onPrev={() => {
          if (filteredPhotos.length === 0) return;
          const prevIdx =
            (Math.max(0, lightboxIndex) - 1 + filteredPhotos.length) % filteredPhotos.length;
          setLightboxPhotoId(filteredPhotos[prevIdx].id);
        }}
        onNext={() => {
          if (filteredPhotos.length === 0) return;
          const nextIdx = (Math.max(0, lightboxIndex) + 1) % filteredPhotos.length;
          setLightboxPhotoId(filteredPhotos[nextIdx].id);
        }}
        onToggleFavorite={handleToggleFavorite}
      />

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-[#0a0a0c] text-xs sm:text-sm font-medium shadow-xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AksApp />
    </AppErrorBoundary>
  );
}
