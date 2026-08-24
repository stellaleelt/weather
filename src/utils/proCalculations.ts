import {
  SubDistrict,
  StationTelemetry,
  RainMinutePrediction,
  ActivitySuitability,
  LightningEvent,
  KallangWalkingRoute,
  HazeHotspotInfo,
  HazeRiskLevel,
  WbgtFlag,
  WeatherCondition,
  Region,
} from '../types';

/**
 * Calculates Wet Bulb Globe Temperature (WBGT) approximation from Air Temp & Relative Humidity.
 * Formula adapted for tropical Singapore climate as utilized by NEA & SAF Heat Injury Prevention.
 */
export function calculateWBGT(tempC: number, humidityPct: number): { wbgt: number; flag: WbgtFlag } {
  // Vapor pressure in hPa
  const e = (humidityPct / 100) * 6.105 * Math.exp((17.27 * tempC) / (237.7 + tempC));
  // WBGT formula approximation: 0.567 * Ta + 0.393 * e + 3.94
  const rawWbgt = 0.567 * tempC + 0.393 * e + 3.94;
  const wbgt = Math.round(rawWbgt * 10) / 10;

  let flag: WbgtFlag = 'normal';
  if (wbgt >= 35.0) flag = 'very-high';
  else if (wbgt >= 33.0) flag = 'high';
  else if (wbgt >= 31.0) flag = 'moderate';
  else flag = 'normal';

  return { wbgt, flag };
}

export function getWbgtFlagColor(flag: WbgtFlag): {
  bg: string;
  text: string;
  border: string;
  badgeBg: string;
  label: string;
  recommendation: string;
} {
  switch (flag) {
    case 'very-high':
      return {
        bg: 'bg-red-50',
        text: 'text-red-700',
        border: 'border-red-300',
        badgeBg: 'bg-red-600 text-white',
        label: 'Very High (Red Flag)',
        recommendation: 'Extreme heat strain. Avoid continuous strenuous unshaded outdoor training.',
      };
    case 'high':
      return {
        bg: 'bg-orange-50',
        text: 'text-orange-800',
        border: 'border-orange-300',
        badgeBg: 'bg-orange-500 text-white',
        label: 'High (Orange Flag)',
        recommendation: 'High risk of heat injury. Plan mandatory rest of 15 min every 45 min.',
      };
    case 'moderate':
      return {
        bg: 'bg-amber-50',
        text: 'text-amber-800',
        border: 'border-amber-300',
        badgeBg: 'bg-amber-500 text-white',
        label: 'Moderate (Yellow Flag)',
        recommendation: 'Moderate heat stress. Maintain frequent hydration intervals.',
      };
    case 'normal':
    default:
      return {
        bg: 'bg-emerald-50',
        text: 'text-emerald-800',
        border: 'border-emerald-300',
        badgeBg: 'bg-emerald-600 text-white',
        label: 'Normal (White/Green Flag)',
        recommendation: 'Low risk of heat strain. Normal hydration routines recommended.',
      };
  }
}

/**
 * Generate 120-minute minute-by-minute precipitation curve based on current location data
 */
export function generateMinuteRainForecast(
  subdistrict: SubDistrict | null,
  generalRainProb: number
): RainMinutePrediction[] {
  const rainProb = subdistrict ? subdistrict.rainProbability : generalRainProb;
  const cond = subdistrict ? subdistrict.condition.toLowerCase() : '';
  const isCurrentlyRaining =
    cond.includes('shower') || cond.includes('rain') || cond.includes('thunder') || rainProb > 60;

  const now = new Date();
  const predictions: RainMinutePrediction[] = [];

  // Generate 12 intervals (every 10 minutes for 120 mins)
  for (let i = 0; i <= 120; i += 10) {
    const time = new Date(now.getTime() + i * 60000);
    const timeLabel = time.toLocaleTimeString('en-SG', { hour: 'numeric', minute: '2-digit' });

    let prob = rainProb;
    let intensityMmH = 0;

    if (isCurrentlyRaining) {
      // If currently raining, intensity might peak around min 15-30 then taper off
      const decay = Math.cos((i / 120) * Math.PI);
      prob = Math.max(10, Math.min(95, Math.round(rainProb * 0.9 + decay * 15)));
      intensityMmH = Math.max(0, Math.round((prob / 10) * (1.2 + Math.sin(i / 20)) * 10) / 10);
    } else {
      // If not raining, check if convective shower develops
      const wave = Math.sin((i / 120) * Math.PI);
      prob = Math.max(5, Math.min(90, Math.round(rainProb + wave * 25)));
      intensityMmH = prob > 50 ? Math.round(((prob - 50) / 10) * 1.5 * 10) / 10 : 0;
    }

    let intensityLabel: 'None' | 'Light' | 'Moderate' | 'Heavy' = 'None';
    if (intensityMmH > 15) intensityLabel = 'Heavy';
    else if (intensityMmH > 4) intensityLabel = 'Moderate';
    else if (intensityMmH > 0.2) intensityLabel = 'Light';

    predictions.push({
      minuteOffset: i,
      timeLabel,
      probability: prob,
      intensityMmH,
      intensityLabel,
    });
  }

  return predictions;
}

/**
 * Generate 8 Core Monitoring Stations Telemetry for the Command Matrix
 */
export function getCoreStationTelemetries(
  baseTemp: number,
  baseHumidity: number,
  baseWind: number
): StationTelemetry[] {
  const stations: Array<{
    id: string;
    name: string;
    region: Region;
    tempOffset: number;
    humidityOffset: number;
    windOffset: number;
    cond: WeatherCondition;
    pressure: number;
    rain: number;
  }> = [
    {
      id: 'S24',
      name: 'Changi International Airport',
      region: 'East',
      tempOffset: 0.2,
      humidityOffset: -3,
      windOffset: 6,
      cond: 'Fair',
      pressure: 1010.4,
      rain: 0.0,
    },
    {
      id: 'S109',
      name: 'Marina Barrage / Bay South',
      region: 'South',
      tempOffset: 0.8,
      humidityOffset: -2,
      windOffset: 4,
      cond: 'Partly Cloudy',
      pressure: 1010.8,
      rain: 0.0,
    },
    {
      id: 'S104',
      name: 'Woodlands Checkpoint / Causeway',
      region: 'North',
      tempOffset: -0.6,
      humidityOffset: 8,
      windOffset: 2,
      cond: 'Thundery Showers',
      pressure: 1009.8,
      rain: 14.2,
    },
    {
      id: 'S44',
      name: 'Jurong Island Petrochemical Hub',
      region: 'West',
      tempOffset: 0.4,
      humidityOffset: -4,
      windOffset: 5,
      cond: 'Partly Cloudy',
      pressure: 1010.2,
      rain: 0.0,
    },
    {
      id: 'S115',
      name: 'Tengah Airbase / Choa Chu Kang',
      region: 'West',
      tempOffset: -0.3,
      humidityOffset: 5,
      windOffset: 3,
      cond: 'Moderate Rain',
      pressure: 1010.0,
      rain: 6.8,
    },
    {
      id: 'S111',
      name: 'Newton / Orchard Central',
      region: 'Central',
      tempOffset: 1.1,
      humidityOffset: 2,
      windOffset: -2,
      cond: 'Partly Cloudy',
      pressure: 1010.6,
      rain: 0.2,
    },
    {
      id: 'S107',
      name: 'Pasir Ris Coast / Pulau Ubin',
      region: 'East',
      tempOffset: 0.0,
      humidityOffset: 1,
      windOffset: 4,
      cond: 'Passing Showers',
      pressure: 1010.3,
      rain: 1.4,
    },
    {
      id: 'S60',
      name: 'Sentosa Cove / Southern Islands',
      region: 'South',
      tempOffset: 0.5,
      humidityOffset: -1,
      windOffset: 7,
      cond: 'Fair',
      pressure: 1010.9,
      rain: 0.0,
    },
  ];

  return stations.map((st) => {
    const temp = Math.round((baseTemp + st.tempOffset) * 10) / 10;
    const humidity = Math.min(98, Math.max(50, baseHumidity + st.humidityOffset));
    const windSpeed = Math.max(4, baseWind + st.windOffset);
    const windGust = Math.round(windSpeed * 1.5);
    const { wbgt, flag } = calculateWBGT(temp, humidity);
    const dewPoint = Math.round((temp - (100 - humidity) / 5) * 10) / 10;

    return {
      id: st.id,
      name: st.name,
      region: st.region,
      temp,
      feelsLike: Math.round(temp + 4),
      humidity,
      dewPoint,
      wbgt,
      wbgtFlag: flag,
      windSpeed,
      windGust,
      windDirection: 'SW',
      pressureHpa: st.pressure,
      rainfall1h: st.rain,
      uvIndex: temp > 31 ? 7 : 4,
      visibilityKm: st.rain > 5 ? 6.5 : 10.0,
      condition: st.cond,
    };
  });
}

/**
 * Compute Activity Suitability Scores (0-100)
 */
export function computeActivitySuitabilities(
  temp: number,
  humidity: number,
  wbgtFlag: WbgtFlag,
  rainProb: number,
  windKmh: number,
  psi: number
): ActivitySuitability[] {
  // 0. Walking & Kallang PCN Stroll
  let walkScore = 96;
  if (rainProb > 60) walkScore -= 35;
  else if (rainProb > 40) walkScore -= 15;
  if (wbgtFlag === 'very-high') walkScore -= 35;
  else if (wbgtFlag === 'high') walkScore -= 20;
  else if (wbgtFlag === 'moderate') walkScore -= 8;
  if (psi > 100) walkScore -= 30;
  walkScore = Math.max(15, Math.min(99, walkScore));

  // 1. Running & Jogging
  let runScore = 95;
  if (wbgtFlag === 'very-high') runScore -= 45;
  else if (wbgtFlag === 'high') runScore -= 30;
  else if (wbgtFlag === 'moderate') runScore -= 15;
  if (rainProb > 70) runScore -= 40;
  else if (rainProb > 40) runScore -= 20;
  if (psi > 100) runScore -= 40;
  else if (psi > 50) runScore -= 10;
  runScore = Math.max(10, Math.min(98, runScore));

  // 2. Road Cycling
  let cycleScore = 92;
  if (rainProb > 60) cycleScore -= 45;
  if (windKmh > 30) cycleScore -= 25;
  if (wbgtFlag === 'very-high' || wbgtFlag === 'high') cycleScore -= 25;
  cycleScore = Math.max(10, Math.min(98, cycleScore));

  // 3. Golfing & Outdoor Events
  let golfScore = 90;
  if (rainProb > 60) golfScore -= 50;
  if (wbgtFlag === 'very-high') golfScore -= 35;
  if (temp > 33) golfScore -= 15;
  golfScore = Math.max(10, Math.min(98, golfScore));

  // 4. Marine Watersports & Boating
  let marineScore = 88;
  if (rainProb > 70) marineScore -= 45;
  if (windKmh > 35) marineScore -= 35;
  if (windKmh < 8) marineScore -= 10; // too calm for sailing
  marineScore = Math.max(10, Math.min(98, marineScore));

  // 5. Laundry Sun Drying
  let laundryScore = 85;
  if (rainProb > 50) laundryScore -= 60;
  if (humidity > 80) laundryScore -= 30;
  if (temp > 30 && rainProb < 30) laundryScore += 10;
  laundryScore = Math.max(10, Math.min(98, laundryScore));

  // 6. Drone & UAV Aerial Photography
  let droneScore = 94;
  if (windKmh > 28) droneScore -= 45;
  if (rainProb > 40) droneScore -= 50;
  droneScore = Math.max(10, Math.min(98, droneScore));

  const getStatus = (score: number): 'Prime' | 'Favorable' | 'Caution' | 'Unfavorable' => {
    if (score >= 80) return 'Prime';
    if (score >= 60) return 'Favorable';
    if (score >= 40) return 'Caution';
    return 'Unfavorable';
  };

  return [
    {
      id: 'walking-kallang',
      name: 'Walking & Kallang PCN',
      icon: 'Footprints',
      score: walkScore,
      status: getStatus(walkScore),
      summary:
        walkScore >= 75
          ? 'Great pedestrian conditions along Kallang Basin and river promenades.'
          : 'Elevated thermal load or shower risk. Consider shaded PCN sections or Sports Hub 100PLUS Promenade.',
      advice: `Shade Index: 65% • Kallang Basin Breeze: ${windKmh} km/h`,
    },
    {
      id: 'running',
      name: 'Running & Cardio',
      icon: 'Footprints',
      score: runScore,
      status: getStatus(runScore),
      summary:
        runScore >= 75
          ? 'Great outdoor training conditions with manageable thermal index.'
          : 'High heat strain or rain risk detected. Consider indoor gym or hydration breaks.',
      advice: `WBGT ${wbgtFlag.toUpperCase()} • Rain Prob: ${rainProb}%`,
    },
    {
      id: 'cycling',
      name: 'Road Cycling',
      icon: 'Bike',
      score: cycleScore,
      status: getStatus(cycleScore),
      summary:
        cycleScore >= 75
          ? 'Clean road grip and optimal crosswind speeds.'
          : 'Caution for wet asphalt patches and convective rain bands along coastal lanes.',
      advice: `Wind: ${windKmh} km/h • Surface: ${rainProb > 50 ? 'Wet/Slick' : 'Dry'}`,
    },
    {
      id: 'golf',
      name: 'Golfing & Outdoor Events',
      icon: 'Target',
      score: golfScore,
      status: getStatus(golfScore),
      summary:
        golfScore >= 75
          ? 'Dry greens and low lightning risk index.'
          : 'Thunderstorm warning proximity. Monitor lightning detection radar closely.',
      advice: `Lightning Alert: ${rainProb > 70 ? 'High Risk' : 'Clear'} • UV: ${temp > 31 ? 'High' : 'Moderate'}`,
    },
    {
      id: 'marine',
      name: 'Watersports & Boating',
      icon: 'Sailboat',
      score: marineScore,
      status: getStatus(marineScore),
      summary:
        marineScore >= 75
          ? 'Gentle coastal swell and favorable tidal window.'
          : 'Squall risk in Singapore Straits. Check life jacket and VHF marine frequency.',
      advice: `Wind: ${Math.round(windKmh * 0.54)} kts • Swell: 0.3m - 0.6m`,
    },
    {
      id: 'laundry',
      name: 'Laundry Sun-Drying',
      icon: 'SunMedium',
      score: laundryScore,
      status: getStatus(laundryScore),
      summary:
        laundryScore >= 75
          ? 'Fast drying window with strong solar radiation and dry breeze.'
          : 'High relative humidity or sudden rain probability. Use sheltered racks.',
      advice: `Humidity: ${humidity}% • Drying Window: ${rainProb < 40 ? '4-5 hrs' : '< 1 hr'}`,
    },
    {
      id: 'drone',
      name: 'Drone / UAV Flights',
      icon: 'Radio',
      score: droneScore,
      status: getStatus(droneScore),
      summary:
        droneScore >= 75
          ? 'Smooth laminar airflow below CAAS 20kt threshold.'
          : 'Turbulent convective gusts or rain moisture danger.',
      advice: `Max Gust: ${Math.round(windKmh * 1.4)} km/h • Visibility: >10 km`,
    },
  ];
}

/**
 * Nearby simulated lightning events based on radar/station conditions
 */
export function getNearbyLightningEvents(): LightningEvent[] {
  const now = new Date();
  return [
    {
      id: 'lt-1',
      distanceKm: 4.8,
      bearing: 'NW (Johor Straits / Woodlands)',
      type: 'Cloud-to-Ground',
      timestamp: new Date(now.getTime() - 2 * 60000).toLocaleTimeString('en-SG', {
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
      }),
      intensityKa: -32.4,
    },
    {
      id: 'lt-2',
      distanceKm: 7.2,
      bearing: 'N (Sembawang / Yishun)',
      type: 'Intra-Cloud',
      timestamp: new Date(now.getTime() - 5 * 60000).toLocaleTimeString('en-SG', {
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
      }),
      intensityKa: 18.1,
    },
    {
      id: 'lt-3',
      distanceKm: 12.6,
      bearing: 'W (Western Catchment / Lim Chu Kang)',
      type: 'Cloud-to-Ground',
      timestamp: new Date(now.getTime() - 9 * 60000).toLocaleTimeString('en-SG', {
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
      }),
      intensityKa: -45.0,
    },
  ];
}

/**
 * Generates an Executive Weather Intelligence Briefing for export or clipboard
 */
export function generateExecutiveBriefingText(
  locationName: string,
  temp: number,
  humidity: number,
  condition: string,
  wbgt: number,
  wbgtFlag: WbgtFlag,
  rainProb: number,
  psi: number,
  sunrise: string,
  sunset: string
): string {
  const dateStr = new Date().toLocaleDateString('en-SG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const timeStr = new Date().toLocaleTimeString('en-SG', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return `================================================================
SINGAPORE METEOROLOGICAL & CLIMATE INTELLIGENCE BRIEFING
Issued for: ${locationName}
Date: ${dateStr} | Timestamp: ${timeStr} SGT
================================================================

1. EXECUTIVE SYNOPSIS
----------------------------------------------------------------
Current Condition : ${condition}
Ambient Temp      : ${temp}°C (Heat Index / Feels Like: ${temp + 4}°C)
Relative Humidity : ${humidity}%
Precipitation Risk: ${rainProb}% in next 2-hour observation window

2. THERMAL COMFORT & WBGT SAFETY MATRIX
----------------------------------------------------------------
Wet Bulb Globe Temp (WBGT): ${wbgt}°C
Safety Category           : ${wbgtFlag.toUpperCase()} FLAG
Safety Advisory           : ${
    wbgtFlag === 'very-high'
      ? 'CRITICAL HEAT STRAIN. All non-essential outdoor physical exertion must be suspended.'
      : wbgtFlag === 'high'
      ? 'HIGH HEAT INJURY RISK. Enforce mandatory 15 min rest per 45 min outdoor activity.'
      : wbgtFlag === 'moderate'
      ? 'MODERATE HEAT STRAIN. Scheduled water hydration breaks required.'
      : 'NORMAL HEAT LOAD. Unrestricted outdoor activities.'
  }

3. ENVIRONMENTAL & AIR QUALITY INDEX
----------------------------------------------------------------
National 24-hr PSI: ${psi} (Category: ${psi <= 50 ? 'GOOD' : psi <= 100 ? 'MODERATE' : 'UNHEALTHY'})
1-hr PM2.5 Level  : 15 µg/m³ (Normal range)
UV Index Maximum  : ${temp > 31 ? '8 (Very High)' : '5 (Moderate)'}

4. SOLAR & TIDAL ASTRONOMY
----------------------------------------------------------------
First Light / Sunrise : ${sunrise} SGT
Sunset / Twilight     : ${sunset} SGT
Prevailing Wind Band  : Southwest Monsoon (12-24 km/h, gusting to 38 km/h)

================================================================
Generated by Singapore NEA Weather Pro Command Dashboard
================================================================`;
}

/**
 * 4 Key Kallang Pedestrian & Park Connector Walking Routes with Live Environmental Analysis
 */
export function getKallangWalkingRoutes(
  temp: number,
  humidity: number,
  rainProb: number,
  wbgtFlag: WbgtFlag,
  windKmh: number
): KallangWalkingRoute[] {
  const isHighHeat = wbgtFlag === 'high' || wbgtFlag === 'very-high';
  const isRaining = rainProb > 55;

  return [
    {
      id: 'sports-hub-100plus',
      name: 'Singapore Sports Hub 100PLUS Promenade (Covered Track)',
      distanceKm: 0.888,
      estimatedWalkMins: 12,
      shadeRatio: 100,
      shelterStatus: '100% Fully Covered',
      surfaceType: 'Cushioned rubberized track & smooth concourse',
      suitabilityScore: 98, // Always high because it's 100% sheltered!
      highlight: 'Weather-proof 888m sheltered oval loop encircling National Stadium with cooling river breeze.',
      rainContingency: 'Zero rain risk. Safe even during torrential tropical thunderstorms or heavy monsoon downpours.',
      currentRecommendation: isRaining
        ? '⚡ Best route choice right now — 100% dry and protected from active rain.'
        : isHighHeat
        ? '🔥 Recommended route: Shaded from direct UV sunlight with reliable ambient airflow.'
        : 'Prime for walking, jogging, or strolls anytime of day.',
    },
    {
      id: 'kallang-riverside-loop',
      name: 'Kallang Riverside Park & Basin Loop',
      distanceKm: 3.8,
      estimatedWalkMins: 45,
      shadeRatio: 60,
      shelterStatus: 'Moderate (Trees/Gazebos)',
      surfaceType: 'Interlocking concrete pavers & timber boardwalk',
      suitabilityScore: isRaining ? 45 : isHighHeat ? 72 : 94,
      highlight: 'Waterfront path flanking dragon boat waters, river otter habitats, and panoramic skyline vistas.',
      rainContingency: 'Pavilions located near Kallang Gasworks heritage site and Riverside Park Cafe (approx. 300m intervals).',
      currentRecommendation: isRaining
        ? 'Rain risk present. Keep umbrella ready or detour to Sports Hub covered loop.'
        : `Refreshing ${windKmh} km/h river breeze reduces thermal skin perception.`,
    },
    {
      id: 'tanjong-rhu-promenade',
      name: 'Tanjong Rhu Promenade to Gardens by the Bay East',
      distanceKm: 4.2,
      estimatedWalkMins: 55,
      shadeRatio: 35,
      shelterStatus: 'Open Waterfront',
      surfaceType: 'Asphalt & granite tile promenade',
      suitabilityScore: isRaining ? 35 : isHighHeat ? 60 : 90,
      highlight: 'Iconic suspension footbridge, Marina Reservoir views, and direct link to Bay East Garden.',
      rainContingency: 'Shelter under Tanjong Rhu Bridge underpass and Tanjong Rhu Lookout Tower.',
      currentRecommendation: isHighHeat
        ? 'High direct sun exposure. Best walked before 08:30 AM or after 05:45 PM.'
        : 'Open water reflection. Wear sunglasses and UV SPF50+ sunscreen.',
    },
    {
      id: 'pelton-canal-pcn',
      name: 'Pelton Canal & Kallang River PCN (towards Potong Pasir)',
      distanceKm: 5.5,
      estimatedWalkMins: 70,
      shadeRatio: 75,
      shelterStatus: 'High (Underpasses/Pavilions)',
      surfaceType: 'Smooth asphalt Park Connector (PCN)',
      suitabilityScore: isRaining ? 60 : isHighHeat ? 85 : 95,
      highlight: 'Lush tree canopy of mature angsana and rain trees running alongside the canal.',
      rainContingency: 'Continuous shelter underneath PIE highway, Nicoll Highway, and Aljunied road viaducts.',
      currentRecommendation:
        'Maximum tree shade along Kallang. Excellent thermal comfort during midday hours.',
    },
  ];
}

/**
 * Kallang Walking Comfort Index breakdown
 */
export function getKallangWalkComfort(
  temp: number,
  humidity: number,
  windKmh: number,
  rainProb: number,
  wbgtFlag: WbgtFlag,
  uvIndex: number
) {
  // Kallang Basin specific microclimate factors:
  // Water evaporation + river breezes provide ~1.2°C perceived cooling relative to deep inland urban canyons
  const riverCoolingDelta = Math.min(2.0, Math.max(0.5, windKmh * 0.08));
  const perceivedTemp = Math.round((temp + (humidity > 80 ? 3 : 1) - riverCoolingDelta) * 10) / 10;

  let comfortRating: 'Optimal' | 'Pleasant' | 'Warm & Humid' | 'High Thermal Strain' = 'Pleasant';
  if (wbgtFlag === 'very-high' || temp >= 34) comfortRating = 'High Thermal Strain';
  else if (wbgtFlag === 'high' || temp >= 32) comfortRating = 'Warm & Humid';
  else if (temp <= 29 && rainProb < 30) comfortRating = 'Optimal';

  const hydrationMlPer30Min = wbgtFlag === 'very-high' ? 350 : wbgtFlag === 'high' ? 250 : 180;

  return {
    perceivedTemp,
    riverCoolingDelta: Math.round(riverCoolingDelta * 10) / 10,
    comfortRating,
    hydrationMlPer30Min,
    breezeIndex: windKmh > 15 ? 'Strong Basin Wind' : windKmh > 8 ? 'Gentle River Breeze' : 'Calm',
    sunProtection:
      uvIndex >= 8
        ? 'High UV: UV Hat, Sunglasses & Sunscreen essential'
        : uvIndex >= 5
        ? 'Moderate UV: Sun protection advised for unshaded stretches'
        : 'Low UV: Minimal sun strain',
    umbrellaAdvice:
      rainProb > 60
        ? 'High Rain Chance: Carry compact umbrella or stick to 100PLUS Promenade'
        : rainProb > 30
        ? 'Slight Shower Chance: Carry light umbrella as precaution'
        : 'Dry Conditions: Walking without rain gear is favorable',
  };
}

/**
 * Kallang Hourly Walk Window Assessment
 */
export function getKallangTimeWindows(rainProb: number, temp: number) {
  return [
    {
      window: 'Morning Refresh (06:30 - 08:30)',
      rating: 'Prime Window',
      score: 95,
      badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      reason: 'Cool air (26-28°C), peaceful basin waters, and low UV levels.',
    },
    {
      window: 'Midday Stroll (11:30 - 15:30)',
      rating: rainProb > 50 ? 'Rain & Heat Caution' : 'Shade Recommended',
      score: rainProb > 50 ? 40 : 65,
      badge: 'bg-amber-100 text-amber-800 border-amber-300',
      reason: 'Direct tropical sun. Stick to Pelton Canal PCN shade or covered 100PLUS Promenade.',
    },
    {
      window: 'Sunset Promenade (17:30 - 19:30)',
      rating: 'Prime Window',
      score: 92,
      badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      reason: 'Golden hour reflections over Marina Reservoir with cool southerly breeze.',
    },
    {
      window: 'Night Serenade (20:00 - 22:30)',
      rating: 'Excellent Night Walk',
      score: 90,
      badge: 'bg-sky-100 text-sky-800 border-sky-300',
      reason: 'Well-lit waterfront boardwalk, vibrant Sports Hub lights, and refreshing night air.',
    },
  ];
}

/**
 * Haze Air Quality & PSI Categorization
 */
export function getHazePsiCategory(psi: number): {
  category: 'Good' | 'Moderate' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
  badgeBg: string;
  badgeText: string;
  border: string;
  dotColor: string;
  bgLight: string;
  headline: string;
} {
  if (psi <= 50) {
    return {
      category: 'Good',
      badgeBg: 'bg-emerald-500 text-white',
      badgeText: 'text-emerald-700',
      border: 'border-emerald-300',
      dotColor: 'bg-emerald-500',
      bgLight: 'bg-emerald-50/80',
      headline: 'Air quality is satisfactory. Normal outdoor activities can be carried out.',
    };
  }
  if (psi <= 100) {
    return {
      category: 'Moderate',
      badgeBg: 'bg-sky-500 text-white',
      badgeText: 'text-sky-700',
      border: 'border-sky-300',
      dotColor: 'bg-sky-500',
      bgLight: 'bg-sky-50/80',
      headline: 'Air quality is acceptable. Normal outdoor activities for general population.',
    };
  }
  if (psi <= 200) {
    return {
      category: 'Unhealthy',
      badgeBg: 'bg-amber-500 text-white',
      badgeText: 'text-amber-800',
      border: 'border-amber-400',
      dotColor: 'bg-amber-500',
      bgLight: 'bg-amber-50/90',
      headline: 'Haze smoke concentration elevated. Vulnerable individuals should reduce prolonged outdoor exertion.',
    };
  }
  if (psi <= 300) {
    return {
      category: 'Very Unhealthy',
      badgeBg: 'bg-orange-600 text-white',
      badgeText: 'text-orange-800',
      border: 'border-orange-500',
      dotColor: 'bg-orange-600',
      bgLight: 'bg-orange-50/90',
      headline: 'Heavy transboundary smoke haze. General population should reduce strenuous outdoor exertion.',
    };
  }
  return {
    category: 'Hazardous',
    badgeBg: 'bg-red-600 text-white',
    badgeText: 'text-red-800',
    border: 'border-red-500',
    dotColor: 'bg-red-600',
    bgLight: 'bg-red-50/90',
    headline: 'Hazardous smoke haze levels. Minimize all outdoor activities. Wear N95 masks if outdoors.',
  };
}

/**
 * NEA 1-hr PM2.5 Concentration Bands
 */
export function getPm25Band(pm25: number): {
  band: 'Band I (Normal)' | 'Band II (Elevated)' | 'Band III (High)' | 'Band IV (Very High)';
  badge: string;
  color: string;
  advice: string;
} {
  if (pm25 <= 55) {
    return {
      band: 'Band I (Normal)',
      badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      color: 'text-emerald-700',
      advice: 'Normal outdoor activities safe.',
    };
  }
  if (pm25 <= 150) {
    return {
      band: 'Band II (Elevated)',
      badge: 'bg-amber-100 text-amber-800 border-amber-300',
      color: 'text-amber-700',
      advice: 'Reduce strenuous outdoor exertion if sensitive.',
    };
  }
  if (pm25 <= 250) {
    return {
      band: 'Band III (High)',
      badge: 'bg-orange-100 text-orange-800 border-orange-300',
      color: 'text-orange-700',
      advice: 'Avoid prolonged outdoor activities.',
    };
  }
  return {
    band: 'Band IV (Very High)',
    badge: 'bg-red-100 text-red-800 border-red-300',
    color: 'text-red-700',
    advice: 'Stay indoors. Wear N95 mask if outdoors.',
  };
}

/**
 * Actionable NEA Health Guidance based on current PSI & PM2.5
 */
export function getHazeHealthGuidance(psi: number, pm25: number) {
  const isGood = psi <= 50;
  const isModerate = psi > 50 && psi <= 100;
  const isUnhealthy = psi > 100 && psi <= 200;
  const isVeryUnhealthy = psi > 200;

  return {
    generalPublic: isGood
      ? 'Normal outdoor activities, running, cycling and walks can be enjoyed as usual.'
      : isModerate
      ? 'Normal outdoor activities for healthy individuals. Stay hydrated.'
      : isUnhealthy
      ? 'Reduce prolonged or heavy outdoor physical exertion (e.g. interval runs, road cycling).'
      : 'Avoid strenuous outdoor activities. Close windows and operate indoor air purifiers (HEPA).',
    vulnerablePersons: isGood
      ? 'Safe for elderly, pregnant women, children and persons with chronic lung/heart ailments.'
      : isModerate
      ? 'Persons with asthma or respiratory conditions should have rescue medications on hand.'
      : isUnhealthy
      ? 'Elderly, pregnant women, and children should minimize outdoor exposure and avoid strenuous activities.'
      : 'Stay indoors. Keep physical activity light. Wear a well-fitted N95 mask if going outside.',
    n95Recommendation: isVeryUnhealthy
      ? 'Mandatory / Highly Recommended for any outdoor exposure'
      : isUnhealthy
      ? 'Recommended for vulnerable persons with prolonged outdoor exposure'
      : 'Not required for healthy individuals',
    outdoorPacing: isVeryUnhealthy
      ? 'Move all fitness sessions indoors or into air-conditioned gyms'
      : isUnhealthy
      ? 'Shift outdoor workouts to indoor / covered tracks (e.g. Sports Hub 100PLUS)'
      : 'Prime outdoor conditions',
  };
}

/**
 * Satellite Hotspot & Transboundary Smoke Haze Telemetry
 */
export function getHazeHotspotInfo(psi: number): HazeHotspotInfo {
  if (psi > 180) {
    return {
      sumatraHotspots: 184,
      kalimantanHotspots: 96,
      prevailingWindDirection: 'SW (220°) at 18-28 km/h',
      smokePlumeRisk: 'High',
      transboundarySummary:
        'Moderate to dense smoke haze plumes observed emanating from southern & central Sumatra, blown towards Singapore Straits by persistent Southwesterly winds.',
      lastSatellitePass: 'Himawari-9 & NOAA-20 / VIIRS (15 min ago)',
    };
  }
  if (psi > 90) {
    return {
      sumatraHotspots: 42,
      kalimantanHotspots: 28,
      prevailingWindDirection: 'S to SW (190°) at 12-20 km/h',
      smokePlumeRisk: 'Moderate',
      transboundarySummary:
        'Isolated hotspots detected in Riau and Jambi provinces. Slight haze dispersal towards southern Malacca Strait; localized afternoon smog buildup.',
      lastSatellitePass: 'Himawari-9 Satellite (25 min ago)',
    };
  }
  return {
    sumatraHotspots: 8,
    kalimantanHotspots: 12,
    prevailingWindDirection: 'SE to S (160°) at 10-18 km/h',
    smokePlumeRisk: 'Low',
    transboundarySummary:
      'Low regional hotspot activity. Clean maritime airflow from South China Sea / Singapore Straits maintaining clear skies and low particulate matter.',
    lastSatellitePass: 'Himawari-9 & Sentinel-5P (10 min ago)',
  };
}

