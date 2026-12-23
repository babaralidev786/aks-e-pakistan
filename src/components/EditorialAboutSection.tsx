import React, { useState } from 'react';
import {
  Award,
  Camera,
  CheckCircle2,
  Compass,
  FileCheck,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  User,
  UserCheck,
  UserRound,
} from 'lucide-react';
import { TEAM_MEMBERS, TOP_ARCHIVE_CONTRIBUTORS, type TeamMember } from '../data/toursAndBlog';

interface EditorialAboutSectionProps {
  onMessageSent: (msg: string) => void;
}

function CuratorCard({ member }: { member: TeamMember }) {
  // Pure vector icon presentation based on curator specialty (zero human photographs)
  const getAvatarConfig = () => {
    switch (member.avatarIconType) {
      case 'curator-lead':
        return {
          bg: 'bg-gradient-to-br from-amber-500/20 via-[#d9a45b]/15 to-amber-900/20 dark:from-amber-500/25 dark:via-[#d9a45b]/20 dark:to-amber-950/50',
          border: 'border-[#d9a45b]/40 dark:border-[#d9a45b]/60',
          iconColor: 'text-[#b57c2e] dark:text-[#d9a45b]',
          icon: <UserCheck className="w-11 h-11 text-[#b57c2e] dark:text-[#d9a45b]" />,
          tagBg: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
        };
      case 'visual-direction':
        return {
          bg: 'bg-gradient-to-br from-emerald-500/20 via-teal-500/15 to-emerald-900/20 dark:from-emerald-500/25 dark:via-teal-500/20 dark:to-emerald-950/50',
          border: 'border-emerald-500/40 dark:border-emerald-500/60',
          iconColor: 'text-emerald-600 dark:text-emerald-400',
          icon: <User className="w-11 h-11 text-emerald-600 dark:text-emerald-400" />,
          tagBg: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
        };
      case 'expeditions':
      default:
        return {
          bg: 'bg-gradient-to-br from-sky-500/20 via-indigo-500/15 to-blue-900/20 dark:from-sky-500/25 dark:via-indigo-500/20 dark:to-blue-950/50',
          border: 'border-sky-500/40 dark:border-sky-500/60',
          iconColor: 'text-sky-600 dark:text-sky-400',
          icon: <UserRound className="w-11 h-11 text-sky-600 dark:text-sky-400" />,
          tagBg: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30',
        };
    }
  };

  const config = getAvatarConfig();

  return (
    <article className="rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 overflow-hidden flex flex-col justify-between transition-all hover:border-[#d9a45b]/50 hover:shadow-lg">
      <div>
        {/* Vector User Profile Header (No Human Photos) */}
        <div className="relative p-6 sm:p-7 bg-gradient-to-b from-neutral-50 via-white to-white dark:from-[#191920] dark:via-[#141418] dark:to-[#141418] border-b border-neutral-200/80 dark:border-neutral-800 flex flex-col items-center text-center">
          {/* Top Status & Roll Badges */}
          <div className="w-full flex items-center justify-between gap-2 mb-5">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              Verified Curator
            </span>
            <span className="px-2.5 py-1 rounded-full bg-neutral-200/80 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-[11px] font-semibold text-neutral-700 dark:text-neutral-300 tabular-nums">
              Roll #{member.rollNo}
            </span>
          </div>

          {/* User Icon Avatar Container */}
          <div className="relative mb-3.5">
            <div
              className={`w-24 h-24 rounded-2xl ${config.bg} ${config.border} border-2 flex items-center justify-center shadow-inner transition-transform duration-300 hover:scale-105`}
              aria-label={`${member.name} User Icon`}
            >
              {config.icon}
            </div>
            {/* Monogram & Initials Badge */}
            <span
              className="absolute -bottom-2 -right-1 px-2 py-0.5 rounded-full bg-neutral-900 text-white text-[10px] font-bold tracking-wider border border-neutral-700 shadow-md"
              title={`Curator Initials: ${member.initials}`}
            >
              {member.initials}
            </span>
          </div>

          {/* Curator Name & Title */}
          <h2 className="font-serif text-2xl font-semibold text-neutral-950 dark:text-white leading-tight">
            {member.name}
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-1.5">
            <span className="text-xs font-semibold text-[#b57c2e] dark:text-[#d9a45b]">
              {member.role}
            </span>
            <span className="w-1 h-1 rounded-full bg-neutral-400 dark:bg-neutral-600 hidden sm:inline" />
            <span className={`px-2 py-0.5 rounded text-[10px] font-medium border ${config.tagBg}`}>
              {member.avatarBadgeLabel}
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-4">
          <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
            {member.bio}
          </p>

          {/* Metadata Chips: Location & Camera Gear */}
          <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800/80 text-xs text-neutral-500 dark:text-neutral-400">
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#d9a45b] shrink-0" />
              <span>{member.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Camera className="w-3.5 h-3.5 text-[#d9a45b] shrink-0" />
              <span className="truncate">{member.cameraGear}</span>
            </div>
          </div>

          {/* Expertise Pills */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {member.fieldExpertise.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-neutral-100 dark:bg-[#0a0a0c] border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Card Footer Badge */}
      <div className="px-5 py-3.5 sm:px-6 bg-neutral-50 dark:bg-[#0e0e12] border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs font-medium text-neutral-600 dark:text-neutral-400">
        <span className="inline-flex items-center gap-1.5">
          <Award className="w-3.5 h-3.5 text-[#d9a45b]" />
          <span>{member.contributionsCount}</span>
        </span>
        <span className="text-[#b57c2e] dark:text-[#d9a45b]">Aks-e-Pakistan</span>
      </div>
    </article>
  );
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
    <section aria-label="Editorial Team and Contact" className="mt-8 space-y-14">
      {/* Editorial Header */}
      <div className="pb-6 border-b border-neutral-200 dark:border-neutral-800">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#b57c2e] dark:text-[#d9a45b] mb-1.5">
          Qalam &amp; Aks Studio · Editorial Curators
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white text-balance">
          Curators &amp; Storytellers Behind Aks-e-Pakistan
        </h1>
        <p className="mt-2 text-sm sm:text-base text-neutral-600 dark:text-neutral-400 max-w-2xl leading-relaxed">
          Dedicated to authentic Pakistani documentary photography, strict Creative Commons attribution standards, and responsible travel journalism across every province and region.
        </p>
      </div>

      {/* 3 User Curator Cards with Vector User Icons */}
      <div>
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-neutral-950 dark:text-white">
              Editorial Board
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Archival leads, visual directors, and community expedition coordinators.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#b57c2e] dark:text-[#d9a45b] px-3 py-1.5 rounded-full bg-[#d9a45b]/10 border border-[#d9a45b]/30">
            3 Core Curators
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TEAM_MEMBERS.map((member) => (
            <CuratorCard key={member.rollNo} member={member} />
          ))}
        </div>
      </div>

      {/* Top Verified Archive Contributors & Photographers with User Icons */}
      <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <div className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-[#d9a45b]" />
              <h2 className="font-serif text-2xl font-semibold text-neutral-950 dark:text-white">
                Featured Field Photographers &amp; Contributors
              </h2>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
              Top Pakistani photographers who documented the 430+ verified photographs across our archive.
            </p>
          </div>
          <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums self-start sm:self-auto">
            Open CC-BY-SA 4.0 Attribution
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TOP_ARCHIVE_CONTRIBUTORS.map((contrib) => (
            <div
              key={contrib.id}
              className="p-4 rounded-xl bg-neutral-50 dark:bg-[#0a0a0c] border border-neutral-200 dark:border-neutral-800 flex items-start gap-3.5 transition-colors hover:border-[#d9a45b]/40"
            >
              {/* User Avatar Badge with Vector User Icon */}
              <div className="w-11 h-11 rounded-xl bg-[#d9a45b]/15 border border-[#d9a45b]/40 text-[#b57c2e] dark:text-[#d9a45b] flex flex-col items-center justify-center shrink-0 shadow-sm">
                <User className="w-4 h-4 text-[#b57c2e] dark:text-[#d9a45b]" />
                <span className="text-[10px] font-bold leading-none mt-0.5">{contrib.name.charAt(0)}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-neutral-900 dark:text-white truncate">
                    {contrib.name}
                  </h3>
                  <span className="text-[11px] font-medium text-[#b57c2e] dark:text-[#d9a45b] tabular-nums shrink-0">
                    {contrib.verifiedPhotosCount} photos
                  </span>
                </div>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 truncate">
                  {contrib.city} · {contrib.primaryCategory}
                </p>
                <p className="text-xs text-neutral-600 dark:text-neutral-300 mt-1 line-clamp-2 leading-relaxed">
                  {contrib.specialty}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Archival Integrity & Editorial Values */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 space-y-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-serif text-lg font-semibold text-neutral-900 dark:text-white">
            100% Verified Pakistani Locations
          </h3>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Every photograph is verified with exact geographic coordinates, historical landmark identity, and province classifications across Pakistan.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 space-y-2">
          <div className="w-10 h-10 rounded-xl bg-[#d9a45b]/10 text-[#b57c2e] dark:text-[#d9a45b] flex items-center justify-center mb-4">
            <FileCheck className="w-5 h-5" />
          </div>
          <h3 className="font-serif text-lg font-semibold text-neutral-900 dark:text-white">
            Open Commons Attribution
          </h3>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Full photographer credit and license tags are baked into every high-resolution download certificate to protect artists’ rights.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 space-y-2">
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-4">
            <Sparkles className="w-5 h-5" />
          </div>
          <h3 className="font-serif text-lg font-semibold text-neutral-900 dark:text-white">
            Zero Synthetic Slop
          </h3>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
            No generative landscape hallucinations. Only authentic physical frames captured on real cameras by dedicated Pakistani field photographers.
          </p>
        </div>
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
                <span>Khairpur &amp; Lahore, Pakistan</span>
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
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#d9a45b] text-[#0a0a0c] hover:bg-[#e3b36e] text-sm font-semibold transition-colors"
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
