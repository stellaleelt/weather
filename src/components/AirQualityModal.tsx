import React from 'react';
import {
  X,
  Wind,
  ShieldAlert,
  Info,
  CheckCircle,
  AlertCircle,
  Activity,
  Heart,
  Baby,
  User,
} from 'lucide-react';
import { AirQualityData, Region } from '../types';

interface AirQualityModalProps {
  airQuality: AirQualityData;
  isOpen: boolean;
  onClose: () => void;
}

export const AirQualityModal: React.FC<AirQualityModalProps> = ({
  airQuality,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const regions: Region[] = ['North', 'South', 'East', 'West', 'Central'];

  const getPsiColor = (psi: number) => {
    if (psi <= 50) return { bg: 'bg-emerald-500', text: 'text-emerald-700', bgLight: 'bg-emerald-50', border: 'border-emerald-200' };
    if (psi <= 100) return { bg: 'bg-sky-500', text: 'text-sky-700', bgLight: 'bg-sky-50', border: 'border-sky-200' };
    if (psi <= 200) return { bg: 'bg-amber-500', text: 'text-amber-700', bgLight: 'bg-amber-50', border: 'border-amber-200' };
    if (psi <= 300) return { bg: 'bg-orange-500', text: 'text-orange-700', bgLight: 'bg-orange-50', border: 'border-orange-200' };
    return { bg: 'bg-red-500', text: 'text-red-700', bgLight: 'bg-red-50', border: 'border-red-200' };
  };

  const overallColor = getPsiColor(airQuality.overallPsi);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-md px-5 py-4 border-b border-slate-100 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <Wind className="w-5 h-5 text-[#004B87]" />
            <h2 className="text-lg font-bold text-slate-900">
              Singapore Air Quality & 24-hr PSI
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Main PSI Status Hero */}
          <div className={`rounded-xl p-5 border ${overallColor.bgLight} ${overallColor.border} flex items-center justify-between`}>
            <div>
              <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider block">
                Singapore Overall 24-hr PSI
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-extrabold text-slate-900">
                  {airQuality.overallPsi}
                </span>
                <span className={`text-sm font-bold uppercase ${overallColor.text}`}>
                  {airQuality.overallCategory}
                </span>
              </div>
              <span className="text-xs text-slate-500 mt-1 block">
                {airQuality.timestamp}
              </span>
            </div>

            <div className="w-16 h-16 rounded-full border-4 border-slate-200 flex items-center justify-center relative shadow-inner">
              <div
                className={`w-12 h-12 rounded-full ${overallColor.bg} flex items-center justify-center text-white font-bold text-sm`}
              >
                PSI
              </div>
            </div>
          </div>

          {/* Regional Readings Table */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">
              Regional Air Quality Readings
            </h3>

            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <tr>
                    <th className="p-3">Region</th>
                    <th className="p-3 text-center">24-hr PSI</th>
                    <th className="p-3 text-center">1-hr PM2.5 (µg/m³)</th>
                    <th className="p-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {regions.map((region) => {
                    const r = airQuality.readings[region];
                    const color = getPsiColor(r.psi);
                    return (
                      <tr key={region} className="hover:bg-slate-50/50">
                        <td className="p-3 font-bold text-slate-900">{region}</td>
                        <td className="p-3 text-center font-bold text-slate-800">
                          {r.psi}
                        </td>
                        <td className="p-3 text-center text-slate-700 font-semibold">
                          {r.pm25}
                        </td>
                        <td className="p-3 text-right">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${color.bgLight} ${color.text} border ${color.border}`}
                          >
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pollutant breakdown */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">
              Sub-Index Pollutants (National Average)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
                <span className="text-[10px] text-slate-500 font-semibold block">PM10</span>
                <span className="text-sm font-bold text-slate-800">25 µg/m³</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
                <span className="text-[10px] text-slate-500 font-semibold block">Ozone (O3)</span>
                <span className="text-sm font-bold text-slate-800">38 µg/m³</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
                <span className="text-[10px] text-slate-500 font-semibold block">Nitrogen (NO2)</span>
                <span className="text-sm font-bold text-slate-800">22 µg/m³</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
                <span className="text-[10px] text-slate-500 font-semibold block">Carbon (CO)</span>
                <span className="text-sm font-bold text-slate-800">0.5 mg/m³</span>
              </div>
            </div>
          </div>

          {/* Health Advisory Guidelines */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900">
              Activity & Health Advisory
            </h3>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                <User className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-900 block">Healthy Persons:</span>
                  <span className="text-slate-600">Normal outdoor activity may be continued.</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                <Heart className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-900 block">Elderly & Vulnerable Persons:</span>
                  <span className="text-slate-600">Normal activity permitted; monitor health if strenuous exercises are planned.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#004B87] hover:bg-[#003d6d] text-white rounded-lg text-xs font-bold transition-colors"
          >
            Close Air Quality Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
