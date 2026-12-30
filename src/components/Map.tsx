// src/components/Map.tsx
import React, { useEffect, useState } from 'react';
import { Eye, Globe2, MapPin, Navigation, ExternalLink } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import {mapPin} from './mapPin';
import {Link} from 'react-router-dom';

const MAP_MODES = [
  { key: 'standard', label: 'Standard', icon: <Globe2 size={16} /> },
  { key: 'streetview', label: 'Street View', icon: <Eye size={16} /> },
  { key: 'traffic', label: 'Traffic', icon: <Navigation size={16} /> },
];

const LOCATION_COORDINATES: Record<string, { lat: number; lng: number }> = {
  'India': { lat: 27.1751, lng: 78.0421 }, // Taj Mahal, Agra
  'Agra': { lat: 27.1751, lng: 78.0421 },
  'Delhi': { lat: 28.6129, lng: 77.2295 },
  'Mumbai': { lat: 18.9220, lng: 72.8347 },
  'Bangalore': { lat: 12.9716, lng: 77.5946 },
  'Chennai': { lat: 13.0827, lng: 80.2707 },
  'Kolkata': { lat: 22.5726, lng: 88.3639 },
  'Lucknow': { lat: 26.8467, lng: 80.9462 },
  'Varanasi': { lat: 25.3176, lng: 82.9739 },
  'Kerala': { lat: 9.9312, lng: 76.2673 },
  'Jaipur': { lat: 26.9124, lng: 75.7873 },
};

const Map: React.FC<{ location?: string }> = ({ location = 'India' }) => {
  const [mode, setMode] = useState<'standard' | 'streetview' | 'traffic'>('standard');
  const [showLocation, setShowLocation] = useState(false);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);

  const [gpsStatus,setGpsStatus]=useState('')
  const locData = LOCATION_COORDINATES[location] || LOCATION_COORDINATES['India'];
  const coords = showLocation && userCoords ? userCoords : locData;

  const overview=location==='India'&&!showLocation&&mode==='standard'
  const title=showLocation&&userCoords?'My location':location==='India'&&!overview?'Agra':location
  useEffect(()=>{
    if(!showLocation){setUserCoords(null);return}
    let active=true
    const fail=()=>{
      if(!active)return
      setGpsStatus('Location unavailable. Check GPS and browser permissions.')
      setShowLocation(false)
    }
    if(!navigator.geolocation){fail();return}
    setGpsStatus('Finding your location…')
    navigator.geolocation.getCurrentPosition(({coords})=>{
      if(!active)return
      setUserCoords({lat:coords.latitude,lng:coords.longitude})
      setGpsStatus('')
    },fail,{timeout:12000})
    return ()=>{active=false}
  },[showLocation])

  // Tile layer source by mode
  let tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
  let attribution = '&copy; OpenStreetMap contributors';

  if (mode === 'streetview') {
    // High-Resolution Satellite & Street View
    tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    attribution = 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community';
  } else if (mode === 'traffic') {
    // Navigation & Traffic Route Tiles
    tileUrl = 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png';
    attribution = 'Map data: &copy; OpenStreetMap contributors, SRTM | Map style: &copy; OpenTopoMap';
  }

  const openGoogleStreetView = () => {
    const url = `https://www.google.com/maps/@${coords.lat},${coords.lng},3a,75y,210h,90t/data=!3m6!1e1`;
    window.open(url, '_blank','noopener,noreferrer');
  };

  return (
    <div className="w-full rounded-2xl overflow-hidden shadow-xl border border-slate-700 bg-slate-950 relative font-sans">
      {/* Control Buttons Bar */}
      <div className="absolute top-3 left-3 right-3 z-[500] flex flex-wrap gap-2">
        {MAP_MODES.map((m) => (
          <button
            key={m.key}
            onClick={() => {
              setMode(m.key as any);
              setGpsStatus('');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md transition-all ${
              mode === m.key
                ? 'bg-emerald-600 text-white shadow-emerald-500/20'
                : 'bg-slate-900/90 text-slate-200 hover:bg-slate-800 border border-slate-700 backdrop-blur-md'
            }`}
            title={m.label}
          >
            {m.icon} {m.label}
          </button>
        ))}

        <button
          onClick={() => {setGpsStatus('');setShowLocation(l=>!l)}}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md transition-all ${
            showLocation
              ? 'bg-blue-600 text-white shadow-blue-500/20'
              : 'bg-slate-900/90 text-slate-200 hover:bg-slate-800 border border-slate-700 backdrop-blur-md'
          }`}
          title="Show My Location"
        >
          <MapPin size={16} /> My Location
        </button>

        {mode==='traffic'&&<a target="_blank" rel="noreferrer"
          className="px-3 py-1.5 text-xs font-bold text-white rounded-xl bg-emerald-700"
          href={'https://www.google.com/maps/@?api=1&map_action=map&center='+coords.lat+','+coords.lng+'&zoom=13&layer=traffic'}>Open live traffic ↗</a>}
        {mode === 'streetview' && (
          <button
            onClick={openGoogleStreetView}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-rose-600 to-amber-600 text-white flex items-center gap-1.5 shadow-md hover:brightness-110 transition-all border border-amber-500/30"
          >
            <ExternalLink size={14} /> Open 360° Street View
          </button>
        )}
      </div>

      {/* Interactive Map View */}
      <div className="w-full h-[460px] relative z-0">
        <MapContainer
          key={`${overview}-${coords.lat}-${coords.lng}-${mode}`}
          center={overview?[22.5,79]:[coords.lat,coords.lng]}
          zoom={overview?4:mode === 'streetview' ? 16 : 13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url={tileUrl}
            attribution={attribution}
            maxZoom={19}
          />
          {(overview?Object.entries(LOCATION_COORDINATES).slice(1):[[title,coords] as const]).map(([name,point])=>
            <Marker key={name} alt={name} icon={mapPin} position={point}>
              <Popup>
                <strong>{name}</strong>
                <div>{point.lat.toFixed(4)}, {point.lng.toFixed(4)}</div>
                {name!=='My location'&&<Link to={'/planner?to='+encodeURIComponent(name)}>Plan a trip to {name}</Link>}
              </Popup>
            </Marker>)}
        </MapContainer>
      </div>

      {gpsStatus&&<p role="status" className="text-xs text-white p-3">{gpsStatus}</p>}
      <div className="p-3.5 bg-slate-900 border-t border-slate-800 flex flex-wrap gap-2 items-center justify-between text-xs font-medium text-slate-300">
        <div className="flex items-center gap-2">
          <MapPin size={16} className="text-rose-500" />
          <span className="font-semibold text-slate-100">{title}</span>
          <span className="text-[10px] text-slate-400 bg-slate-800 px-2.5 py-0.5 rounded-full border border-slate-700">
            {mode === 'streetview' ? 'Satellite preview' : mode === 'traffic' ? 'Terrain preview' : 'Standard Map'}
          </span>
        </div>

        {showLocation && userCoords && (
          <span className="text-blue-400 font-mono text-[11px]">
            GPS: {userCoords.lat.toFixed(4)}, {userCoords.lng.toFixed(4)}
          </span>
        )}
      </div>
    </div>
  );
};

export default Map;
