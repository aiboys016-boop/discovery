import React from 'react';

export default function RescueOpsRadar({ activeSosCount, onSelectTrek }) {
  return (
    <div className="rounded-xl border border-[#2A3343] bg-[#151A26] overflow-hidden shadow-lg">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#2A3343] bg-[#0A0E14]/70">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#00FF88] animate-pulse" />
          <span className="text-xs font-black uppercase tracking-wider text-white">
            Uttarakhand Surveillance Radar
          </span>
        </div>
        <span className="text-[10px] font-mono text-slate-400 bg-[#151A26] px-2 py-0.5 rounded border border-[#2A3343]">
          13 Districts Online
        </span>
      </div>

      {/* Tactical Vector Map Canvas */}
      <div className="p-3 bg-[#0A0E14] relative">
        <svg viewBox="0 0 420 300" className="w-full h-auto select-none">
          <defs>
            <pattern id="gridPattern" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1A2230" strokeWidth="0.8" />
            </pattern>
          </defs>

          {/* Grid background */}
          <rect x="0" y="0" width="420" height="300" fill="url(#gridPattern)" />

          {/* Simplified boundary of Uttarakhand state */}
          <polygon
            points="60,90 120,40 210,35 320,60 380,120 370,220 280,270 170,260 80,210 50,150"
            fill="#151A26"
            stroke="#2A3343"
            strokeWidth="1.8"
            opacity="0.85"
          />

          {/* Background Text */}
          <text x="210" y="155" textAnchor="middle" fill="#2A3343" fontSize="18" fontWeight="900" letterSpacing="5" opacity="0.5">
            COMMUNITY RADAR
          </text>

          {/* Plot Kedarnath (TRK-82341) */}
          <g
            className="cursor-pointer"
            onClick={() => onSelectTrek('TRK-82341')}
          >
            {activeSosCount > 0 ? (
              <>
                <circle cx="160" cy="110" r="24" fill="#FF2E2E" opacity="0.25">
                  <animate attributeName="r" values="10;30;10" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.4;0.05;0.4" dur="2s" repeatCount="indefinite" />
                </circle>
                <circle cx="160" cy="110" r="7" fill="#FF2E2E" stroke="#FFFFFF" strokeWidth="1.5" />
                <text x="160" y="94" textAnchor="middle" fill="#FF2E2E" fontSize="9" fontWeight="900">
                  🚨 KEDARNATH (SOS)
                </text>
              </>
            ) : (
              <>
                <circle cx="160" cy="110" r="5" fill="#00FF88" stroke="#FFFFFF" strokeWidth="1" />
                <text x="160" y="96" textAnchor="middle" fill="#00FF88" fontSize="8" fontWeight="bold">
                  Kedarnath (Safe)
                </text>
              </>
            )}
          </g>

          {/* 2. Valley of Flowers */}
          <g className="cursor-pointer" onClick={() => onSelectTrek('TRK-72910')}>
            <circle cx="270" cy="100" r="5" fill="#FFA500" stroke="#FFFFFF" strokeWidth="1" />
            <text x="270" y="88" textAnchor="middle" fill="#FFA500" fontSize="8" fontWeight="bold">
              VoF (Warning)
            </text>
          </g>

          {/* 3. Har Ki Dun */}
          <g className="cursor-pointer" onClick={() => onSelectTrek('TRK-55219')}>
            <circle cx="95" cy="80" r="4.5" fill="#00FF88" />
            <text x="95" y="70" textAnchor="middle" fill="#94A3B8" fontSize="7.5">
              Har Ki Dun
            </text>
          </g>

          {/* 4. Chopta */}
          <g className="cursor-pointer" onClick={() => onSelectTrek('TRK-91204')}>
            <circle cx="210" cy="130" r="4.5" fill="#00FF88" />
            <text x="210" y="145" textAnchor="middle" fill="#94A3B8" fontSize="7.5">
              Chopta
            </text>
          </g>

          {/* 5. Auli */}
          <g className="cursor-pointer" onClick={() => onSelectTrek('TRK-66510')}>
            <circle cx="250" cy="140" r="4.5" fill="#00FF88" />
            <text x="250" y="155" textAnchor="middle" fill="#94A3B8" fontSize="7.5">
              Auli Ski
            </text>
          </g>

          {/* 6. Nag Tibba */}
          <g className="cursor-pointer" onClick={() => onSelectTrek('TRK-43801')}>
            <circle cx="110" cy="140" r="4.5" fill="#00FF88" />
            <text x="110" y="155" textAnchor="middle" fill="#94A3B8" fontSize="7.5">
              Nag Tibba
            </text>
          </g>
        </svg>

        {/* Map legend */}
        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-[#2A3343]/60 px-1">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#FF2E2E]" />
              <span>SOS Distress</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#FFA500]" />
              <span>Warning</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#00FF88]" />
              <span>Normal</span>
            </span>
          </div>
          <span className="text-[10px] text-slate-500">Click marker to inspect</span>
        </div>
      </div>
    </div>
  );
}
