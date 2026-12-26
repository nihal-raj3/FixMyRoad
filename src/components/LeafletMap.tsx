import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { getStatusHex } from '../lib/format';
import type { Complaint } from '../types';

const DEFAULT_CENTER: [number, number] = [12.9716, 77.5946];
const DEFAULT_ZOOM = 12;

function createPinIcon(color = '#1D4ED8'): L.DivIcon {
  const svg = `
    <svg width="30" height="40" viewBox="0 0 30 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M15 0C6.716 0 0 6.716 0 15C0 25.5 15 40 15 40C15 40 30 25.5 30 15C30 6.716 23.284 0 15 0Z" fill="${color}"/>
      <path d="M15 1C7.268 1 1 7.268 1 15C1 24.4 13.7 37.5 15 38.8C16.3 37.5 29 24.4 29 15C29 7.268 22.732 1 15 1Z" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="1.5"/>
      <circle cx="15" cy="14.5" r="5.5" fill="#FFFFFF"/>
    </svg>
  `;
  return L.divIcon({
    html: svg,
    className: 'fmr-custom-marker',
    iconSize: [30, 40],
    iconAnchor: [15, 40],
    popupAnchor: [0, -36],
  });
}

function escapeText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

interface SingleMapProps {
  mode: 'single';
  lat: number;
  lng: number;
  label?: string;
  heightClass?: string;
  ariaLabel?: string;
}

interface PickerMapProps {
  mode: 'picker';
  lat: number | null;
  lng: number | null;
  onSelect: (lat: number, lng: number) => void;
  heightClass?: string;
  ariaLabel?: string;
}

interface OverviewMapProps {
  mode: 'overview';
  complaints: Complaint[];
  onTrackComplaint?: (id: string) => void;
  heightClass?: string;
  ariaLabel?: string;
}

type LeafletMapProps = SingleMapProps | PickerMapProps | OverviewMapProps;

export function LeafletMap(props: LeafletMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const singleMarkerRef = useRef<L.Marker | null>(null);

  const heightClass = props.heightClass || 'h-[360px]';

  // Initialize Leaflet map instance once
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const initialCenter: [number, number] =
      props.mode === 'single'
        ? [props.lat, props.lng]
        : props.mode === 'picker' && props.lat !== null && props.lng !== null
          ? [props.lat, props.lng]
          : DEFAULT_CENTER;
    const initialZoom = props.mode === 'single' ? 15 : DEFAULT_ZOOM;

    const map = L.map(el, {
      scrollWheelZoom: false,
    }).setView(initialCenter, initialZoom);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = layerGroup;

    // Ensure proper tile sizing after layout paint
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 120);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      singleMarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Single location mode updates
  useEffect(() => {
    if (props.mode !== 'single') return;
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    map.setView([props.lat, props.lng], 15);
    const marker = L.marker([props.lat, props.lng], {
      icon: createPinIcon('#1D4ED8'),
    }).addTo(layer);

    if (props.label) {
      marker
        .bindPopup(
          `<div style="font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;color:#0F2744;">${escapeText(props.label)}</div>`
        )
        .openPopup();
    }
    window.setTimeout(() => map.invalidateSize(), 80);
  }, [props.mode === 'single' ? props.lat : null, props.mode === 'single' ? props.lng : null, props.mode === 'single' ? props.label : null, props.mode]);

  // Picker mode click listener & marker sync
  useEffect(() => {
    if (props.mode !== 'picker') return;
    const map = mapRef.current;
    if (!map) return;

    const handleClick = (e: L.LeafletMouseEvent) => {
      props.onSelect(e.latlng.lat, e.latlng.lng);
    };

    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [props.mode, props.mode === 'picker' ? props.onSelect : null]);

  useEffect(() => {
    if (props.mode !== 'picker') return;
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    if (props.lat !== null && props.lng !== null) {
      if (singleMarkerRef.current) {
        singleMarkerRef.current.setLatLng([props.lat, props.lng]);
      } else {
        singleMarkerRef.current = L.marker([props.lat, props.lng], {
          icon: createPinIcon('#1D4ED8'),
        }).addTo(layer);
      }
      map.panTo([props.lat, props.lng]);
    } else if (singleMarkerRef.current) {
      layer.removeLayer(singleMarkerRef.current);
      singleMarkerRef.current = null;
    }
  }, [props.mode, props.mode === 'picker' ? props.lat : null, props.mode === 'picker' ? props.lng : null]);

  // Overview mode markers sync
  useEffect(() => {
    if (props.mode !== 'overview') return;
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const bounds: [number, number][] = [];

    props.complaints.forEach((c) => {
      if (typeof c.lat !== 'number' || typeof c.lng !== 'number') return;
      const color = getStatusHex(c.status);
      const marker = L.circleMarker([c.lat, c.lng], {
        radius: 9,
        fillColor: color,
        color: '#FFFFFF',
        weight: 2.5,
        opacity: 1,
        fillOpacity: 0.92,
      });

      const wrapper = document.createElement('div');
      wrapper.style.minWidth = '200px';
      wrapper.style.fontFamily = "'DM Sans', sans-serif";

      const header = document.createElement('div');
      header.innerHTML = `<strong style="color:#0F2744;font-variant-numeric:tabular-nums;">${escapeText(c.id)}</strong> · <span style="font-weight:600;color:${color};">${escapeText(c.status)}</span>`;

      const road = document.createElement('div');
      road.style.cssText = 'margin-top:4px;font-weight:600;color:#0F172A;font-size:13px;';
      road.textContent = c.roadName;

      const meta = document.createElement('div');
      meta.style.cssText = 'font-size:12px;color:#475569;margin-top:2px;';
      meta.textContent = `${c.category} · Severity: ${c.severity}`;

      wrapper.appendChild(header);
      wrapper.appendChild(road);
      wrapper.appendChild(meta);

      if (props.onTrackComplaint) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = 'Track Report →';
        btn.style.cssText =
          'margin-top:8px;padding:0;border:none;background:transparent;color:#1D4ED8;font-weight:600;font-size:12px;cursor:pointer;';
        btn.onclick = () => props.onTrackComplaint?.(c.id);
        wrapper.appendChild(btn);
      }

      marker.bindPopup(wrapper);
      marker.addTo(layer);
      bounds.push([c.lat, c.lng]);
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
    }
    window.setTimeout(() => map.invalidateSize(), 100);
  }, [props.mode, props.mode === 'overview' ? props.complaints : null, props.mode === 'overview' ? props.onTrackComplaint : null]);

  return (
    <div
      ref={containerRef}
      aria-label={props.ariaLabel || 'Interactive road map'}
      className={`w-full overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-[#E2E8F0] ${heightClass}`}
    />
  );
}
