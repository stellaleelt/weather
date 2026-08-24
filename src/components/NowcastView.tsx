import React, { useState } from 'react';
import {
  Thermometer,
  Droplets,
  Wind,
  Sun,
  MapPin,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Layers,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { NowcastData, Region, SubDistrict } from '../types';
import { getWeatherIcon, formatTemp, formatSpeed } from '../utils/weatherIcons';

interface NowcastViewProps {
  nowcast: NowcastData;
  selectedLocation: SubDistrict | null;
  onSelectLocation: (sub: SubDistrict) => void;
  unit: 'C' | 'F';
  speedUnit: 'kmh' | 'mph' | 'knots';
  onNavigateToRadar: () => void;
}

export const NowcastView: React.FC<NowcastViewProps> = ({
  nowcast,
  selectedLocation,
  onSelectLocation,
  unit,
  speedUnit,
  onNavigateToRadar,
}) => {
  const [expandedRegion, setExpandedRegion] = useState<Region | null>(null);

  const activeCondition = selectedLocation
    ? selectedLocation.condition
    : nowcast.generalCondition;

  const activeTemp = selectedLocation
    ? selectedLocation.temp
    : nowcast.generalTemp;

  const activeHumidity = selectedLocation
    ? selectedLocation.humidity
    : nowcast.generalHumidity;

  const activeWindSpeed = selectedLocation
    ? selectedLocation.windSpeed
    : nowcast.generalWind.speed;

  const activeWindDir = selectedLocation
    ? selectedLocation.windDirection
    : nowcast.generalWind.direction;

  const activeUv = selectedLocation
    ? selectedLocation.uvIndex
    : nowcast.generalUv;

  const toggleRegion = (region: Region) => {
    setExpandedRegion((prev) => (prev === region ? null : region));
  };

  const regions: Region[] = ['North', 'South', 'East', 'West', 'Central'];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Title & Subtitle matching Screenshot 2 */}
      <div>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            2-Hour Nowcast
          </h1>
          {selectedLocation && (
            <button
              onClick={() => onSelectLocation(null as unknown as SubDistrict)}
              className="text-xs text-[#004B87] font-semibold hover:underline flex items-center gap-1"
            >
              Reset to All Singapore
            </button>
          )}
        </div>
        <p className="text-slate-600 text-sm mt-1">
          {selectedLocation
            ? `Micro-climate forecast for ${selectedLocation.name} (${selectedLocation.region} Singapore).`
            : 'Forecast for the next 2 hours across Singapore.'}
        </p>
      </div>

      {/* Hero Card matching Screenshot 2 */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#004B87] via-[#003B6F] to-[#002B55] text-white p-6 sm:p-8 shadow-lg">
        {/* Subtle dot pattern texture */}
        <div className="absolute inset-0 bg-dot-pattern opacity-40 pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center text-center">
          {/* Main Weather Icon */}
          <div className="mb-3 text-white filter drop-shadow-md">
            {getWeatherIcon(activeCondition, 'w-16 h-16 sm:w-20 sm:h-20')}
          </div>

          {/* Condition Name */}
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-1">
            {activeCondition}
          </h2>

          {/* Location / Timestamp */}
          <div className="flex items-center gap-2 text-sky-100 text-xs sm:text-sm mb-6">
            {selectedLocation && (
              <span className="font-semibold px-2 py-0.5 rounded bg-white/15 backdrop-blur-xs flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {selectedLocation.name}
              </span>
            )}
            <span>{nowcast.lastUpdated}</span>
          </div>

          {/* Stats Split Grid */}
          <div className="w-full grid grid-cols-2 divide-x divide-white/20 border-t border-white/15 pt-5 mt-2">
            {/* Temp */}
            <div className="flex flex-col items-center px-4">
              <div className="flex items-center gap-1.5 text-sky-200 text-xs font-semibold uppercase tracking-wider mb-1">
                <Thermometer className="w-4 h-4 text-sky-300" />
                <span>TEMP</span>
              </div>
              <span className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {formatTemp(activeTemp, unit)}
              </span>
              {selectedLocation && (
                <span className="text-[11px] text-sky-200/80 mt-0.5">
                  Feels like {formatTemp(selectedLocation.feelsLike, unit)}
                </span>
              )}
            </div>

            {/* Humidity */}
            <div className="flex flex-col items-center px-4">
              <div className="flex items-center gap-1.5 text-sky-200 text-xs font-semibold uppercase tracking-wider mb-1">
                <Droplets className="w-4 h-4 text-sky-300" />
                <span>HUMIDITY</span>
              </div>
              <span className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {activeHumidity}%
              </span>
              <span className="text-[11px] text-sky-200/80 mt-0.5">
                Wind {activeWindDir} {formatSpeed(activeWindSpeed, speedUnit)}
              </span>
            </div>
          </div>

          {/* Micro-metrics Pills */}
          <div className="w-full flex flex-wrap items-center justify-center gap-2 mt-5 pt-4 border-t border-white/10 text-xs text-sky-100">
            <div className="bg-white/10 backdrop-blur-xs px-3 py-1 rounded-full flex items-center gap-1.5">
              <Wind className="w-3.5 h-3.5 text-sky-300" />
              <span>
                {activeWindDir} {formatSpeed(activeWindSpeed, speedUnit)}
              </span>
            </div>
            <div className="bg-white/10 backdrop-blur-xs px-3 py-1 rounded-full flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-amber-300" />
              <span>UV Index: {activeUv} (Moderate)</span>
            </div>
            {selectedLocation && selectedLocation.rainfallMm > 0 && (
              <div className="bg-amber-400/20 text-amber-200 border border-amber-300/30 px-3 py-1 rounded-full flex items-center gap-1.5 font-semibold">
                <Droplets className="w-3.5 h-3.5 text-amber-300" />
                <span>Rain: {selectedLocation.rainfallMm} mm/h</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Regional Breakdown Section matching Screenshot 2 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            Regional Breakdown
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Tap region to explore towns
          </span>
        </div>

        <div className="space-y-2.5">
          {regions.map((region) => {
            const data = nowcast.regionalForecast[region];
            const isExpanded = expandedRegion === region;
            const subdistricts = nowcast.subDistricts.filter(
              (s) => s.region === region
            );

            return (
              <div
                key={region}
                className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden transition-all duration-200 hover:border-slate-300"
              >
                {/* Region Card Header */}
                <button
                  onClick={() => toggleRegion(region)}
                  className="w-full p-4 flex items-center justify-between text-left cursor-pointer hover:bg-slate-50/70 transition-colors"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm sm:text-base">
                        {region}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                        {formatTemp(data.temp, unit)}
                      </span>
                      {data.condition.toLowerCase().includes('thunder') && (
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                          Thunder Alert
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 font-medium">
                      {data.condition}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-slate-700 p-1.5 rounded-lg bg-slate-50">
                      {getWeatherIcon(data.condition, 'w-6 h-6 text-slate-700')}
                    </div>
                    <div className="text-slate-400">
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </div>
                  </div>
                </button>

                {/* Expanded Micro-Planning Areas Drawer */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-100 bg-slate-50/50 space-y-3">
                    <p className="text-xs text-slate-600 italic">
                      {data.summary}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {subdistricts.map((sub) => {
                        const isSelected = selectedLocation?.id === sub.id;
                        return (
                          <button
                            key={sub.id}
                            onClick={() => onSelectLocation(sub)}
                            className={`p-2.5 rounded-lg text-left flex items-center justify-between transition-all ${
                              isSelected
                                ? 'bg-[#004B87] text-white shadow-xs'
                                : 'bg-white text-slate-800 border border-slate-200/80 hover:border-[#004B87]/40 hover:bg-sky-50/50'
                            }`}
                          >
                            <div>
                              <span className="font-semibold text-xs block">
                                {sub.name}
                              </span>
                              <span
                                className={`text-[11px] ${
                                  isSelected ? 'text-sky-100' : 'text-slate-500'
                                }`}
                              >
                                {sub.condition} • {sub.rainProbability}% rain
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-xs font-bold ${
                                  isSelected ? 'text-white' : 'text-slate-700'
                                }`}
                              >
                                {formatTemp(sub.temp, unit)}
                              </span>
                              <div
                                className={
                                  isSelected ? 'text-white' : 'text-slate-600'
                                }
                              >
                                {getWeatherIcon(sub.condition, 'w-4 h-4')}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Map Preview Card matching Screenshot 2 */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#004B87]" />
            <h3 className="font-bold text-slate-900 text-sm">
              Live Singapore Rain Radar & Map
            </h3>
          </div>
          <button
            onClick={onNavigateToRadar}
            className="text-xs font-bold text-[#004B87] hover:underline flex items-center gap-1"
          >
            Launch Interactive Radar <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Vector Mini Map with clickable pins */}
        <div className="relative h-48 sm:h-56 bg-slate-50 rounded-lg overflow-hidden border border-slate-200 flex items-center justify-center">
          {/* Map Vector Graphic (Singapore Silhouette) */}
          <svg
            viewBox="0 0 400 240"
            className="w-full h-full object-contain p-2"
          >
            {/* Straits background */}
            <rect width="400" height="240" fill="#f0f9ff" />

            {/* Singapore Main Island & Islands Path */}
            <path
              d="M 60 110 C 80 80, 140 60, 200 65 C 260 70, 320 80, 350 115 C 360 130, 330 155, 290 160 C 240 165, 170 170, 120 165 C 70 160, 40 135, 60 110 Z"
              fill="#e2e8f0"
              stroke="#94a3b8"
              strokeWidth="1.5"
            />
            {/* Jurong Island & Sentosa */}
            <ellipse cx="110" cy="180" rx="24" ry="12" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
            <ellipse cx="210" cy="185" rx="18" ry="8" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
            <ellipse cx="320" cy="90" rx="14" ry="9" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />

            {/* Animated Rain Cells Overlay */}
            <circle cx="190" cy="85" r="38" fill="#38bdf8" fillOpacity="0.45" className="animate-pulse" />
            <circle cx="205" cy="80" r="22" fill="#22c55e" fillOpacity="0.6" />
            <circle cx="210" cy="78" r="12" fill="#eab308" fillOpacity="0.7" />

            <circle cx="310" cy="115" r="28" fill="#38bdf8" fillOpacity="0.35" />

            {/* Region Interactive Anchors */}
            {/* North */}
            <g transform="translate(190, 75)" className="cursor-pointer" onClick={() => toggleRegion('North')}>
              <circle r="12" fill="#004B87" />
              <text textAnchor="middle" dy="4" fill="white" fontSize="10" fontWeight="bold">N</text>
            </g>
            {/* South */}
            <g transform="translate(205, 165)" className="cursor-pointer" onClick={() => toggleRegion('South')}>
              <circle r="12" fill="#004B87" />
              <text textAnchor="middle" dy="4" fill="white" fontSize="10" fontWeight="bold">S</text>
            </g>
            {/* East */}
            <g transform="translate(305, 120)" className="cursor-pointer" onClick={() => toggleRegion('East')}>
              <circle r="12" fill="#004B87" />
              <text textAnchor="middle" dy="4" fill="white" fontSize="10" fontWeight="bold">E</text>
            </g>
            {/* West */}
            <g transform="translate(100, 130)" className="cursor-pointer" onClick={() => toggleRegion('West')}>
              <circle r="12" fill="#004B87" />
              <text textAnchor="middle" dy="4" fill="white" fontSize="10" fontWeight="bold">W</text>
            </g>
            {/* Central */}
            <g transform="translate(205, 120)" className="cursor-pointer" onClick={() => toggleRegion('Central')}>
              <circle r="12" fill="#004B87" />
              <text textAnchor="middle" dy="4" fill="white" fontSize="10" fontWeight="bold">C</text>
            </g>
          </svg>

          {/* Quick Overlay CTA */}
          <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-[1px] flex items-center justify-center">
            <button
              onClick={onNavigateToRadar}
              className="bg-white/95 text-[#004B87] hover:bg-white px-4 py-2 rounded-lg font-bold text-xs shadow-md flex items-center gap-2 transition-transform hover:scale-105"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#004B87]" />
              Tap to view full Doppler Radar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
