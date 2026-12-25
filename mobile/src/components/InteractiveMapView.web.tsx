import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { DEFAULT_MAP_COORDS, type MapCoords } from './mapHtml';

export interface InteractiveMapViewProps {
  value: MapCoords | null;
  focusTarget: { coords: MapCoords; nonce: number; zoom?: number } | null;
  height: number;
  onChange: (coords: MapCoords) => void;
}

interface LeafletLatLng {
  lat: number;
  lng: number;
}
interface LeafletMarker {
  setLatLng: (coords: [number, number]) => void;
  getLatLng: () => LeafletLatLng;
  on: (event: string, handler: () => void) => void;
  addTo: (map: LeafletMap) => LeafletMarker;
}
interface LeafletMap {
  setView: (coords: [number, number], zoom: number, opts?: { animate?: boolean }) => LeafletMap;
  getZoom: () => number;
  on: (event: string, handler: (e: { latlng: LeafletLatLng }) => void) => void;
  remove: () => void;
  invalidateSize: () => void;
}
interface LeafletGlobal {
  map: (el: HTMLElement, opts?: { zoomControl?: boolean }) => LeafletMap;
  tileLayer: (
    url: string,
    opts?: { maxZoom?: number; attribution?: string; subdomains?: string },
  ) => { addTo: (map: LeafletMap) => void };
  divIcon: (opts: { className: string; iconSize: [number, number]; iconAnchor: [number, number]; html: string }) => unknown;
  marker: (coords: [number, number], opts?: { draggable?: boolean; icon?: unknown }) => LeafletMarker;
}

declare global {
  interface Window {
    L?: LeafletGlobal;
  }
}

const LEAFLET_CSS_ID = 'idyee-leaflet-css';
const LEAFLET_JS_ID = 'idyee-leaflet-js';
const LEAFLET_CSS_URL = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
const LEAFLET_JS_URL = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';

let leafletPromise: Promise<LeafletGlobal> | null = null;

function loadLeaflet(): Promise<LeafletGlobal> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('DOM unavailable'));
  }
  if (window.L) return Promise.resolve(window.L);
  if (leafletPromise) return leafletPromise;

  if (!document.getElementById(LEAFLET_CSS_ID)) {
    const link = document.createElement('link');
    link.id = LEAFLET_CSS_ID;
    link.rel = 'stylesheet';
    link.href = LEAFLET_CSS_URL;
    link.crossOrigin = '';
    document.head.appendChild(link);
  }

  leafletPromise = new Promise<LeafletGlobal>((resolve, reject) => {
    const existing = document.getElementById(LEAFLET_JS_ID) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => (window.L ? resolve(window.L) : reject(new Error('Leaflet missing'))));
      existing.addEventListener('error', () => reject(new Error('Failed to load Leaflet')));
      return;
    }
    const script = document.createElement('script');
    script.id = LEAFLET_JS_ID;
    script.src = LEAFLET_JS_URL;
    script.crossOrigin = '';
    script.async = true;
    script.onload = () => {
      if (window.L) resolve(window.L);
      else reject(new Error('Leaflet missing'));
    };
    script.onerror = () => {
      leafletPromise = null;
      reject(new Error('Failed to load Leaflet'));
    };
    document.head.appendChild(script);
  });

  return leafletPromise;
}

const PIN_SVG =
  '<svg viewBox="0 0 34 42" width="34" height="42" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(0 6px 10px rgba(36,22,95,0.35));transform:translate(-2px,-4px)">' +
  '<path d="M17 1C8.2 1 1 8.1 1 16.8c0 11.4 16 24.2 16 24.2s16-12.8 16-24.2C33 8.1 25.8 1 17 1z" fill="#0b3d70" stroke="#ffffff" stroke-width="2.5"/>' +
  '<circle cx="17" cy="16.5" r="6" fill="#ffffff"/>' +
  '<circle cx="17" cy="16.5" r="3" fill="#10b981"/>' +
  '</svg>';

export function InteractiveMapView({ value, focusTarget, height, onChange }: InteractiveMapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<LeafletMarker | null>(null);
  const leafletRef = useRef<LeafletGlobal | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const initialCenterRef = useRef<MapCoords>(value ?? DEFAULT_MAP_COORDS);
  const initialPinRef = useRef<MapCoords | null>(value);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;

    loadLeaflet()
      .then((L) => {
        if (cancelled || !containerRef.current) return;
        leafletRef.current = L;

        const center = initialCenterRef.current;
        const startPin = initialPinRef.current;
        const map = L.map(containerRef.current, { zoomControl: true }).setView(
          [center.latitude, center.longitude],
          startPin ? 16 : 13,
        );

        // Mounted directly on page origin so browsers send a valid Referer header to OpenStreetMap tile servers.
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap contributors',
        }).addTo(map);

        const pinIcon = L.divIcon({
          className: 'idyee-pin-wrap',
          iconSize: [34, 42],
          iconAnchor: [17, 40],
          html: PIN_SVG,
        });

        const placeMarker = (lat: number, lng: number) => {
          if (!markerRef.current) {
            const m = L.marker([lat, lng], { draggable: true, icon: pinIcon }).addTo(map);
            m.on('dragend', () => {
              const pos = m.getLatLng();
              onChangeRef.current({
                latitude: Number(pos.lat.toFixed(6)),
                longitude: Number(pos.lng.toFixed(6)),
              });
            });
            markerRef.current = m;
          } else {
            markerRef.current.setLatLng([lat, lng]);
          }
        };

        if (startPin) {
          placeMarker(startPin.latitude, startPin.longitude);
        }

        map.on('click', (e) => {
          placeMarker(e.latlng.lat, e.latlng.lng);
          onChangeRef.current({
            latitude: Number(e.latlng.lat.toFixed(6)),
            longitude: Number(e.latlng.lng.toFixed(6)),
          });
        });

        mapRef.current = map;
        resizeTimer = setTimeout(() => map.invalidateSize(), 120);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });

    return () => {
      cancelled = true;
      if (resizeTimer) clearTimeout(resizeTimer);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!focusTarget || !mapRef.current || !leafletRef.current) return;
    const { latitude, longitude } = focusTarget.coords;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;

    const L = leafletRef.current;
    const map = mapRef.current;
    const pinIcon = L.divIcon({
      className: 'idyee-pin-wrap',
      iconSize: [34, 42],
      iconAnchor: [17, 40],
      html: PIN_SVG,
    });

    if (!markerRef.current) {
      const m = L.marker([latitude, longitude], { draggable: true, icon: pinIcon }).addTo(map);
      m.on('dragend', () => {
        const pos = m.getLatLng();
        onChangeRef.current({
          latitude: Number(pos.lat.toFixed(6)),
          longitude: Number(pos.lng.toFixed(6)),
        });
      });
      markerRef.current = m;
    } else {
      markerRef.current.setLatLng([latitude, longitude]);
    }

    map.setView([latitude, longitude], focusTarget.zoom ?? Math.max(map.getZoom(), 16), { animate: true });
    map.invalidateSize();
  }, [focusTarget]);

  if (loadError) {
    return (
      <View style={[styles.wrap, styles.fallback, { height }]}>
        <Text style={styles.fallbackTitle}>Map tiles couldn't load</Text>
        <Text style={styles.fallbackSub}>Check your internet connection, or use GPS / search coordinates above.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.wrap, { height }]}>
      <div
        ref={containerRef}
        style={{ width: '100%', height: '100%', background: '#eef1f9', zIndex: 0 }}
      />
      <View pointerEvents="none" style={styles.hintPill}>
        <Text style={styles.hintText}>
          {value ? `${value.latitude.toFixed(5)}, ${value.longitude.toFixed(5)}` : 'Tap map to drop your pin'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#eef1f9',
    position: 'relative',
  },
  hintPill: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    backgroundColor: 'rgba(36, 22, 95, 0.88)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    zIndex: 500,
  },
  hintText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '700',
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    gap: 6,
  },
  fallbackTitle: {
    color: colors.navy,
    fontWeight: '700',
    fontSize: 14,
  },
  fallbackSub: {
    color: colors.muted,
    fontSize: 12,
    textAlign: 'center',
  },
});
