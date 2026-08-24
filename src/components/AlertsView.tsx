import React, { useState } from 'react';
import {
  AlertTriangle,
  Zap,
  CloudRain,
  Sun,
  ShieldCheck,
  Bell,
  BellRing,
  Phone,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { WeatherAlert } from '../types';

interface AlertsViewProps {
  alerts: WeatherAlert[];
}

export const AlertsView: React.FC<AlertsViewProps> = ({ alerts }) => {
  const [notificationsEnabled, setNotificationsEnabled] =
    useState<boolean>(false);
  const [testNotificationSent, setTestNotificationSent] =
    useState<boolean>(false);

  const handleTestAlert = () => {
    setTestNotificationSent(true);
    setTimeout(() => {
      setTestNotificationSent(false);
    }, 4000);
  };

  const getAlertIcon = (type: WeatherAlert['type']) => {
    switch (type) {
      case 'heavy-rain':
      case 'flood':
        return <CloudRain className="w-6 h-6 text-amber-600" />;
      case 'lightning':
        return <Zap className="w-6 h-6 text-amber-500" />;
      case 'uv':
        return <Sun className="w-6 h-6 text-orange-500" />;
      default:
        return <AlertTriangle className="w-6 h-6 text-amber-600" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#004B87] flex items-center gap-2">
            <span>Weather Alerts & Warnings</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-bold">
              {alerts.length} Active
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Official warnings issued by National Environment Agency (NEA) and PUB Singapore.
          </p>
        </div>

        {/* Notification Subscription Button */}
        <button
          onClick={() => {
            setNotificationsEnabled(!notificationsEnabled);
            if (!notificationsEnabled) handleTestAlert();
          }}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors border shadow-xs ${
            notificationsEnabled
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
              : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
          }`}
        >
          {notificationsEnabled ? (
            <>
              <BellRing className="w-4 h-4 text-emerald-600 animate-bounce" />
              <span>Alerts Enabled</span>
            </>
          ) : (
            <>
              <Bell className="w-4 h-4 text-slate-500" />
              <span>Enable Push Alerts</span>
            </>
          )}
        </button>
      </div>

      {/* Simulated Notification Toast */}
      {testNotificationSent && (
        <div className="bg-amber-50 border border-amber-300 text-amber-900 p-4 rounded-xl shadow-md flex items-start gap-3 animate-in slide-in-from-top duration-300">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-bold">Heavy Thundery Showers Alert Active</p>
            <p className="text-amber-800">
              Push notification registered for your current Singapore location. You will receive alerts when lightning or heavy rainfall is detected within 5km.
            </p>
          </div>
        </div>
      )}

      {/* Alerts List */}
      <div className="space-y-4">
        {alerts.map((alert) => {
          const isWarning = alert.severity === 'warning';
          return (
            <div
              key={alert.id}
              className={`bg-white rounded-2xl border p-5 sm:p-6 shadow-xs space-y-4 relative overflow-hidden ${
                isWarning
                  ? 'border-amber-300 bg-amber-50/10'
                  : 'border-slate-200'
              }`}
            >
              {/* Colored Left Accent Bar */}
              <div
                className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                  isWarning ? 'bg-amber-400' : 'bg-sky-400'
                }`}
              />

              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`p-2.5 rounded-xl shrink-0 ${
                      isWarning ? 'bg-amber-100' : 'bg-sky-100'
                    }`}
                  >
                    {getAlertIcon(alert.type)}
                  </div>
                  <div>
                    <span
                      className={`text-[11px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md ${
                        isWarning
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-sky-100 text-sky-800 border border-sky-200'
                      }`}
                    >
                      {alert.severity}
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
                      {alert.title}
                    </h2>
                  </div>
                </div>

                <div className="text-right text-[11px] text-slate-500 font-medium shrink-0">
                  <span>Issued {alert.issuedAt}</span>
                  <span className="block text-slate-600 font-semibold">
                    Valid till {alert.validUntil}
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {alert.description}
              </p>

              {/* Affected Areas */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-700 block">
                  Affected Areas & Sectors:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {alert.affectedAreas.map((area, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 border border-slate-200"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>

              {/* Safety Action Box */}
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 text-xs text-slate-700 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-slate-900">
                  <ShieldCheck className="w-4 h-4 text-[#004B87]" />
                  <span>Recommended Precaution</span>
                </div>
                <p className="text-slate-600 leading-normal pl-5">
                  {alert.recommendedAction}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Emergency & Flood Response Resources */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-slate-900">
          Emergency Meteorological Hotlines (Singapore)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-900 block">
                NEA Weather Service Hotline
              </span>
              <span className="text-slate-500">24/7 Automated Weather Information</span>
            </div>
            <a
              href="tel:65427788"
              className="px-2.5 py-1.5 bg-[#004B87] text-white rounded-lg font-bold flex items-center gap-1 hover:bg-[#003b6b]"
            >
              <Phone className="w-3.5 h-3.5" /> 6542 7788
            </a>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-900 block">
                PUB Flood Helpline
              </span>
              <span className="text-slate-500">Flash flood reporting & assistance</span>
            </div>
            <a
              href="tel:18002255782"
              className="px-2.5 py-1.5 bg-[#004B87] text-white rounded-lg font-bold flex items-center gap-1 hover:bg-[#003b6b]"
            >
              <Phone className="w-3.5 h-3.5" /> 1800-CALL-PUB
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
