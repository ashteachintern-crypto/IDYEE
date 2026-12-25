export interface MapCoords {
  latitude: number;
  longitude: number;
}

export const DEFAULT_MAP_COORDS: MapCoords = {
  latitude: 19.1663,
  longitude: 72.8526,
};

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
    width: 34px; height: 42px; position: relative;
    filter: drop-shadow(0 6px 10px rgba(36, 22, 95, 0.35));
    transform: translate(-2px, -4px);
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
      iconSize: [34, 42],
      iconAnchor: [17, 40],
      html: '<svg class="idyee-pin" viewBox="0 0 34 42" xmlns="http://www.w3.org/2000/svg">' +
            '<path d="M17 1C8.2 1 1 8.1 1 16.8c0 11.4 16 24.2 16 24.2s16-12.8 16-24.2C33 8.1 25.8 1 17 1z" fill="#0b3d70" stroke="#ffffff" stroke-width="2.5"/>' +
            '<circle cx="17" cy="16.5" r="6" fill="#ffffff"/>' +
            '<circle cx="17" cy="16.5" r="3" fill="#10b981"/>' +
            '</svg>'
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
