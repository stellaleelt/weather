import {
  NowcastData,
  Forecast24hData,
  SubDistrict,
  Region,
} from '../types';
import {
  INITIAL_NOWCAST,
  INITIAL_FORECAST_24H,
  INITIAL_SUBDISTRICTS,
} from '../data/weatherData';

export class WeatherService {
  private static calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Radius of earth in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  public static findClosestSubdistrict(lat: number, lng: number): SubDistrict {
    let closest = INITIAL_SUBDISTRICTS[0];
    let minDistance = Infinity;

    for (const sub of INITIAL_SUBDISTRICTS) {
      const dist = this.calculateDistance(lat, lng, sub.lat, sub.lng);
      if (dist < minDistance) {
        minDistance = dist;
        closest = sub;
      }
    }
    return closest;
  }

  public static getSubdistrictsByRegion(region: Region): SubDistrict[] {
    return INITIAL_SUBDISTRICTS.filter((s) => s.region === region);
  }

  public static getFormattedCurrentTime(): string {
    const now = new Date();
    return now.toLocaleTimeString('en-SG', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }

  public static getFormattedCurrentDate(): string {
    const now = new Date();
    return now.toLocaleDateString('en-SG', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  public static refreshNowcast(currentData: NowcastData = INITIAL_NOWCAST): NowcastData {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-SG', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    const dateString = now.toLocaleDateString('en-SG', {
      day: 'numeric',
      month: 'short',
    });

    // Slight dynamic jitter for realistic live updates
    const tempJitter = (Math.random() * 0.4 - 0.2);
    const humidityJitter = Math.floor(Math.random() * 3 - 1);

    const updatedSubdistricts = currentData.subDistricts.map((sub) => {
      const subTemp = Math.round((sub.temp + (Math.random() * 0.6 - 0.3)) * 10) / 10;
      const subHum = Math.min(98, Math.max(55, sub.humidity + (Math.floor(Math.random() * 3 - 1))));
      return {
        ...sub,
        temp: Math.round(subTemp),
        feelsLike: Math.round(subTemp + 4),
        humidity: subHum,
        windSpeed: Math.max(8, Math.round(sub.windSpeed + (Math.random() * 2 - 1))),
      };
    });

    return {
      ...currentData,
      lastUpdated: `Updated ${dateString}, ${timeString}`,
      generalTemp: Math.round((currentData.generalTemp + tempJitter) * 10) / 10,
      generalHumidity: Math.min(98, Math.max(50, currentData.generalHumidity + humidityJitter)),
      subDistricts: updatedSubdistricts,
    };
  }

  public static searchLocations(query: string): SubDistrict[] {
    const q = query.trim().toLowerCase();
    if (!q) return INITIAL_SUBDISTRICTS.slice(0, 10);
    return INITIAL_SUBDISTRICTS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.region.toLowerCase().includes(q) ||
        s.condition.toLowerCase().includes(q)
    );
  }
}
