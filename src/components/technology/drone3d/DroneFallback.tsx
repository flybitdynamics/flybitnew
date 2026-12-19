import React from 'react';

/** Lightweight drawing of the show drone, seen from above. It paints with the
    first HTML (no JavaScript needed) and stays when WebGL is not available. */
export default function DroneFallback() {
  const motors: [number, number][] = [
    [150, 150],
    [450, 150],
    [150, 450],
    [450, 450],
  ];
  return (
    <svg viewBox="0 0 600 600" className="w-full h-full" aria-hidden>
      <defs>
        <radialGradient id="df-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#29e7ff" stopOpacity="0.55" />
          <stop offset="45%" stopColor="#29e7ff" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#29e7ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="df-arm" x1="0" x2="1">
          <stop offset="0%" stopColor="#1b1b1e" />
          <stop offset="50%" stopColor="#3a3b40" />
          <stop offset="100%" stopColor="#1b1b1e" />
        </linearGradient>
      </defs>
      <circle cx="300" cy="300" r="250" fill="url(#df-glow)" />
      <circle cx="300" cy="300" r="270" fill="none" stroke="rgba(201,168,76,0.18)" strokeDasharray="3 9" />
      {/* arms */}
      {motors.map(([x, y], i) => (
        <line key={i} x1="300" y1="300" x2={x} y2={y} stroke="url(#df-arm)" strokeWidth="16" strokeLinecap="round" />
      ))}
      {/* props */}
      {motors.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${i * 37 + 20})`}>
          <circle r="92" fill="rgba(255,255,255,0.025)" stroke="rgba(201,168,76,0.22)" strokeWidth="1" />
          <path d="M-88 -5 Q-40 -12 0 -6 Q40 -12 88 -5 L88 5 Q40 11 0 6 Q-40 11 -88 5 Z" fill="#141416" stroke="rgba(255,255,255,0.08)" />
          <rect x="74" y="-5" width="14" height="10" rx="3" fill="#ff7b16" />
          <rect x="-88" y="-5" width="14" height="10" rx="3" fill="#ff7b16" />
          <circle r="22" fill="#cfd3d8" />
          <circle r="22" fill="none" stroke="#c9a84c" strokeWidth="1.5" />
          <circle r="8" fill="#26282c" />
        </g>
      ))}
      {/* body + top plate */}
      <rect x="235" y="190" width="130" height="220" rx="10" fill="#0e0e10" stroke="rgba(201,168,76,0.5)" strokeWidth="1.5" />
      <g fill="#060607">
        {Array.from({ length: 9 }).map((_, r) =>
          Array.from({ length: 5 }).map((__, c) => (
            <circle key={`${r}-${c}`} cx={252 + c * 24 + (r % 2 ? 12 : 0)} cy={290 + r * 13} r="4" />
          )),
        )}
      </g>
      {/* battery and GPS */}
      <rect x="255" y="300" width="56" height="96" rx="12" fill="#2357e0" opacity="0.95" />
      <circle cx="300" cy="245" r="27" fill="#0c0c0e" stroke="#c9a84c" strokeWidth="2" />
      <text x="300" y="249" textAnchor="middle" fill="#f0d080" fontSize="9" fontWeight="900" letterSpacing="1">FLYBIT</text>
      <text x="300" y="585" textAnchor="middle" fill="rgba(201,168,76,0.75)" fontSize="11" letterSpacing="6" fontFamily="var(--font-bebas-neue), sans-serif">
        RTK · GPS · MESH COMM
      </text>
    </svg>
  );
}
