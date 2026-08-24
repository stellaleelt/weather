import React, { useState } from 'react';
import {
  Thermometer,
  Droplets,
  Wind,
  Sunrise as SunriseIcon,
  Sunset as SunsetIcon,
  Grid,
  Waves,
  Calendar,
  AlertCircle,
  Info,
} from 'lucide-react';
import { Forecast24hData, ForecastInterval } from '../types';
import { getWeatherIcon, formatTemp } from '../utils/weatherIcons';

interface Forecast24hViewProps {
  forecast: Forecast24hData;
  unit: 'C' | 'F';
  speedUnit: 'kmh' | 'mph' | 'knots';
}

export const Forecast24hView: React.FC<Forecast24hViewProps> = ({
  forecast,
  unit,
}) => {
  const [selectedInterval, setSelectedInterval] =
    useState<ForecastInterval | null>(null);
  const [hoveredTideHour, setHoveredTideHour] = useState<number | null>(null);

  const minTemp =
    unit === 'F'
      ? Math.round((forecast.tempRange.min * 9) / 5 + 32)
      : forecast.tempRange.min;
  const maxTemp =
    unit === 'F'
      ? Math.round((forecast.tempRange.max * 9) / 5 + 32)
      : forecast.tempRange.max;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Section matching Screenshot 1 & 3 */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#004B87]">
          24-Hour Forecast
        </h1>
        <p className="text-slate-600 text-xs sm:text-sm mt-1">
          Issued at {forecast.issuedAt}. Valid from {forecast.validFrom} to{' '}
          {forecast.validTo}.
        </p>
      </div>

      {/* General Summary Card matching Screenshot 1 & 3 */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
        <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
          General Summary
        </h2>
        <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
          {forecast.generalSummary}
        </p>

        {/* Pill Tags matching Screenshot 1 & 3 */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          {/* Temperature Range Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 text-slate-800 border border-sky-200/80 text-xs font-semibold">
            <Thermometer className="w-4 h-4 text-[#004B87]" />
            <span>
              {minTemp}°{unit} - {maxTemp}°{unit}
            </span>
          </div>

          {/* Humidity Range Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 text-slate-800 border border-sky-200/80 text-xs font-semibold">
            <Droplets className="w-4 h-4 text-[#004B87]" />
            <span>
              {forecast.humidityRange.min}% - {forecast.humidityRange.max}%
            </span>
          </div>
        </div>
      </div>

      {/* Interval Forecast Section matching Screenshot 1 & 3 */}
      <div className="space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#004B87] tracking-tight">
          Interval Forecast
        </h2>

        <div className="space-y-3">
          {forecast.intervals.map((interval) => {
            const hasThunderWarning =
              interval.warningLevel === 'amber' ||
              interval.condition.toLowerCase().includes('thundery');
            const hasYellowWarning = interval.warningLevel === 'yellow';

            return (
              <div
                key={interval.id}
                onClick={() =>
                  setSelectedInterval(
                    selectedInterval?.id === interval.id ? null : interval
                  )
                }
                className={`bg-white rounded-xl border p-4 shadow-xs transition-all duration-200 cursor-pointer relative overflow-hidden ${
                  hasThunderWarning
                    ? 'border-slate-200/90 hover:border-amber-300'
                    : 'border-slate-200/90 hover:border-slate-300'
                }`}
              >
                {/* Right highlight warning bar matching yellow line in screenshot 1 */}
                {hasThunderWarning && (
                  <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-amber-400" />
                )}
                {hasYellowWarning && (
                  <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-amber-300" />
                )}

                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="font-semibold text-xs sm:text-sm text-slate-700">
                    {interval.timeRange}
                  </span>
                  <div className="text-slate-800">
                    {getWeatherIcon(interval.condition, 'w-5 h-5 text-slate-800')}
                  </div>
                </div>

                <div className="pt-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm sm:text-base">
                      {interval.condition}
                    </span>
                    {interval.rainProb >= 60 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-200">
                        {interval.rainProb}% Rain Prob
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-2.5 text-xs text-slate-600 font-medium">
                    <div className="flex items-center gap-1.5">
                      <Thermometer className="w-3.5 h-3.5 text-slate-400" />
                      <span>{formatTemp(interval.temp, unit)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 pr-2">
                      <Wind className="w-3.5 h-3.5 text-slate-400" />
                      <span>{interval.wind}</span>
                    </div>
                  </div>

                  {/* Expanded Interval description */}
                  {selectedInterval?.id === interval.id && interval.details && (
                    <div className="mt-3 pt-2 border-t border-slate-100 text-xs text-slate-600 italic flex items-start gap-1.5 bg-slate-50 p-2 rounded-lg">
                      <Info className="w-3.5 h-3.5 text-[#004B87] shrink-0 mt-0.5" />
                      <span>{interval.details}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sunrise & Sunset Row matching Screenshot 1 & 3 */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {/* Sunrise Card */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-100/70 flex items-center justify-center text-sky-700 shrink-0">
            <SunriseIcon className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-semibold block">
              Sunrise
            </span>
            <span className="text-sm sm:text-base font-bold text-slate-900">
              {forecast.sunrise}
            </span>
          </div>
        </div>

        {/* Sunset Card */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
            <SunsetIcon className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-semibold block">
              Sunset
            </span>
            <span className="text-sm sm:text-base font-bold text-slate-900">
              {forecast.sunset}
            </span>
          </div>
        </div>
      </div>

      {/* Tide Timings Card matching Screenshot 1 & 3 */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="text-slate-700">
              <Grid className="w-4 h-4 text-slate-800" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
              Tide Timings
            </h3>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            Tanjong Pagar Station
          </span>
        </div>

        {/* Main High & Low text matching screenshot */}
        <div className="text-xs sm:text-sm text-slate-700 flex flex-wrap items-center justify-between gap-2 py-1">
          <div>
            <span className="font-semibold text-slate-900">High:</span>{' '}
            {forecast.tideTimings.high1.time} ({forecast.tideTimings.high1.height})
          </div>
          <div>
            <span className="font-semibold text-slate-900">Low:</span>{' '}
            {forecast.tideTimings.low1.time} ({forecast.tideTimings.low1.height})
          </div>
        </div>

        {/* Interactive Tidal Wave SVG Curve */}
        <div className="pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
            <span className="flex items-center gap-1">
              <Waves className="w-3.5 h-3.5 text-sky-600" />
              24-Hour Tidal Curve (Meters above datum)
            </span>
            <span>
              {hoveredTideHour !== null
                ? `Height: ${forecast.tideTimings.hourlyData[hoveredTideHour]?.height}m at ${forecast.tideTimings.hourlyData[hoveredTideHour]?.label}`
                : 'Scrub wave to inspect'}
            </span>
          </div>

          <div className="h-20 sm:h-24 w-full bg-sky-50/40 rounded-lg p-2 relative overflow-hidden border border-sky-100">
            <svg
              viewBox="0 0 300 70"
              preserveAspectRatio="none"
              className="w-full h-full"
            >
              <defs>
                <linearGradient id="tideGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0284c7" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0.05" />
                </linearGradient>
              </defs>

              {/* Sine Wave Tide Path */}
              <path
                d="M 0 35 C 35 55, 60 65, 80 40 C 110 10, 140 10, 170 35 C 200 65, 230 65, 260 25 C 280 15, 295 25, 300 35 L 300 70 L 0 70 Z"
                fill="url(#tideGradient)"
              />
              <path
                d="M 0 35 C 35 55, 60 65, 80 40 C 110 10, 140 10, 170 35 C 200 65, 230 65, 260 25 C 280 15, 295 25, 300 35"
                fill="none"
                stroke="#0284c7"
                strokeWidth="2"
              />

              {/* High / Low Points */}
              <circle cx="130" cy="15" r="3.5" fill="#004B87" />
              <circle cx="205" cy="55" r="3.5" fill="#0284c7" />
              <circle cx="270" cy="18" r="3.5" fill="#004B87" />
            </svg>

            {/* Time labels below wave */}
            <div className="flex items-center justify-between text-[9px] font-semibold text-slate-400 mt-1 px-1">
              <span>12 AM</span>
              <span>6 AM</span>
              <span className="text-[#004B87] font-bold">10:30 AM (High)</span>
              <span className="text-sky-700 font-bold">4:15 PM (Low)</span>
              <span>12 AM</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
