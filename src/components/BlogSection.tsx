import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import type { BlogArticle } from '../data/toursAndBlog';
import type { VerifiedPhoto } from '../data/verifiedPhotos';

interface BlogSectionProps {
  articles: BlogArticle[];
  photosById: Map<string, VerifiedPhoto>;
}

const BLOG_CATEGORIES: ('All' | BlogArticle['category'])[] = [
  'All',
  'Seasonal Timing',
  'Camera & Gear',
  'Cultural Etiquette',
  'Route Planning',
];

export function BlogSection({ articles, photosById }: BlogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | BlogArticle['category']>('All');
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);

  const visibleArticles =
    selectedCategory === 'All'
      ? articles
      : articles.filter((a) => a.category === selectedCategory);

  return (
    <section aria-label="Pakistan Travel & Photography Tips Blog" className="mt-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#b57c2e] dark:text-[#d9a45b] mb-1.5">
            Field Journal · Travel &amp; Photography Tips
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white text-balance">
            Field Notes for Traveling Pakistan
          </h1>
          <p className="mt-2 text-sm sm:text-base text-neutral-600 dark:text-neutral-400">
            Practical guides on timing northern seasons, protecting camera gear on mountain passes, mosque etiquette, and coastal route logistics.
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {BLOG_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                selectedCategory === cat
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-[#0a0a0c]'
                  : 'bg-neutral-200/70 dark:bg-[#141418] text-neutral-700 dark:text-neutral-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleArticles.map((article) => {
          const cover = photosById.get(article.photoId);
          return (
            <article
              key={article.id}
              className="rounded-2xl overflow-hidden bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/9] bg-neutral-200 dark:bg-neutral-900 overflow-hidden">
                  {cover && (
                    <img
                      src={cover.thumbUrl}
                      alt={article.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                <div className="p-6">
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {article.category} · {article.region} · {article.readTime}
                  </p>
                  <h2 className="mt-1.5 font-serif text-xl sm:text-2xl font-semibold text-neutral-950 dark:text-white leading-snug">
                    {article.title}
                  </h2>
                  <p className="mt-2.5 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  By {article.author} · {article.publishedAt}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveArticle(article)}
                  className="min-h-[40px] px-4 py-2 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-[#0a0a0c] text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity"
                >
                  <span>Read Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveArticle(null);
          }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <article className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800">
            {photosById.get(activeArticle.photoId) && (
              <div className="aspect-[16/8] bg-neutral-900 relative overflow-hidden">
                <img
                  src={photosById.get(activeArticle.photoId)!.thumbUrl}
                  alt={activeArticle.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  aria-label="Close article reader"
                  className="absolute top-4 right-4 min-w-[44px] min-h-[44px] rounded-full bg-black/60 text-white border border-white/20 flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <p className="text-xs text-[#b57c2e] dark:text-[#d9a45b] font-medium">
                  {activeArticle.category} · {activeArticle.region} · {activeArticle.readTime}
                </p>
                <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-neutral-950 dark:text-white">
                  {activeArticle.title}
                </h2>
                <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
                  Written by {activeArticle.author} · Published {activeArticle.publishedAt}
                </p>
              </div>

              <p className="text-base text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {activeArticle.excerpt}
              </p>

              <div className="p-5 rounded-xl bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-200 dark:border-neutral-800">
                <h3 className="text-sm font-semibold text-neutral-950 dark:text-white mb-3">
                  Quick Field Checklist
                </h3>
                <ul className="space-y-2 text-sm text-neutral-700 dark:text-neutral-300">
                  {activeArticle.tips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#166534] dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-5">
                {activeArticle.sections.map((sec) => (
                  <div key={sec.heading}>
                    <h3 className="font-serif text-xl font-semibold text-neutral-950 dark:text-white mb-2">
                      {sec.heading}
                    </h3>
                    <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
                      {sec.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
