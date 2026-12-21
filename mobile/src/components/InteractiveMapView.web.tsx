import React, { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { buildLeafletMapHtml, DEFAULT_MAP_COORDS, type MapCoords } from './mapHtml';

export interface InteractiveMapViewProps {
  value: MapCoords | null;
  focusTarget: { coords: MapCoords; nonce: number; zoom?: number } | null;
  height: number;
  onChange: (coords: MapCoords) => void;
}

export function InteractiveMapView({ value, focusTarget, height, onChange }: InteractiveMapViewProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const initialCenterRef = useRef<MapCoords>(value ?? DEFAULT_MAP_COORDS);
  const initialPinRef = useRef<MapCoords | null>(value);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const html = useMemo(
    () => buildLeafletMapHtml(initialCenterRef.current, initialPinRef.current),
    [],
  );

  useEffect(() => {
    const handleWindowMessage = (event: MessageEvent) => {
      if (iframeRef.current && event.source !== iframeRef.current.contentWindow) return;
      const data = event.data as { type?: string; latitude?: number; longitude?: number } | null;
      if (
        data?.type === 'IDYEE_MAP_PIN' &&
        typeof data.latitude === 'number' &&
        Number.isFinite(data.latitude) &&
        data.latitude >= -90 &&
        data.latitude <= 90 &&
        typeof data.longitude === 'number' &&
        Number.isFinite(data.longitude) &&
        data.longitude >= -180 &&
        data.longitude <= 180
      ) {
        onChangeRef.current({ latitude: data.latitude, longitude: data.longitude });
      }
    };

    window.addEventListener('message', handleWindowMessage);
    return () => window.removeEventListener('message', handleWindowMessage);
  }, []);

  useEffect(() => {
    if (!focusTarget || !iframeRef.current?.contentWindow) return;
    const { latitude, longitude } = focusTarget.coords;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;
    iframeRef.current.contentWindow.postMessage(
      {
        type: 'IDYEE_SET_VIEW',
        latitude,
        longitude,
        zoom: focusTarget.zoom ?? 16,
      },
      '*',
    );
  }, [focusTarget]);

  return (
    <View style={[styles.wrap, { height }]}>
      <iframe
        ref={iframeRef}
        title="IDYEE Map Pin Picker"
        srcDoc={html}
        sandbox="allow-scripts"
        style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#eef1f9',
  },
});
