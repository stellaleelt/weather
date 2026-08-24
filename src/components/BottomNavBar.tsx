import React from 'react';
import { Home, CloudRain, Globe, AlertTriangle, Layers } from 'lucide-react';
import { BottomNavTab } from '../types';

interface BottomNavBarProps {
  activeBottomTab: BottomNavTab;
  onSelectBottomTab: (tab: BottomNavTab) => void;
  activeAlertCount: number;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeBottomTab,
  onSelectBottomTab,
  activeAlertCount,
}) => {
  const navItems: Array<{
    id: BottomNavTab;
    label: string;
    icon: React.ReactElement;
  }> = [
    {
      id: 'home',
      label: 'Home',
      icon: <Home className="w-5 h-5" />,
    },
    {
      id: 'weather',
      label: 'Weather',
      icon: <CloudRain className="w-5 h-5" />,
    },
    {
      id: 'radar',
      label: 'Radar',
      icon: <Layers className="w-5 h-5" />,
    },
    {
      id: 'climate',
      label: 'Climate',
      icon: <Globe className="w-5 h-5" />,
    },
    {
      id: 'alerts',
      label: 'Alerts',
      icon: (
        <div className="relative">
          <AlertTriangle className="w-5 h-5" />
          {activeAlertCount > 0 && (
            <span className="absolute -top-1 -right-2 w-4 h-4 bg-amber-500 text-white rounded-full text-[9px] font-extrabold flex items-center justify-center ring-2 ring-white animate-pulse">
              {activeAlertCount}
            </span>
          )}
        </div>
      ),
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-lg">
      <div className="max-w-md mx-auto px-4 flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = activeBottomTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectBottomTab(item.id)}
              className={`flex-1 py-2.5 flex flex-col items-center justify-center gap-1 transition-all relative cursor-pointer ${
                isActive ? 'text-[#004B87]' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {/* Active top indicator line matching Screenshot 1 & 2 */}
              {isActive && (
                <div className="absolute top-0 left-1/4 right-1/4 h-0.5 bg-[#004B87] rounded-full" />
              )}

              <div className={isActive ? 'scale-105 transition-transform' : ''}>
                {item.icon}
              </div>

              <span
                className={`text-[11px] font-semibold tracking-tight ${
                  isActive ? 'text-[#004B87] font-bold' : 'text-slate-500'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
