import React, { useState } from 'react';
import { X, AlertTriangle, ChevronRight, Wind } from 'lucide-react';
import { WeatherAlert } from '../types';

interface AdvisoryBannerProps {
  alerts: WeatherAlert[];
  maintenanceNotice?: string;
  onOpenAlerts: () => void;
  onOpenAirQuality: () => void;
}

export const AdvisoryBanner: React.FC<AdvisoryBannerProps> = ({
  alerts,
  maintenanceNotice,
  onOpenAlerts,
  onOpenAirQuality,
}) => {
  const [isDismissed, setIsDismissed] = useState(false);

  if (isDismissed) return null;

  const activeHeavyAlert = alerts.find((a) => a.severity === 'warning');

  return (
    <div className="bg-[#1e293b] text-slate-100 px-4 py-3 border-b border-slate-700/80 shadow-inner">
      <div className="max-w-4xl mx-auto flex items-start justify-between gap-3 text-xs leading-relaxed">
        {/* Notice Content */}
        <div className="flex-1 flex items-start gap-2.5">
          {activeHeavyAlert ? (
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 animate-bounce" />
          ) : (
            <Wind className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
          )}

          <div className="space-y-1">
            <p className="text-slate-200 text-[12px] leading-snug">
              {activeHeavyAlert ? (
                <span className="font-semibold text-amber-300">
                  {activeHeavyAlert.title}:{' '}
                </span>
              ) : null}
              {activeHeavyAlert
                ? activeHeavyAlert.description
                : maintenanceNotice ||
                  'Air quality readings (24-hour PSI and 1-hour PM2.5) may not be up to date from 10pm on 20 August to 12am on 21 August, due to scheduled maintenance. We apologise for any inconvenience caused.'}
            </p>

            <div className="flex items-center gap-3 pt-0.5">
              {activeHeavyAlert && (
                <button
                  onClick={onOpenAlerts}
                  className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:text-amber-200 underline text-[11px]"
                >
                  View Warning Details <ChevronRight className="w-3 h-3" />
                </button>
              )}
              <button
                onClick={onOpenAirQuality}
                className="inline-flex items-center gap-1 font-semibold text-sky-300 hover:text-sky-200 underline text-[11px]"
              >
                Check Regional PSI Status <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Close Button matching screenshot */}
        <button
          onClick={() => setIsDismissed(true)}
          className="text-slate-400 hover:text-slate-200 p-1 rounded-md hover:bg-slate-700/50 transition-colors"
          title="Dismiss notification"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
