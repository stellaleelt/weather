import React, { useState } from 'react';
import {
  Wind,
  ShieldAlert,
  AlertTriangle,
  Flame,
  Radio,
  Eye,
  Activity,
  ChevronRight,
  Info,
  Sparkles,
  MapPin,
  Heart,
  Baby,
  User,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { AirQualityData, Region, SubDistrict } from '../types';
import {
  getHazePsiCategory,
  getPm25Band,
  getHazeHealthGuidance,
  getHazeHotspotInfo,
} from '../utils/proCalculations';

interface HazeSituationCardProps {
  airQuality: AirQualityData;
  selectedLocation: SubDistrict | null;
  onOpenAirQuality: () => void;
  onSelectRegion?: (region: Region) => void;
}

type HazeScenarioPreset = 'live' | 'moderate' | 'unhealthy' | 'severe';

export const HazeSituationCard: React.FC<HazeSituationCardProps> = ({
  airQuality,
  selectedLocation,
  onOpenAirQuality,
}) => {
  const [activeScenario, setActiveScenario] = useState<HazeScenarioPreset>('live');
  const [showHotspotDetails, setShowHotspotDetails] = useState<boolean>(false);

  // Compute active values based on scenario simulation or live data
  let displayPsi = airQuality.overallPsi;
  let displayPm25 = airQuality.readings.Central?.pm25 || 14;

  let regionalPsi = { ...airQuality.readings };

  if (activeScenario === 'moderate') {
    displayPsi = 78;
    displayPm25 = 32;
    regionalPsi = {
      North: { ...regionalPsi.North, psi: 74, pm25: 30, status: 'Moderate' },
      South: { ...regionalPsi.South, psi: 82, pm25: 35, status: 'Moderate' },
      East: { ...regionalPsi.East, psi: 70, pm25: 28, status: 'Moderate' },
      West: { ...regionalPsi.West, psi: 85, pm25: 38, status: 'Moderate' },
      Central: { ...regionalPsi.Central, psi: 78, pm25: 32, status: 'Moderate' },
    };
  } else if (activeScenario === 'unhealthy') {
    displayPsi = 138;
    displayPm25 = 76;
    regionalPsi = {
      North: { ...regionalPsi.North, psi: 132, pm25: 72, status: 'Unhealthy' },
      South: { ...regionalPsi.South, psi: 145, pm25: 82, status: 'Unhealthy' },
      East: { ...regionalPsi.East, psi: 125, pm25: 68, status: 'Unhealthy' },
      West: { ...regionalPsi.West, psi: 152, pm25: 88, status: 'Unhealthy' },
      Central: { ...regionalPsi.Central, psi: 138, pm25: 76, status: 'Unhealthy' },
    };
  } else if (activeScenario === 'severe') {
    displayPsi = 225;
    displayPm25 = 168;
    regionalPsi = {
      North: { ...regionalPsi.North, psi: 210, pm25: 155, status: 'Very Unhealthy' },
      South: { ...regionalPsi.South, psi: 235, pm25: 178, status: 'Very Unhealthy' },
      East: { ...regionalPsi.East, psi: 198, pm25: 142, status: 'Unhealthy' },
      West: { ...regionalPsi.West, psi: 248, pm25: 190, status: 'Very Unhealthy' },
      Central: { ...regionalPsi.Central, psi: 225, pm25: 168, status: 'Very Unhealthy' },
    };
  }

  const psiMeta = getHazePsiCategory(displayPsi);
  const pm25Meta = getPm25Band(displayPm25);
  const healthGuidance = getHazeHealthGuidance(displayPsi, displayPm25);
  const hotspotInfo = getHazeHotspotInfo(displayPsi);

  const activeRegion: Region = selectedLocation ? selectedLocation.region : 'Central';
  const regions: Region[] = ['North', 'South', 'East', 'West', 'Central'];

  return (
    <div
      id="haze-situation-command-card"
      className={`rounded-3xl border ${psiMeta.border} ${
        displayPsi > 100 ? 'bg-amber-50/70' : 'bg-white'
      } shadow-md overflow-hidden transition-all duration-300`}
    >
      {/* Top Banner Alert Strip */}
      <div
        className={`px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-3 ${
          displayPsi > 200
            ? 'bg-red-600 text-white border-red-700'
            : displayPsi > 100
            ? 'bg-amber-500 text-white border-amber-600'
            : displayPsi > 50
            ? 'bg-sky-700 text-white border-sky-800'
            : 'bg-linear-to-r from-emerald-800 via-[#004B87] to-[#003865] text-white border-slate-700/50'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-white/20 backdrop-blur-xs shrink-0">
            <Wind className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-black tracking-wider uppercase bg-black/20 px-2 py-0.5 rounded-full">
                Singapore Haze & Air Quality Monitor
              </span>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-black tracking-tight mt-0.5">
              Live National Haze Situation • 24-hr PSI & 1-hr PM2.5 Telemetry
            </h3>
          </div>
        </div>

        {/* Status Pill & Deep Dive Trigger */}
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-white text-slate-900 text-xs font-black uppercase tracking-wider shadow-xs">
            {psiMeta.category} Air
          </span>
          <button
            onClick={onOpenAirQuality}
            className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
          >
            <span>Full Sensors</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Body */}
      <div className="p-5 sm:p-6 space-y-6">
        {/* Core Metric Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          {/* Left Column: National 24-hr PSI Dial Box */}
          <div className="md:col-span-5 rounded-2xl bg-slate-50 border border-slate-200/90 p-5 flex flex-col justify-between space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 block">
                  National Overall 24-hr PSI
                </span>
                <div className="flex items-baseline gap-3 mt-1">
                  <span className="text-5xl font-black text-slate-900 tracking-tight">
                    {displayPsi}
                  </span>
                  <div className="space-y-0.5">
                    <span
                      className={`text-xs font-black uppercase px-2.5 py-0.5 rounded-full ${psiMeta.badgeBg}`}
                    >
                      {psiMeta.category}
                    </span>
                    <span className="text-[11px] text-slate-500 font-semibold block">
                      Range 0 - 500 PSI
                    </span>
                  </div>
                </div>
              </div>

              {/* Graphical Mini Dial Indicator */}
              <div className="w-14 h-14 rounded-full border-4 border-slate-200 flex items-center justify-center relative shadow-inner bg-white">
                <span className={`w-8 h-8 rounded-full ${psiMeta.dotColor} flex items-center justify-center text-white text-[10px] font-black shadow-xs`}>
                  PSI
                </span>
              </div>
            </div>

            {/* PSI Scale Progress Bar */}
            <div className="space-y-1.5 pt-2 border-t border-slate-200/80">
              <div className="flex justify-between text-[10px] font-bold text-slate-500">
                <span className="text-emerald-700">Good (0-50)</span>
                <span className="text-sky-700">Mod (51-100)</span>
                <span className="text-amber-700">Unhealthy (101-200)</span>
                <span className="text-red-700">Hazardous (300+)</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden flex">
                <div className="h-full bg-emerald-500" style={{ width: '10%' }} title="Good (0-50)" />
                <div className="h-full bg-sky-500" style={{ width: '10%' }} title="Moderate (51-100)" />
                <div className="h-full bg-amber-500" style={{ width: '20%' }} title="Unhealthy (101-200)" />
                <div className="h-full bg-orange-600" style={{ width: '20%' }} title="Very Unhealthy (201-300)" />
                <div className="h-full bg-red-600" style={{ width: '40%' }} title="Hazardous (301-500)" />
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              {psiMeta.headline}
            </p>
          </div>

          {/* Right Column: 1-hr PM2.5 & Transboundary Smoke Trajectory */}
          <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* 1-hr PM2.5 Concentration Spotlight */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200/90 p-4 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    1-hr PM2.5 Fine Dust
                  </span>
                  <span
                    className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${pm25Meta.badge}`}
                  >
                    {pm25Meta.band}
                  </span>
                </div>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-3xl font-black text-slate-900">
                    {displayPm25}
                  </span>
                  <span className="text-xs text-slate-600 font-bold">µg/m³</span>
                </div>
                <p className="text-xs text-slate-600 mt-1 font-medium leading-relaxed">
                  Key immediate indicator for outdoor activities and exercise planning.
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-[11px] font-semibold text-slate-700">
                Advice: {pm25Meta.advice}
              </div>
            </div>

            {/* Regional Hotspot & Transboundary Haze Risk */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200/90 p-4 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                    <span>Regional Hotspots</span>
                  </span>
                  <span
                    className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${
                      hotspotInfo.smokePlumeRisk === 'High'
                        ? 'bg-red-100 text-red-800 border-red-300'
                        : hotspotInfo.smokePlumeRisk === 'Moderate'
                        ? 'bg-amber-100 text-amber-800 border-amber-300'
                        : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    }`}
                  >
                    {hotspotInfo.smokePlumeRisk} Smoke Risk
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div className="p-2 rounded-xl bg-white border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">Sumatra</span>
                    <span className="text-base font-black text-slate-900">
                      {hotspotInfo.sumatraHotspots} <span className="text-[10px] font-normal text-slate-500">hotspots</span>
                    </span>
                  </div>
                  <div className="p-2 rounded-xl bg-white border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">Kalimantan</span>
                    <span className="text-base font-black text-slate-900">
                      {hotspotInfo.kalimantanHotspots} <span className="text-[10px] font-normal text-slate-500">hotspots</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-slate-600 font-medium leading-tight">
                Wind: <span className="font-bold text-slate-800">{hotspotInfo.prevailingWindDirection}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 5-Region Singapore Haze Matrix */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#004B87]" />
              <span>Singapore 5-Region Real-Time Haze & PM2.5 Breakdown</span>
            </h4>
            <span className="text-[11px] font-semibold text-slate-500">
              Active Focus: <strong className="text-slate-900">{selectedLocation?.name || 'Central (Kallang)'}</strong>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {regions.map((region) => {
              const r = regionalPsi[region];
              const isSelected = activeRegion === region;
              const catMeta = getHazePsiCategory(r.psi);

              return (
                <div
                  key={region}
                  className={`p-3 rounded-2xl border transition-all ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm ring-2 ring-[#004B87]/30'
                      : 'bg-slate-50/90 text-slate-900 border-slate-200/90 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-black ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                      {region}
                    </span>
                    {isSelected && (
                      <span className="px-1.5 py-0.2 rounded bg-sky-400/30 text-sky-200 text-[9px] font-bold">
                        Current
                      </span>
                    )}
                  </div>

                  <div className="mt-2 flex items-baseline justify-between">
                    <div>
                      <span className="text-2xl font-black">{r.psi}</span>
                      <span className={`text-[10px] font-bold block ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                        24-hr PSI
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-sm font-black">{r.pm25}</span>
                      <span className={`text-[10px] font-semibold block ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                        PM2.5 (µg/m³)
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 pt-1.5 border-t border-slate-200/30 flex items-center justify-between">
                    <span
                      className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : `${catMeta.badgeBg}`
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actionable NEA Health Advisory Matrix */}
        <div className="rounded-2xl bg-linear-to-r from-slate-900 to-[#003865] text-white p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                NEA Official Health Advisory (Based on Current PSI {displayPsi})
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-sky-200 font-bold">N95 Mask Status:</span>
              <span className="px-2 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-black">
                {healthGuidance.n95Recommendation}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* General Public */}
            <div className="p-3.5 rounded-xl bg-white/10 border border-white/10 space-y-1.5">
              <div className="flex items-center gap-2 text-sky-300 font-bold">
                <User className="w-4 h-4" />
                <span>Healthy Individuals & General Public</span>
              </div>
              <p className="text-slate-200 leading-relaxed font-medium">
                {healthGuidance.generalPublic}
              </p>
            </div>

            {/* Vulnerable Groups */}
            <div className="p-3.5 rounded-xl bg-white/10 border border-white/10 space-y-1.5">
              <div className="flex items-center gap-2 text-amber-300 font-bold">
                <Heart className="w-4 h-4" />
                <span>Vulnerable Groups (Elderly, Pregnant, Children, Heart/Lung)</span>
              </div>
              <p className="text-slate-200 leading-relaxed font-medium">
                {healthGuidance.vulnerablePersons}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Haze Scenario Simulator Strip */}
        <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-slate-600 font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Interactive Haze Scenario Tester:</span>
          </div>

          <div className="flex items-center flex-wrap gap-1.5">
            <button
              onClick={() => setActiveScenario('live')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeScenario === 'live'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              🟢 Live Normal (PSI {airQuality.overallPsi})
            </button>
            <button
              onClick={() => setActiveScenario('moderate')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeScenario === 'moderate'
                  ? 'bg-sky-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              🟡 Moderate Smog (PSI 78)
            </button>
            <button
              onClick={() => setActiveScenario('unhealthy')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeScenario === 'unhealthy'
                  ? 'bg-amber-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              🟠 Unhealthy Plume (PSI 138)
            </button>
            <button
              onClick={() => setActiveScenario('severe')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeScenario === 'severe'
                  ? 'bg-red-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              🔴 Severe Spike (PSI 225)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
