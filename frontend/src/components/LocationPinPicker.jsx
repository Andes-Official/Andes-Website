import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { FaCrosshairs, FaSearch, FaMapMarkerAlt, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import {
  PUNE_AREA_COORDS,
  PUNE_PINCODE_REGEX,
  DEFAULT_PUNE_COORDS,
  getActivePuneAreas,
  isCoordsInPune,
  isValidCoordNumber,
  resolveAreaFromCoordsAndText,
} from '../utils/puneServiceability';
import { checkAddressServiceability } from '../services/appConfigService';

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findNearestArea(lat, lng, candidateAreas) {
  const names =
    Array.isArray(candidateAreas) && candidateAreas.length > 0
      ? candidateAreas.filter((n) => Boolean(PUNE_AREA_COORDS[n]))
      : Object.keys(PUNE_AREA_COORDS);
  let best = null;
  for (const name of names) {
    const info = PUNE_AREA_COORDS[name];
    if (!info) continue;
    const dist = haversineKm(lat, lng, info.latitude, info.longitude);
    if (!best || dist < best.dist) {
      best = { name, pincode: info.pincode, dist };
    }
  }
  return best;
}

const PIN_ICON = L.divIcon({
  className: 'andes-pin-marker',
  html: `<div style="width:28px;height:28px;border-radius:9999px 9999px 9999px 0;background:#0A6FD8;border:3px solid #ffffff;box-shadow:0 6px 14px rgba(8,27,51,0.38);transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:9999px;background:#ffffff;transform:rotate(45deg);"></div></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
});

const LocationPinPicker = ({
  latitude = null,
  longitude = null,
  pinConfirmed = false,
  area = 'Kothrud',
  appConfig = null,
  onChange,
  compact = false,
}) => {
  const mapElRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const revSeqRef = useRef(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchNote, setSearchNote] = useState('');
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [pinStatus, setPinStatus] = useState({ ok: true, message: '' });

  const activeAreas = getActivePuneAreas(appConfig);
  const areaRef = useRef(area);
  const activeAreasRef = useRef(activeAreas);
  const appConfigRef = useRef(appConfig);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    areaRef.current = area;
    activeAreasRef.current = activeAreas;
    appConfigRef.current = appConfig;
    onChangeRef.current = onChange;
  });

  const emitCoords = useCallback(async (lat, lng, selectionSource = 'web_map_pin') => {
    const seq = ++revSeqRef.current;
    const roundedLat = Number(lat.toFixed(6));
    const roundedLng = Number(lng.toFixed(6));
    const inPune = isCoordsInPune(lat, lng);
    const nearest = findNearestArea(lat, lng, activeAreasRef.current);

    const immediateArea =
      resolveAreaFromCoordsAndText({
        lat,
        lng,
        activeAreas: activeAreasRef.current,
      }) ||
      nearest?.name ||
      areaRef.current ||
      'Kothrud';
    const immediatePin =
      PUNE_AREA_COORDS[immediateArea]?.pincode || nearest?.pincode || '411038';

    const evaluateStatus = (areaName, pinVal) => {
      if (!inPune) {
        return {
          ok: false,
          message: 'This pin is outside Pune. Move the pin inside a serviceable Pune area (411xxx).',
        };
      }
      const svc = checkAddressServiceability(
        {
          area: areaName,
          pincode: pinVal,
          address: '',
          location: { latitude: lat, longitude: lng },
        },
        appConfigRef.current
      );
      return {
        ok: svc.ok,
        message: svc.ok
          ? `Exact pin set near ${areaName} (${pinVal})`
          : svc.title
          ? `${svc.title}: ${svc.message}`
          : svc.message,
      };
    };

    // Emit coordinates immediately so fast Save clicks never race reverse geocoding
    setPinStatus(evaluateStatus(immediateArea, immediatePin));
    setStatusNote(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
    onChangeRef.current?.({
      latitude: roundedLat,
      longitude: roundedLng,
      area: immediateArea,
      pincode: immediatePin,
      formattedAddress: '',
      pinConfirmed: inPune,
      selectionSource,
    });

    setResolving(true);
    let detectedArea = immediateArea;
    let detectedPin = immediatePin;
    let formattedAddress = '';

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lng)}&addressdetails=1`;
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        const addr = data?.address || {};
        formattedAddress = String(data?.display_name || '').split(',').slice(0, 4).join(',').trim();
        const rawPin = String(addr.postcode || '').replace(/\D/g, '').slice(0, 6);
        if (PUNE_PINCODE_REGEX.test(rawPin)) {
          detectedPin = rawPin;
        }
        const textBlob = [addr.suburb, addr.neighbourhood, addr.city_district, addr.road, formattedAddress]
          .filter(Boolean)
          .join(' ');
        const gpsFirstArea = resolveAreaFromCoordsAndText({
          lat,
          lng,
          text: textBlob,
          pincode: detectedPin,
          activeAreas: activeAreasRef.current,
        });
        if (gpsFirstArea && activeAreasRef.current.includes(gpsFirstArea)) {
          detectedArea = gpsFirstArea;
        }
      }
    } catch {
      // Fallback gracefully to nearest active Pune area
    }

    if (seq !== revSeqRef.current) return;

    const finalArea =
      resolveAreaFromCoordsAndText({
        lat,
        lng,
        text: formattedAddress,
        pincode: detectedPin,
        activeAreas: activeAreasRef.current,
      }) || detectedArea;
    detectedArea = finalArea;

    if (!inPune) {
      setPinStatus({
        ok: false,
        message: 'This pin is outside Pune. Move the pin inside a serviceable Pune area (411xxx).',
      });
    } else {
      const svc = checkAddressServiceability(
        {
          area: detectedArea,
          pincode: detectedPin,
          address: formattedAddress,
          location: { latitude: lat, longitude: lng },
        },
        appConfigRef.current
      );
      setPinStatus({
        ok: svc.ok,
        message: svc.ok
          ? `Exact pin set near ${detectedArea} (${detectedPin})`
          : svc.title
          ? `${svc.title}: ${svc.message}`
          : svc.message,
      });
    }

    setStatusNote(formattedAddress ? formattedAddress : `${lat.toFixed(5)}, ${lng.toFixed(5)}`);
    setResolving(false);

    onChangeRef.current?.({
      latitude: roundedLat,
      longitude: roundedLng,
      area: detectedArea,
      pincode: detectedPin,
      formattedAddress,
      pinConfirmed: inPune,
      selectionSource,
    });
  }, []);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;
    const preset = PUNE_AREA_COORDS[areaRef.current] || DEFAULT_PUNE_COORDS;
    const hasInitCoords = isValidCoordNumber(latitude) && isValidCoordNumber(longitude);
    const initLat = hasInitCoords ? Number(latitude) : preset.latitude;
    const initLng = hasInitCoords ? Number(longitude) : preset.longitude;

    const map = L.map(mapElRef.current, {
      center: [initLat, initLng],
      zoom: pinConfirmed ? 16 : 14,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    const esri = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      { attribution: 'Tiles © Esri', maxZoom: 19 }
    );
    const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
      maxZoom: 19,
    });
    esri.on('tileerror', () => {
      if (!map.hasLayer(osm)) osm.addTo(map);
    });
    esri.addTo(map);

    const marker = L.marker([initLat, initLng], {
      draggable: true,
      icon: PIN_ICON,
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      emitCoords(pos.lat, pos.lng, 'web_map_pin');
    });

    map.on('click', (e) => {
      marker.setLatLng(e.latlng);
      emitCoords(e.latlng.lat, e.latlng.lng, 'web_map_pin');
    });

    mapRef.current = map;
    markerRef.current = marker;

    const t1 = setTimeout(() => map.invalidateSize(), 150);
    const t2 = setTimeout(() => map.invalidateSize(), 350);
    let resizeObs = null;
    if (typeof ResizeObserver !== 'undefined' && mapElRef.current) {
      resizeObs = new ResizeObserver(() => {
        map.invalidateSize();
      });
      resizeObs.observe(mapElRef.current);
    }

    return () => {
      revSeqRef.current += 1;
      clearTimeout(t1);
      clearTimeout(t2);
      if (resizeObs) resizeObs.disconnect();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep pin status accurate on mount or prop updates (e.g. editing an existing pinned address)
  useEffect(() => {
    if (!pinConfirmed || !isValidCoordNumber(latitude) || !isValidCoordNumber(longitude)) return;
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (!isCoordsInPune(lat, lng)) {
      setPinStatus({
        ok: false,
        message: 'This pin is outside Pune. Move the pin inside a serviceable Pune area (411xxx).',
      });
      return;
    }
    const svc = checkAddressServiceability(
      {
        area,
        pincode: PUNE_AREA_COORDS[area]?.pincode || '',
        address: '',
        location: { latitude: lat, longitude: lng },
      },
      appConfig
    );
    setPinStatus({
      ok: svc.ok,
      message: svc.ok
        ? `Exact pin set near ${area || 'Pune'}`
        : svc.title
        ? `${svc.title}: ${svc.message}`
        : svc.message,
    });
  }, [latitude, longitude, pinConfirmed, area, appConfig]);

  // Pan map when parent updates lat/lng (e.g. locality dropdown change)
  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;
    if (!isValidCoordNumber(latitude) || !isValidCoordNumber(longitude)) return;
    const nextLat = Number(latitude);
    const nextLng = Number(longitude);
    const cur = marker.getLatLng();
    if (Math.abs(cur.lat - nextLat) > 0.0001 || Math.abs(cur.lng - nextLng) > 0.0001) {
      marker.setLatLng([nextLat, nextLng]);
      map.setView([nextLat, nextLng], Math.max(map.getZoom(), 15), { animate: true });
    }
  }, [latitude, longitude]);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setPinStatus({ ok: false, message: 'GPS is not supported in this browser. Tap the map to place a pin.' });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        if (mapRef.current && markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
          mapRef.current.setView([lat, lng], 17, { animate: true });
        }
        setLocating(false);
        emitCoords(lat, lng, 'web_gps');
      },
      (err) => {
        setLocating(false);
        const msg =
          err?.code === 1
            ? 'Location permission blocked in browser. Allow location access or tap the map to drop your pin.'
            : err?.code === 3
            ? 'GPS timed out. Tap the map or search your society to place your pin.'
            : 'Could not read GPS. Search your society or tap the map to drop a pin.';
        setPinStatus({ ok: false, message: msg });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSearch = async () => {
    const q = searchQuery.trim();
    if (q.length < 3) return;
    setSearching(true);
    setSearchNote('');
    try {
      const searchText = /\bpune\b/i.test(q) ? q : `${q}, Pune`;
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
        searchText
      )}&viewbox=73.68,18.72,74.05,18.38&bounded=1&limit=5`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : [];
        setSearchResults(list);
        if (list.length === 0) {
          setSearchNote('No matching place found in Pune. Try another landmark, or tap/drag the pin directly on the map.');
        }
      } else {
        setSearchResults([]);
        setSearchNote('No matching place found in Pune. Try another landmark, or tap/drag the pin directly on the map.');
      }
    } catch {
      setSearchResults([]);
      setSearchNote('No matching place found in Pune. Try another landmark, or tap/drag the pin directly on the map.');
    } finally {
      setSearching(false);
    }
  };

  const handlePickResult = (item) => {
    const lat = Number(item.lat);
    const lng = Number(item.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    setSearchResults([]);
    setSearchNote('');
    setSearchQuery(String(item.display_name || '').split(',').slice(0, 3).join(',').trim());
    if (mapRef.current && markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
      mapRef.current.setView([lat, lng], 17, { animate: true });
    }
    emitCoords(lat, lng, 'web_search');
  };

  return (
    <div className="space-y-2.5 w-full">
      <div className="relative z-20 flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1 min-w-0">
          <div className="flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-2.5 py-1.5 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15">
            <FaSearch size={12} className="text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (searchNote) setSearchNote('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSearch();
                }
              }}
              placeholder="Search society, street, landmark in Pune"
              className="w-full text-xs text-[#0F172A] bg-transparent outline-none"
            />
            <button
              type="button"
              onClick={handleSearch}
              disabled={searching}
              className="text-[11px] font-semibold text-brand px-2 py-1 rounded-lg hover:bg-brand-light shrink-0"
            >
              {searching ? '...' : 'Find'}
            </button>
          </div>
          {searchResults.length > 0 && (
            <div className="absolute z-[1200] left-0 right-0 mt-1 bg-white border border-[#E2E8F0] rounded-xl shadow-lg max-h-44 overflow-y-auto divide-y divide-slate-100">
              {searchResults.map((r) => (
                <button
                  key={`${r.place_id}`}
                  type="button"
                  onClick={() => handlePickResult(r)}
                  className="w-full text-left px-3 py-2 text-xs text-[#0F172A] hover:bg-brand-light/50 transition-colors"
                >
                  {r.display_name}
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={handleUseGps}
          disabled={locating}
          className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-brand bg-brand-light px-3 py-2 rounded-xl hover:bg-brand hover:text-white transition-colors disabled:opacity-60 shrink-0"
        >
          <FaCrosshairs size={11} />
          <span>{locating ? 'Locating...' : 'Use my GPS'}</span>
        </button>
      </div>

      {searchNote && (
        <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
          {searchNote}
        </p>
      )}

      <div className="relative isolate z-0 rounded-xl overflow-hidden border border-[#CBD5E1] bg-slate-100">
        <div
          ref={mapElRef}
          className={compact ? 'w-full h-44 sm:h-48' : 'w-full h-52 sm:h-60'}
        />
        {!pinConfirmed && (
          <div className="pointer-events-none absolute top-2 left-2 right-2 z-[500] flex justify-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#081B33]/90 text-white text-[11px] font-semibold shadow">
              <FaMapMarkerAlt size={10} />
              Tap map or drag pin to your exact gate / building
            </span>
          </div>
        )}
      </div>

      <div
        className={`flex items-start gap-2 px-3 py-2 rounded-xl text-xs border ${
          !pinConfirmed
            ? 'bg-amber-50 border-amber-200 text-amber-900'
            : pinStatus.ok
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-red-50 border-red-200 text-red-800'
        }`}
      >
        {pinConfirmed && pinStatus.ok ? (
          <FaCheckCircle size={13} className="mt-0.5 shrink-0 text-emerald-600" />
        ) : (
          <FaExclamationTriangle size={13} className="mt-0.5 shrink-0 text-amber-600" />
        )}
        <div className="min-w-0 flex-1">
          <p className="font-semibold">
            {resolving
              ? 'Detecting exact area...'
              : pinConfirmed
              ? pinStatus.message || `Pin confirmed (${Number(latitude).toFixed(5)}, ${Number(longitude).toFixed(5)})`
              : 'Exact GPS pin required before saving'}
          </p>
          {statusNote && pinConfirmed && (
            <p className="text-[11px] opacity-85 truncate mt-0.5">{statusNote}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default LocationPinPicker;
