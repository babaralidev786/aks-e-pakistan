import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAttributionText,
  buildDownloadFilename,
  calculateTourTotalPkr,
  computeReviewStats,
  filterPhotos,
  validateBookingInput,
  validateReviewInput,
} from './archiveUtils';
import type { VerifiedPhoto } from '../data/verifiedPhotos';

const SAMPLE_PHOTOS: VerifiedPhoto[] = [
  {
    id: 'pk_001',
    title: 'Badshahi Mosque Courtyard',
    category: 'Architecture',
    province: 'Punjab',
    location: 'Lahore, Punjab',
    thumbUrl: 'https://thumb.wikimedia.org/sample1.jpg',
    fullUrl: 'https://upload.wikimedia.org/sample1.jpg',
    width: 3264,
    height: 2448,
    artist: 'Ibnazhar',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    commonsPage: 'https://commons.wikimedia.org/wiki/File:Sample1.jpg',
    description: 'Grand red sandstone courtyard in Lahore.',
    verified: true,
  },
  {
    id: 'pk_002',
    title: 'Attabad Lake Morning',
    category: 'Lakes & Rivers',
    province: 'Gilgit-Baltistan',
    location: 'Hunza, Gilgit-Baltistan',
    thumbUrl: 'https://thumb.wikimedia.org/sample2.jpg',
    fullUrl: 'https://upload.wikimedia.org/sample2.png',
    width: 4000,
    height: 2667,
    artist: 'Zainab Khan',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    commonsPage: 'https://commons.wikimedia.org/wiki/File:Sample2.png',
    description: 'Turquoise glacial waters in Hunza Valley.',
    verified: true,
  },
];

test('filterPhotos filters by category, province, search query, and favorites', () => {
  const emptyFavs = new Set<string>();
  assert.equal(
    filterPhotos(SAMPLE_PHOTOS, {
      category: 'All',
      province: 'All Regions',
      searchQuery: '',
      favoritesOnly: false,
      favoriteIds: emptyFavs,
    }).length,
    2
  );

  assert.equal(
    filterPhotos(SAMPLE_PHOTOS, {
      category: 'Lakes & Rivers',
      province: 'All Regions',
      searchQuery: '',
      favoritesOnly: false,
      favoriteIds: emptyFavs,
    })[0].id,
    'pk_002'
  );

  assert.equal(
    filterPhotos(SAMPLE_PHOTOS, {
      category: 'All',
      province: 'Punjab',
      searchQuery: 'lahore',
      favoritesOnly: false,
      favoriteIds: emptyFavs,
    })[0].id,
    'pk_001'
  );

  assert.equal(
    filterPhotos(SAMPLE_PHOTOS, {
      category: 'All',
      province: 'All Regions',
      searchQuery: '',
      favoritesOnly: true,
      favoriteIds: new Set(['pk_002']),
    }).length,
    1
  );
});

test('attribution text and download filename preserve credits and extension', () => {
  const credit = buildAttributionText(SAMPLE_PHOTOS[0]);
  assert.match(credit, /Ibnazhar/);
  assert.match(credit, /CC BY-SA 3\.0/);
  assert.match(credit, /Aks-e-Pakistan/);

  assert.equal(
    buildDownloadFilename(SAMPLE_PHOTOS[0]),
    'aks-e-pakistan-badshahi-mosque-courtyard.jpg'
  );
  assert.equal(
    buildDownloadFilename(SAMPLE_PHOTOS[1]),
    'aks-e-pakistan-attabad-lake-morning.png'
  );
});

test('tour pricing and input validation enforce boundaries', () => {
  assert.equal(calculateTourTotalPkr(45000, 3), 135000);
  assert.equal(calculateTourTotalPkr(45000, 0), 45000);

  const badReview = validateReviewInput({
    authorName: 'A',
    destination: '',
    rating: 6,
    title: 'Hi',
    comment: 'Too short',
    visitSeason: '',
  });
  assert.equal(badReview.valid, false);
  assert.ok(badReview.errors.authorName);
  assert.ok(badReview.errors.rating);
  assert.ok(badReview.errors.comment);

  const goodBooking = validateBookingInput({
    travelerName: 'Sana Tariq',
    travelerEmail: 'sana@example.com',
    travelerPhone: '+92 300 1234567',
    preferredDate: '2026-05-18',
    guests: 2,
  });
  assert.equal(goodBooking.valid, true);

  const badBooking = validateBookingInput({
    travelerName: 'S',
    travelerEmail: 'invalid-email',
    travelerPhone: '123',
    preferredDate: '',
    guests: 25,
  });
  assert.equal(badBooking.valid, false);
});

test('computeReviewStats computes accurate average and distribution', () => {
  const stats = computeReviewStats([{ rating: 5 }, { rating: 4 }, { rating: 5 }]);
  assert.equal(stats.total, 3);
  assert.equal(stats.average, 4.7);
  assert.equal(stats.distribution[5], 2);
  assert.equal(stats.distribution[4], 1);
});
