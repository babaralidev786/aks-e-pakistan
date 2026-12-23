import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, MapPin, Users, X } from 'lucide-react';
import type { LocalTour } from '../data/toursAndBlog';
import type { ProvinceName, VerifiedPhoto } from '../data/verifiedPhotos';
import { calculateTourTotalPkr, formatPkr, validateBookingInput } from '../utils/archiveUtils';

export interface TourBookingRecord {
  id: string;
  tourId: string;
  tourTitle: string;
  travelerName: string;
  travelerEmail: string;
  travelerPhone: string;
  preferredDate: string;
  guests: number;
  totalPkr: number;
  skillLevel: 'Beginner' | 'Enthusiast' | 'Pro Photographer';
  notes: string;
  status: 'confirmed' | 'cancelled';
  createdAtLabel: string;
}

interface ToursSectionProps {
  tours: LocalTour[];
  photosById: Map<string, VerifiedPhoto>;
  bookings: TourBookingRecord[];
  selectedBookingTourId: string | null;
  prefillNotes?: string;
  onSelectTourForBooking: (tourId: string | null) => void;
  onCreateBooking: (booking: Omit<TourBookingRecord, 'id' | 'status' | 'createdAtLabel'>) => Promise<void>;
  onCancelBooking: (bookingId: string) => Promise<void>;
}

const TOUR_PROVINCES: ('All' | ProvinceName)[] = [
  'All',
  'Gilgit-Baltistan',
  'Punjab',
  'Sindh',
  'Balochistan',
  'AJK',
];

export function ToursSection({
  tours,
  photosById,
  bookings,
  selectedBookingTourId,
  prefillNotes,
  onSelectTourForBooking,
  onCreateBooking,
  onCancelBooking,
}: ToursSectionProps) {
  const [provinceFilter, setProvinceFilter] = useState<'All' | ProvinceName>('All');

  // Booking modal form state
  const [travelerName, setTravelerName] = useState('');
  const [travelerEmail, setTravelerEmail] = useState('');
  const [travelerPhone, setTravelerPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('2027-04-15');
  const [guests, setGuests] = useState(2);
  const [skillLevel, setSkillLevel] = useState<'Beginner' | 'Enthusiast' | 'Pro Photographer'>('Enthusiast');
  const [notes, setNotes] = useState(prefillNotes || '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    if (prefillNotes) {
      setNotes(prefillNotes);
    }
  }, [prefillNotes, selectedBookingTourId]);

  const activeTour = tours.find((t) => t.id === selectedBookingTourId) || null;
  const visibleTours =
    provinceFilter === 'All' ? tours : tours.filter((t) => t.province === provinceFilter);

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTour) return;

    const validation = validateBookingInput({
      travelerName,
      travelerEmail,
      travelerPhone,
      preferredDate,
      guests,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      await onCreateBooking({
        tourId: activeTour.id,
        tourTitle: activeTour.title,
        travelerName: travelerName.trim(),
        travelerEmail: travelerEmail.trim(),
        travelerPhone: travelerPhone.trim(),
        preferredDate,
        guests,
        totalPkr: calculateTourTotalPkr(activeTour.pricePkr, guests),
        skillLevel,
        notes: notes.trim(),
      });
      setTravelerName('');
      setTravelerEmail('');
      setTravelerPhone('');
      setNotes('');
      onSelectTourForBooking(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section aria-label="Local Pakistani Photography Tours" className="mt-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#b57c2e] dark:text-[#d9a45b] mb-1.5">
            Local Guided Expeditions · Pakistan
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white text-balance">
            Book Local Photography &amp; Heritage Tours
          </h1>
          <p className="mt-2 text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Small-group expeditions timed around sunrise and golden-hour light with licensed Pakistani regional guides.
          </p>
        </div>

        {/* Province filter buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {TOUR_PROVINCES.map((prov) => (
            <button
              key={prov}
              type="button"
              onClick={() => setProvinceFilter(prov)}
              className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                provinceFilter === prov
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-[#0a0a0c]'
                  : 'bg-neutral-200/70 dark:bg-[#141418] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-300/70 dark:hover:bg-neutral-800'
              }`}
            >
              {prov}
            </button>
          ))}
        </div>
      </div>

      {/* Tour Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleTours.map((tour) => {
          const cover = photosById.get(tour.photoId);
          return (
            <article
              key={tour.id}
              className="rounded-2xl overflow-hidden bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] bg-neutral-200 dark:bg-neutral-900 overflow-hidden">
                  {cover && (
                    <img
                      src={cover.thumbUrl}
                      alt={`${tour.title} — ${tour.province}`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                <div className="p-5 sm:p-6">
                  <p className="text-xs text-[#b57c2e] dark:text-[#d9a45b] font-medium">
                    {tour.province} · {tour.duration} · {tour.difficulty}
                  </p>
                  <h2 className="mt-1.5 font-serif text-xl font-semibold text-neutral-950 dark:text-white leading-snug">
                    {tour.title}
                  </h2>
                  <p className="mt-2.5 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    {tour.summary}
                  </p>

                  <ul className="mt-4 space-y-1.5 text-xs text-neutral-700 dark:text-neutral-300">
                    {tour.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#166534] dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {tour.groupSize} · {tour.bestMonths}
                  </p>
                  <p className="text-lg font-semibold text-neutral-950 dark:text-white tabular-nums mt-0.5">
                    {formatPkr(tour.pricePkr)}{' '}
                    <span className="text-xs font-normal text-neutral-500">/ person</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setErrors({});
                    onSelectTourForBooking(tour.id);
                  }}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#d9a45b] hover:bg-[#e3b36e] text-[#0a0a0c] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
                >
                  Book Tour
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Confirmed Bookings Tracker */}
      <div className="pt-8 border-t border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-neutral-950 dark:text-white">
              Your Tour Bookings
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Active reservations and itinerary status ({bookings.length})
            </p>
          </div>
        </div>

        {bookings.length === 0 ? (
          <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] text-sm text-neutral-600 dark:text-neutral-400">
            No tour reservations yet. Select any local photography tour above and click &ldquo;Book Tour&rdquo; to reserve your spot.
          </div>
        ) : (
          <div data-testid="bookings-list" className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="p-5 rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-neutral-500 dark:text-neutral-400 tabular-nums">
                      Ref {b.id} · {b.createdAtLabel}
                    </span>
                    <span
                      className={`font-semibold ${
                        b.status === 'confirmed'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-neutral-500'
                      }`}
                    >
                      {b.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-neutral-950 dark:text-white mt-1">
                    {b.tourTitle}
                  </h3>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-600 dark:text-neutral-300">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#d9a45b]" />
                      {b.preferredDate}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Users className="w-3.5 h-3.5 text-[#d9a45b]" />
                      {b.guests} {b.guests === 1 ? 'Traveler' : 'Travelers'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#d9a45b]" />
                      {b.skillLevel}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
                    Traveler: {b.travelerName} · {b.travelerEmail} · {b.travelerPhone}
                  </p>
                </div>

                <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                  <span className="text-sm font-semibold text-neutral-950 dark:text-white tabular-nums">
                    Total: {formatPkr(b.totalPkr)}
                  </span>
                  {b.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => onCancelBooking(b.id)}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:border-rose-500 hover:text-rose-500 transition-colors"
                    >
                      Cancel Reservation
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {activeTour && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Book ${activeTour.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) onSelectTourForBooking(null);
          }}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
              <div>
                <p className="text-xs text-[#b57c2e] dark:text-[#d9a45b] font-medium">
                  {activeTour.province} · {activeTour.duration}
                </p>
                <h2 className="font-serif text-2xl font-semibold text-neutral-950 dark:text-white mt-1">
                  {activeTour.title}
                </h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Guide: {activeTour.guideName}</span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectTourForBooking(null)}
                aria-label="Close tour booking dialog"
                className="min-w-[40px] min-h-[40px] rounded-full border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-600 dark:text-neutral-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitBooking} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-name"
                    className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
                  >
                    Traveler Full Name *
                  </label>
                  <input
                    id="booking-name"
                    type="text"
                    value={travelerName}
                    onChange={(e) => setTravelerName(e.target.value)}
                    placeholder="e.g. Hamza Raza"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-[#d9a45b]"
                  />
                  {errors.travelerName && (
                    <p className="text-xs text-rose-500 mt-1">{errors.travelerName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-email"
                    className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="booking-email"
                    type="email"
                    value={travelerEmail}
                    onChange={(e) => setTravelerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-[#d9a45b]"
                  />
                  {errors.travelerEmail && (
                    <p className="text-xs text-rose-500 mt-1">{errors.travelerEmail}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-phone"
                    className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
                  >
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="booking-phone"
                    type="tel"
                    value={travelerPhone}
                    onChange={(e) => setTravelerPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-[#d9a45b]"
                  />
                  {errors.travelerPhone && (
                    <p className="text-xs text-rose-500 mt-1">{errors.travelerPhone}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-date"
                    className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
                  >
                    Preferred Departure Date *
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-[#d9a45b]"
                  />
                  {errors.preferredDate && (
                    <p className="text-xs text-rose-500 mt-1">{errors.preferredDate}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-guests"
                    className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
                  >
                    Number of Travelers *
                  </label>
                  <input
                    id="booking-guests"
                    type="number"
                    min={1}
                    max={20}
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value) || 1)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white tabular-nums focus:outline-none focus:border-[#d9a45b]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-skill"
                    className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
                  >
                    Photography Level
                  </label>
                  <select
                    id="booking-skill"
                    value={skillLevel}
                    onChange={(e) =>
                      setSkillLevel(e.target.value as 'Beginner' | 'Enthusiast' | 'Pro Photographer')
                    }
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-[#d9a45b]"
                  >
                    <option value="Beginner">Beginner / Smartphone</option>
                    <option value="Enthusiast">Enthusiast / DSLR / Mirrorless</option>
                    <option value="Pro Photographer">Pro Photographer</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
                >
                  Pickup City or Special Requests
                </label>
                <textarea
                  id="booking-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional dietary preferences, gear requests, or airport pickup..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-[#d9a45b]"
                />
              </div>

              <div className="p-4 rounded-xl bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                <div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Estimated Total ({guests} × {formatPkr(activeTour.pricePkr)})
                  </p>
                  <p className="text-xl font-semibold text-neutral-950 dark:text-white tabular-nums">
                    {formatPkr(calculateTourTotalPkr(activeTour.pricePkr, guests))}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#d9a45b] hover:bg-[#e3b36e] disabled:opacity-60 text-[#0a0a0c] text-sm font-semibold transition-colors"
                >
                  {isSubmitting ? 'Confirming...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
