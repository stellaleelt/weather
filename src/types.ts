export type Region = 'North' | 'South' | 'East' | 'West' | 'Central';

export type WeatherCondition =
  | 'Fair'
  | 'Fair (Night)'
  | 'Partly Cloudy'
  | 'Partly Cloudy (Night)'
  | 'Cloudy'
  | 'Hazy'
  | 'Slightly Hazy'
  | 'Windy'
  | 'Mist'
  | 'Light Rain'
  | 'Moderate Rain'
  | 'Heavy Rain'
  | 'Passing Showers'
  | 'Light Showers'
  | 'Showers'
  | 'Heavy Showers'
  | 'Thundery Showers'
  | 'Heavy Thundery Showers';

export interface SubDistrict {
  id: string;
  name: string;
  region: Region;
  lat: number;
  lng: number;
  condition: WeatherCondition;
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number; // km/h
  windDirection: string;
  rainProbability: number;
  rainfallMm: number;
  uvIndex: number;
}

export interface RegionForecast {
  region: Region;
  condition: WeatherCondition;
  temp: number;
  rainProb: number;
  wind: string;
  summary: string;
  areas: string[];
}

export interface NowcastData {
  timestamp: string;
  lastUpdated: string;
  locationName: string;
  generalCondition: WeatherCondition;
  generalTemp: number;
  generalHumidity: number;
  generalWind: {
    speed: number;
    direction: string;
  };
  generalUv: number;
  regionalForecast: Record<Region, RegionForecast>;
  subDistricts: SubDistrict[];
}

export interface ForecastInterval {
  id: string;
  timeRange: string;
  condition: WeatherCondition;
  temp: number;
  wind: string;
  rainProb: number;
  warningLevel?: 'none' | 'yellow' | 'amber' | 'red';
  details?: string;
}

export interface TideData {
  high1: { time: string; height: string };
  low1: { time: string; height: string };
  high2?: { time: string; height: string };
  low2?: { time: string; height: string };
  hourlyData: Array<{ hour: number; label: string; height: number }>;
}

export interface Forecast24hData {
  issuedAt: string;
  validFrom: string;
  validTo: string;
  generalSummary: string;
  tempRange: { min: number; max: number };
  humidityRange: { min: number; max: number };
  windSummary: string;
  intervals: ForecastInterval[];
  sunrise: string;
  sunset: string;
  moonPhase: string;
  tideTimings: TideData;
}

export interface RadarPoint {
  x: number; // 0 - 100% on map
  y: number; // 0 - 100% on map
  radius: number; // scale
  intensity: number; // 0 - 100 (dBZ / rainfall)
  type: 'light' | 'moderate' | 'heavy' | 'storm';
}

export interface RadarFrame {
  id: string;
  timestamp: string;
  relativeTime: string; // e.g. "-30 min", "Now", "+30 min"
  points: RadarPoint[];
  isForecast?: boolean;
}

export interface AirQualityReading {
  region: Region;
  psi: number;
  pm25: number;
  pm10: number;
  o3: number;
  no2: number;
  so2: number;
  co: number;
  status: 'Good' | 'Moderate' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
}

export interface AirQualityData {
  timestamp: string;
  overallPsi: number;
  overallCategory: 'Good' | 'Moderate' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
  readings: Record<Region, AirQualityReading>;
  healthAdvisory: string;
  maintenanceNotice?: string;
}

export interface WeatherAlert {
  id: string;
  type: 'heavy-rain' | 'lightning' | 'flood' | 'haze' | 'uv' | 'wind';
  severity: 'advisory' | 'warning' | 'severe';
  title: string;
  description: string;
  issuedAt: string;
  validUntil: string;
  affectedAreas: string[];
  recommendedAction: string;
}

export interface DayForecast {
  date: string;
  dayOfWeek: string;
  condition: WeatherCondition;
  tempMin: number;
  tempMax: number;
  humidityMin: number;
  humidityMax: number;
  wind: string;
  rainProb: number;
  description: string;
}

export type HazeRiskLevel = 'Low' | 'Moderate' | 'Elevated' | 'High' | 'Severe';

export interface HazeHotspotInfo {
  sumatraHotspots: number;
  kalimantanHotspots: number;
  prevailingWindDirection: string;
  smokePlumeRisk: HazeRiskLevel;
  transboundarySummary: string;
  lastSatellitePass: string;
}

export type PersonaMode = 'executive' | 'walking' | 'fitness' | 'maritime' | 'logistics' | 'commuter';

export interface KallangWalkingRoute {
  id: string;
  name: string;
  distanceKm: number;
  estimatedWalkMins: number;
  shadeRatio: number; // e.g. 70 (%)
  shelterStatus: '100% Fully Covered' | 'High (Underpasses/Pavilions)' | 'Moderate (Trees/Gazebos)' | 'Open Waterfront';
  surfaceType: string;
  suitabilityScore: number;
  highlight: string;
  rainContingency: string;
  currentRecommendation: string;
}

export type WbgtFlag = 'normal' | 'moderate' | 'high' | 'very-high';

export interface StationTelemetry {
  id: string;
  name: string;
  region: Region;
  temp: number;
  feelsLike: number;
  humidity: number;
  dewPoint: number;
  wbgt: number;
  wbgtFlag: WbgtFlag;
  windSpeed: number;
  windGust: number;
  windDirection: string;
  pressureHpa: number;
  rainfall1h: number;
  uvIndex: number;
  visibilityKm: number;
  condition: WeatherCondition;
}

export interface RainMinutePrediction {
  minuteOffset: number; // 0 to 120
  timeLabel: string;
  probability: number;
  intensityMmH: number; // mm/hour
  intensityLabel: 'None' | 'Light' | 'Moderate' | 'Heavy';
}

export interface ActivitySuitability {
  id: string;
  name: string;
  icon: string;
  score: number; // 0 - 100
  status: 'Prime' | 'Favorable' | 'Caution' | 'Unfavorable';
  summary: string;
  advice: string;
}

export interface LightningEvent {
  id: string;
  distanceKm: number;
  bearing: string;
  type: 'Cloud-to-Ground' | 'Intra-Cloud';
  timestamp: string;
  intensityKa: number;
}

export type MainTab = 'overview' | '2h-nowcast' | '24h-forecast' | 'rain-radar' | '4day-outlook' | 'air-quality';
export type BottomNavTab = 'home' | 'weather' | 'radar' | 'climate' | 'alerts';
