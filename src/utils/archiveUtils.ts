import type { PhotoCategory, ProvinceName, VerifiedPhoto } from '../data/verifiedPhotos';

export interface PhotoFilterOptions {
  category: 'All' | PhotoCategory;
  province: 'All Regions' | ProvinceName;
  searchQuery: string;
  favoritesOnly: boolean;
  favoriteIds: Set<string>;
}

export function filterPhotos(
  photos: VerifiedPhoto[],
  options: PhotoFilterOptions
): VerifiedPhoto[] {
  const query = options.searchQuery.trim().toLowerCase();

  return photos.filter((photo) => {
    if (options.favoritesOnly && !options.favoriteIds.has(photo.id)) {
      return false;
    }
    if (!options.favoritesOnly && options.category !== 'All' && photo.category !== options.category) {
      return false;
    }
    if (
      !options.favoritesOnly &&
      options.province !== 'All Regions' &&
      photo.province !== options.province
    ) {
      return false;
    }
    if (!query) return true;

    const haystack = `${photo.title} ${photo.location} ${photo.province} ${photo.category} ${photo.artist} ${photo.description}`.toLowerCase();
    return haystack.includes(query);
  });
}

export function buildAttributionText(photo: VerifiedPhoto): string {
  return `"${photo.title}" by ${photo.artist} — ${photo.license} (${photo.licenseUrl}) · Source: ${photo.commonsPage} · Curated via Aks-e-Pakistan`;
}

export function buildAttributionCertificate(photo: VerifiedPhoto): string {
  return [
    'AKS-E-PAKISTAN — HIGH-RESOLUTION IMAGE ATTRIBUTION CERTIFICATE',
    '================================================================',
    `Image ID:      ${photo.id}`,
    `Title:         ${photo.title}`,
    `Location:      ${photo.location} (${photo.province}, Pakistan)`,
    `Category:      ${photo.category}`,
    `Resolution:    ${photo.width} x ${photo.height} px`,
    `Photographer:  ${photo.artist}`,
    `License:       ${photo.license}`,
    `License URL:   ${photo.licenseUrl}`,
    `Source Page:   ${photo.commonsPage}`,
    `Original File: ${photo.fullUrl}`,
    '',
    'Recommended Credit Line:',
    buildAttributionText(photo),
    '',
  ].join('\n');
}

export function buildDownloadFilename(photo: VerifiedPhoto): string {
  const slug = photo.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const extMatch = photo.fullUrl.match(/\.(jpe?g|png|webp)(?:\?|$)/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : 'jpg';
  return `aks-e-pakistan-${slug || photo.id}.${ext}`;
}

export function calculateTourTotalPkr(pricePerPersonPkr: number, guests: number): number {
  const safeGuests = Math.max(1, Math.min(20, Math.floor(guests || 1)));
  return Math.round(pricePerPersonPkr * safeGuests);
}

export function formatPkr(amount: number): string {
  return `PKR ${new Intl.NumberFormat('en-PK').format(amount)}`;
}

export interface ReviewInput {
  authorName: string;
  destination: string;
  rating: number;
  title: string;
  comment: string;
  visitSeason: string;
}

export function validateReviewInput(input: ReviewInput): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  if (!input.authorName || input.authorName.trim().length < 2) {
    errors.authorName = 'Please enter your name (at least 2 characters).';
  }
  if (!input.destination || input.destination.trim().length < 2) {
    errors.destination = 'Please specify the place or tour you visited.';
  }
  if (!Number.isFinite(input.rating) || input.rating < 1 || input.rating > 5) {
    errors.rating = 'Please select a star rating between 1 and 5.';
  }
  if (!input.title || input.title.trim().length < 3) {
    errors.title = 'Please enter a short headline (at least 3 characters).';
  }
  if (!input.comment || input.comment.trim().length < 10) {
    errors.comment = 'Please share at least 10 characters of feedback.';
  }
  if (!input.visitSeason || input.visitSeason.trim().length < 2) {
    errors.visitSeason = 'Please select your season of visit.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface BookingInput {
  travelerName: string;
  travelerEmail: string;
  travelerPhone: string;
  preferredDate: string;
  guests: number;
}

export function validateBookingInput(input: BookingInput): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  if (!input.travelerName || input.travelerName.trim().length < 2) {
    errors.travelerName = 'Traveler full name is required.';
  }
  if (!input.travelerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.travelerEmail.trim())) {
    errors.travelerEmail = 'Please enter a valid email address.';
  }
  if (!input.travelerPhone || input.travelerPhone.replace(/\D/g, '').length < 7) {
    errors.travelerPhone = 'Please enter a valid phone or WhatsApp number.';
  }
  if (!input.preferredDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.preferredDate)) {
    errors.preferredDate = 'Please select a departure date.';
  }
  if (!Number.isFinite(input.guests) || input.guests < 1 || input.guests > 20) {
    errors.guests = 'Guest count must be between 1 and 20.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface ReviewItem {
  rating: number;
}

export function computeReviewStats(reviews: ReviewItem[]): {
  average: number;
  total: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
} {
  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  if (reviews.length === 0) {
    return { average: 0, total: 0, distribution };
  }

  let sum = 0;
  for (const r of reviews) {
    const clamped = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
    distribution[clamped] += 1;
    sum += clamped;
  }

  return {
    average: Number((sum / reviews.length).toFixed(1)),
    total: reviews.length,
    distribution,
  };
}
