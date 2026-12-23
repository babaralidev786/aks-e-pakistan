import React, { useState } from 'react';
import { Star } from 'lucide-react';
import type { CommunityReview } from '../data/toursAndBlog';
import type { ProvinceName } from '../data/verifiedPhotos';
import { computeReviewStats, validateReviewInput } from '../utils/archiveUtils';

interface ReviewsSectionProps {
  reviews: CommunityReview[];
  onSubmitReview: (review: {
    authorName: string;
    destination: string;
    province: ProvinceName;
    rating: number;
    title: string;
    comment: string;
    visitSeason: string;
  }) => Promise<void>;
}

const PROVINCE_OPTIONS: ProvinceName[] = [
  'Gilgit-Baltistan',
  'Punjab',
  'Sindh',
  'KPK',
  'Balochistan',
  'AJK',
  'Islamabad',
];

const SEASON_OPTIONS = [
  'Spring (Mar–May)',
  'Summer (Jun–Aug)',
  'Autumn (Sep–Nov)',
  'Winter (Dec–Feb)',
];

export function ReviewsSection({ reviews, onSubmitReview }: ReviewsSectionProps) {
  const [filterProvince, setFilterProvince] = useState<'All' | ProvinceName>('All');
  const [authorName, setAuthorName] = useState('');
  const [destination, setDestination] = useState('');
  const [province, setProvince] = useState<ProvinceName>('Gilgit-Baltistan');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [visitSeason, setVisitSeason] = useState(SEASON_OPTIONS[2]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const stats = computeReviewStats(reviews);
  const filteredReviews =
    filterProvince === 'All'
      ? reviews
      : reviews.filter((r) => r.province === filterProvince);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateReviewInput({
      authorName,
      destination,
      rating,
      title,
      comment,
      visitSeason,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      await onSubmitReview({
        authorName: authorName.trim(),
        destination: destination.trim(),
        province,
        rating,
        title: title.trim(),
        comment: comment.trim(),
        visitSeason,
      });
      setAuthorName('');
      setDestination('');
      setTitle('');
      setComment('');
      setRating(5);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section aria-label="Traveler & Photographer Reviews" className="mt-8 space-y-8">
      <div className="pb-6 border-b border-neutral-200 dark:border-neutral-800">
        <p className="text-xs font-medium text-[#b57c2e] dark:text-[#d9a45b] mb-1.5">
          Verified Field Feedback · Pakistan
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white text-balance">
          Traveler &amp; Photographer Reviews
        </h1>
        <p className="mt-2 text-sm sm:text-base text-neutral-600 dark:text-neutral-400 max-w-2xl">
          First-hand trip notes on lighting conditions, local tour guides, seasonal road access, and cultural heritage sites across Pakistan.
        </p>
      </div>

      {/* Main Layout: Reviews Feed + Rating Summary & Submission Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Rating Breakdown & Reviews List */}
        <div className="lg:col-span-7 space-y-6">
          {/* Aggregate Rating Card (Claim-to-Proof Adjacency) */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Community Rating</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-serif text-4xl font-semibold text-neutral-950 dark:text-white tabular-nums">
                  {stats.average.toFixed(1)}
                </span>
                <span className="text-sm text-neutral-500 dark:text-neutral-400">/ 5.0</span>
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1 tabular-nums">
                Based on {stats.total} traveler reviews
              </p>
            </div>

            <div className="flex-1 max-w-xs space-y-1.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = stats.distribution[star as 1 | 2 | 3 | 4 | 5];
                const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                return (
                  <div key={star} className="flex items-center gap-2 text-xs">
                    <span className="w-8 tabular-nums text-neutral-600 dark:text-neutral-400">
                      {star}★
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
                      <div
                        className="h-full bg-[#d9a45b] rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-7 text-right tabular-nums text-neutral-500">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Province Filter Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {(['All', ...PROVINCE_OPTIONS] as const).map((prov) => (
              <button
                key={prov}
                type="button"
                onClick={() => setFilterProvince(prov)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  filterProvince === prov
                    ? 'bg-neutral-900 dark:bg-white text-white dark:text-[#0a0a0c]'
                    : 'bg-neutral-200/70 dark:bg-[#141418] text-neutral-700 dark:text-neutral-300'
                }`}
              >
                {prov}
              </button>
            ))}
          </div>

          {/* Reviews List */}
          <div data-testid="reviews-list" className="space-y-4">
            {filteredReviews.map((rev) => (
              <article
                key={rev.id}
                className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                  <span>
                    {rev.authorName} · {rev.destination} · {rev.province}
                  </span>
                  <span className="tabular-nums">
                    {rev.visitSeason} · {rev.createdAtLabel}
                  </span>
                </div>

                <div className="mt-2.5 flex items-center gap-1" aria-label={`Rated ${rev.rating} out of 5`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < rev.rating
                          ? 'text-[#d9a45b] fill-[#d9a45b]'
                          : 'text-neutral-300 dark:text-neutral-700'
                      }`}
                    />
                  ))}
                </div>

                <h3 className="mt-2 font-serif text-lg font-semibold text-neutral-950 dark:text-white">
                  {rev.title}
                </h3>
                <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {rev.comment}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* Right: Write a Review Form */}
        <aside className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800">
          <h2 className="font-serif text-2xl font-semibold text-neutral-950 dark:text-white">
            Share Your Field Review
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 mb-5">
            Help fellow photographers plan better routes, seasons, and stays across Pakistan.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="review-author"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Your Name *
              </label>
              <input
                id="review-author"
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g. Sana Tariq"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-[#d9a45b]"
              />
              {errors.authorName && (
                <p className="text-xs text-rose-500 mt-1">{errors.authorName}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="review-destination"
                  className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
                >
                  Place or Tour Visited *
                </label>
                <input
                  id="review-destination"
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Attabad Lake"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-[#d9a45b]"
                />
                {errors.destination && (
                  <p className="text-xs text-rose-500 mt-1">{errors.destination}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="review-province"
                  className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
                >
                  Province / Region
                </label>
                <select
                  id="review-province"
                  value={province}
                  onChange={(e) => setProvince(e.target.value as ProvinceName)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-[#d9a45b]"
                >
                  {PROVINCE_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <span className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Star Rating *
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= rating
                            ? 'text-[#d9a45b] fill-[#d9a45b]'
                            : 'text-neutral-300 dark:text-neutral-700'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="review-season"
                  className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
                >
                  Visit Season
                </label>
                <select
                  id="review-season"
                  value={visitSeason}
                  onChange={(e) => setVisitSeason(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-[#d9a45b]"
                >
                  {SEASON_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="review-title"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Review Headline *
              </label>
              <input
                id="review-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Crystal-clear autumn light at Passu"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-[#d9a45b]"
              />
              {errors.title && <p className="text-xs text-rose-500 mt-1">{errors.title}</p>}
            </div>

            <div>
              <label
                htmlFor="review-comment"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Your Experience &amp; Photography Tips *
              </label>
              <textarea
                id="review-comment"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share road conditions, best light timings, or guide feedback..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-[#d9a45b]"
              />
              {errors.comment && <p className="text-xs text-rose-500 mt-1">{errors.comment}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[46px] py-3 rounded-xl bg-[#d9a45b] hover:bg-[#e3b36e] disabled:opacity-60 text-[#0a0a0c] text-sm font-semibold transition-colors"
            >
              {isSubmitting ? 'Publishing...' : 'Submit Review'}
            </button>
          </form>
        </aside>
      </div>
    </section>
  );
}
