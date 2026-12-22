import React, { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent, type WebViewProps } from 'react-native-webview';
import { buildLeafletMapHtml, DEFAULT_MAP_COORDS, type MapCoords } from './mapHtml';

type WebViewInstance = { injectJavaScript: (script: string) => void };
const NativeWebView = WebView as unknown as React.ComponentType<
  WebViewProps & { ref?: React.Ref<WebViewInstance> }
>;

export interface InteractiveMapViewProps {
  value: MapCoords | null;
  focusTarget: { coords: MapCoords; nonce: number; zoom?: number } | null;
  height: number;
  onChange: (coords: MapCoords) => void;
}

export function InteractiveMapView({ value, focusTarget, height, onChange }: InteractiveMapViewProps) {
  const webViewRef = useRef<WebViewInstance | null>(null);
  const initialCenterRef = useRef<MapCoords>(value ?? DEFAULT_MAP_COORDS);
  const initialPinRef = useRef<MapCoords | null>(value);

  const html = useMemo(
    () => buildLeafletMapHtml(initialCenterRef.current, initialPinRef.current),
    [],
  );

  useEffect(() => {
    if (!focusTarget || !webViewRef.current) return;
    const { latitude, longitude } = focusTarget.coords;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;
    const zoom = focusTarget.zoom ?? 16;
    webViewRef.current.injectJavaScript(
      `window.__IDYEE_SET_VIEW && window.__IDYEE_SET_VIEW(${latitude}, ${longitude}, ${zoom}); true;`,
    );
  }, [focusTarget]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data) as {
        type?: string;
        latitude?: number;
        longitude?: number;
      };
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
        onChange({ latitude: data.latitude, longitude: data.longitude });
      }
    } catch {
      // ignore malformed messages
    }
  };

  return (
    <View style={[styles.wrap, { height }]}>
      <NativeWebView
        ref={webViewRef}
        originWhitelist={['*']}
        source={{ html, baseUrl: 'https://idyee.vercel.app' }}
        onMessage={handleMessage}
        javaScriptEnabled
        domStorageEnabled
        nestedScrollEnabled
        style={styles.webview}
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
  webview: {
    flex: 1,
    backgroundColor: '#eef1f9',
  },
});
