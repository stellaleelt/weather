import React from 'react';
import {
  Calendar,
  Thermometer,
  Droplets,
  Wind,
  Sun,
  CloudRain,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { OUTLOOK_4_DAYS } from '../data/weatherData';
import { DayForecast } from '../types';
import { getWeatherIcon, formatTemp } from '../utils/weatherIcons';

interface ClimateOutlookViewProps {
  outlook?: DayForecast[];
  unit: 'C' | 'F';
}

export const ClimateOutlookView: React.FC<ClimateOutlookViewProps> = ({
  outlook = OUTLOOK_4_DAYS,
  unit,
}) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#004B87]">
          4-Day Outlook & Climate
        </h1>
        <p className="text-slate-600 text-xs sm:text-sm mt-1">
          Medium-range outlook by Meteorological Service Singapore (MSS).
        </p>
      </div>

      {/* 4-Day Outlook Cards */}
      <div className="space-y-3">
        {outlook.map((day, index) => {
          const minT =
            unit === 'F'
              ? Math.round((day.tempMin * 9) / 5 + 32)
              : day.tempMin;
          const maxT =
            unit === 'F'
              ? Math.round((day.tempMax * 9) / 5 + 32)
              : day.tempMax;

          return (
            <div
              key={index}
              className="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-5 shadow-xs hover:border-slate-300 transition-colors space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 text-base">
                    {day.date}
                  </span>
                  <span className="text-xs text-slate-500 block font-medium">
                    {day.condition}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="font-extrabold text-slate-900 text-base sm:text-lg">
                      {maxT}°{unit}
                    </span>
                    <span className="text-xs text-slate-500 block font-semibold">
                      Min {minT}°{unit}
                    </span>
                  </div>

                  <div className="p-2 rounded-xl bg-slate-50 text-slate-700">
                    {getWeatherIcon(day.condition, 'w-7 h-7 text-slate-800')}
                  </div>
                </div>
              </div>

              {/* Progress Temperature & Rain bar */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span className="flex items-center gap-1">
                    <CloudRain className="w-3.5 h-3.5 text-sky-600" />
                    {day.rainProb}% Rain Probability
                  </span>
                  <span className="flex items-center gap-1">
                    <Wind className="w-3.5 h-3.5 text-slate-400" />
                    {day.wind}
                  </span>
                </div>

                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                  <div
                    className="bg-sky-500 rounded-full"
                    style={{ width: `${day.rainProb}%` }}
                  />
                </div>
              </div>

              <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg italic">
                {day.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Southwest Monsoon Climate Overview Box */}
      <div className="bg-gradient-to-br from-slate-900 to-[#002B55] text-white rounded-2xl p-5 sm:p-6 shadow-md space-y-4">
        <div className="flex items-center gap-2 text-sky-300 font-bold text-sm">
          <TrendingUp className="w-4 h-4" />
          <span>Singapore Seasonal Climate Context</span>
        </div>

        <h3 className="text-lg font-bold text-white">
          Southwest Monsoon Season (June – September)
        </h3>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Singapore is currently experiencing the Southwest Monsoon. Prevailing
          winds blow predominantly from the southeast or southwest. Short-duration
          moderate to heavy thundery showers are common between late morning and
          afternoon due to strong solar heating and localized sea breeze convergence.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-white/15 text-center">
          <div className="bg-white/10 rounded-lg p-2.5">
            <span className="text-[10px] text-sky-200 uppercase tracking-wider block font-semibold">
              Avg Daily Temp
            </span>
            <span className="font-bold text-sm sm:text-base text-white">
              27.8°C (82°F)
            </span>
          </div>
          <div className="bg-white/10 rounded-lg p-2.5">
            <span className="text-[10px] text-sky-200 uppercase tracking-wider block font-semibold">
              Avg Rainfall Days
            </span>
            <span className="font-bold text-sm sm:text-base text-white">
              14 - 16 Days/Mo
            </span>
          </div>
          <div className="bg-white/10 rounded-lg p-2.5 col-span-2 sm:col-span-1">
            <span className="text-[10px] text-sky-200 uppercase tracking-wider block font-semibold">
              Relative Humidity
            </span>
            <span className="font-bold text-sm sm:text-base text-white">
              60% - 94%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
