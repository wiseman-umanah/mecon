import React from 'react';
import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { C } from '../constants/colors';
import type { Mechanic } from '../constants/data';

type MarkerData = {
  lat: number;
  lng: number;
  color: string;
  label: string;
  id: string;
};

type Props = {
  style?: object;
  userLat?: number;
  userLng?: number;
  mechanics?: Mechanic[];
  onMechanicPress?: (id: string) => void;
  routeToMech?: { lat: number; lng: number };
  dark?: boolean;
};

// Lagos / Ikeja area
const DEFAULT_LAT = 6.5954;
const DEFAULT_LNG = 3.3398;

function buildMapHTML(params: {
  lat: number;
  lng: number;
  markers: MarkerData[];
  primaryColor: string;
  dark: boolean;
  routeTo?: { lat: number; lng: number };
}): string {
  const { lat, lng, markers, primaryColor, dark, routeTo } = params;

  const markersJS = markers
    .map(m => `
      L.marker([${m.lat}, ${m.lng}], {
        icon: L.divIcon({
          className: '',
          html: '<div style="width:34px;height:34px;border-radius:10px;background:${m.color};border:3px solid #fff;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 8px rgba(0,0,0,0.3);cursor:pointer;" onclick="window.ReactNativeWebView&&window.ReactNativeWebView.postMessage(JSON.stringify({type:\'mechanic\',id:\'${m.id}\'}))"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5l-5 5a1.5 1.5 0 0 0 2.1 2.1l5-5a4 4 0 0 0 5-5.4l-2.3 2.3-2.1-.5-.5-2.1 2.3-2.3z"/></svg></div>',
          iconSize: [34, 34],
          iconAnchor: [17, 17],
        })
      }).addTo(map);
    `).join('\n');

  const routeJS = routeTo ? `
    if (typeof L.Routing !== 'undefined') {
      // route line
      L.polyline([[${lat}, ${lng}], [${routeTo.lat}, ${routeTo.lng}]], {
        color: '${primaryColor}',
        weight: 4,
        opacity: 0.7,
        dashArray: '8, 12',
      }).addTo(map);
    }
  ` : '';

  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  html,body,#map { width:100%; height:100%; background:${dark ? '#132028' : '#e3ecf3'}; }
  .leaflet-control-attribution { display:none; }
  .leaflet-control-zoom { display:none; }
  .user-dot {
    width:18px; height:18px; border-radius:50%;
    background:${primaryColor}; border:3px solid #fff;
    box-shadow:0 2px 6px rgba(0,0,0,0.25);
    position:relative;
  }
  .user-dot::after {
    content:''; position:absolute; inset:-4px; border-radius:50%;
    border:2px solid ${primaryColor}; opacity:0.5;
    animation:pulse 2s ease-out infinite;
  }
  @keyframes pulse { 0%{transform:scale(1);opacity:0.7} 100%{transform:scale(3);opacity:0} }
</style>
</head>
<body>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
  var map = L.map('map', {
    center: [${lat}, ${lng}],
    zoom: 15,
    zoomControl: false,
    attributionControl: false,
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    ${dark ? "filter: 'invert(90%) hue-rotate(180deg) brightness(90%)'," : ''}
  }).addTo(map);

  // User location
  L.marker([${lat}, ${lng}], {
    icon: L.divIcon({
      className: '',
      html: '<div class="user-dot"></div>',
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    })
  }).addTo(map);

  ${markersJS}
  ${routeJS}
</script>
</body>
</html>`;
}

export function MapWebView({ style, userLat, userLng, mechanics = [], onMechanicPress, routeToMech, dark = false }: Props) {
  const lat = userLat ?? DEFAULT_LAT;
  const lng = userLng ?? DEFAULT_LNG;

  const markers: MarkerData[] = mechanics.map(m => ({
    lat: m.lat,
    lng: m.lng,
    color: m.color,
    label: m.name[0],
    id: m.id,
  }));

  const html = buildMapHTML({ lat, lng, markers, primaryColor: C.primary, dark, routeTo: routeToMech });

  const handleMessage = (event: { nativeEvent: { data: string } }) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'mechanic' && onMechanicPress) {
        onMechanicPress(msg.id);
      }
    } catch (_) {}
  };

  return (
    <WebView
      style={[StyleSheet.absoluteFill, style]}
      source={{ html }}
      onMessage={handleMessage}
      javaScriptEnabled
      domStorageEnabled
      originWhitelist={['*']}
      scrollEnabled={false}
    />
  );
}
