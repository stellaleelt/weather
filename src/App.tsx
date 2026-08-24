import React, { useState, useEffect, useCallback } from 'react';
import {
  NowcastData,
  Forecast24hData,
  AirQualityData,
  WeatherAlert,
  SubDistrict,
  DayForecast,
  MainTab,
  BottomNavTab,
} from './types';
import {
  INITIAL_NOWCAST,
  INITIAL_FORECAST_24H,
  INITIAL_AIR_QUALITY,
  INITIAL_WEATHER_ALERTS,
  INITIAL_SUBDISTRICTS,
  OUTLOOK_4_DAYS,
} from './data/weatherData';
import { WeatherService } from './services/weatherService';
import { LiveWeatherService } from './services/liveWeatherService';
import { Header } from './components/Header';
import { AdvisoryBanner } from './components/AdvisoryBanner';
import { NavigationTabs } from './components/NavigationTabs';
import { OverviewView } from './components/OverviewView';
import { ProDashboardView } from './components/ProDashboardView';
import { NowcastView } from './components/NowcastView';
import { Forecast24hView } from './components/Forecast24hView';
import { RainRadarView } from './components/RainRadarView';
import { ClimateOutlookView } from './components/ClimateOutlookView';
import { AlertsView } from './components/AlertsView';
import { AirQualityModal } from './components/AirQualityModal';
import { LocationSearchModal } from './components/LocationSearchModal';
import { BottomNavBar } from './components/BottomNavBar';

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('overview'); // Default to Pro Dashboard
  const [activeBottomTab, setActiveBottomTab] = useState<BottomNavTab>('home');
  const [selectedLocation, setSelectedLocation] = useState<SubDistrict | null>(null);

  // Weather state
  const [nowcast, setNowcast] = useState<NowcastData>(INITIAL_NOWCAST);
  const [forecast, setForecast] = useState<Forecast24hData>(INITIAL_FORECAST_24H);
  const [airQuality, setAirQuality] = useState<AirQualityData>(INITIAL_AIR_QUALITY);
  const [alerts, setAlerts] = useState<WeatherAlert[]>(INITIAL_WEATHER_ALERTS);
  const [outlook, setOutlook] = useState<DayForecast[]>(OUTLOOK_4_DAYS);
  const [isLiveApi, setIsLiveApi] = useState<boolean>(true);

  // UI state
  const [unit, setUnit] = useState<'C' | 'F'>('C');
  const [speedUnit, setSpeedUnit] = useState<'kmh' | 'mph' | 'knots'>('kmh');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [isAirQualityModalOpen, setIsAirQualityModalOpen] = useState<boolean>(false);
  const [isLocationSearchOpen, setIsLocationSearchOpen] = useState<boolean>(false);
  const [gpsNotification, setGpsNotification] = useState<string | null>(null);

  // Live fetch routine
  const fetchLiveWeather = useCallback(async (isSilent = false) => {
    if (!isSilent) setIsRefreshing(true);
    try {
      const data = await LiveWeatherService.fetchAllLiveWeatherData();
      setNowcast(data.nowcast);
      setForecast(data.forecast);
      setAirQuality(data.airQuality);
      setOutlook(data.outlook4Days);
      setIsLiveApi(data.isLive);
    } catch (e) {
      console.warn('Fallback to local weather data', e);
      setNowcast((prev) => WeatherService.refreshNowcast(prev));
    } finally {
      if (!isSilent) setIsRefreshing(false);
    }
  }, []);

  // Fetch immediately on mount and set auto-refresh interval every 60s
  useEffect(() => {
    fetchLiveWeather(false);
    const timer = setInterval(() => {
      fetchLiveWeather(true);
    }, 60000);
    return () => clearInterval(timer);
  }, [fetchLiveWeather]);

  // Manual Refresh handler
  const handleRefresh = () => {
    fetchLiveWeather(false);
  };

  // GPS auto-detect handler
  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsNotification('Geolocation is not supported by your browser.');
      setTimeout(() => setGpsNotification(null), 3000);
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const closest = WeatherService.findClosestSubdistrict(latitude, longitude);
        setSelectedLocation(closest);
        setIsLocating(false);
        setGpsNotification(`Matched nearest Singapore station: ${closest.name} (${closest.region})`);
        setTimeout(() => setGpsNotification(null), 4000);
      },
      (error) => {
        // Fallback gracefully to Orchard Central
        const fallback = INITIAL_SUBDISTRICTS.find((s) => s.id === 'orchard') || INITIAL_SUBDISTRICTS[0];
        setSelectedLocation(fallback);
        setIsLocating(false);
        setGpsNotification(`Location defaulted to ${fallback.name} (Central Singapore)`);
        setTimeout(() => setGpsNotification(null), 4000);
      },
      { timeout: 8000 }
    );
  };

  // Sync bottom navigation with top tabs
  const handleSelectBottomTab = (tab: BottomNavTab) => {
    setActiveBottomTab(tab);
    if (tab === 'home') setActiveTab('overview');
    else if (tab === 'weather') setActiveTab('2h-nowcast');
    else if (tab === 'radar') setActiveTab('rain-radar');
    else if (tab === 'climate') setActiveTab('4day-outlook');
    else if (tab === 'alerts') setActiveTab('alerts');
  };

  const handleSelectTopTab = (tab: MainTab) => {
    setActiveTab(tab);
    if (tab === 'overview') setActiveBottomTab('home');
    else if (tab === '2h-nowcast' || tab === '24h-forecast') setActiveBottomTab('weather');
    else if (tab === 'rain-radar') setActiveBottomTab('radar');
    else if (tab === '4day-outlook') setActiveBottomTab('climate');
    else if (tab === 'air-quality') {
      setIsAirQualityModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-24 selection:bg-[#004B87] selection:text-white">
      {/* App Header */}
      <Header
        currentLocation={selectedLocation}
        onOpenSearch={() => setIsLocationSearchOpen(true)}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        unit={unit}
        onToggleUnit={() => setUnit((u) => (u === 'C' ? 'F' : 'C'))}
        onUseGps={handleUseGps}
        isLocating={isLocating}
        isLiveApi={isLiveApi}
      />

      {/* Advisory Banner matching screenshot */}
      <AdvisoryBanner
        alerts={alerts}
        maintenanceNotice={airQuality.maintenanceNotice}
        onOpenAlerts={() => {
          setActiveTab('alerts');
          setActiveBottomTab('alerts');
        }}
        onOpenAirQuality={() => setIsAirQualityModalOpen(true)}
      />

      {/* Navigation Tabs matching screenshot */}
      <NavigationTabs activeTab={activeTab} onSelectTab={handleSelectTopTab} />

      {/* GPS Notification Toast */}
      {gpsNotification && (
        <div className="max-w-4xl mx-auto px-4 pt-3">
          <div className="bg-sky-50 border border-sky-300 text-[#004B87] text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs animate-in slide-in-from-top-2 flex items-center justify-between">
            <span>{gpsNotification}</span>
            <button
              onClick={() => setGpsNotification(null)}
              className="text-slate-400 hover:text-slate-600 font-bold ml-2"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Main Content Body */}
      <main className="max-w-4xl mx-auto px-4 py-5">
        {activeTab === 'overview' && (
          <ProDashboardView
            nowcast={nowcast}
            forecast={forecast}
            airQuality={airQuality}
            alerts={alerts}
            selectedLocation={selectedLocation}
            onSelectLocation={(sub) => setSelectedLocation(sub)}
            onSelectTab={handleSelectTopTab}
            onOpenAirQuality={() => setIsAirQualityModalOpen(true)}
            onOpenLocationSearch={() => setIsLocationSearchOpen(true)}
            unit={unit}
            speedUnit={speedUnit}
            isLiveApi={isLiveApi}
            onRefresh={handleRefresh}
            isRefreshing={isRefreshing}
          />
        )}

        {activeTab === '2h-nowcast' && (
          <NowcastView
            nowcast={nowcast}
            selectedLocation={selectedLocation}
            onSelectLocation={(sub) => setSelectedLocation(sub)}
            unit={unit}
            speedUnit={speedUnit}
            onNavigateToRadar={() => handleSelectTopTab('rain-radar')}
          />
        )}

        {activeTab === '24h-forecast' && (
          <Forecast24hView
            forecast={forecast}
            unit={unit}
            speedUnit={speedUnit}
          />
        )}

        {activeTab === 'rain-radar' && (
          <RainRadarView
            onSelectTown={(town) => {
              setSelectedLocation(town);
              setActiveTab('2h-nowcast');
            }}
            unit={unit}
          />
        )}

        {activeTab === '4day-outlook' && (
          <ClimateOutlookView outlook={outlook} unit={unit} />
        )}

        {activeTab === 'alerts' && <AlertsView alerts={alerts} />}
      </main>

      {/* Air Quality & PSI Modal */}
      <AirQualityModal
        airQuality={airQuality}
        isOpen={isAirQualityModalOpen}
        onClose={() => setIsAirQualityModalOpen(false)}
      />

      {/* Location Search Modal */}
      <LocationSearchModal
        isOpen={isLocationSearchOpen}
        onClose={() => setIsLocationSearchOpen(false)}
        selectedLocation={selectedLocation}
        onSelectLocation={(sub) => setSelectedLocation(sub)}
        onUseGps={handleUseGps}
        isLocating={isLocating}
        unit={unit}
      />

      {/* Bottom Navigation Bar matching screenshots */}
      <BottomNavBar
        activeBottomTab={activeBottomTab}
        onSelectBottomTab={handleSelectBottomTab}
        activeAlertCount={alerts.filter((a) => a.severity === 'warning').length}
      />
    </div>
  );
}

