export interface MapCoords {
  latitude: number;
  longitude: number;
}

export const DEFAULT_MAP_COORDS: MapCoords = {
  latitude: 19.1663,
  longitude: 72.8526,
};

export const MAP_PIN_SIZE: [number, number] = [36, 48];
export const MAP_PIN_ANCHOR: [number, number] = [18, 46];

/** Shared 3D glossy red pushpin SVG for both Web Leaflet and native WebView maps. */
export const MAP_PIN_SVG =
  '<svg class="idyee-pin" width="36" height="48" viewBox="0 0 36 48" xmlns="http://www.w3.org/2000/svg" style="display:block;filter:drop-shadow(0 3px 4px rgba(15,23,42,0.34))">' +
  '<defs>' +
  '<radialGradient id="idyee-pin-ball" cx="56%" cy="34%" r="64%" fx="64%" fy="28%">' +
  '<stop offset="0%" stop-color="#ff3b30"/>' +
  '<stop offset="48%" stop-color="#e30917"/>' +
  '<stop offset="82%" stop-color="#a8000c"/>' +
  '<stop offset="100%" stop-color="#6e0006"/>' +
  '</radialGradient>' +
  '<linearGradient id="idyee-pin-stem" x1="0%" y1="0%" x2="100%" y2="0%">' +
  '<stop offset="0%" stop-color="#4b5563"/>' +
  '<stop offset="32%" stop-color="#d1d5db"/>' +
  '<stop offset="52%" stop-color="#ffffff"/>' +
  '<stop offset="76%" stop-color="#9ca3af"/>' +
  '<stop offset="100%" stop-color="#374151"/>' +
  '</linearGradient>' +
  '</defs>' +
  '<ellipse cx="18" cy="46" rx="5.5" ry="1.9" fill="rgba(15,23,42,0.22)"/>' +
  '<path d="M16.55 22 L19.45 22 L18.65 42.5 L18 46 L17.35 42.5 Z" fill="url(#idyee-pin-stem)" stroke="#4b5563" stroke-width="0.45" stroke-linejoin="round"/>' +
  '<ellipse cx="18" cy="23.2" rx="2.4" ry="0.9" fill="rgba(60,0,0,0.42)"/>' +
  '<circle cx="18" cy="12.5" r="11" fill="url(#idyee-pin-ball)" stroke="#93000a" stroke-width="0.7"/>' +
  '<ellipse cx="22.1" cy="8.7" rx="3.4" ry="2.2" transform="rotate(34 22.1 8.7)" fill="rgba(255,255,255,0.28)"/>' +
  '<ellipse cx="22.3" cy="8.4" rx="2" ry="1.35" transform="rotate(34 22.3 8.4)" fill="rgba(255,255,255,0.92)"/>' +
  '<circle cx="24.5" cy="12.4" r="0.75" fill="rgba(255,255,255,0.58)"/>' +
  '</svg>';

function sanitizeCoord(value: number, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function buildLeafletMapHtml(initialCenter: MapCoords, initialPin: MapCoords | null): string {
  const centerLat = sanitizeCoord(initialCenter.latitude, -85, 85, DEFAULT_MAP_COORDS.latitude);
  const centerLng = sanitizeCoord(initialCenter.longitude, -180, 180, DEFAULT_MAP_COORDS.longitude);
  const hasPin = Boolean(initialPin);
  const pinLat = hasPin
    ? sanitizeCoord(initialPin!.latitude, -85, 85, centerLat)
    : centerLat;
  const pinLng = hasPin
    ? sanitizeCoord(initialPin!.longitude, -180, 180, centerLng)
    : centerLng;
  const zoom = hasPin ? 16 : 13;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="" />
<style>
  html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #eef1f9; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
  .idyee-pin-wrap { background: transparent; border: 0; }
  .idyee-pin {
    width: ${MAP_PIN_SIZE[0]}px; height: ${MAP_PIN_SIZE[1]}px; position: relative;
  }
  .leaflet-control-attribution { font-size: 9px !important; background: rgba(255,255,255,0.78) !important; }
  .hint {
    position: absolute; top: 10px; left: 50%; transform: translateX(-50%);
    z-index: 600; background: rgba(36, 22, 95, 0.88); color: #fff;
    padding: 5px 12px; border-radius: 999px; font-size: 11px; font-weight: 600;
    pointer-events: none; white-space: nowrap;
  }
  .offline {
    display: none; position: absolute; inset: 0; z-index: 700;
    background: #f2f6fb; color: #0a2540; padding: 20px; text-align: center;
    align-items: center; justify-content: center; flex-direction: column; gap: 8px; font-size: 13px;
  }
</style>
</head>
<body>
<div id="map"></div>
<div class="hint" id="hint">${hasPin ? 'Drag pin or tap map to move' : 'Tap map to drop your pin'}</div>
<div class="offline" id="offline">
  <strong>Map tiles couldn't load</strong>
  <span>Check your internet connection, or use GPS / search coordinates above.</span>
</div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>
<script>
  (function () {
    if (typeof L === 'undefined') {
      document.getElementById('offline').style.display = 'flex';
      return;
    }

    function sendPin(lat, lng) {
      var msg = JSON.stringify({
        type: 'IDYEE_MAP_PIN',
        latitude: Number(lat.toFixed(6)),
        longitude: Number(lng.toFixed(6))
      });
      if (window.ReactNativeWebView && typeof window.ReactNativeWebView.postMessage === 'function') {
        window.ReactNativeWebView.postMessage(msg);
      }
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'IDYEE_MAP_PIN', latitude: Number(lat.toFixed(6)), longitude: Number(lng.toFixed(6)) }, '*');
      }
    }

    var map = L.map('map', { zoomControl: true }).setView([${centerLat}, ${centerLng}], ${zoom});
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    var pinIcon = L.divIcon({
      className: 'idyee-pin-wrap',
      iconSize: [${MAP_PIN_SIZE[0]}, ${MAP_PIN_SIZE[1]}],
      iconAnchor: [${MAP_PIN_ANCHOR[0]}, ${MAP_PIN_ANCHOR[1]}],
      html: ${JSON.stringify(MAP_PIN_SVG)}
    });

    var marker = null;
    function setPin(lat, lng, pan, zoomLevel) {
      if (!marker) {
        marker = L.marker([lat, lng], { draggable: true, icon: pinIcon }).addTo(map);
        marker.on('dragend', function () {
          var pos = marker.getLatLng();
          document.getElementById('hint').textContent = pos.lat.toFixed(5) + ', ' + pos.lng.toFixed(5);
          sendPin(pos.lat, pos.lng);
        });
      } else {
        marker.setLatLng([lat, lng]);
      }
      if (pan) {
        map.setView([lat, lng], zoomLevel || Math.max(map.getZoom(), 16), { animate: true });
      }
      document.getElementById('hint').textContent = lat.toFixed(5) + ', ' + lng.toFixed(5);
    }

    ${hasPin ? `setPin(${pinLat}, ${pinLng}, false, ${zoom});` : ''}

    map.on('click', function (e) {
      setPin(e.latlng.lat, e.latlng.lng, false);
      sendPin(e.latlng.lat, e.latlng.lng);
    });

    function handleIncoming(raw) {
      try {
        var data = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!data || data.type !== 'IDYEE_SET_VIEW') return;
        var lat = Number(data.latitude);
        var lng = Number(data.longitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
        setPin(lat, lng, true, Number(data.zoom) || 16);
      } catch (err) {}
    }

    window.addEventListener('message', function (event) { handleIncoming(event.data); });
    document.addEventListener('message', function (event) { handleIncoming(event.data); });
    window.__IDYEE_SET_VIEW = function (lat, lng, zoomLevel) {
      setPin(lat, lng, true, zoomLevel || 16);
    };
  })();
</script>
</body>
</html>`;
}
