import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Layers,
  Zap,
  Wind,
  Plus,
  Minus,
  Sparkles,
  MapPin,
  Clock,
  Eye,
  Info,
} from 'lucide-react';
import { RADAR_FRAMES, INITIAL_SUBDISTRICTS } from '../data/weatherData';
import { SubDistrict } from '../types';
import { formatTemp } from '../utils/weatherIcons';

interface RainRadarViewProps {
  onSelectTown: (town: SubDistrict) => void;
  unit: 'C' | 'F';
}

export const RainRadarView: React.FC<RainRadarViewProps> = ({
  onSelectTown,
  unit,
}) => {
  const [currentFrameIndex, setCurrentFrameIndex] = useState<number>(2); // Default to "Now"
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1000); // ms per frame
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [showLightning, setShowLightning] = useState<boolean>(true);
  const [showWind, setShowWind] = useState<boolean>(true);
  const [showTownPins, setShowTownPins] = useState<boolean>(true);
  const [hoveredPoint, setHoveredPoint] = useState<string | null>(null);

  // Playback timer loop
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentFrameIndex((prev) => (prev + 1) % RADAR_FRAMES.length);
      }, playbackSpeed);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, playbackSpeed]);

  const currentFrame = RADAR_FRAMES[currentFrameIndex];

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      {/* Header & Status */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#004B87] flex items-center gap-2">
            <span>Singapore Rain Radar</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-semibold animate-pulse">
              LIVE DOPPLER
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Real-time precipitation reflectivity and hyper-local nowcast movement.
          </p>
        </div>

        {/* Layer Toggles */}
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-xs text-xs">
          <button
            onClick={() => setShowLightning(!showLightning)}
            className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 transition-colors ${
              showLightning
                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Lightning</span>
          </button>

          <button
            onClick={() => setShowWind(!showWind)}
            className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 transition-colors ${
              showWind
                ? 'bg-sky-100 text-sky-800 border border-sky-200'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>Wind</span>
          </button>

          <button
            onClick={() => setShowTownPins(!showTownPins)}
            className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 transition-colors ${
              showTownPins
                ? 'bg-[#004B87] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Stations</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Map & Radar Canvas View */}
      <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] bg-slate-900 rounded-2xl overflow-hidden shadow-md border border-slate-800 select-none">
        {/* SVG Base Map */}
        <svg
          viewBox="0 0 800 500"
          className="w-full h-full object-cover transition-transform duration-300"
          style={{ transform: `scale(${zoomLevel})` }}
        >
          <defs>
            {/* Radar Intensity Gradients */}
            <radialGradient id="stormGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.9" />
              <stop offset="40%" stopColor="#f59e0b" stopOpacity="0.8" />
              <stop offset="70%" stopColor="#22c55e" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="heavyGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#22c55e" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="moderateGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#22c55e" stopOpacity="0.75" />
              <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="lightGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
            </radialGradient>

            {/* Grid Pattern */}
            <pattern id="radarGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
            </pattern>
          </defs>

          {/* Water Background */}
          <rect width="800" height="500" fill="#0f172a" />
          <rect width="800" height="500" fill="url(#radarGrid)" />

          {/* Johor / Malaysia Coast */}
          <path
            d="M 0 0 L 800 0 L 800 130 C 650 140, 550 135, 450 145 C 380 150, 300 130, 200 140 C 100 150, 50 140, 0 160 Z"
            fill="#1e293b"
            stroke="#334155"
            strokeWidth="1.5"
          />
          <text x="350" y="70" fill="#64748b" fontSize="13" fontWeight="600" letterSpacing="2">
            MALAYSIA (JOHOR)
          </text>

          {/* Indonesian Islands / Batam */}
          <path
            d="M 200 450 C 350 430, 500 440, 800 420 L 800 500 L 0 500 L 0 470 C 100 460, 150 460, 200 450 Z"
            fill="#1e293b"
            stroke="#334155"
            strokeWidth="1.5"
          />
          <text x="450" y="480" fill="#64748b" fontSize="13" fontWeight="600" letterSpacing="2">
            INDONESIA (RIAU ISLANDS)
          </text>

          {/* Singapore Main Island Accurate High-Res Polygon */}
          <path
            d="M 160 250 C 180 200, 260 170, 360 180 C 440 185, 520 180, 600 200 C 660 215, 710 245, 680 285 C 640 320, 580 325, 500 330 C 420 335, 340 345, 270 335 C 200 330, 140 300, 160 250 Z"
            fill="#334155"
            stroke="#64748b"
            strokeWidth="2"
          />

          {/* Offshore Islands: Pulau Ubin, Pulau Tekong, Jurong Island, Sentosa, Semakau */}
          {/* Pulau Ubin & Tekong */}
          <ellipse cx="610" cy="180" rx="30" ry="12" fill="#334155" stroke="#64748b" strokeWidth="1.5" />
          <ellipse cx="680" cy="185" rx="35" ry="18" fill="#334155" stroke="#64748b" strokeWidth="1.5" />
          {/* Jurong Island */}
          <ellipse cx="230" cy="355" rx="45" ry="20" fill="#334155" stroke="#64748b" strokeWidth="1.5" />
          {/* Sentosa */}
          <ellipse cx="420" cy="360" rx="32" ry="12" fill="#334155" stroke="#64748b" strokeWidth="1.5" />

          {/* Straits Water Label */}
          <text x="360" y="165" fill="#475569" fontSize="10" fontStyle="italic">
            Johor Strait
          </text>
          <text x="390" y="395" fill="#475569" fontSize="10" fontStyle="italic">
            Singapore Strait
          </text>

          {/* Wind Streamlines Vector Overlay */}
          {showWind && (
            <g opacity="0.35">
              {[
                { x1: 150, y1: 420, x2: 240, y2: 340 },
                { x1: 280, y1: 430, x2: 370, y2: 350 },
                { x1: 420, y1: 440, x2: 510, y2: 360 },
                { x1: 560, y1: 430, x2: 650, y2: 350 },
                { x1: 200, y1: 290, x2: 290, y2: 210 },
                { x1: 350, y1: 280, x2: 440, y2: 200 },
                { x1: 500, y1: 270, x2: 590, y2: 190 },
              ].map((w, idx) => (
                <g key={idx}>
                  <line
                    x1={w.x1}
                    y1={w.y1}
                    x2={w.x2}
                    y2={w.y2}
                    stroke="#38bdf8"
                    strokeWidth="1.5"
                    strokeDasharray="6 4"
                  />
                  <polygon
                    points={`${w.x2},${w.y2} ${w.x2 - 6},${w.y2 + 3} ${w.x2 - 3},${w.y2 + 7}`}
                    fill="#38bdf8"
                  />
                </g>
              ))}
            </g>
          )}

          {/* Animated Rain Cells Overlay based on current frame */}
          {currentFrame.points.map((p, idx) => {
            const cx = (p.x / 100) * 800;
            const cy = (p.y / 100) * 500;
            const r = (p.radius / 100) * 800;

            let grad = 'url(#lightGrad)';
            if (p.type === 'storm') grad = 'url(#stormGrad)';
            else if (p.type === 'heavy') grad = 'url(#heavyGrad)';
            else if (p.type === 'moderate') grad = 'url(#moderateGrad)';

            return (
              <circle
                key={`${currentFrame.id}-${idx}`}
                cx={cx}
                cy={cy}
                r={r}
                fill={grad}
                className="transition-all duration-700 ease-out pointer-events-none"
              />
            );
          })}

          {/* Animated Lightning Strikes */}
          {showLightning && (
            <g>
              {/* Woodlands strike */}
              <g transform="translate(380, 205)" className="animate-ping">
                <circle r="8" fill="#fef08a" fillOpacity="0.8" />
              </g>
              <g transform="translate(380, 205)">
                <circle r="4" fill="#facc15" />
                <path d="M -2 -6 L 2 -1 L -1 1 L 3 6" stroke="#ffffff" strokeWidth="2" fill="none" />
              </g>

              {/* Sembawang strike */}
              <g transform="translate(420, 195)" className="animate-ping">
                <circle r="6" fill="#fef08a" fillOpacity="0.7" />
              </g>
              <g transform="translate(420, 195)">
                <circle r="3" fill="#facc15" />
              </g>
            </g>
          )}

          {/* Hyper-local Sub-District Stations on Map */}
          {showTownPins &&
            INITIAL_SUBDISTRICTS.slice(0, 14).map((sub) => {
              // Convert lat/lng to approximate SVG coordinates
              // Singapore Lat approx 1.22 to 1.47 -> mapped to 400 to 170
              // Singapore Lng approx 103.60 to 104.02 -> mapped to 160 to 700
              const x = 160 + ((sub.lng - 103.6) / 0.42) * 540;
              const y = 390 - ((sub.lat - 1.22) / 0.25) * 220;

              return (
                <g
                  key={sub.id}
                  transform={`translate(${x}, ${y})`}
                  className="cursor-pointer group"
                  onClick={() => onSelectTown(sub)}
                >
                  <circle
                    r="5"
                    fill="#0284c7"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                    className="group-hover:scale-125 transition-transform"
                  />
                  <rect
                    x="-24"
                    y="-20"
                    width="48"
                    height="14"
                    rx="3"
                    fill="rgba(15, 23, 42, 0.85)"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="0.5"
                  />
                  <text
                    x="0"
                    y="-10"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="8"
                    fontWeight="bold"
                  >
                    {sub.name.slice(0, 7)} {formatTemp(sub.temp, unit)}
                  </text>
                </g>
              );
            })}
        </svg>

        {/* Current Time Stamp Floating Badge */}
        <div className="absolute top-3 left-3 bg-slate-900/90 text-white backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700/80 shadow-md flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-sky-400" />
          <div className="text-xs">
            <span className="font-bold">{currentFrame.timestamp}</span>
            <span className="text-slate-400 ml-1.5 font-medium">
              ({currentFrame.relativeTime})
            </span>
          </div>
          {currentFrame.isForecast && (
            <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-1.5 py-0.2 rounded font-bold">
              Forecast
            </span>
          )}
        </div>

        {/* Map Zoom Controls */}
        <div className="absolute top-3 right-3 flex flex-col gap-1">
          <button
            onClick={() => setZoomLevel((z) => Math.min(1.8, z + 0.2))}
            className="p-2 rounded-lg bg-slate-900/85 text-white hover:bg-slate-800 border border-slate-700 shadow-md transition-colors"
            title="Zoom In"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoomLevel((z) => Math.max(1, z - 0.2))}
            className="p-2 rounded-lg bg-slate-900/85 text-white hover:bg-slate-800 border border-slate-700 shadow-md transition-colors"
            title="Zoom Out"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoomLevel(1)}
            className="p-2 rounded-lg bg-slate-900/85 text-white hover:bg-slate-800 border border-slate-700 shadow-md transition-colors"
            title="Reset Map"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Radar Timeline Scrubber & Controls */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-3">
          {/* Play/Pause Button */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="px-3.5 py-2 rounded-lg bg-[#004B87] hover:bg-[#003c6c] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-current" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" /> Play Loop
                </>
              )}
            </button>

            <button
              onClick={() =>
                setPlaybackSpeed((s) => (s === 1000 ? 500 : 1000))
              }
              className="px-2.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
            >
              {playbackSpeed === 500 ? '2x Speed' : '1x Speed'}
            </button>
          </div>

          <span className="text-xs text-slate-500 font-medium hidden sm:inline">
            Drag slider to inspect rainfall timeline
          </span>
        </div>

        {/* Step buttons matching radar frames */}
        <div className="grid grid-cols-6 gap-1.5 pt-1">
          {RADAR_FRAMES.map((f, index) => {
            const isSelected = currentFrameIndex === index;
            return (
              <button
                key={f.id}
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentFrameIndex(index);
                }}
                className={`py-1.5 px-1 rounded-lg text-center transition-all ${
                  isSelected
                    ? 'bg-[#004B87] text-white font-bold shadow-xs scale-102'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/80 font-medium'
                }`}
              >
                <span className="text-[11px] block leading-none truncate">
                  {f.timestamp}
                </span>
                <span
                  className={`text-[9px] block mt-0.5 ${
                    isSelected ? 'text-sky-200' : 'text-slate-500'
                  }`}
                >
                  {f.relativeTime}
                </span>
              </button>
            );
          })}
        </div>

        {/* Intensity dBZ Legend */}
        <div className="pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 mb-1.5">
            <span>Rainfall Intensity</span>
            <span className="text-slate-400 font-normal">dBZ Reflectivity</span>
          </div>

          <div className="h-3 w-full rounded-full overflow-hidden flex shadow-inner">
            <div className="flex-1 bg-sky-300" title="Light Rain (20-30 dBZ)" />
            <div className="flex-1 bg-emerald-400" title="Moderate Rain (30-40 dBZ)" />
            <div className="flex-1 bg-amber-400" title="Heavy Rain (40-50 dBZ)" />
            <div className="flex-1 bg-red-500" title="Very Heavy (50-60 dBZ)" />
            <div className="flex-1 bg-purple-600" title="Severe Storm (60+ dBZ)" />
          </div>

          <div className="flex items-center justify-between text-[10px] font-medium text-slate-500 mt-1">
            <span>Light</span>
            <span>Moderate</span>
            <span>Heavy</span>
            <span className="text-red-600 font-bold">Thundery Storm</span>
          </div>
        </div>
      </div>
    </div>
  );
};
