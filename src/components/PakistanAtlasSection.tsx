import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  LocateFixed,
  MapPin,
  Mountain,
  Navigation,
  Route,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import {
  DEPARTURE_HUBS,
  PAKISTAN_PLACES,
  type PakistanPlaceNode,
} from '../data/pakistanGeoData';
import type { LocalTour } from '../data/toursAndBlog';
import type { VerifiedPhoto } from '../data/verifiedPhotos';
import { formatPkr } from '../utils/archiveUtils';
import {
  calculateTripEstimate,
  detectProvinceFromCoords,
  findNearestPakistanPlace,
  isInsidePakistanBounds,
  matchPhotosForPlace,
  type LatLngPoint,
  type StayTier,
  type TransportChoice,
} from '../utils/tripPlanner';
import { PakistanLiveMap, type LiveRouteSummary } from './PakistanLiveMap';

interface PakistanAtlasSectionProps {
  photos: VerifiedPhoto[];
  tours: LocalTour[];
  onOpenPhoto: (photo: VerifiedPhoto) => void;
  onBookTourForLocation: (tourId: string, notes: string) => void;
}

type GpsPermissionState = 'prompt' | 'granted' | 'denied' | 'unsupported';

export function PakistanAtlasSection({
  photos,
  tours,
  onOpenPhoto,
  onBookTourForLocation,
}: PakistanAtlasSectionProps) {
  // Real-Time GPS & Permission State
  const [permissionState, setPermissionState] = useState<GpsPermissionState>(() =>
    typeof navigator !== 'undefined' && 'geolocation' in navigator ? 'prompt' : 'unsupported'
  );
  const [trackingActive, setTrackingActive] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string>(
    'Requesting live location permission to track your real-time route...'
  );
  const [gpsAccuracyM, setGpsAccuracyM] = useState<number | null>(null);
  const [liveGpsPoint, setLiveGpsPoint] = useState<LatLngPoint | null>(null);
  const [selectedHubId, setSelectedHubId] = useState<string>(DEPARTURE_HUBS[0].id);
  const [useHubEvenWithGps, setUseHubEvenWithGps] = useState(false);
  const watchIdRef = useRef<number | null>(null);

  // Selected Destination State (preset node or arbitrary clicked coordinate)
  const [selectedPlace, setSelectedPlace] = useState<PakistanPlaceNode>(PAKISTAN_PLACES[0]);
  const [customCoords, setCustomCoords] = useState<LatLngPoint | null>(null);

  // Live Google Route Summary
  const [routeSummary, setRouteSummary] = useState<LiveRouteSummary>({
    distanceMeters: null,
    durationMillis: null,
    routeStatus: 'computing',
  });
  const [travelMode, setTravelMode] = useState<'DRIVING' | 'TRANSIT' | 'WALKING'>('DRIVING');

  // Interactive Trip & Kharcha Calculator Controls
  const [tripDays, setTripDays] = useState<number>(PAKISTAN_PLACES[0].recommendedDays);
  const [guests, setGuests] = useState<number>(2);
  const [stayTier, setStayTier] = useState<StayTier>('standard');
  const [transportChoice, setTransportChoice] = useState<TransportChoice>('auto');

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setTrackingActive(false);
  }, []);

  const startLiveTracking = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setPermissionState('unsupported');
      setGpsStatus('Geolocation is not supported in this browser. Pick a Pakistan departure hub.');
      return;
    }

    stopTracking();
    setTrackingActive(true);
    setUseHubEvenWithGps(false);
    setGpsStatus('Waiting for live location permission & real-time GPS signal...');

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const nextPoint: LatLngPoint = {
          lat: Math.round(pos.coords.latitude * 100000) / 100000,
          lng: Math.round(pos.coords.longitude * 100000) / 100000,
        };
        setPermissionState('granted');
        setLiveGpsPoint(nextPoint);
        setGpsAccuracyM(Math.round(pos.coords.accuracy));
        const inPk = isInsidePakistanBounds(nextPoint);
        setGpsStatus(
          inPk
            ? `Live GPS tracking active in Pakistan (${nextPoint.lat.toFixed(4)}, ${nextPoint.lng.toFixed(4)})`
            : `Live GPS tracking active (${nextPoint.lat.toFixed(4)}, ${nextPoint.lng.toFixed(4)}) · International departure`
        );
      },
      (err) => {
        setTrackingActive(false);
        if (err.code === err.PERMISSION_DENIED) {
          setPermissionState('denied');
          setGpsStatus('Location permission denied. Allow location access or select a Pakistan hub.');
        } else {
          setGpsStatus('GPS signal unavailable right now. Using selected Pakistan departure hub.');
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 15000,
      }
    );

    watchIdRef.current = watchId;
  }, [stopTracking]);

  // Ask browser for live location permission and start real-time tracking automatically on open
  useEffect(() => {
    let active = true;
    let permStatus: PermissionStatus | null = null;

    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setPermissionState('unsupported');
      setGpsStatus('Geolocation is unavailable in this browser. Pick a Pakistan departure hub.');
      return;
    }

    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((status) => {
          if (!active) return;
          permStatus = status;
          setPermissionState(status.state as GpsPermissionState);

          if (status.state === 'denied') {
            setGpsStatus('Location permission blocked in browser settings. Enable access or pick a Pakistan hub.');
          } else {
            // Triggers native permission prompt when 'prompt', or locks GPS directly when 'granted'
            startLiveTracking();
          }

          status.onchange = () => {
            if (!active) return;
            setPermissionState(status.state as GpsPermissionState);
            if (status.state === 'granted') {
              startLiveTracking();
            } else if (status.state === 'denied') {
              stopTracking();
              setGpsStatus('Location permission denied. Allow location access or select a Pakistan hub.');
            }
          };
        })
        .catch(() => {
          if (active) startLiveTracking();
        });
    } else {
      startLiveTracking();
    }

    return () => {
      active = false;
      if (permStatus) permStatus.onchange = null;
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [startLiveTracking, stopTracking]);

  const selectedHub = useMemo(
    () => DEPARTURE_HUBS.find((h) => h.id === selectedHubId) || DEPARTURE_HUBS[0],
    [selectedHubId]
  );

  const hasLiveGps = Boolean(liveGpsPoint && !useHubEvenWithGps);
  const effectiveOrigin: LatLngPoint = useMemo(
    () =>
      hasLiveGps && liveGpsPoint
        ? liveGpsPoint
        : { lat: selectedHub.lat, lng: selectedHub.lng },
    [hasLiveGps, liveGpsPoint, selectedHub]
  );

  const effectiveDestination: LatLngPoint = useMemo(
    () =>
      customCoords
        ? customCoords
        : { lat: selectedPlace.lat, lng: selectedPlace.lng },
    [customCoords, selectedPlace]
  );

  const nearestMatch = useMemo(
    () => findNearestPakistanPlace(effectiveDestination, PAKISTAN_PLACES),
    [effectiveDestination]
  );

  const activePlaceNode = customCoords ? nearestMatch.place : selectedPlace;
  const activeProvince = customCoords
    ? detectProvinceFromCoords(customCoords.lat, customCoords.lng)
    : selectedPlace.province;

  const destinationTitle = customCoords
    ? `Pinned Point near ${nearestMatch.place.name}`
    : selectedPlace.name;

  const costBreakdown = useMemo(
    () =>
      calculateTripEstimate({
        origin: effectiveOrigin,
        destination: effectiveDestination,
        nearestPlace: activePlaceNode,
        liveRouteMeters: routeSummary.distanceMeters,
        liveDurationMillis: routeSummary.durationMillis,
        guests,
        days: tripDays,
        stayTier,
        transportChoice,
      }),
    [
      effectiveOrigin,
      effectiveDestination,
      activePlaceNode,
      routeSummary.distanceMeters,
      routeSummary.durationMillis,
      guests,
      tripDays,
      stayTier,
      transportChoice,
    ]
  );

  const nearbyPhotos = useMemo(
    () => matchPhotosForPlace(activePlaceNode, photos, 4),
    [activePlaceNode, photos]
  );

  const linkedTour = useMemo(
    () => tours.find((t) => t.id === activePlaceNode.linkedTourId) || tours[0],
    [activePlaceNode, tours]
  );

  const handleSelectPlaceNode = (place: PakistanPlaceNode) => {
    setSelectedPlace(place);
    setCustomCoords(null);
    setTripDays(place.recommendedDays);
  };

  const handleSelectCustomCoords = (coords: LatLngPoint) => {
    setCustomCoords(coords);
    const nearest = findNearestPakistanPlace(coords, PAKISTAN_PLACES);
    setSelectedPlace(nearest.place);
    setTripDays(nearest.place.recommendedDays);
  };

  const handleBookClick = () => {
    const originDesc = hasLiveGps
      ? `Live GPS (${effectiveOrigin.lat.toFixed(4)}, ${effectiveOrigin.lng.toFixed(4)})`
      : selectedHub.label;
    const bookingNotes = `Map Explorer Plan: ${originDesc} -> ${destinationTitle} (${effectiveDestination.lat.toFixed(4)}, ${effectiveDestination.lng.toFixed(4)}) | ~${costBreakdown.estimatedRoadKm} km | ${tripDays} days · ${guests} travelers · ${stayTier} stay | Est. Budget: ${formatPkr(costBreakdown.totalPkr)}`;
    onBookTourForLocation(linkedTour.id, bookingNotes);
  };

  return (
    <section
      aria-label="Real Satellite Earth & Pakistan Live Location Trip Explorer"
      className="pt-8 pb-10 space-y-5"
    >
      {/* Editorial Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#b57c2e] dark:text-[#d9a45b]">
            Real Satellite Globe · Live GPS Tracking · Route &amp; Kharcha Planner
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-neutral-900 dark:text-white mt-1">
            Live Pakistan Map &amp; Real-Time Route Planner
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1.5 max-w-2xl">
            Explore the real satellite Earth and Pakistan map, grant live GPS tracking permission to follow your real-time location, and click any place to calculate distance, travel time, PKR expenses, and book guided tours.
          </p>
        </div>
      </div>

      {/* Explicit Live Location Permission Prompt (when awaiting browser consent or denied) */}
      {(permissionState === 'prompt' || permissionState === 'denied') && !hasLiveGps && (
        <div
          role="region"
          aria-label="Live Location Permission"
          className="rounded-2xl border border-[#d9a45b]/50 bg-[#d9a45b]/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#b57c2e] dark:text-[#d9a45b] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm">
              <p className="font-semibold text-neutral-900 dark:text-white">
                {permissionState === 'denied'
                  ? 'Live Location Permission Needed'
                  : 'Allow Live Location Access to Track Your Real-Time Route'}
              </p>
              <p className="text-neutral-600 dark:text-neutral-300 mt-0.5">
                {permissionState === 'denied'
                  ? 'Please enable location access in your browser site settings, then click Retry Permission below to show your live GPS on the map.'
                  : 'Approve the browser location prompt so the map tracks your real-time GPS movement and computes exact travel time and expenses from where you are.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={startLiveTracking}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#d9a45b] hover:bg-[#e3b36e] text-[#0a0a0c] text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            <LocateFixed className="w-4 h-4" />
            <span>
              {permissionState === 'denied' ? 'Retry Location Permission' : 'Allow Live Tracking'}
            </span>
          </button>
        </div>
      )}

      {/* Live GPS Tracker & Origin Hub Bar */}
      <div className="rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <button
            type="button"
            onClick={() => (trackingActive ? stopTracking() : startLiveTracking())}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
              trackingActive
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-[#d9a45b] text-[#0a0a0c] hover:bg-[#e3b36e]'
            }`}
          >
            <LocateFixed className="w-4 h-4" />
            <span>{trackingActive ? 'Live Tracking On (Pause)' : 'Track My Live Location'}</span>
          </button>

          <div className="text-xs text-neutral-600 dark:text-neutral-300 space-y-0.5">
            <p className="font-medium text-neutral-900 dark:text-white flex items-center gap-2">
              {hasLiveGps && trackingActive && (
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              )}
              <span>{gpsStatus}</span>
            </p>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 tabular-nums">
              Origin: {effectiveOrigin.lat.toFixed(4)}° N, {effectiveOrigin.lng.toFixed(4)}° E
              {gpsAccuracyM !== null && hasLiveGps ? ` · Accuracy ±${gpsAccuracyM} m` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="departure-hub-select"
            className="text-xs font-medium text-neutral-500 dark:text-neutral-400"
          >
            Pakistan Hub:
          </label>
          <select
            id="departure-hub-select"
            value={selectedHubId}
            onChange={(e) => {
              setSelectedHubId(e.target.value);
              setUseHubEvenWithGps(true);
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium bg-neutral-100 dark:bg-[#0d0d11] border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white"
          >
            {DEPARTURE_HUBS.map((hub) => (
              <option key={hub.id} value={hub.id}>
                {hub.label} ({hub.lat.toFixed(2)}, {hub.lng.toFixed(2)})
              </option>
            ))}
          </select>

          {liveGpsPoint && useHubEvenWithGps && (
            <button
              type="button"
              onClick={() => setUseHubEvenWithGps(false)}
              className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10"
            >
              Switch Back to Live GPS
            </button>
          )}
        </div>
      </div>

      {/* Quick Destination Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {PAKISTAN_PLACES.map((place) => {
          const isSelected = !customCoords && selectedPlace.id === place.id;
          return (
            <button
              key={place.id}
              type="button"
              onClick={() => handleSelectPlaceNode(place)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                isSelected
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 border-neutral-900 dark:border-white'
                  : 'bg-white dark:bg-[#141418] text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800 hover:border-[#d9a45b]'
              }`}
            >
              {place.name.split(',')[0]} · {place.province}
            </button>
          );
        })}
      </div>

      {/* Main Spatial Workspace: Real Google Satellite/Terrain Map + Full Safar & Kharcha Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Real Google Satellite Globe & Pakistan Live Map */}
        <div className="xl:col-span-7">
          <PakistanLiveMap
            origin={effectiveOrigin}
            destination={effectiveDestination}
            destinationLabel={destinationTitle}
            selectedPlaceId={customCoords ? null : selectedPlace.id}
            hasLiveGps={hasLiveGps}
            travelMode={travelMode}
            onSelectPlace={handleSelectPlaceNode}
            onSelectCoords={handleSelectCustomCoords}
            onRouteComputed={setRouteSummary}
            onFocusUserLocation={startLiveTracking}
          />
        </div>

        {/* Right Side: Complete Safar, Route, Cost (Kharcha) & Booking Breakdown */}
        <aside
          data-testid="trip-planner-panel"
          className="xl:col-span-5 rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-5"
        >
          {/* Destination Identity */}
          <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#b57c2e] dark:text-[#d9a45b]">
                {activeProvince} · {activePlaceNode.elevationM.toLocaleString()} m Elevation
              </span>
              <span className="text-[11px] tabular-nums text-neutral-500 dark:text-neutral-400">
                {effectiveDestination.lat.toFixed(4)}° N, {effectiveDestination.lng.toFixed(4)}° E
              </span>
            </div>
            <h2 className="font-serif text-2xl font-semibold text-neutral-900 dark:text-white mt-1">
              {destinationTitle}
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1.5 leading-relaxed">
              {customCoords
                ? `Clicked coordinate is ${nearestMatch.distanceKm} km from ${nearestMatch.place.name}. ${nearestMatch.place.summary}`
                : activePlaceNode.summary}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500 dark:text-neutral-400">
              <span className="inline-flex items-center gap-1">
                <Route className="w-3.5 h-3.5 text-[#d9a45b]" />
                {activePlaceNode.highway}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#d9a45b]" />
                {activePlaceNode.bestSeason}
              </span>
            </div>
          </div>

          {/* Live Safar Distance & Duration Metrics */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-neutral-50 dark:bg-[#0e0e12] border border-neutral-200 dark:border-neutral-800 p-3">
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Route Distance</p>
              <p className="text-base sm:text-lg font-semibold text-neutral-950 dark:text-white tabular-nums mt-0.5">
                {costBreakdown.estimatedRoadKm.toLocaleString()} km
              </p>
              <p className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                {costBreakdown.usedLiveGoogleRoute ? 'Live Road Route' : `${costBreakdown.straightLineKm} km air`}
              </p>
            </div>

            <div className="rounded-xl bg-neutral-50 dark:bg-[#0e0e12] border border-neutral-200 dark:border-neutral-800 p-3">
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Travel Time</p>
              <p className="text-base sm:text-lg font-semibold text-neutral-950 dark:text-white tabular-nums mt-0.5">
                {costBreakdown.durationLabel}
              </p>
              <p className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-0.5 truncate">
                {routeSummary.routeStatus === 'computing'
                  ? 'Calculating...'
                  : costBreakdown.recommendedTransport.includes('Flight')
                    ? 'By Air (one-way)'
                    : costBreakdown.recommendedTransport.includes('Coach')
                      ? 'By Coach'
                      : 'By Road (one-way)'}
              </p>
            </div>

            <div className="rounded-xl bg-neutral-50 dark:bg-[#0e0e12] border border-neutral-200 dark:border-neutral-800 p-3">
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Per Person</p>
              <p className="text-base sm:text-lg font-semibold text-[#b57c2e] dark:text-[#d9a45b] tabular-nums mt-0.5">
                {formatPkr(costBreakdown.perPersonPkr)}
              </p>
              <p className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                {tripDays} days · {guests} {guests === 1 ? 'guest' : 'guests'}
              </p>
            </div>
          </div>

          {routeSummary.message && (
            <p className="text-[11px] text-sky-700 dark:text-sky-300 bg-sky-500/10 border border-sky-500/20 rounded-lg px-3 py-2">
              {routeSummary.message}
            </p>
          )}

          {/* Custom Trip Parameters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label
                htmlFor="atlas-days"
                className="block text-[11px] font-medium text-neutral-500 dark:text-neutral-400 mb-1"
              >
                Days
              </label>
              <select
                id="atlas-days"
                value={tripDays}
                onChange={(e) => setTripDays(Number(e.target.value))}
                className="w-full min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs bg-neutral-50 dark:bg-[#0e0e12] border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 14].map((d) => (
                  <option key={d} value={d}>
                    {d} {d === 1 ? 'day' : 'days'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="atlas-guests"
                className="block text-[11px] font-medium text-neutral-500 dark:text-neutral-400 mb-1"
              >
                Travelers
              </label>
              <select
                id="atlas-guests"
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="w-full min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs bg-neutral-50 dark:bg-[#0e0e12] border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white"
              >
                {[1, 2, 3, 4, 5, 6, 8, 10].map((g) => (
                  <option key={g} value={g}>
                    {g} {g === 1 ? 'person' : 'people'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="atlas-stay"
                className="block text-[11px] font-medium text-neutral-500 dark:text-neutral-400 mb-1"
              >
                Hotel Tier
              </label>
              <select
                id="atlas-stay"
                value={stayTier}
                onChange={(e) => setStayTier(e.target.value as StayTier)}
                className="w-full min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs bg-neutral-50 dark:bg-[#0e0e12] border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white"
              >
                <option value="budget">Budget</option>
                <option value="standard">Standard</option>
                <option value="boutique">Boutique</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="atlas-transport"
                className="block text-[11px] font-medium text-neutral-500 dark:text-neutral-400 mb-1"
              >
                Transport
              </label>
              <select
                id="atlas-transport"
                value={transportChoice}
                onChange={(e) => {
                  const val = e.target.value as TransportChoice;
                  setTransportChoice(val);
                  if (val === 'coach') setTravelMode('TRANSIT');
                  else setTravelMode('DRIVING');
                }}
                className="w-full min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs bg-neutral-50 dark:bg-[#0e0e12] border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white"
              >
                <option value="auto">Smart Auto</option>
                <option value="car">Car / 4x4</option>
                <option value="coach">Coach / Bus</option>
                <option value="flight">Flight</option>
              </select>
            </div>
          </div>

          {/* Complete Kharcha (PKR Expense Breakdown) */}
          <div className="rounded-xl bg-neutral-50 dark:bg-[#0e0e12] border border-neutral-200 dark:border-neutral-800 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-neutral-700 dark:text-neutral-200 inline-flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-[#d9a45b]" />
                Estimated Trip Expenses (Kharcha)
              </span>
              <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                {costBreakdown.recommendedTransport}
              </span>
            </div>

            <dl className="space-y-1.5 text-xs pt-1 border-t border-neutral-200 dark:border-neutral-800">
              <div className="flex justify-between gap-4">
                <dt className="text-neutral-600 dark:text-neutral-400">
                  Transport (Round-trip fuel / tickets)
                </dt>
                <dd className="font-medium text-neutral-900 dark:text-neutral-100 tabular-nums">
                  {formatPkr(costBreakdown.transportCostPkr)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-neutral-600 dark:text-neutral-400">
                  Hotels &amp; Stays ({Math.max(1, tripDays - 1)} nights)
                </dt>
                <dd className="font-medium text-neutral-900 dark:text-neutral-100 tabular-nums">
                  {formatPkr(costBreakdown.accommodationCostPkr)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-neutral-600 dark:text-neutral-400">
                  Meals, Chai &amp; Local Dining
                </dt>
                <dd className="font-medium text-neutral-900 dark:text-neutral-100 tabular-nums">
                  {formatPkr(costBreakdown.mealsCostPkr)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-neutral-600 dark:text-neutral-400">
                  Local 4x4 Jeep, Permits &amp; Site Entry
                </dt>
                <dd className="font-medium text-neutral-900 dark:text-neutral-100 tabular-nums">
                  {formatPkr(costBreakdown.permitsAndJeepPkr)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 pt-2 border-t border-neutral-200 dark:border-neutral-800 text-sm font-semibold">
                <dt className="text-neutral-900 dark:text-white">Total Estimated Trip Cost</dt>
                <dd
                  data-testid="trip-total-pkr"
                  className="text-[#b57c2e] dark:text-[#d9a45b] tabular-nums"
                >
                  {formatPkr(costBreakdown.totalPkr)}
                </dd>
              </div>
            </dl>
          </div>

          {/* Highlights */}
          <div className="text-xs text-neutral-600 dark:text-neutral-400">
            <span className="font-medium text-neutral-900 dark:text-white">Must-See Stops: </span>
            {activePlaceNode.highlights.join(' · ')}
          </div>

          {/* Verified Local Photos Preview */}
          {nearbyPhotos.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-neutral-700 dark:text-neutral-300 inline-flex items-center gap-1.5">
                  <Mountain className="w-3.5 h-3.5 text-[#d9a45b]" />
                  Verified Photos Nearby
                </span>
                <span className="text-[11px] text-neutral-500">Tap to open high-res</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {nearbyPhotos.map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => onOpenPhoto(photo)}
                    title={photo.title}
                    className="aspect-[4/3] rounded-lg overflow-hidden border border-neutral-200 dark:border-neutral-800 hover:border-[#d9a45b] transition-colors"
                  >
                    <img
                      src={photo.thumbUrl}
                      alt={photo.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Direct Guided Tour Booking Action */}
          <div className="rounded-xl border border-[#d9a45b]/40 bg-[#d9a45b]/10 p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9a6318] dark:text-[#d9a45b] inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Recommended Guided Tour
                </p>
                <p className="font-serif text-base font-semibold text-neutral-900 dark:text-white mt-0.5">
                  {linkedTour.title}
                </p>
                <p className="text-xs text-neutral-600 dark:text-neutral-300 mt-0.5">
                  {linkedTour.duration} · {linkedTour.bestMonths} · From {formatPkr(linkedTour.pricePkr)}/guest
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleBookClick}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#d9a45b] hover:bg-[#e3b36e] text-[#0a0a0c] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Navigation className="w-4 h-4" />
              <span>Book Tour &amp; Lock This Trip Plan</span>
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
