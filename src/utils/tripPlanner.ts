import {
  PAKISTAN_PLACES,
  type PakistanPlaceNode,
} from '../data/pakistanGeoData';
import type { ProvinceName, VerifiedPhoto } from '../data/verifiedPhotos';

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export type StayTier = 'budget' | 'standard' | 'boutique';
export type TransportChoice = 'auto' | 'car' | 'coach' | 'flight';

export interface TripCostBreakdown {
  straightLineKm: number;
  estimatedRoadKm: number;
  usedLiveGoogleRoute: boolean;
  durationHours: number;
  durationLabel: string;
  recommendedTransport: string;
  isInternationalOrigin: boolean;
  transportCostPkr: number;
  accommodationCostPkr: number;
  mealsCostPkr: number;
  permitsAndJeepPkr: number;
  totalPkr: number;
  perPersonPkr: number;
  days: number;
  guests: number;
}

const EARTH_RADIUS_KM = 6371;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineKm(a: LatLngPoint, b: LatLngPoint): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function isInsidePakistanBounds(point: LatLngPoint): boolean {
  return (
    point.lat >= 23.4 &&
    point.lat <= 37.3 &&
    point.lng >= 60.8 &&
    point.lng <= 77.8
  );
}

export function detectProvinceFromCoords(lat: number, lng: number): ProvinceName {
  if (lat >= 34.9 && lng >= 73.6) return 'Gilgit-Baltistan';
  if (lat >= 33.8 && lat <= 35.1 && lng >= 73.3 && lng <= 75.0) return 'AJK';
  if (lat >= 33.55 && lat <= 33.85 && lng >= 72.75 && lng <= 73.35) return 'Islamabad';
  if (lat >= 31.8 && lng <= 73.5 && lat >= 31.5 && lng >= 69.3) return 'KPK';
  if (lat >= 33.8 && lng < 73.6) return 'KPK';
  if (lng < 67.2 && lat >= 24.8 && lat <= 32.0) return 'Balochistan';
  if (lat < 28.4 && lng >= 66.5) return 'Sindh';
  return 'Punjab';
}

export function findNearestPakistanPlace(
  point: LatLngPoint,
  places: PakistanPlaceNode[] = PAKISTAN_PLACES
): { place: PakistanPlaceNode; distanceKm: number } {
  let best = places[0];
  let bestDist = Number.POSITIVE_INFINITY;

  for (const candidate of places) {
    const d = haversineKm(point, { lat: candidate.lat, lng: candidate.lng });
    if (d < bestDist) {
      bestDist = d;
      best = candidate;
    }
  }

  return { place: best, distanceKm: Math.round(bestDist * 10) / 10 };
}

export function matchPhotosForPlace(
  place: PakistanPlaceNode,
  photos: VerifiedPhoto[],
  maxCount = 4
): VerifiedPhoto[] {
  const keywords = place.photoKeywords.map((k) => k.toLowerCase());
  const keywordMatches = photos.filter((p) => {
    const hay = `${p.title} ${p.location} ${p.description}`.toLowerCase();
    return keywords.some((kw) => hay.includes(kw));
  });

  if (keywordMatches.length >= maxCount) {
    return keywordMatches.slice(0, maxCount);
  }

  const seen = new Set(keywordMatches.map((p) => p.id));
  const provinceMatches = photos.filter(
    (p) => !seen.has(p.id) && p.province === place.province
  );

  return [...keywordMatches, ...provinceMatches].slice(0, maxCount);
}

export function formatDurationHours(hours: number): string {
  const safeHours = Math.max(0.1, hours);
  const totalMins = Math.round(safeHours * 60);
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} hr`;
  return `${h} hr ${m} min`;
}

export function calculateTripEstimate(params: {
  origin: LatLngPoint;
  destination: LatLngPoint;
  nearestPlace: PakistanPlaceNode;
  liveRouteMeters?: number | null;
  liveDurationMillis?: number | null;
  guests: number;
  days: number;
  stayTier: StayTier;
  transportChoice: TransportChoice;
}): TripCostBreakdown {
  const guests = Math.min(20, Math.max(1, Math.round(params.guests)));
  const days = Math.min(21, Math.max(1, Math.round(params.days)));

  const straightLineKm = Math.max(
    1,
    Math.round(haversineKm(params.origin, params.destination))
  );
  const isInternationalOrigin = !isInsidePakistanBounds(params.origin);

  const terrainFactor =
    params.nearestPlace.terrain === 'high_pass_4x4'
      ? 1.48
      : params.nearestPlace.terrain === 'mountain'
        ? 1.38
        : 1.24;

  const usedLiveGoogleRoute =
    typeof params.liveRouteMeters === 'number' && params.liveRouteMeters > 0;

  const estimatedRoadKm = usedLiveGoogleRoute
    ? Math.max(1, Math.round(params.liveRouteMeters! / 1000))
    : Math.max(1, Math.round(straightLineKm * terrainFactor));

  let effectiveTransport: Exclude<TransportChoice, 'auto'>;
  if (params.transportChoice === 'auto') {
    if (isInternationalOrigin || estimatedRoadKm >= 950) {
      effectiveTransport = 'flight';
    } else if (guests >= 4) {
      effectiveTransport = 'car';
    } else if (estimatedRoadKm >= 380 && params.nearestPlace.terrain === 'highway') {
      effectiveTransport = 'coach';
    } else {
      effectiveTransport = 'car';
    }
  } else {
    effectiveTransport = params.transportChoice;
  }

  let durationHours = 1;
  let recommendedTransport = '';
  let transportCostPkr = 0;

  if (effectiveTransport === 'flight') {
    durationHours = isInternationalOrigin
      ? straightLineKm / 780 + 2.5
      : Math.max(1.25, straightLineKm / 620 + 1.5);
    if (isInternationalOrigin) {
      recommendedTransport = 'International Flight + Local Transfer';
      // Estimated round-trip international + local feeder sector in PKR
      transportCostPkr =
        (Math.min(380000, Math.max(145000, Math.round(straightLineKm * 42))) * guests);
    } else {
      recommendedTransport = 'Domestic Flight (PIA / Serene) + Local 4x4/Cab';
      const domesticBase = estimatedRoadKm > 800 ? 44000 : 34000;
      transportCostPkr = domesticBase * guests + 14000;
    }
  } else if (effectiveTransport === 'coach') {
    durationHours =
      typeof params.liveDurationMillis === 'number' && params.liveDurationMillis > 0
        ? (params.liveDurationMillis / 3600000) * 1.15
        : estimatedRoadKm / 58;
    recommendedTransport = 'Executive Intercity Coach / Daewoo + Local Cab';
    const perSeatRoundTrip = Math.max(3200, Math.round(estimatedRoadKm * 8.5 * 2));
    transportCostPkr = perSeatRoundTrip * guests;
  } else {
    durationHours =
      typeof params.liveDurationMillis === 'number' && params.liveDurationMillis > 0
        ? params.liveDurationMillis / 3600000
        : estimatedRoadKm / (params.nearestPlace.terrain === 'highway' ? 72 : 46);
    const isSuv =
      params.nearestPlace.terrain === 'high_pass_4x4' ||
      params.nearestPlace.terrain === 'mountain';
    recommendedTransport = isSuv
      ? 'Private 4x4 SUV / Prado (Fuel + Driver)'
      : 'Private Sedan / Tour Van (Fuel + Tolls)';
    const vehiclesNeeded = Math.ceil(guests / 4);
    const ratePerKmRoundTrip = isSuv ? 78 : 48;
    const minRental = isSuv ? 18000 : 10000;
    transportCostPkr =
      Math.max(minRental * days * 0.45, Math.round(estimatedRoadKm * 2 * ratePerKmRoundTrip)) *
      vehiclesNeeded;
  }

  const nightCount = Math.max(1, days - 1);
  const roomsNeeded = Math.ceil(guests / 2);
  const nightlyRoomRate =
    params.stayTier === 'budget' ? 6500 : params.stayTier === 'standard' ? 14500 : 32000;
  const accommodationCostPkr = nightlyRoomRate * nightCount * roomsNeeded;

  const dailyMealPerPerson =
    params.stayTier === 'budget' ? 2400 : params.stayTier === 'standard' ? 4200 : 7500;
  const mealsCostPkr = dailyMealPerPerson * guests * days;

  const permitsAndJeepPkr =
    params.nearestPlace.jeepOrPermitPkr * Math.ceil(guests / 4);

  const totalPkr = Math.round(
    transportCostPkr + accommodationCostPkr + mealsCostPkr + permitsAndJeepPkr
  );
  const perPersonPkr = Math.round(totalPkr / guests);

  return {
    straightLineKm,
    estimatedRoadKm,
    usedLiveGoogleRoute,
    durationHours: Math.round(durationHours * 10) / 10,
    durationLabel: formatDurationHours(durationHours),
    recommendedTransport,
    isInternationalOrigin,
    transportCostPkr: Math.round(transportCostPkr),
    accommodationCostPkr: Math.round(accommodationCostPkr),
    mealsCostPkr: Math.round(mealsCostPkr),
    permitsAndJeepPkr: Math.round(permitsAndJeepPkr),
    totalPkr,
    perPersonPkr,
    days,
    guests,
  };
}
