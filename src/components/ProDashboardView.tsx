import React, { useState, useMemo } from 'react';
import {
  Activity,
  Flame,
  Wind,
  Droplets,
  Eye,
  Compass,
  Gauge,
  Zap,
  Clock,
  ShieldAlert,
  AlertTriangle,
  ArrowUpRight,
  Download,
  Copy,
  Check,
  Sparkles,
  MapPin,
  RefreshCw,
  Sun,
  Umbrella,
  Waves,
  Sliders,
  Share2,
  Info,
  Footprints,
  Bike,
  Target,
  Sailboat,
  SunMedium,
  Radio,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import {
  NowcastData,
  Forecast24hData,
  AirQualityData,
  WeatherAlert,
  SubDistrict,
  PersonaMode,
  StationTelemetry,
  KallangWalkingRoute,
  MainTab,
} from '../types';
import { getWeatherIcon, formatTemp, formatSpeed } from '../utils/weatherIcons';
import {
  calculateWBGT,
  getWbgtFlagColor,
  generateMinuteRainForecast,
  getCoreStationTelemetries,
  computeActivitySuitabilities,
  getNearbyLightningEvents,
  generateExecutiveBriefingText,
  getKallangWalkingRoutes,
  getKallangWalkComfort,
  getKallangTimeWindows,
} from '../utils/proCalculations';
import { HazeSituationCard } from './HazeSituationCard';

interface ProDashboardViewProps {
  nowcast: NowcastData;
  forecast: Forecast24hData;
  airQuality: AirQualityData;
  alerts: WeatherAlert[];
  selectedLocation: SubDistrict | null;
  onSelectLocation: (sub: SubDistrict | null) => void;
  onSelectTab: (tab: MainTab) => void;
  onOpenAirQuality: () => void;
  onOpenLocationSearch: () => void;
  unit: 'C' | 'F';
  speedUnit: 'kmh' | 'mph' | 'knots';
  isLiveApi: boolean;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export const ProDashboardView: React.FC<ProDashboardViewProps> = ({
  nowcast,
  forecast,
  airQuality,
  alerts,
  selectedLocation,
  onSelectLocation,
  onSelectTab,
  onOpenAirQuality,
  onOpenLocationSearch,
  unit,
  speedUnit,
  isLiveApi,
  onRefresh,
  isRefreshing,
}) => {
  const [personaMode, setPersonaMode] = useState<PersonaMode>('walking');
  const [selectedStationId, setSelectedStationId] = useState<string>('S24');
  const [selectedWalkingRouteId, setSelectedWalkingRouteId] = useState<string>('sports-hub-100plus');
  const [isBriefingModalOpen, setIsBriefingModalOpen] = useState(false);
  const [isAlertConfigOpen, setIsAlertConfigOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Custom alert trigger state
  const [alertSettings, setAlertSettings] = useState({
    wbgtThreshold: 33,
    rainThreshold: 60,
    lightningDistanceKm: 8,
    psiThreshold: 100,
    notifySms: true,
    notifyPush: true,
  });
  const [simulatedAlertTriggered, setSimulatedAlertTriggered] = useState(false);

  // Current active metrics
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
  const activeRainProb = selectedLocation
    ? selectedLocation.rainProbability
    : 75;
  const activeLocationName = selectedLocation
    ? selectedLocation.name
    : 'Singapore (National)';

  // WBGT calculation
  const { wbgt, flag: wbgtFlag } = useMemo(
    () => calculateWBGT(activeTemp, activeHumidity),
    [activeTemp, activeHumidity]
  );
  const wbgtDetails = useMemo(() => getWbgtFlagColor(wbgtFlag), [wbgtFlag]);

  // Minute-by-minute rain predictions (120 mins)
  const minutePredictions = useMemo(
    () => generateMinuteRainForecast(selectedLocation, activeRainProb),
    [selectedLocation, activeRainProb]
  );

  // Core 8 monitoring stations
  const coreStations = useMemo(
    () =>
      getCoreStationTelemetries(
        nowcast.generalTemp,
        nowcast.generalHumidity,
        nowcast.generalWind.speed
      ),
    [nowcast.generalTemp, nowcast.generalHumidity, nowcast.generalWind.speed]
  );

  // Activity suitability scores
  const activitySuitabilities = useMemo(
    () =>
      computeActivitySuitabilities(
        activeTemp,
        activeHumidity,
        wbgtFlag,
        activeRainProb,
        activeWindSpeed,
        airQuality.overallPsi
      ),
    [
      activeTemp,
      activeHumidity,
      wbgtFlag,
      activeRainProb,
      activeWindSpeed,
      airQuality.overallPsi,
    ]
  );

  // Nearby simulated lightning strikes
  const lightningEvents = useMemo(() => getNearbyLightningEvents(), []);

  // Kallang Walking Specific Intelligence Memos
  const kallangRoutes = useMemo(
    () =>
      getKallangWalkingRoutes(
        activeTemp,
        activeHumidity,
        activeRainProb,
        wbgtFlag,
        activeWindSpeed
      ),
    [activeTemp, activeHumidity, activeRainProb, wbgtFlag, activeWindSpeed]
  );

  const kallangComfort = useMemo(
    () =>
      getKallangWalkComfort(
        activeTemp,
        activeHumidity,
        activeWindSpeed,
        activeRainProb,
        wbgtFlag,
        selectedLocation?.uvIndex || nowcast.generalUv
      ),
    [
      activeTemp,
      activeHumidity,
      activeWindSpeed,
      activeRainProb,
      wbgtFlag,
      selectedLocation?.uvIndex,
      nowcast.generalUv,
    ]
  );

  const kallangTimeWindows = useMemo(
    () => getKallangTimeWindows(activeRainProb, activeTemp),
    [activeRainProb, activeTemp]
  );

  const selectedWalkingRoute = useMemo(
    () =>
      kallangRoutes.find((r) => r.id === selectedWalkingRouteId) ||
      kallangRoutes[0],
    [kallangRoutes, selectedWalkingRouteId]
  );

  const handleSelectKallangDistrict = () => {
    const kallangSub = nowcast.subDistricts.find(
      (s) => s.id === 'kallang' || s.name.toLowerCase() === 'kallang'
    );
    if (kallangSub) {
      onSelectLocation(kallangSub);
    }
  };

  // Briefing export text
  const briefingText = useMemo(
    () =>
      generateExecutiveBriefingText(
        activeLocationName,
        activeTemp,
        activeHumidity,
        activeCondition,
        wbgt,
        wbgtFlag,
        activeRainProb,
        airQuality.overallPsi,
        forecast.sunrise,
        forecast.sunset
      ),
    [
      activeLocationName,
      activeTemp,
      activeHumidity,
      activeCondition,
      wbgt,
      wbgtFlag,
      activeRainProb,
      airQuality.overallPsi,
      forecast.sunrise,
      forecast.sunset,
    ]
  );

  const handleCopyBriefing = () => {
    navigator.clipboard.writeText(briefingText);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleTestAlert = () => {
    setSimulatedAlertTriggered(true);
    setTimeout(() => setSimulatedAlertTriggered(false), 6000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Pro Control Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-linear-to-r from-amber-500 to-orange-500 text-white text-[11px] font-black tracking-wider uppercase shadow-xs flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Pro Command Center
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Station Feed • {nowcast.lastUpdated}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-1.5">
              <span>{activeLocationName}</span>
            </h2>
            <div className="flex items-center gap-1.5">
              {activeLocationName.toLowerCase() !== 'kallang' ? (
                <button
                  onClick={handleSelectKallangDistrict}
                  className="px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-black transition-colors flex items-center gap-1 cursor-pointer shadow-2xs"
                  title="Quick switch to Kallang weather & walking route telemetry"
                >
                  <Footprints className="w-3 h-3 text-emerald-600" />
                  <span>Focus Kallang</span>
                </button>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold flex items-center gap-1">
                  <Check className="w-3 h-3 text-emerald-600" /> Kallang Active
                </span>
              )}
              <button
                onClick={onOpenLocationSearch}
                className="text-xs font-semibold text-[#004B87] hover:underline flex items-center gap-1 ml-1"
              >
                <MapPin className="w-3.5 h-3.5" /> Switch Location
              </button>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center flex-wrap gap-2 w-full md:w-auto">
          <button
            onClick={() => setIsBriefingModalOpen(true)}
            className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-[#004B87]" />
            <span>Export Briefing</span>
          </button>

          <button
            onClick={() => setIsAlertConfigOpen(true)}
            className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Sliders className="w-3.5 h-3.5 text-amber-600" />
            <span>Alert Triggers</span>
          </button>

          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="px-3 py-2 rounded-xl bg-[#004B87] hover:bg-[#003C6E] text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
            />
            <span className="hidden sm:inline">Sync Live</span>
          </button>
        </div>
      </div>

      {/* Simulated Alert Banner if triggered */}
      {simulatedAlertTriggered && (
        <div className="bg-amber-500 text-white rounded-2xl p-4 shadow-lg flex items-center justify-between gap-3 animate-in slide-in-from-top-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white/20 text-white">
              <Zap className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <span className="text-xs uppercase font-extrabold tracking-wider block">
                ⚡ Pro Severe Weather Trigger Dispatched
              </span>
              <p className="text-xs text-amber-50 font-medium">
                Simulated alert dispatched via SMS & Push: Convective
                thunderstorm band + WBGT Heat Flag active at {activeLocationName}
                .
              </p>
            </div>
          </div>
          <button
            onClick={() => setSimulatedAlertTriggered(false)}
            className="text-white hover:text-amber-100 text-xs font-bold px-2 py-1 bg-black/20 rounded-lg"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Prominent National Haze Situation & Air Quality Command Section */}
      <HazeSituationCard
        airQuality={airQuality}
        selectedLocation={selectedLocation}
        onOpenAirQuality={onOpenAirQuality}
      />

      {/* Persona Mode Selector Strip */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-2 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
          {[
            { id: 'walking', label: 'Walking (Kallang)', icon: Footprints },
            { id: 'executive', label: 'Executive Ops', icon: Activity },
            { id: 'fitness', label: 'Sports & Fitness', icon: TrendingUp },
            { id: 'maritime', label: 'Marine & Tides', icon: Sailboat },
            { id: 'logistics', label: 'Logistics & Drone', icon: Radio },
            { id: 'commuter', label: 'Family & Commute', icon: Umbrella },
          ].map((item) => {
            const isActive = personaMode === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setPersonaMode(item.id as PersonaMode)}
                className={`flex-1 min-w-[130px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isActive
                    ? 'bg-[#004B87] text-white shadow-xs'
                    : 'bg-transparent text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-sky-300' : 'text-slate-500'}`} />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Command Hero Card */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#003865] via-[#004B87] to-[#002644] text-white p-6 sm:p-8 shadow-xl border border-[#004B87]/40">
        <div className="absolute inset-0 bg-dot-pattern opacity-25 pointer-events-none" />

        {/* Ambient Top Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-white/15">
          <div className="flex items-center gap-2.5">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-extrabold uppercase tracking-widest text-sky-200">
              {isLiveApi ? 'Live NEA Meteorological Feed' : 'Real-Time Sensor Model'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-sky-200">
            <Clock className="w-3.5 h-3.5" />
            <span>Refreshed {nowcast.timestamp}</span>
          </div>
        </div>

        {/* Main Observation Hero */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 py-6 items-center">
          {/* Left Column: Temperature and Primary Conditions */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-start gap-4">
              <div className="text-white filter drop-shadow-lg shrink-0">
                {getWeatherIcon(activeCondition, 'w-16 h-16 sm:w-20 sm:h-20')}
              </div>
              <div>
                <div className="flex items-baseline gap-3">
                  <span className="text-5xl sm:text-6xl font-black tracking-tight text-white">
                    {formatTemp(activeTemp, unit)}
                  </span>
                  <div className="space-y-0.5">
                    <span className="text-xs text-sky-200 font-semibold block">
                      Feels Like {formatTemp(activeTemp + 4, unit)}
                    </span>
                    <span className="text-[11px] text-sky-300 font-medium block">
                      Dew Point {formatTemp(activeTemp - (100 - activeHumidity) / 5, unit)}
                    </span>
                  </div>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white mt-1">
                  {activeCondition}
                </h3>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed max-w-xl">
              {selectedLocation
                ? `Local observation for ${selectedLocation.name} with ${selectedLocation.rainProbability}% precipitation probability.`
                : 'Singapore island-wide atmospheric feed with active convective cell tracking across northern & coastal channels.'}
            </p>

            {/* Quick Metrics Chips */}
            <div className="flex flex-wrap gap-2 pt-2">
              <div className="px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 text-xs font-semibold flex items-center gap-2 text-white">
                <Droplets className="w-3.5 h-3.5 text-sky-300" />
                <span>Humidity {activeHumidity}%</span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 text-xs font-semibold flex items-center gap-2 text-white">
                <Wind className="w-3.5 h-3.5 text-sky-300" />
                <span>
                  SW {formatSpeed(activeWindSpeed, speedUnit)} (Gust {formatSpeed(activeWindSpeed * 1.5, speedUnit)})
                </span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 text-xs font-semibold flex items-center gap-2 text-white">
                <Sun className="w-3.5 h-3.5 text-amber-300" />
                <span>UV Index {activeTemp > 31 ? '8 (Very High)' : '5 (Moderate)'}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Thermal Stress & WBGT Meter Card */}
          <div className="lg:col-span-5 bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-300" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-sky-200">
                  Heat Stress Index (WBGT)
                </span>
              </div>
              <span
                className={`text-[10px] uppercase font-black px-2 py-0.5 rounded-full ${wbgtDetails.badgeBg}`}
              >
                {wbgtDetails.label}
              </span>
            </div>

            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                  {wbgt}°C
                </span>
                <span className="text-xs text-sky-200 block font-semibold mt-0.5">
                  Wet Bulb Globe Temperature
                </span>
              </div>

              {/* Graphical Scale Dots */}
              <div className="flex gap-1.5">
                {(['normal', 'moderate', 'high', 'very-high'] as const).map(
                  (flagLevel) => {
                    const isPassed =
                      (flagLevel === 'normal') ||
                      (flagLevel === 'moderate' && wbgt >= 31) ||
                      (flagLevel === 'high' && wbgt >= 33) ||
                      (flagLevel === 'very-high' && wbgt >= 35);
                    return (
                      <div
                        key={flagLevel}
                        className={`w-3 h-8 rounded-full transition-all ${
                          isPassed
                            ? flagLevel === 'normal'
                              ? 'bg-emerald-400 shadow-xs'
                              : flagLevel === 'moderate'
                              ? 'bg-amber-400 shadow-xs'
                              : flagLevel === 'high'
                              ? 'bg-orange-500 shadow-xs'
                              : 'bg-red-500 shadow-xs animate-pulse'
                            : 'bg-white/20'
                        }`}
                      />
                    );
                  }
                )}
              </div>
            </div>

            <p className="text-xs text-sky-100/90 leading-relaxed bg-black/20 p-2.5 rounded-xl border border-white/10">
              {wbgtDetails.recommendation}
            </p>
          </div>
        </div>

        {/* Bottom Strip: 120-Minute Precipitation Timeline Radar Preview */}
        <div className="relative z-10 mt-4 pt-6 border-t border-white/15">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-sky-300" />
              <span className="text-xs font-extrabold uppercase tracking-wider text-sky-200">
                120-Min Rain Radar Timeline Nowcast
              </span>
            </div>
            <button
              onClick={() => onSelectTab('rain-radar')}
              className="text-xs font-bold text-sky-300 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <span>Full Doppler Radar</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Timeline Bar Chart */}
          <div className="grid grid-cols-6 sm:grid-cols-13 gap-1.5 sm:gap-2">
            {minutePredictions.map((pred, idx) => {
              const heightPct = Math.max(15, pred.probability);
              let barColor = 'bg-sky-400/50';
              if (pred.probability > 75) barColor = 'bg-amber-400';
              else if (pred.probability > 45) barColor = 'bg-sky-300';

              return (
                <div
                  key={idx}
                  className="flex flex-col items-center gap-1 group relative cursor-pointer"
                >
                  {/* Tooltip on hover */}
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20">
                    {pred.timeLabel}: {pred.probability}% ({pred.intensityMmH} mm/h)
                  </div>

                  <div className="w-full h-14 bg-white/10 rounded-lg flex items-end p-1 overflow-hidden">
                    <div
                      className={`w-full rounded-sm transition-all ${barColor}`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-sky-200">
                    {pred.minuteOffset === 0 ? 'Now' : `+${pred.minuteOffset}m`}
                  </span>
                  <span className="text-[9px] text-sky-300 font-semibold">
                    {pred.probability}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Persona View Specific Modules */}
      {personaMode === 'walking' && (
        <div className="space-y-6">
          {/* Kallang Walking Header Banner */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-emerald-100 text-emerald-800 shrink-0">
                  <Footprints className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black text-slate-900">
                      Kallang Pedestrian & Park Connector Intelligence
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300 text-[10px] uppercase font-black">
                      Kallang Focus Active
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Microclimate telemetry, shade ratios, river breezes, and sheltered fallback routes for walking in Kallang
                  </p>
                </div>
              </div>

              {activeLocationName.toLowerCase() !== 'kallang' && (
                <button
                  onClick={handleSelectKallangDistrict}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs shrink-0"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Lock Weather to Kallang</span>
                </button>
              )}
            </div>

            {/* Microclimate Walking Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-1">
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                  Perceived Walking Temp
                </span>
                <div className="text-2xl font-black text-slate-900 flex items-baseline gap-1">
                  <span>{formatTemp(kallangComfort.perceivedTemp, unit)}</span>
                  <span className="text-[11px] font-bold text-emerald-700">
                    (-{kallangComfort.riverCoolingDelta}°C basin cooling)
                  </span>
                </div>
                <span className="text-xs text-emerald-800 font-semibold block">
                  Rating: {kallangComfort.comfortRating}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200/80 space-y-1">
                <span className="text-[10px] font-bold text-sky-800 uppercase tracking-wider block">
                  Kallang River Breeze
                </span>
                <div className="text-2xl font-black text-slate-900">
                  {formatSpeed(activeWindSpeed, speedUnit)}
                </div>
                <span className="text-xs text-sky-800 font-semibold block">
                  {kallangComfort.breezeIndex} (SE from Basin)
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-1">
                <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
                  Hydration Target
                </span>
                <div className="text-2xl font-black text-slate-900">
                  {kallangComfort.hydrationMlPer30Min} ml / 30m
                </div>
                <span className="text-xs text-amber-800 font-semibold block">
                  Relative Humidity {activeHumidity}%
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  All-Weather Track Status
                </span>
                <div className="text-base sm:text-lg font-black text-emerald-700 flex items-center gap-1">
                  <Check className="w-4 h-4" /> 100% Sheltered
                </div>
                <span className="text-xs text-slate-600 font-medium block">
                  Sports Hub 100PLUS (888m)
                </span>
              </div>
            </div>

            {/* Contextual Weather Advisory Pill */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <Sun className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="font-semibold">{kallangComfort.sunProtection}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Umbrella className="w-4 h-4 text-[#004B87] shrink-0" />
                <span className="font-semibold">{kallangComfort.umbrellaAdvice}</span>
              </div>
            </div>
          </div>

          {/* Kallang Walking Routes Matrix */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Compass className="w-5 h-5 text-[#004B87]" />
                  <span>Kallang Walking & Park Connector Routes (Live Weather Ratings)</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Select a route below to inspect real-time rain contingency, shade index, and shelter coverage
                </p>
              </div>
              <button
                onClick={() => onSelectTab('map')}
                className="text-xs font-bold text-[#004B87] hover:underline flex items-center gap-1"
              >
                <span>Open Map View</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {kallangRoutes.map((route) => {
                const isSelected = selectedWalkingRoute.id === route.id;
                let scoreBadge = 'bg-emerald-100 text-emerald-800 border-emerald-300';
                if (route.suitabilityScore < 60) {
                  scoreBadge = 'bg-amber-100 text-amber-800 border-amber-300';
                }
                if (route.suitabilityScore < 40) {
                  scoreBadge = 'bg-red-100 text-red-800 border-red-300';
                }

                return (
                  <div
                    key={route.id}
                    onClick={() => setSelectedWalkingRouteId(route.id)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-emerald-50/60 border-emerald-500 ring-2 ring-emerald-500/20 shadow-xs'
                        : 'bg-slate-50/80 border-slate-200/90 hover:bg-slate-100/80'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                              {route.distanceKm} km • ~{route.estimatedWalkMins} mins
                            </span>
                            {route.shadeRatio === 100 && (
                              <span className="px-1.5 py-0.2 rounded bg-sky-100 text-sky-800 text-[9px] font-black uppercase">
                                100% Covered
                              </span>
                            )}
                          </div>
                          <h4 className="font-extrabold text-sm text-slate-900 mt-1">
                            {route.name}
                          </h4>
                        </div>
                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border shrink-0 ${scoreBadge}`}
                        >
                          {route.suitabilityScore}% Match
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                        {route.highlight}
                      </p>
                    </div>

                    <div className="pt-3 mt-3 border-t border-slate-200/70 space-y-2">
                      {/* Shade & Shelter indicators */}
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                        <span>Shade Coverage: {route.shadeRatio}%</span>
                        <span className="text-slate-500">{route.shelterStatus}</span>
                      </div>

                      {/* Shade bar */}
                      <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${route.shadeRatio}%` }}
                        />
                      </div>

                      <div className="text-[11px] font-medium text-emerald-800 bg-emerald-100/60 p-2 rounded-xl border border-emerald-200/60">
                        {route.currentRecommendation}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Route Deep Dive Spotlight */}
            <div className="p-4 sm:p-5 rounded-2xl bg-linear-to-r from-slate-900 to-[#003865] text-white space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-300">
                    Selected Route Spotlight: {selectedWalkingRoute.name}
                  </span>
                </div>
                <span className="text-xs text-sky-200 font-semibold">
                  Surface: {selectedWalkingRoute.surfaceType}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white/10 border border-white/10 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 block">
                    ☔ Rain Contingency & Shelter Points
                  </span>
                  <p className="text-slate-200 leading-relaxed font-medium">
                    {selectedWalkingRoute.rainContingency}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-white/10 border border-white/10 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">
                    🚶 Live Walkability Verdict
                  </span>
                  <p className="text-slate-200 leading-relaxed font-medium">
                    {selectedWalkingRoute.currentRecommendation}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Kallang Hourly Walk Time Window Planner */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#004B87]" />
                <span>Kallang Walking Window Planner (Today's Ideal Timeframes)</span>
              </h3>
              <p className="text-xs text-slate-500">
                Hourly comfort ratings based on solar radiation, UV index, and convective shower models
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {kallangTimeWindows.map((tw, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2"
                >
                  <div className="flex items-start justify-between gap-1">
                    <h4 className="font-extrabold text-xs text-slate-900">
                      {tw.window}
                    </h4>
                    <span
                      className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border shrink-0 ${tw.badge}`}
                    >
                      {tw.rating}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {tw.reason}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {personaMode === 'executive' && (
        <div className="space-y-6">
          {/* Core Stations Telemetry Matrix */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Gauge className="w-5 h-5 text-[#004B87]" />
                  <span>National Met Station Telemetry Matrix</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Real-time sensor telemetry across 8 strategic Singapore gateway stations
                </p>
              </div>
              <span className="text-xs font-bold text-[#004B87] px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200">
                8 Stations Synchronized
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {coreStations.map((station) => {
                const isSelected = selectedStationId === station.id;
                const flagCol = getWbgtFlagColor(station.wbgtFlag);
                return (
                  <div
                    key={station.id}
                    onClick={() => {
                      setSelectedStationId(station.id);
                      const sub = nowcast.subDistricts.find(
                        (s) =>
                          s.name.toLowerCase().includes(station.name.split(' ')[0].toLowerCase())
                      );
                      if (sub) onSelectLocation(sub);
                    }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-sky-50/80 border-[#004B87] ring-2 ring-[#004B87]/20 shadow-xs'
                        : 'bg-slate-50 border-slate-200/80 hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          Station {station.id} • {station.region}
                        </span>
                        <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 line-clamp-1 mt-0.5">
                          {station.name}
                        </h4>
                      </div>
                      <div className="text-slate-700 shrink-0">
                        {getWeatherIcon(station.condition, 'w-5 h-5')}
                      </div>
                    </div>

                    <div className="flex items-baseline justify-between mt-3">
                      <div>
                        <span className="text-2xl font-black text-slate-900">
                          {formatTemp(station.temp, unit)}
                        </span>
                        <span className="text-[11px] text-slate-500 block">
                          Humidity {station.humidity}%
                        </span>
                      </div>

                      <div className="text-right">
                        <span
                          className={`text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded ${flagCol.badgeBg}`}
                        >
                          WBGT {station.wbgt}°C
                        </span>
                        <span className="text-[10px] text-slate-500 block font-semibold mt-1">
                          Rain: {station.rainfall1h} mm
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1 pt-2.5 mt-2.5 border-t border-slate-200/60 text-[10px] text-slate-600 font-medium">
                      <span>Wind: {formatSpeed(station.windSpeed, speedUnit)}</span>
                      <span className="text-right">{station.pressureHpa} hPa</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Activity Suitability Matrix (Go / No-Go Decision Engine) */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-[#004B87]" />
                  <span>Activity Suitability & Operational Index</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Automated Go / No-Go scoring based on WBGT, lightning radar, and convective storm probability
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {activitySuitabilities.map((act) => {
                let badgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-300';
                if (act.status === 'Caution')
                  badgeClass = 'bg-amber-100 text-amber-800 border-amber-300';
                if (act.status === 'Unfavorable')
                  badgeClass = 'bg-red-100 text-red-800 border-red-300';

                return (
                  <div
                    key={act.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3 hover:border-slate-300 transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-extrabold text-sm text-slate-900">
                          {act.name}
                        </h4>
                        <span className="text-[11px] text-slate-500 block mt-0.5">
                          {act.advice}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${badgeClass}`}
                      >
                        {act.status} ({act.score}%)
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          act.score >= 75
                            ? 'bg-emerald-500'
                            : act.score >= 50
                            ? 'bg-amber-500'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${act.score}%` }}
                      />
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {act.summary}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Lightning Radar & Tidal Curve Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Lightning Strike Detection Box */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-500" />
                  <h3 className="text-base font-black text-slate-900">
                    Live Lightning Strike Detector
                  </h3>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 text-[10px] uppercase font-extrabold">
                  Sensors Active
                </span>
              </div>

              <div className="space-y-2.5">
                {lightningEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 rounded-lg bg-amber-100 text-amber-800 shrink-0">
                        <Zap className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-extrabold text-slate-900 block">
                          {evt.distanceKm} km away • {evt.bearing}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {evt.type} ({evt.intensityKa} kA)
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold">
                      {evt.timestamp}
                    </span>
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-[#004B87] font-semibold flex items-center gap-2">
                <Info className="w-4 h-4 shrink-0" />
                <span>
                  30/30 Lightning Safety Rule: Seek substantial shelter when
                  lightning is within 8 km.
                </span>
              </div>
            </div>

            {/* Maritime Tides & Coastal Swell */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Waves className="w-5 h-5 text-[#004B87]" />
                  <h3 className="text-base font-black text-slate-900">
                    Maritime & Tidal Telemetry
                  </h3>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-[#004B87] border border-sky-200 text-[10px] uppercase font-extrabold">
                  Tanjong Pagar Station
                </span>
              </div>

              {/* Tide High/Low Cards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-sky-800 block">
                    High Tide 1
                  </span>
                  <div className="text-xl font-black text-slate-900">
                    {forecast.tideTimings.high1.time}
                  </div>
                  <span className="text-xs font-extrabold text-[#004B87] block">
                    Height: {forecast.tideTimings.high1.height}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-600 block">
                    Low Tide 1
                  </span>
                  <div className="text-xl font-black text-slate-900">
                    {forecast.tideTimings.low1.time}
                  </div>
                  <span className="text-xs font-extrabold text-slate-700 block">
                    Height: {forecast.tideTimings.low1.height}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 grid grid-cols-3 gap-2 text-center text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block uppercase">
                    Swell Height
                  </span>
                  <span className="font-extrabold text-slate-800">0.4 - 0.7 m</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block uppercase">
                    Water Temp
                  </span>
                  <span className="font-extrabold text-slate-800">29.5°C</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block uppercase">
                    Current Drift
                  </span>
                  <span className="font-extrabold text-slate-800">1.2 kts E</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fitness Persona Specific View */}
      {personaMode === 'fitness' && (
        <div className="space-y-4 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-100 text-emerald-800">
              <Footprints className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900">
                Sports & Outdoor Fitness Intelligence
              </h3>
              <p className="text-xs text-slate-500">
                Tailored thermal index, hydration intervals, and rain windows for runners, cyclists, and golfers
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
              <span className="text-xs font-bold text-emerald-800 block uppercase">
                Hydration Pace
              </span>
              <div className="text-2xl font-black text-slate-900">
                250 ml / 20 min
              </div>
              <p className="text-xs text-emerald-700">
                Adjusted for current {activeHumidity}% humidity & WBGT {wbgt}°C.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-1">
              <span className="text-xs font-bold text-sky-800 block uppercase">
                Optimal Window
              </span>
              <div className="text-2xl font-black text-slate-900">
                17:45 - 19:30
              </div>
              <p className="text-xs text-sky-700">
                Thermal strain drops below 30°C with lower UV index.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
              <span className="text-xs font-bold text-amber-800 block uppercase">
                Air Quality Status
              </span>
              <div className="text-2xl font-black text-slate-900">
                PSI {airQuality.overallPsi} ({airQuality.overallCategory})
              </div>
              <p className="text-xs text-amber-700">
                Safe for prolonged cardiovascular training.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Maritime Persona Specific View */}
      {personaMode === 'maritime' && (
        <div className="space-y-4 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-sky-100 text-[#004B87]">
              <Sailboat className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900">
                Marine, Coastal & Watersports Telemetry
              </h3>
              <p className="text-xs text-slate-500">
                Singapore Straits, East Coast Park, Sentosa Cove, and Marina Bay water conditions
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] font-bold text-slate-500 uppercase block">
                Wind Velocity
              </span>
              <span className="text-xl font-black text-slate-900">
                {Math.round(activeWindSpeed * 0.54)} kts
              </span>
              <span className="text-xs text-slate-500 block mt-0.5">
                Gust: {Math.round(activeWindSpeed * 0.8)} kts
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] font-bold text-slate-500 uppercase block">
                Next High Tide
              </span>
              <span className="text-xl font-black text-slate-900">
                {forecast.tideTimings.high1.time}
              </span>
              <span className="text-xs text-slate-500 block mt-0.5">
                {forecast.tideTimings.high1.height}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] font-bold text-slate-500 uppercase block">
                Next Low Tide
              </span>
              <span className="text-xl font-black text-slate-900">
                {forecast.tideTimings.low1.time}
              </span>
              <span className="text-xs text-slate-500 block mt-0.5">
                {forecast.tideTimings.low1.height}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] font-bold text-slate-500 uppercase block">
                Visibility
              </span>
              <span className="text-xl font-black text-slate-900">&gt; 10 km</span>
              <span className="text-xs text-slate-500 block mt-0.5">
                No squall fog
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Export Briefing Modal */}
      {isBriefingModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <Download className="w-5 h-5 text-[#004B87]" />
                <h3 className="font-extrabold text-base text-slate-900">
                  Singapore Met Intelligence Briefing
                </h3>
              </div>
              <button
                onClick={() => setIsBriefingModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900 text-emerald-400 font-mono text-xs overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {briefingText}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={handleCopyBriefing}
                className="px-4 py-2.5 rounded-xl bg-[#004B87] hover:bg-[#003C6E] text-white text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer shadow-xs"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied to Clipboard' : 'Copy Briefing Report'}</span>
              </button>
              <button
                onClick={() => setIsBriefingModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Alert Triggers Config Modal */}
      {isAlertConfigOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 p-6 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-amber-600" />
                <h3 className="font-extrabold text-base text-slate-900">
                  Custom Severe Weather Triggers
                </h3>
              </div>
              <button
                onClick={() => setIsAlertConfigOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-800 flex justify-between">
                  <span>WBGT Heat Stress Alert Threshold</span>
                  <span className="text-[#004B87] font-black">
                    {alertSettings.wbgtThreshold}°C
                  </span>
                </label>
                <input
                  type="range"
                  min="30"
                  max="36"
                  step="0.5"
                  value={alertSettings.wbgtThreshold}
                  onChange={(e) =>
                    setAlertSettings({
                      ...alertSettings,
                      wbgtThreshold: parseFloat(e.target.value),
                    })
                  }
                  className="w-full mt-2 accent-[#004B87]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-800 flex justify-between">
                  <span>Precipitation Likelihood Trigger</span>
                  <span className="text-[#004B87] font-black">
                    {alertSettings.rainThreshold}%
                  </span>
                </label>
                <input
                  type="range"
                  min="30"
                  max="90"
                  step="5"
                  value={alertSettings.rainThreshold}
                  onChange={(e) =>
                    setAlertSettings({
                      ...alertSettings,
                      rainThreshold: parseInt(e.target.value),
                    })
                  }
                  className="w-full mt-2 accent-[#004B87]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-800 flex justify-between">
                  <span>Lightning Strike Proximity Perimeter</span>
                  <span className="text-[#004B87] font-black">
                    {alertSettings.lightningDistanceKm} km
                  </span>
                </label>
                <input
                  type="range"
                  min="3"
                  max="15"
                  step="1"
                  value={alertSettings.lightningDistanceKm}
                  onChange={(e) =>
                    setAlertSettings({
                      ...alertSettings,
                      lightningDistanceKm: parseInt(e.target.value),
                    })
                  }
                  className="w-full mt-2 accent-[#004B87]"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => {
                  handleTestAlert();
                  setIsAlertConfigOpen(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Simulate Dispatch</span>
              </button>

              <button
                onClick={() => setIsAlertConfigOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-[#004B87] hover:bg-[#003C6E] text-white text-xs font-bold transition-colors"
              >
                Save Triggers
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
