import React from 'react';
import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudDrizzle,
  CloudRain,
  CloudLightning,
  Wind,
  CloudFog,
  LucideProps,
} from 'lucide-react';
import { WeatherCondition } from '../types';

export function getWeatherIcon(
  condition: WeatherCondition | string,
  className: string = 'w-6 h-6',
  props?: LucideProps
): React.ReactElement {
  const norm = condition.toLowerCase();

  if (norm.includes('thundery') || norm.includes('thunder') || norm.includes('lightning') || norm.includes('storm')) {
    return <CloudLightning className={className} {...props} />;
  }
  if (norm.includes('heavy shower') || norm.includes('heavy rain')) {
    return <CloudRain className={className} {...props} />;
  }
  if (norm.includes('passing shower') || norm.includes('light shower') || norm.includes('shower') || norm.includes('drizzle')) {
    return <CloudDrizzle className={className} {...props} />;
  }
  if (norm.includes('partly cloudy') || norm.includes('scattered')) {
    if (norm.includes('night')) {
      return <CloudMoon className={className} {...props} />;
    }
    return <CloudSun className={className} {...props} />;
  }
  if (norm.includes('cloudy') || norm.includes('overcast')) {
    return <Cloud className={className} {...props} />;
  }
  if (norm.includes('hazy') || norm.includes('fog') || norm.includes('mist')) {
    return <CloudFog className={className} {...props} />;
  }
  if (norm.includes('wind')) {
    return <Wind className={className} {...props} />;
  }
  if (norm.includes('night')) {
    return <Moon className={className} {...props} />;
  }
  return <Sun className={className} {...props} />;
}

export function getWeatherBadgeColor(condition: WeatherCondition | string): {
  bg: string;
  text: string;
  border: string;
} {
  const norm = condition.toLowerCase();
  if (norm.includes('thundery') || norm.includes('storm')) {
    return {
      bg: 'bg-amber-50 text-amber-900 border-amber-300',
      text: 'text-amber-700',
      border: 'border-amber-400',
    };
  }
  if (norm.includes('rain') || norm.includes('shower')) {
    return {
      bg: 'bg-sky-50 text-sky-900 border-sky-300',
      text: 'text-sky-700',
      border: 'border-sky-400',
    };
  }
  if (norm.includes('fair') || norm.includes('sunny')) {
    return {
      bg: 'bg-amber-50 text-amber-800 border-amber-200',
      text: 'text-amber-600',
      border: 'border-amber-300',
    };
  }
  return {
    bg: 'bg-slate-100 text-slate-800 border-slate-200',
    text: 'text-slate-600',
    border: 'border-slate-300',
  };
}

export function formatTemp(celsius: number, unit: 'C' | 'F'): string {
  if (unit === 'F') {
    return `${Math.round((celsius * 9) / 5 + 32)}°F`;
  }
  return `${Math.round(celsius)}°C`;
}

export function formatSpeed(kmh: number, unit: 'kmh' | 'mph' | 'knots'): string {
  if (unit === 'mph') {
    return `${Math.round(kmh * 0.621371)} mph`;
  }
  if (unit === 'knots') {
    return `${Math.round(kmh * 0.539957)} kts`;
  }
  return `${Math.round(kmh)} km/h`;
}
