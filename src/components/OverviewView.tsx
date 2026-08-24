import React from 'react';
import {
  Thermometer,
  Droplets,
  Wind,
  Sun,
  MapPin,
  Clock,
  ArrowRight,
  ShieldAlert,
  AlertTriangle,
  Waves,
  Layers,
  Compass,
  Sparkles,
} from 'lucide-react';
import {
  NowcastData,
  Forecast24hData,
  AirQualityData,
  WeatherAlert,
  SubDistrict,
  MainTab,
} from '../types';
import { getWeatherIcon, formatTemp, formatSpeed } from '../utils/weatherIcons';
import { HazeSituationCard } from './HazeSituationCard';

interface OverviewViewProps {
  nowcast: NowcastData;
  forecast: Forecast24hData;
  airQuality: AirQualityData;
  alerts: WeatherAlert[];
  selectedLocation: SubDistrict | null;
  onSelectTab: (tab: MainTab) => void;
  onOpenAirQuality: () => void;
  onOpenLocationSearch: () => void;
  unit: 'C' | 'F';
  speedUnit: 'kmh' | 'mph' | 'knots';
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  nowcast,
  forecast,
  airQuality,
  alerts,
  selectedLocation,
  onSelectTab,
  onOpenAirQuality,
  onOpenLocationSearch,
  unit,
  speedUnit,
}) => {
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

  const activeAlert = alerts[0];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Current Location Quick Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center text-[#004B87] shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-slate-900 text-sm sm:text-base">
                {selectedLocation ? selectedLocation.name : 'Singapore (National)'}
              </h2>
              <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-sky-100 text-sky-800">
                {selectedLocation ? selectedLocation.region : 'All Sectors'}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Hyper-local station feed • {nowcast.lastUpdated}
            </p>
          </div>
        </div>

        <button
          onClick={onOpenLocationSearch}
          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
        >
          Change Station
        </button>
      </div>

      {/* Prominent National Haze Situation & Air Quality Command Section */}
      <HazeSituationCard
        airQuality={airQuality}
        selectedLocation={selectedLocation}
        onOpenAirQuality={onOpenAirQuality}
      />

      {/* Hero Nowcast Summary Card */}
      <div
        onClick={() => onSelectTab('2h-nowcast')}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#004B87] via-[#003C6E] to-[#00284D] text-white p-6 sm:p-7 shadow-md cursor-pointer hover:shadow-lg transition-all"
      >
        <div className="absolute inset-0 bg-dot-pattern opacity-30 pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-xs text-[11px] font-semibold text-sky-200">
              <Clock className="w-3 h-3" />
              <span>Next 2-Hour Nowcast</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
              {activeCondition}
            </h3>
            <p className="text-xs sm:text-sm text-sky-200/90 max-w-sm">
              {selectedLocation
                ? `Local observation for ${selectedLocation.name} with ${selectedLocation.rainProbability}% rain probability.`
                : 'Scattered thundery showers across northern & eastern sectors.'}
            </p>
          </div>

          <div className="flex items-center gap-5">
            <div className="text-white filter drop-shadow-md">
              {getWeatherIcon(activeCondition, 'w-16 h-16 sm:w-20 sm:h-20')}
            </div>
            <div className="text-right">
              <div className="text-4xl sm:text-5xl font-extrabold tracking-tight">
                {formatTemp(activeTemp, unit)}
              </div>
              <div className="text-xs text-sky-200 font-medium mt-1">
                Humidity {activeHumidity}%
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Micro Metrics */}
        <div className="relative z-10 grid grid-cols-3 gap-2 mt-6 pt-4 border-t border-white/15 text-center text-xs">
          <div>
            <span className="text-sky-300 text-[10px] uppercase font-bold block">Wind</span>
            <span className="font-semibold text-white">
              {activeWindDir} {formatSpeed(activeWindSpeed, speedUnit)}
            </span>
          </div>
          <div>
            <span className="text-sky-300 text-[10px] uppercase font-bold block">Air Quality</span>
            <span className="font-semibold text-white">
              PSI {airQuality.overallPsi} ({airQuality.overallCategory})
            </span>
          </div>
          <div>
            <span className="text-sky-300 text-[10px] uppercase font-bold block">Tide</span>
            <span className="font-semibold text-white">
              {forecast.tideTimings.high1.height} (High)
            </span>
          </div>
        </div>
      </div>

      {/* Active Warning Banner if exists */}
      {activeAlert && (
        <div
          onClick={() => onSelectTab('alerts')}
          className="bg-amber-50 border border-amber-300 rounded-xl p-4 shadow-xs flex items-center justify-between gap-3 cursor-pointer hover:bg-amber-100/60 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-100 text-amber-800 shrink-0">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-amber-900 text-xs sm:text-sm">
                  {activeAlert.title}
                </span>
                <span className="text-[10px] uppercase font-extrabold px-1.5 py-0.2 rounded bg-amber-200 text-amber-900">
                  {activeAlert.severity}
                </span>
              </div>
              <p className="text-xs text-amber-800/90 line-clamp-1 mt-0.5">
                {activeAlert.description}
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-amber-800 shrink-0" />
        </div>
      )}

      {/* Quick Access Grid: 24-hr Summary & Rain Radar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* 24-Hour Forecast Highlights Card */}
        <div
          onClick={() => onSelectTab('24h-forecast')}
          className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-3 cursor-pointer hover:border-slate-300 transition-all"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#004B87] text-sm sm:text-base">
              24-Hour Outlook
            </h3>
            <span className="text-xs font-semibold text-[#004B87] flex items-center gap-1">
              View intervals <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>

          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {forecast.generalSummary}
          </p>

          <div className="flex items-center gap-2 pt-1 text-xs font-semibold text-slate-700">
            <span className="px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-[#004B87]">
              {forecast.tempRange.min}°{unit} - {forecast.tempRange.max}°{unit}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200">
              Sunrise {forecast.sunrise}
            </span>
          </div>
        </div>

        {/* Rain Radar Launcher Card */}
        <div
          onClick={() => onSelectTab('rain-radar')}
          className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-3 cursor-pointer hover:border-slate-300 transition-all"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#004B87] text-sm sm:text-base flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#004B87]" />
              <span>Live Rain Radar</span>
            </h3>
            <span className="text-xs font-semibold text-[#004B87] flex items-center gap-1">
              Launch Radar <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Doppler reflectivity with storm tracking and cloud drift across Singapore & Johor.
          </p>

          <div className="flex items-center gap-2 pt-1 text-xs font-semibold">
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-600" /> Live playback ready
            </span>
          </div>
        </div>
      </div>

      {/* Regional Quick Strip */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm sm:text-base">
            Singapore Regional Status
          </h3>
          <button
            onClick={() => onSelectTab('2h-nowcast')}
            className="text-xs font-bold text-[#004B87] hover:underline"
          >
            Explore all 47 planning areas
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
          {(['North', 'South', 'East', 'West', 'Central'] as const).map((region) => {
            const data = nowcast.regionalForecast[region];
            return (
              <div
                key={region}
                onClick={() => onSelectTab('2h-nowcast')}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:bg-sky-50/60 hover:border-sky-300 transition-colors cursor-pointer"
              >
                <span className="font-bold text-slate-900 block">{region}</span>
                <div className="my-1 flex justify-center text-slate-700">
                  {getWeatherIcon(data.condition, 'w-5 h-5')}
                </div>
                <span className="font-extrabold text-slate-900 text-xs">
                  {formatTemp(data.temp, unit)}
                </span>
                <span className="text-[10px] text-slate-500 block truncate">
                  {data.condition}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
