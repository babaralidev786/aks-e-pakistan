import React, { useState } from 'react';
import { Mail, MapPin } from 'lucide-react';
import { TEAM_MEMBERS } from '../data/toursAndBlog';

interface EditorialAboutSectionProps {
  onMessageSent: (msg: string) => void;
}

export function EditorialAboutSection({ onMessageSent }: EditorialAboutSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setName('');
    setEmail('');
    setMessage('');
    onMessageSent('Thank you. Your message has been received by the Aks-e-Pakistan editorial team.');
  };

  return (
    <section aria-label="Editorial Team and Contact" className="mt-8 space-y-12">
      <div className="pb-6 border-b border-neutral-200 dark:border-neutral-800">
        <p className="text-xs font-medium text-[#b57c2e] dark:text-[#d9a45b] mb-1.5">
          Qalam &amp; Aks Studio · Editorial Crew
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white text-balance">
          Curators Behind Aks-e-Pakistan
        </h1>
        <p className="mt-2 text-sm sm:text-base text-neutral-600 dark:text-neutral-400 max-w-2xl">
          Dedicated to preserving verified Pakistani photography, open attribution standards, and responsible travel storytelling across every province.
        </p>
      </div>

      {/* 3-in-a-Row Team Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {TEAM_MEMBERS.map((member) => (
          <article
            key={member.rollNo}
            className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 flex flex-col justify-between gap-6"
          >
            <div>
              <div className="flex items-center justify-between gap-4 mb-5">
                <div className="w-16 h-16 rounded-2xl bg-[#d9a45b]/15 border border-[#d9a45b]/40 text-[#b57c2e] dark:text-[#d9a45b] flex items-center justify-center font-serif text-2xl font-semibold">
                  {member.initials}
                </div>
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 tabular-nums">
                  Roll No. {member.rollNo}
                </span>
              </div>

              <p className="text-xs text-[#b57c2e] dark:text-[#d9a45b] font-medium">
                {member.role}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-neutral-950 dark:text-white">
                {member.name}
              </h2>
              <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                {member.bio}
              </p>
            </div>

            <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
              <span>Aks-e-Pakistan Editorial</span>
              <span className="tabular-nums font-medium">ID #{member.rollNo}</span>
            </div>
          </article>
        ))}
      </div>

      {/* Contact Form & Studio Info */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 p-7 rounded-2xl bg-neutral-900 text-white border border-neutral-800 flex flex-col justify-between">
          <div>
            <p className="text-xs text-[#d9a45b] font-medium mb-1.5">Studio Desk</p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold mb-4">
              Qalam &amp; Aks Studio
            </h2>
            <p className="text-sm text-neutral-300 leading-relaxed mb-6">
              Reach out for archival licensing questions, verified photo submissions from Pakistan, or custom group tour itineraries.
            </p>
            <div className="space-y-3 text-sm text-neutral-300">
              <p className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-[#d9a45b] shrink-0" />
                <span>Khairpur, Sindh, Pakistan</span>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#d9a45b] shrink-0" />
                <span>contact@aksepakistan.pk</span>
              </p>
            </div>
          </div>

          <p className="mt-8 pt-4 border-t border-white/10 text-xs text-neutral-400">
            All archive photography includes photographer credits and Creative Commons license links.
          </p>
        </div>

        <div className="lg:col-span-3 p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800">
          <h2 className="font-serif text-2xl font-semibold text-neutral-950 dark:text-white mb-1">
            Send a Direct Inquiry
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6">
            Submit your question or Pakistani photograph contribution details below.
          </p>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Full Name *
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-[#d9a45b]"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Email Address *
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-[#d9a45b]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="contact-message"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Message *
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-[#d9a45b]"
              />
            </div>

            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-[#0a0a0c] text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Send Message
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
