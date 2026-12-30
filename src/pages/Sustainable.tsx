import {SaveItem} from '../components/TravelActions'
import {
  AlertCircle,
  ArrowRight,
  Bike,
  Bus,
  Car,
  Leaf,
  Loader2,
  Map,
  MapPin,
  Plane,
  Sparkles,
  Train,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useEcoRewards } from '../context/EcoRewardsContext';
import type { LocationSuggestion } from '../services/locationApi';
import { formatLocationLabel } from '../services/locationApi';
import { 
  calculateDistance, 
  calculateEmissions, 
  estimateDuration, 
  getCityByName, INDIAN_CITIES, SPEED_FACTORS, resolveCityCoordinates
} from '../types/greenRoute';

interface RouteOption {
  mode: string;
  duration: string;
  durationHours: number;
  distance: number;
  cost: number;
  co2: number;
  ecoRating: number;
  ecoReward: number;
  isGreenest?: boolean;
  isFastest?: boolean;
  isCheapest?: boolean;
}

interface RouteResponse {
  from: { name: string; coordinates: { lat: number; lon: number } };
  to: { name: string; coordinates: { lat: number; lon: number } };
  distance: number;
  routes: RouteOption[];
}

const formatNumber = (value: number): string => {
  if (!Number.isFinite(value)) return '0';
  return Math.abs(value) < 10 ? (Math.round(value * 10) / 10).toString() : Math.round(value).toString();
};

const formatCurrency = (value: number): string => {
  const formatter = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  });
  return formatter.format(Math.round(value));
};

// Get summary from routes
const getRouteSummary = (routes: RouteOption[]) => {
  if (!routes || routes.length === 0) return null;
  
  const greenest = routes.find(r => r.isGreenest) || routes[0];
  const baseline = routes.find(r => r.mode.toLowerCase().includes('car')) || routes[routes.length - 1];
  
  return {
    distanceKm: routes[0]?.distance || 0,
    bestMode: greenest,
    emissions: {
      baseline: baseline?.co2 || 0,
      best: greenest?.co2 || 0,
      savings: (baseline?.co2 || 0) - (greenest?.co2 || 0),
      savingsPercentage: baseline?.co2 ? Math.round(((baseline.co2 - greenest.co2) / baseline.co2) * 100) : 0
    }
  };
};

// Only suggest places for which this estimator has coordinates.
function suggestionsFor(input:string):LocationSuggestion[]{
  const query=input.trim().toLowerCase()
  if(!query)return []
  const exact=getCityByName(query)
  return INDIAN_CITIES.filter(city=>city===exact||[city.name,city.state].join(', ').toLowerCase().includes(query))
    .sort((a,b)=>Number(b===exact)-Number(a===exact)).slice(0,8)
    .map(({name,state})=>({id:name,name,state,type:'city',value:name+', '+state}))
}

const Sustainable: React.FC = () => {
  const { points, tier } = useEcoRewards();
  const [sort,setSort]=useState('recommended')
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [loading, setLoading] = useState(false);
  const [routeData, setRouteData] = useState<RouteResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fromSuggestions=suggestionsFor(from)
  const toSuggestions=suggestionsFor(to)
  const [activeField, setActiveField] = useState<'from' | 'to' | null>(null);
  useEffect(()=>{setRouteData(null);setError(null)},[from,to])
  const plannerRef = useRef<HTMLDivElement>(null);

  const handleSwap = () => {
    const temp = from;
    closeSuggestions();
    setFrom(to);
    setTo(temp);
  };

  const closeSuggestions = () => {
    setActiveField(null);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (plannerRef.current && !plannerRef.current.contains(event.target as Node)) {
        closeSuggestions();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectSuggestion = (field: 'from' | 'to', suggestion: LocationSuggestion) => {
    if (field === 'from') {
      setFrom(suggestion.value);
    } else {
      setTo(suggestion.value);
    }
    setActiveField(null);
    setError(null);
  };

  const handlePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    const origin = from.trim();
    const destination = to.trim();

    if (!origin || !destination) {
      setError('Please enter both origin and destination');
      return;
    }

    if (origin.toLowerCase() === destination.toLowerCase()) {
      setError('Origin and destination cannot be the same');
      return;
    }

    setLoading(true);
    setError(null);
    setRouteData(null);
    closeSuggestions();

    try {
      const fromCoords = resolveCityCoordinates(origin);
      const toCoords = resolveCityCoordinates(destination);

      if(fromCoords.lat===toCoords.lat&&fromCoords.lng===toCoords.lng){
        setError('Choose two different cities.')
        return
      }

      // Estimated distance with road/rail highway curvature factor (1.18x)
      const straightLineKm = calculateDistance(fromCoords, toCoords);
      const roadDistanceKm = Math.max(25, Math.round(straightLineKm * 1.18));

      // Calculate real durations
      const trainDuration = estimateDuration(roadDistanceKm, 'train');
      const busDuration = estimateDuration(roadDistanceKm, 'bus');
      const carDuration = estimateDuration(roadDistanceKm, 'car');
      const flightDuration = estimateDuration(roadDistanceKm, 'flight');

      // Calculate emissions
      const trainCo2 = calculateEmissions(roadDistanceKm, 'train');
      const busCo2 = calculateEmissions(roadDistanceKm, 'bus');
      const carCo2 = calculateEmissions(roadDistanceKm, 'car');
      const flightCo2 = calculateEmissions(roadDistanceKm, 'flight');

      // Calculate estimated costs (in INR)
      const trainCost = Math.round(roadDistanceKm * 1.4 + 120);
      const busCost = Math.round(roadDistanceKm * 1.8 + 80);
      const carCost = Math.round(roadDistanceKm * 8.5);
      const flightCost = Math.round(roadDistanceKm * 5.0 + 2200);

      const routes: RouteOption[] = [
        {
          mode: 'Train',
          duration: trainDuration,
          durationHours: roadDistanceKm / SPEED_FACTORS.train,
          distance: roadDistanceKm,
          cost: trainCost,
          co2: trainCo2,
          ecoRating: 9.5,
          ecoReward: 75,
          isGreenest: true,
          isCheapest: trainCost <= busCost,
        },
        {
          mode: 'Bus',
          duration: busDuration,
          durationHours: roadDistanceKm / SPEED_FACTORS.bus,
          distance: roadDistanceKm,
          cost: busCost,
          co2: busCo2,
          ecoRating: 8.0,
          ecoReward: 50,
          isCheapest: busCost < trainCost,
        },
        {
          mode: 'Car (Personal / Cab)',
          duration: carDuration,
          durationHours: roadDistanceKm / SPEED_FACTORS.car,
          distance: roadDistanceKm,
          cost: carCost,
          co2: carCo2,
          ecoRating: 4.5,
          ecoReward: 10,
        },
      ];

      // Add flight option for long distances (>= 350 km)
      if (roadDistanceKm >= 350) {
        routes.push({
          mode: 'Flight (Domestic)',
          duration: flightDuration,
          durationHours: roadDistanceKm / SPEED_FACTORS.flight,
          distance: roadDistanceKm,
          cost: flightCost,
          co2: flightCo2,
          ecoRating: 2.5,
          ecoReward: 0,
        });
      }

      const fastest=routes.reduce((a,b)=>a.durationHours<=b.durationHours?a:b)
      fastest.isFastest=true
      const calculatedData: RouteResponse = {
        from: { name: origin, coordinates: { lat: fromCoords.lat, lon: fromCoords.lng } },
        to: { name: destination, coordinates: { lat: toCoords.lat, lon: toCoords.lng } },
        distance: roadDistanceKm,
        routes,
      };

      setRouteData(calculatedData);
    } catch (err) {
      console.error('Error planning route:', err);
      setError(err instanceof Error?err.message:'Select an origin and destination from the suggestions.');
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (mode: string) => {
    const m = mode.toLowerCase();
    if (m.includes('flight') || m.includes('air')) return <Plane size={24} />;
    if (m.includes('train') || m.includes('rail')) return <Train size={24} />;
    if (m.includes('bus')) return <Bus size={24} />;
    if (m.includes('bike')) return <Bike size={24} />;
    return <Car size={24} />;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      {/* Back to TravelHub Link */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link 
          to="/travelhub" 
          className="inline-flex items-center gap-2 text-teal-600 hover:text-teal-700 font-medium transition-colors group"
        >
          <ArrowRight className="w-4 h-4 rotate-180 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Travel Hub</span>
        </Link>
        <Link 
          to="/travelhub#packages" 
          className="text-sm text-stone-500 hover:text-teal-600 transition-colors"
        >
          Browse trips & packages in TravelHub →
        </Link>
      </div>

      <div className="flex items-center gap-3 mb-8">
        <div className="bg-teal-100 p-3 rounded-full text-teal-700">
          <Leaf size={32} />
        </div>
        <div>
          <h1 className="text-3xl font-serif font-bold text-stone-800">Green Route Planner</h1>
          <p className="text-stone-500">Calculate your footprint, earn rewards, and travel sustainably.</p>
        </div>
      </div>

      {/* Premium Route Planner Banner */}
      <Link 
        to="/green-route-planner"
        className="block mb-8 p-6 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 rounded-2xl shadow-lg hover:shadow-xl transition-all group"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
              <Map className="w-7 h-7 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-4 h-4 text-yellow-300" />
                <span className="text-sm font-medium text-emerald-100">NEW PREMIUM FEATURE</span>
              </div>
              <h3 className="text-xl font-bold text-white">Interactive Green Route Planner</h3>
              <p className="text-emerald-100 text-sm">
                Live map • Real-time CO₂ tracking • Compare all transport modes
              </p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2 px-5 py-3 bg-white/20 rounded-xl group-hover:bg-white/30 transition-colors">
            <span className="font-semibold text-white">Try Now</span>
            <ArrowRight className="w-5 h-5 text-white group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </Link>

      {/* Eco Rewards & Level Progress Hub Card */}
      <Link 
        to="/rewards"
        className="block mb-8 p-5 bg-gradient-to-r from-emerald-900 via-teal-900 to-emerald-950 rounded-2xl border border-emerald-500/30 text-white shadow-md hover:shadow-lg transition group"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center text-2xl shrink-0">
              🌱
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-white">Eco Rewards Store & Rank Progress</h3>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                  {points} pts • {tier} Tier
                </span>
              </div>
              <p className="text-xs text-emerald-100/80 mt-0.5">
                Earn points on green travel choices and redeem 5-10% booking discounts & free guide tours!
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition shrink-0 group-hover:translate-x-0.5 shadow-xs">
            <span>Open Rewards Store</span>
            <ArrowRight size={14} />
          </div>
        </div>
      </Link>

      {/* Search Form */}
      <div ref={plannerRef} className="bg-white p-6 rounded-xl shadow-sm border border-stone-200 mb-10">
        <form onSubmit={handlePlan} className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full relative">
            <label htmlFor="origin-input" className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">Origin</label>
            <input 
              id="origin-input"
              type="text" 
              value={from}
              onKeyDown={e=>{if(e.key==='Escape')closeSuggestions()}}
              onChange={e=>{setActiveField('from');setFrom(e.target.value)}}
              onFocus={() => {
                setActiveField('from');
              }}
              placeholder="e.g., New Delhi"
              className="w-full px-4 py-3 rounded-lg border border-stone-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition"
            />
            {activeField === 'from' && from.trim() && !getCityByName(from) && (
              <div className="relative md:absolute z-30 mt-2 w-full rounded-lg border border-stone-200 bg-white shadow-lg max-h-72 overflow-y-auto">
                {fromSuggestions.length === 0 && from.trim().length > 2 && (
                  <div className="px-4 py-3 text-sm text-stone-500">No matches found</div>
                )}
                {fromSuggestions.map((suggestion) => (
                  <button
                    key={suggestion.id}
                    type="button"
                    className="w-full text-left px-4 py-3 text-sm hover:bg-teal-50 flex items-start gap-3"
                    onClick={(event) => {
                      event.preventDefault();
                      handleSelectSuggestion('from', suggestion);
                    }}
                  >
                    <span className="mt-0.5 text-teal-600">
                      <MapPin size={16} />
                    </span>
                    <span className="flex-1">
                      <span className="block font-medium text-stone-800">{formatLocationLabel(suggestion)}</span>
                      <span className="block text-xs uppercase tracking-wide text-stone-400">{suggestion.type}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={handleSwap}
              className="bg-stone-100 hover:bg-teal-100 text-stone-600 hover:text-teal-700 p-3 rounded-full transition border border-stone-200 hover:border-teal-300"
              title="Swap origin and destination"
            >
              <Car size={20} />
            </button>
          </div>
          <div className="flex-1 w-full relative">
            <label htmlFor="destination-input" className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">Destination</label>
            <input 
              id="destination-input"
              type="text" 
              value={to}
              onKeyDown={e=>{if(e.key==='Escape')closeSuggestions()}}
              onChange={e=>{setActiveField('to');setTo(e.target.value)}}
              onFocus={() => {
                setActiveField('to');
              }}
              placeholder="e.g., Jaipur"
              className="w-full px-4 py-3 rounded-lg border border-stone-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition"
            />
            {activeField === 'to' && to.trim() && !getCityByName(to) && (
              <div className="relative md:absolute z-30 mt-2 w-full rounded-lg border border-stone-200 bg-white shadow-lg max-h-72 overflow-y-auto">
                {toSuggestions.length === 0 && to.trim().length > 2 && (
                  <div className="px-4 py-3 text-sm text-stone-500">No matches found</div>
                )}
                {toSuggestions.map((suggestion) => (
                  <button
                    key={suggestion.id}
                    type="button"
                    className="w-full text-left px-4 py-3 text-sm hover:bg-teal-50 flex items-start gap-3"
                    onClick={(event) => {
                      event.preventDefault();
                      handleSelectSuggestion('to', suggestion);
                    }}
                  >
                    <span className="mt-0.5 text-teal-600">
                      <MapPin size={16} />
                    </span>
                    <span className="flex-1">
                      <span className="block font-medium text-stone-800">{formatLocationLabel(suggestion)}</span>
                      <span className="block text-xs uppercase tracking-wide text-stone-400">{suggestion.type}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button 
            type="submit"
            disabled={loading}
            className="bg-teal-700 hover:bg-teal-800 disabled:bg-stone-400 text-white px-8 py-3 rounded-lg font-semibold transition shadow-md w-full md:w-auto flex items-center justify-center gap-2 h-[50px]"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : 'Calculate Impact'}
          </button>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="text-red-600 mt-0.5 flex-shrink-0" size={20} />
          <div>
            <h3 className="font-semibold text-red-800">Error</h3>
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Results Header */}
      {routeData && routeData.routes && routeData.routes.length > 0 && (
        <div className="mb-6 space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-stone-800 mb-2">
              Routes from {routeData.from.name} to {routeData.to.name}
            </h2>
            <p className="text-stone-600 flex flex-wrap items-center gap-2 text-sm md:text-base">
              <span className="flex items-center gap-1"><MapPin size={16} /> {formatNumber(routeData.distance)} km</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">Estimates per traveler. Time excludes transfers and airport check-in. Check schedules and fares with the operator.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select className="rounded-xl border bg-white p-2 text-sm" aria-label="Compare transport options" value={sort} onChange={e=>setSort(e.target.value)}>
              <option value="recommended">Recommended</option>
              <option value="cost">Lowest fare</option>
              <option value="durationHours">Fastest</option>
              <option value="co2">Lowest emissions</option>
            </select>
            <SaveItem item={{kind:'Route',title:routeData.from.name+' → '+routeData.to.name,city:routeData.to.name,
              body:'Estimated options\n'+routeData.routes.map(opt=>opt.mode+' · '+opt.duration+' · ₹'+formatCurrency(opt.cost)+' · '+formatNumber(opt.co2)+' kg CO₂').join('\n'),path:'/sustainable'}}/>
          </div>
          {(() => {
            const summary = getRouteSummary(routeData.routes);
            if (!summary) return null;
            return (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-teal-50 border border-teal-100 rounded-xl p-4 flex items-start gap-3">
                  <div className="p-2 rounded-full bg-white text-teal-600">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-teal-900">Distance</p>
                    <p className="text-sm text-teal-700">{formatNumber(summary.distanceKm)} km</p>
                    <p className="text-xs text-teal-700">{routeData.routes.length} transport options available</p>
                  </div>
                </div>

                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex items-start gap-3">
                  <div className="p-2 rounded-full bg-white text-emerald-600">
                    <Leaf size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-emerald-900">Emission Savings</p>
                    <p className="text-sm text-emerald-700">Save up to {formatNumber(summary.emissions.savings)} kg CO₂</p>
                    <p className="text-xs text-emerald-700">{formatNumber(summary.emissions.savingsPercentage)}% lower than car ({formatNumber(summary.emissions.baseline)} → {formatNumber(summary.emissions.best)} kg)</p>
                  </div>
                </div>

                <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex items-start gap-3">
                  <div className="p-2 rounded-full bg-white text-amber-600">
                    <Leaf size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-amber-900">Greenest Option</p>
                    <p className="text-sm text-amber-700">{summary.bestMode.mode}</p>
                    <p className="text-xs text-amber-700">{summary.bestMode.duration} • ₹{formatCurrency(summary.bestMode.cost)}</p>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Results Grid */}
      {routeData && routeData.routes && routeData.routes.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {[...routeData.routes].sort((a,b)=>sort==='recommended'?0:a[sort]-b[sort]).map((opt, idx) => (
            <div
              key={idx}
              className={`relative bg-white p-6 rounded-xl shadow-sm border-2 transition hover:shadow-md ${
                opt.isGreenest
                  ? 'border-emerald-400'
                  : opt.ecoRating >= 8
                  ? 'border-teal-500'
                  : 'border-stone-200'
              }`}
            >
              {opt.isGreenest ? (
                <div className="absolute top-0 right-0 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-lg flex items-center gap-1">
                  <Leaf size={12} /> Greenest
                </div>
              ) : opt.isFastest ? (
                <div className="absolute top-0 right-0 bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-lg flex items-center gap-1">
                  ⚡ Fastest
                </div>
              ) : opt.isCheapest ? (
                <div className="absolute top-0 right-0 bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-lg flex items-center gap-1">
                  💰 Cheapest
                </div>
              ) : null}
              
              <div className="flex items-center gap-4 mb-4">
                <div className={`p-3 rounded-full ${opt.ecoRating >= 8 ? 'bg-teal-100 text-teal-700' : 'bg-stone-100 text-stone-600'}`}>
                  {getIcon(opt.mode)}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-stone-800">{opt.mode}</h3>
                  <p className="text-xs text-stone-500 flex flex-wrap gap-2">
                    <span>{opt.duration}</span>
                    <span>• {formatNumber(opt.distance)} km</span>
                    <span>• ₹{formatCurrency(opt.cost)}</span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-stone-50 p-4 rounded-lg">
                <div>
                    <span className="block text-xs text-stone-500 mb-1">CO₂ Emissions</span>
                    <span className={`font-bold text-lg ${opt.co2 < 50 ? 'text-teal-600' : 'text-orange-600'}`}>
                        {formatNumber(opt.co2)} <span className="text-xs text-stone-500 font-normal">kg</span>
                    </span>
                </div>
                <div className="text-right">
                     <span className="block text-xs text-stone-500 mb-1">Eco Rewards</span>
                     <span className="font-bold text-lg text-emerald-600 flex items-center justify-end gap-1">
                         <Leaf size={16} /> +{formatNumber(opt.ecoReward)}
                     </span>
                </div>
                <div className="col-span-2 pt-2 border-t border-stone-200 flex justify-between items-center">
                    <span className="text-xs text-stone-500">Eco Rating</span>
                    <div className="flex items-center gap-2">
                         <div className="w-24 h-2 bg-stone-200 rounded-full overflow-hidden">
                             <div 
                                className={`h-full rounded-full ${opt.ecoRating >= 7 ? 'bg-teal-500' : opt.ecoRating >= 4 ? 'bg-yellow-500' : 'bg-red-500'}`} 
                                style={{ width: `${(opt.ecoRating / 10) * 100}%` }}
                             ></div>
                         </div>
                         <span className="font-bold text-stone-800 text-sm">{opt.ecoRating}/10</span>
                    </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="animate-spin text-teal-600 mb-4" size={40} />
          <p className="text-stone-600 font-semibold">Calculating sustainable routes...</p>
        </div>
      )}

      {/* No Results Message */}
      {!loading && !routeData && !error && from && to && (
        <div className="text-center py-12">
          <p className="text-stone-500">Enter locations and click "Calculate Impact" to see available routes</p>
        </div>
      )}

      {/* Footer Navigation to TravelHub */}
      <div className="mt-16 pt-8 border-t border-stone-200">
        <div className="bg-gradient-to-r from-slate-50 to-blue-50 rounded-2xl p-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-stone-800">Looking for complete travel packages?</h3>
              <p className="text-stone-500 text-sm">Explore destinations, tour packages, hotels & more in our Travel Hub</p>
            </div>
            <Link 
              to="/travelhub"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600 to-teal-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all group"
            >
              <span>Explore Travel Hub</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sustainable;