import React from 'react';

export function SpiderSymbol({ className = "", animated = false }: { className?: string, animated?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className={`${className} ${animated ? 'animate-spin-slow' : ''}`} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      
      {/* Outer Hexagon / Nodes */}
      <polygon points="50,5 90,25 90,75 50,95 10,75 10,25" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      
      {/* 8 Legs / Circuit Paths */}
      <path d="M50,20 L50,5 M65,26 L80,15 M71,41 L90,30 M71,59 L90,70 M65,74 L80,85 M50,80 L50,95 M35,74 L20,85 M29,59 L10,70 M29,41 L10,30 M35,26 L20,15" stroke="currentColor" strokeWidth="2" strokeLinecap="square" filter="url(#glow)" className={animated ? 'circuit-path' : ''} />
      
      {/* Central Nucleus */}
      <circle cx="50" cy="50" r="15" fill="none" stroke="currentColor" strokeWidth="3" filter="url(#glow)" />
      <circle cx="50" cy="50" r="8" fill="currentColor" filter="url(#glow)" className={animated ? 'animate-pulse' : ''} />
      <circle cx="50" cy="50" r="2" fill="#050505" />
    </svg>
  );
}
