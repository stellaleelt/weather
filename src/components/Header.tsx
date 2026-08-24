import React from 'react';
import {
  Search,
  RefreshCw,
  MapPin,
  Compass,
  Globe,
  Sparkles,
  Zap,
} from 'lucide-react';
import { SubDistrict } from '../types';

interface HeaderProps {
  currentLocation: SubDistrict | null;
  onOpenSearch: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  unit: 'C' | 'F';
  onToggleUnit: () => void;
  onUseGps: () => void;
  isLocating: boolean;
  isLiveApi?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentLocation,
  onOpenSearch,
  onRefresh,
  isRefreshing,
  unit,
  onToggleUnit,
  onUseGps,
  isLocating,
  isLiveApi = true,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        {/* Brand Logo & Name matching NEA screenshot */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-[#004B87] flex items-center justify-center text-white shadow-sm ring-2 ring-[#004B87]/20">
            <Globe className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-lg tracking-tight text-[#004B87]">
                NEA Weather
              </span>
              <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] uppercase font-bold tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span>Live Feed</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 font-medium -mt-0.5 flex items-center gap-1">
              <span>Singapore Meteorological Service</span>
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Location Quick Switcher / Badge */}
          <button
            onClick={onOpenSearch}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
            title="Choose area or search Singapore"
          >
            <MapPin className="w-3.5 h-3.5 text-[#004B87]" />
            <span className="max-w-[90px] sm:max-w-[120px] truncate">
              {currentLocation ? currentLocation.name : 'Singapore'}
            </span>
          </button>

          {/* GPS Auto-detect Button */}
          <button
            onClick={onUseGps}
            disabled={isLocating}
            className="p-2 rounded-lg text-slate-600 hover:text-[#004B87] hover:bg-slate-100 border border-slate-200 transition-colors disabled:opacity-50"
            title="Auto-detect nearest Singapore area with GPS"
          >
            <Compass className={`w-4 h-4 ${isLocating ? 'animate-spin text-[#004B87]' : ''}`} />
          </button>

          {/* Unit Toggle */}
          <button
            onClick={onToggleUnit}
            className="px-2 py-1 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
            title="Toggle °C / °F"
          >
            °{unit}
          </button>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="p-2 rounded-lg text-slate-600 hover:text-[#004B87] hover:bg-slate-100 border border-slate-200 transition-colors"
            title="Fetch real-time updates"
          >
            <RefreshCw
              className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#004B87]' : ''}`}
            />
          </button>

          {/* Search Icon Trigger matching screenshot */}
          <button
            onClick={onOpenSearch}
            className="p-2 rounded-lg text-[#004B87] hover:bg-sky-50 transition-colors"
            title="Search locations"
          >
            <Search className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
