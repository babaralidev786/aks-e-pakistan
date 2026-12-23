import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Globe2, Layers, LocateFixed, MapPin, Navigation } from 'lucide-react';
import {
  PAKISTAN_CENTER,
  PAKISTAN_PLACES,
  type PakistanPlaceNode,
} from '../data/pakistanGeoData';
import { isInsidePakistanBounds, type LatLngPoint } from '../utils/tripPlanner';

export interface LiveRouteSummary {
  distanceMeters: number | null;
  durationMillis: number | null;
  routeStatus: 'live_road' | 'geodesic_fallback' | 'computing';
  message?: string;
}

interface PakistanLiveMapProps {
  origin: LatLngPoint;
  destination: LatLngPoint;
  destinationLabel: string;
  selectedPlaceId: string | null;
  hasLiveGps: boolean;
  travelMode: 'DRIVING' | 'TRANSIT' | 'WALKING';
  onSelectPlace: (place: PakistanPlaceNode) => void;
  onSelectCoords: (point: LatLngPoint) => void;
  onRouteComputed: (summary: LiveRouteSummary) => void;
  onFocusUserLocation: () => void;
}

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';

type ComputeRoutesPromise = ReturnType<
  typeof google.maps.routes.Route.computeRoutes
>;

function RouteOverlayController({
  origin,
  destination,
  travelMode,
  onRouteComputed,
}: {
  origin: LatLngPoint;
  destination: LatLngPoint;
  travelMode: 'DRIVING' | 'TRANSIT' | 'WALKING';
  onRouteComputed: (summary: LiveRouteSummary) => void;
}) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ key: string; promise: ComputeRoutesPromise } | null>(null);
  const onRouteRef = useRef(onRouteComputed);
  onRouteRef.current = onRouteComputed;

  const originLat = origin.lat;
  const originLng = origin.lng;
  const destLat = destination.lat;
  const destLng = destination.lng;
  const originKey = `${originLat.toFixed(4)},${originLng.toFixed(4)}`;
  const destKey = `${destLat.toFixed(4)},${destLng.toFixed(4)}`;

  const drawFallbackLine = useCallback(
    (msg: string) => {
      if (!map) return;
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      const fallbackLine = new google.maps.Polyline({
        path: [
          { lat: originLat, lng: originLng },
          { lat: destLat, lng: destLng },
        ],
        geodesic: true,
        strokeColor: '#38bdf8',
        strokeOpacity: 0.9,
        strokeWeight: 4,
      });
      fallbackLine.setMap(map);
      polylinesRef.current = [fallbackLine];

      const bounds = new google.maps.LatLngBounds();
      bounds.extend({ lat: originLat, lng: originLng });
      bounds.extend({ lat: destLat, lng: destLng });
      map.fitBounds(bounds, 56);

      onRouteRef.current({
        distanceMeters: null,
        durationMillis: null,
        routeStatus: 'geodesic_fallback',
        message: msg,
      });
    },
    [map, originLat, originLng, destLat, destLng]
  );

  useEffect(() => {
    if (!map) return;
    if (originKey === destKey) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      onRouteRef.current({
        distanceMeters: 0,
        durationMillis: 0,
        routeStatus: 'geodesic_fallback',
        message: 'Origin and destination are the same point.',
      });
      return;
    }

    // If origin is outside South Asia road network, draw a clean geodesic arc instead of wasting Routes quota
    if (!isInsidePakistanBounds({ lat: originLat, lng: originLng })) {
      drawFallbackLine(
        'Live GPS is outside Pakistan — showing international air corridor and Pakistan ground estimate.'
      );
      return;
    }

    if (!routesLib) return;

    const requestKey = `${originKey}->${destKey}:${travelMode}`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    let cancelled = false;
    onRouteRef.current({
      distanceMeters: null,
      durationMillis: null,
      routeStatus: 'computing',
    });

    let activePromise: ComputeRoutesPromise;
    if (inFlightRef.current?.key === requestKey) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];

      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: { lat: originLat, lng: originLng },
        destination: { lat: destLat, lng: destLng },
        travelMode,
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
      };
      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    activePromise
      .then((res: { routes?: google.maps.routes.Route[] }) => {
        const routes = res?.routes;
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) inFlightRef.current = null;
        lastFetchedKeyRef.current = requestKey;

        if (!routes || routes.length === 0) {
          drawFallbackLine(
            'High-mountain or off-road terrain: using mountain jeep & distance model.'
          );
          return;
        }

        const primaryRoute = routes[0];
        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: '#38bdf8',
            strokeOpacity: 0.95,
            strokeWeight: 6,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, 48);
        }

        onRouteRef.current({
          distanceMeters: primaryRoute.distanceMeters ?? null,
          durationMillis: primaryRoute.durationMillis ?? null,
          routeStatus: 'live_road',
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) inFlightRef.current = null;
        lastFetchedKeyRef.current = requestKey;

        const errStr = err instanceof Error ? err.message : String(err);
        if (
          errStr.includes('RESOURCE_EXHAUSTED') ||
          errStr.includes('429') ||
          errStr.includes('QUOTA') ||
          errStr.includes('OVER_QUERY_LIMIT')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }

        drawFallbackLine(
          'Showing direct corridor estimate (road route unavailable for this point).'
        );
      });

    return () => {
      cancelled = true;
    };
  }, [map, routesLib, originKey, destKey, originLat, originLng, destLat, destLng, travelMode, drawFallbackLine]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
}

function MapApiStatusWatcher() {
  const status = useApiLoadingStatus();

  useEffect(() => {
    if (status === APILoadingStatus.AUTH_FAILURE || status === APILoadingStatus.FAILED) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  }, [status]);

  if (status === APILoadingStatus.LOADING) {
    return (
      <div className="pointer-events-none absolute top-3 right-3 z-10 px-3 py-1.5 rounded-lg bg-black/75 text-white text-xs border border-white/15">
        Loading real satellite map...
      </div>
    );
  }
  return null;
}

function PakistanMapInner({
  origin,
  destination,
  destinationLabel,
  selectedPlaceId,
  hasLiveGps,
  travelMode,
  onSelectPlace,
  onSelectCoords,
  onRouteComputed,
  onFocusUserLocation,
}: PakistanLiveMapProps) {
  const map = useMap();
  const [mapTypeId, setMapTypeId] = useState<'hybrid' | 'terrain' | 'roadmap'>('hybrid');
  const [infoAnchor, setInfoAnchor] = useState<google.maps.marker.AdvancedMarkerElement | null>(
    null
  );
  const [infoPlace, setInfoPlace] = useState<PakistanPlaceNode | null>(null);

  const markerRefs = useRef<Record<string, google.maps.marker.AdvancedMarkerElement | null>>({});
  const isCustomPin = !selectedPlaceId;

  const panTo = (lat: number, lng: number, zoom?: number) => {
    if (!map) return;
    map.panTo({ lat, lng });
    if (zoom) map.setZoom(zoom);
  };

  return (
    <div
      data-testid="pakistan-real-map"
      className="relative w-full h-[460px] lg:h-[640px] rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-900"
    >
      <MapApiStatusWatcher />

      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={PAKISTAN_CENTER}
        defaultZoom={5}
        minZoom={2}
        mapTypeId={mapTypeId}
        gestureHandling="greedy"
        streetViewControl={false}
        fullscreenControl={false}
        mapTypeControl={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        onClick={(ev) => {
          const latLng = ev.detail?.latLng;
          if (latLng && typeof latLng.lat === 'number' && typeof latLng.lng === 'number') {
            setInfoPlace(null);
            setInfoAnchor(null);
            onSelectCoords({
              lat: Math.round(latLng.lat * 100000) / 100000,
              lng: Math.round(latLng.lng * 100000) / 100000,
            });
          }
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <RouteOverlayController
          origin={origin}
          destination={destination}
          travelMode={travelMode}
          onRouteComputed={onRouteComputed}
        />

        {/* Curated Pakistan Place Pins */}
        {PAKISTAN_PLACES.map((place) => {
          const isSelected = place.id === selectedPlaceId;
          return (
            <AdvancedMarker
              key={place.id}
              ref={(m) => {
                markerRefs.current[place.id] = m;
              }}
              position={{ lat: place.lat, lng: place.lng }}
              zIndex={isSelected ? 1000 : 100}
              title={`${place.name} (${place.province})`}
              onClick={() => {
                onSelectPlace(place);
                setInfoPlace(place);
                setInfoAnchor(markerRefs.current[place.id] || null);
              }}
            >
              <Pin
                background={isSelected ? '#38bdf8' : '#d9a45b'}
                borderColor={isSelected ? '#0284c7' : '#8a5b16'}
                glyphColor={isSelected ? '#082f49' : '#1c1917'}
                scale={isSelected ? 1.2 : 0.95}
              />
            </AdvancedMarker>
          );
        })}

        {/* Custom Clicked Coordinate Pin (when user taps anywhere outside preset pins) */}
        {isCustomPin && (
          <AdvancedMarker
            position={destination}
            zIndex={1100}
            title={destinationLabel}
          >
            <Pin
              background="#38bdf8"
              borderColor="#0369a1"
              glyphColor="#ffffff"
              scale={1.15}
            />
          </AdvancedMarker>
        )}

        {/* Real-Time User GPS Location / Departure Hub Marker */}
        <AdvancedMarker
          position={origin}
          zIndex={1200}
          title={hasLiveGps ? 'Your Live GPS Location' : 'Selected Departure City'}
        >
          <div className="relative flex items-center justify-center w-8 h-8">
            {hasLiveGps && (
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-emerald-400/50 animate-ping"
              />
            )}
            <div className="relative w-5 h-5 rounded-full bg-emerald-500 border-[3px] border-white shadow-lg flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-white" />
            </div>
          </div>
        </AdvancedMarker>

        {infoPlace && infoAnchor && (
          <InfoWindow
            anchor={infoAnchor}
            onCloseClick={() => {
              setInfoPlace(null);
              setInfoAnchor(null);
            }}
          >
            <div className="p-1 max-w-[220px] text-neutral-900">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                {infoPlace.province}
              </p>
              <p className="font-semibold text-sm leading-snug mt-0.5">{infoPlace.name}</p>
              <p className="text-xs text-neutral-600 mt-1">
                {infoPlace.highway} · {infoPlace.recommendedDays} days ideal
              </p>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {/* Top-Left Map Layer Switcher */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-1 bg-[#0a0a0c]/90 border border-white/15 rounded-xl p-1 max-w-[calc(100%-24px)] overflow-x-auto">
        <span className="px-2 text-[11px] text-neutral-300 hidden sm:inline-flex items-center gap-1">
          <Layers className="w-3.5 h-3.5 text-[#d9a45b]" />
        </span>
        {(
          [
            { id: 'hybrid', label: 'Satellite Earth' },
            { id: 'terrain', label: 'Terrain' },
            { id: 'roadmap', label: 'Road Map' },
          ] as const
        ).map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => setMapTypeId(mode.id)}
            className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${
              mapTypeId === mode.id
                ? 'bg-[#d9a45b] text-[#0a0a0c]'
                : 'text-neutral-200 hover:bg-white/10'
            }`}
          >
            {mode.label}
          </button>
        ))}
      </div>

      {/* Bottom Map Action Bar (positioned cleanly above Google attribution & clear of right-side controls) */}
      <div className="absolute bottom-7 left-3 right-14 sm:right-16 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="hidden md:inline-flex pointer-events-auto bg-[#0a0a0c]/90 border border-white/15 rounded-xl px-3 py-1.5 text-[11px] text-neutral-200 items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span>Click anywhere on the real map for route &amp; kharcha plan</span>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setMapTypeId('hybrid');
              panTo(PAKISTAN_CENTER.lat, PAKISTAN_CENTER.lng, 2);
            }}
            className="min-h-[34px] px-2.5 sm:px-3 py-1 rounded-xl bg-[#0a0a0c]/90 hover:bg-black text-[11px] sm:text-xs font-medium text-white border border-white/15 inline-flex items-center gap-1.5 transition-colors"
          >
            <Globe2 className="w-3.5 h-3.5 text-sky-400" />
            <span>World Earth</span>
          </button>
          <button
            type="button"
            onClick={() => panTo(PAKISTAN_CENTER.lat, PAKISTAN_CENTER.lng, 5)}
            className="min-h-[34px] px-2.5 sm:px-3 py-1 rounded-xl bg-[#0a0a0c]/90 hover:bg-black text-[11px] sm:text-xs font-medium text-white border border-white/15 inline-flex items-center gap-1.5 transition-colors"
          >
            <Navigation className="w-3.5 h-3.5 text-[#d9a45b]" />
            <span>Pakistan</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onFocusUserLocation();
              panTo(origin.lat, origin.lng, 12);
            }}
            className="min-h-[34px] px-2.5 sm:px-3 py-1 rounded-xl bg-emerald-700/95 hover:bg-emerald-600 text-[11px] sm:text-xs font-medium text-white border border-emerald-400/40 inline-flex items-center gap-1.5 transition-colors"
          >
            <LocateFixed className="w-3.5 h-3.5" />
            <span>My Live GPS</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function PakistanLiveMap(props: PakistanLiveMapProps) {
  if (!MAPS_API_KEY) {
    return (
      <div className="w-full h-[460px] lg:h-[640px] rounded-2xl bg-neutral-900 border border-neutral-800 flex flex-col items-center justify-center p-6 text-center text-neutral-300">
        <MapPin className="w-9 h-9 text-[#d9a45b] mb-3" />
        <p className="font-serif text-lg text-white">Google Maps API key not configured</p>
        <p className="text-xs text-neutral-400 mt-1 max-w-md">
          Please enable Google Maps in the AI Studio prompt or set VITE_GOOGLE_MAPS_API_KEY.
        </p>
      </div>
    );
  }

  return (
    <APIProvider apiKey={MAPS_API_KEY} language="en" region="PK" libraries={['marker', 'routes']}>
      <PakistanMapInner {...props} />
    </APIProvider>
  );
}
