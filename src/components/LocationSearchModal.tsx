import React, { useState } from 'react';
import {
  Search,
  X,
  MapPin,
  Compass,
  Check,
  ChevronRight,
  Thermometer,
} from 'lucide-react';
import { SubDistrict, Region } from '../types';
import { INITIAL_SUBDISTRICTS } from '../data/weatherData';
import { getWeatherIcon, formatTemp } from '../utils/weatherIcons';

interface LocationSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedLocation: SubDistrict | null;
  onSelectLocation: (sub: SubDistrict | null) => void;
  onUseGps: () => void;
  isLocating: boolean;
  unit: 'C' | 'F';
}

export const LocationSearchModal: React.FC<LocationSearchModalProps> = ({
  isOpen,
  onClose,
  selectedLocation,
  onSelectLocation,
  onUseGps,
  isLocating,
  unit,
}) => {
  const [query, setQuery] = useState('');
  const [selectedFilterRegion, setSelectedFilterRegion] = useState<
    Region | 'All'
  >('All');

  if (!isOpen) return null;

  const filteredLocations = INITIAL_SUBDISTRICTS.filter((sub) => {
    const matchesQuery =
      sub.name.toLowerCase().includes(query.toLowerCase()) ||
      sub.region.toLowerCase().includes(query.toLowerCase()) ||
      sub.condition.toLowerCase().includes(query.toLowerCase());

    const matchesRegion =
      selectedFilterRegion === 'All' || sub.region === selectedFilterRegion;

    return matchesQuery && matchesRegion;
  });

  const regions: Array<Region | 'All'> = [
    'All',
    'North',
    'South',
    'East',
    'West',
    'Central',
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#004B87]" />
            <span>Select Singapore Location</span>
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-100 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by town (e.g. Woodlands, Orchard, Tampines)..."
              className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#004B87]/30 focus:border-[#004B87]"
              autoFocus
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* GPS Quick Action */}
          <button
            onClick={() => {
              onUseGps();
              onClose();
            }}
            disabled={isLocating}
            className="w-full py-2.5 px-3 bg-sky-50 hover:bg-sky-100/80 border border-sky-200 rounded-xl text-xs font-bold text-[#004B87] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Compass className={`w-4 h-4 ${isLocating ? 'animate-spin' : ''}`} />
            <span>
              {isLocating
                ? 'Detecting nearest Singapore area...'
                : 'Use My Current GPS Geolocation'}
            </span>
          </button>

          {/* Region Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {regions.map((reg) => (
              <button
                key={reg}
                onClick={() => setSelectedFilterRegion(reg)}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedFilterRegion === reg
                    ? 'bg-[#004B87] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {reg}
              </button>
            ))}
          </div>
        </div>

        {/* Location List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-1.5 divide-y divide-slate-100">
          {/* Default Singapore (National) option */}
          <button
            onClick={() => {
              onSelectLocation(null);
              onClose();
            }}
            className={`w-full p-3 rounded-xl flex items-center justify-between text-left transition-all ${
              selectedLocation === null
                ? 'bg-sky-50 border border-sky-300 text-slate-900'
                : 'hover:bg-slate-50 text-slate-800'
            }`}
          >
            <div>
              <span className="font-bold text-xs sm:text-sm block">
                Singapore (All Regions / National)
              </span>
              <span className="text-[11px] text-slate-500">
                General island-wide forecast & nowcast
              </span>
            </div>
            {selectedLocation === null && (
              <Check className="w-4 h-4 text-[#004B87]" />
            )}
          </button>

          {/* Filtered Sub-districts */}
          {filteredLocations.map((sub) => {
            const isSelected = selectedLocation?.id === sub.id;
            return (
              <button
                key={sub.id}
                onClick={() => {
                  onSelectLocation(sub);
                  onClose();
                }}
                className={`w-full p-3 rounded-xl flex items-center justify-between text-left transition-all ${
                  isSelected
                    ? 'bg-sky-50 border border-sky-300 text-slate-900'
                    : 'hover:bg-slate-50 text-slate-800'
                }`}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs sm:text-sm">
                      {sub.name}
                    </span>
                    <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                      {sub.region}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 block">
                    {sub.condition} • Rain prob: {sub.rainProbability}%
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="font-bold text-xs sm:text-sm text-slate-900 block">
                      {formatTemp(sub.temp, unit)}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Humidity {sub.humidity}%
                    </span>
                  </div>

                  <div className="text-slate-700">
                    {getWeatherIcon(sub.condition, 'w-5 h-5')}
                  </div>

                  {isSelected && <Check className="w-4 h-4 text-[#004B87]" />}
                </div>
              </button>
            );
          })}

          {filteredLocations.length === 0 && (
            <div className="text-center py-8 text-slate-500 text-xs">
              No matching Singapore towns or planning areas found for "{query}".
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
