import React from 'react';
import { Gauge } from 'lucide-react';

const LEVELS = [
  { key: 'slow', label: 'Slow', desc: 'Gentle pace' },
  { key: 'normal', label: 'Normal', desc: 'Standard' },
  { key: 'fast', label: 'Fast', desc: 'Challenge' },
];

export default function SpeedSlider({ value, onChange, compact = false }) {
  const index = Math.max(0, LEVELS.findIndex((l) => l.key === value));

  return (
    <div className={`flex items-center gap-2.5 bg-white/90 rounded-2xl border-2 border-sky-200 px-3 py-1.5 shadow-sm ${compact ? 'text-xs' : 'text-sm'}`}>
      <div className="flex items-center gap-1.5 text-sky-700 font-bold shrink-0">
        <Gauge className="w-4 h-4 text-sky-500" />
        <span>Speed:</span>
      </div>

      <div className="flex items-center gap-1 bg-sky-100/80 p-1 rounded-xl">
        {LEVELS.map((lvl) => {
          const active = value === lvl.key;
          return (
            <button
              key={lvl.key}
              type="button"
              onClick={() => onChange(lvl.key)}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                active
                  ? 'bg-sky-500 text-white shadow-sm scale-105'
                  : 'text-sky-800 hover:bg-white/70'
              }`}
            >
              {lvl.label}
            </button>
          );
        })}
      </div>

      {!compact && (
        <input
          type="range"
          min={0}
          max={2}
          step={1}
          value={index}
          aria-label="Floating speed slider"
          onChange={(e) => onChange(LEVELS[Number(e.target.value)].key)}
          className="hidden md:block w-24 accent-sky-500 cursor-pointer"
        />
      )}
    </div>
  );
}
