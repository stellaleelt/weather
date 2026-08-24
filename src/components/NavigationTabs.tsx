import React from 'react';
import { MainTab } from '../types';

interface NavigationTabsProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
}

export const NavigationTabs: React.FC<NavigationTabsProps> = ({
  activeTab,
  onSelectTab,
}) => {
  const tabs: Array<{ id: MainTab; label: string }> = [
    { id: 'overview', label: 'Pro Dashboard' },
    { id: '2h-nowcast', label: '2h Nowcast' },
    { id: '24h-forecast', label: '24h Forecast' },
    { id: 'rain-radar', label: 'Rain Radar' },
    { id: '4day-outlook', label: '4-Day Outlook' },
    { id: 'air-quality', label: 'Air Quality & PSI' },
  ];

  return (
    <div className="bg-white border-b border-slate-200/80 sticky top-[61px] z-30 shadow-xs">
      <div className="max-w-4xl mx-auto px-4 py-2.5 overflow-x-auto scrollbar-none flex items-center gap-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-semibold tracking-tight transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-[#004B87] text-white shadow-xs scale-[1.02]'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 border border-slate-200/60'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
