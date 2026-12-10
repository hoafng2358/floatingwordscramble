import React from 'react';

/**
 * Playful pastel sky + layered green meadow hills + decorative clouds & flowers
 * matching the illustrated EdTech theme without mascots.
 */
export default function NatureBackground({ children }) {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-gradient-to-b from-[#9EE2FF] via-[#C6EEFF] to-[#E3F7FF] flex flex-col">
      {/* Decorative Soft Clouds & Sun */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        {/* Warm Pastel Sun */}
        <div className="absolute top-6 right-10 w-20 h-20 md:w-28 md:h-28 rounded-full bg-[#FFE15D] shadow-[0_0_40px_rgba(255,225,93,0.75)] opacity-90" />

        {/* Floating Cartoon Clouds */}
        <svg className="absolute top-10 left-[6%] w-36 md:w-48 text-white/85 animate-bob" viewBox="0 0 200 80" fill="currentColor">
          <path d="M45 65h110a22 22 0 0 0 4-43.6A32 32 0 0 0 98 14a26 26 0 0 0-48 14A20 20 0 0 0 45 65z" />
        </svg>
        <svg className="absolute top-24 right-[22%] w-28 md:w-40 text-white/75 animate-bob" style={{ animationDelay: '1.5s' }} viewBox="0 0 200 80" fill="currentColor">
          <path d="M45 65h110a22 22 0 0 0 4-43.6A32 32 0 0 0 98 14a26 26 0 0 0-48 14A20 20 0 0 0 45 65z" />
        </svg>

        {/* Bottom Rolling Hills */}
        <svg
          className="absolute bottom-0 left-0 w-full h-36 md:h-48 preserve-3d"
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
        >
          <path
            fill="#8CE265"
            d="M0,96 C240,30 480,150 720,90 C960,30 1200,130 1440,70 L1440,220 L0,220 Z"
          />
          <path
            fill="#59C345"
            d="M0,145 C320,190 640,95 960,150 C1180,185 1330,130 1440,140 L1440,220 L0,220 Z"
          />
          {/* Cute Meadow Flowers */}
          <circle cx="140" cy="168" r="7" fill="#FFF" />
          <circle cx="140" cy="168" r="3" fill="#FFD166" />
          <circle cx="420" cy="155" r="8" fill="#FF8FA3" />
          <circle cx="420" cy="155" r="3.5" fill="#FFE15D" />
          <circle cx="1050" cy="164" r="7" fill="#FFF" />
          <circle cx="1050" cy="164" r="3" fill="#FFD166" />
          <circle cx="1290" cy="172" r="8" fill="#C4B5FD" />
          <circle cx="1290" cy="172" r="3.5" fill="#FFE15D" />
        </svg>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col">
        {children}
      </div>
    </div>
  );
}
