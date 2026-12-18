import React from 'react';
import { WallpaperId } from '../types/widgets';

interface WallpaperBackdropProps {
  wallpaper: WallpaperId;
  customWallpaperUrl: string | null;
  className?: string;
}

const PALETTES: Record<
  Exclude<WallpaperId, 'custom'>,
  {
    bg: string;
    stops: [string, string, string, string];
    highlight: string;
    glow: string;
  }
> = {
  'graphite-silk': {
    bg: '#13141c',
    stops: ['#191a24', '#393b4f', '#6b6d85', '#9fa1b8'],
    highlight: '#c8cadf',
    glow: 'rgba(162, 165, 205, 0.22)',
  },
  'amethyst-folds': {
    bg: '#161120',
    stops: ['#1e172c', '#45375c', '#74618f', '#a694c2'],
    highlight: '#d3c4eb',
    glow: 'rgba(170, 142, 218, 0.24)',
  },
  'obsidian-mist': {
    bg: '#0e1015',
    stops: ['#14161e', '#2d303c', '#535769', '#818599'],
    highlight: '#b4b8cc',
    glow: 'rgba(148, 154, 180, 0.18)',
  },
  'silver-veil': {
    bg: '#1b1d2b',
    stops: ['#242738', '#4b4f6a', '#7c80a0', '#b5b8d4'],
    highlight: '#e0e2f7',
    glow: 'rgba(195, 198, 238, 0.26)',
  },
};

export const WallpaperBackdrop: React.FC<WallpaperBackdropProps> = ({
  wallpaper,
  customWallpaperUrl,
  className = '',
}) => {
  if (wallpaper === 'custom' && customWallpaperUrl) {
    return (
      <div className={`absolute inset-0 overflow-hidden select-none ${className}`}>
        <img
          src={customWallpaperUrl}
          alt="Пользовательские обои"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/15" />
      </div>
    );
  }

  const key: Exclude<WallpaperId, 'custom'> = wallpaper === 'custom' ? 'graphite-silk' : wallpaper;
  const p = PALETTES[key];

  return (
    <div
      className={`absolute inset-0 overflow-hidden select-none ${className}`}
      style={{ backgroundColor: p.bg }}
      aria-hidden="true"
    >
      {/* Sculpted 3D folded silk ribbon waves modeled closely on Photo 1 & Photo 2 */}
      <svg
        viewBox="0 0 420 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <radialGradient id={`amb-${key}`} cx="52%" cy="46%" r="65%">
            <stop offset="0%" stopColor={p.stops[2]} stopOpacity="0.45" />
            <stop offset="55%" stopColor={p.stops[1]} stopOpacity="0.28" />
            <stop offset="100%" stopColor={p.bg} stopOpacity="1" />
          </radialGradient>

          <linearGradient id={`ribA-${key}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={p.stops[0]} />
            <stop offset="32%" stopColor={p.stops[2]} />
            <stop offset="58%" stopColor={p.highlight} />
            <stop offset="78%" stopColor={p.stops[1]} />
            <stop offset="100%" stopColor={p.bg} />
          </linearGradient>

          <linearGradient id={`ribB-${key}`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={p.bg} />
            <stop offset="28%" stopColor={p.stops[1]} />
            <stop offset="52%" stopColor={p.stops[3]} />
            <stop offset="75%" stopColor={p.stops[1]} />
            <stop offset="100%" stopColor={p.stops[0]} />
          </linearGradient>

          <linearGradient id={`ribC-${key}`} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor={p.stops[0]} />
            <stop offset="42%" stopColor={p.stops[3]} />
            <stop offset="62%" stopColor={p.highlight} />
            <stop offset="85%" stopColor={p.stops[0]} />
          </linearGradient>

          <filter id={`softBlur-${key}`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="2.4" />
          </filter>
          <filter id={`deepShadow-${key}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="14" stdDeviation="16" floodColor="#07080d" floodOpacity="0.78" />
          </filter>
        </defs>

        <rect width="420" height="900" fill={`url(#amb-${key})`} />

        {/* Outer sweeping petals / folded ribbons */}
        <g filter={`url(#deepShadow-${key})`}>
          <path
            d="M -60 220 C 80 120, 290 110, 480 260 C 370 320, 230 280, 110 380 C 10 465, -40 420, -60 220 Z"
            fill={`url(#ribA-${key})`}
            opacity="0.72"
          />
          <path
            d="M 480 180 C 310 220, 180 340, 220 520 C 260 690, 400 720, 490 610 C 480 440, 490 310, 480 180 Z"
            fill={`url(#ribB-${key})`}
            opacity="0.82"
          />
          <path
            d="M -70 360 C 70 290, 240 330, 250 510 C 260 680, 80 790, -80 730 Z"
            fill={`url(#ribC-${key})`}
            opacity="0.78"
          />
          <path
            d="M 10 470 C 130 370, 310 390, 460 560 C 350 660, 220 610, 140 720 C 70 815, -20 710, 10 470 Z"
            fill={`url(#ribA-${key})`}
            opacity="0.88"
          />
          <path
            d="M 460 440 C 330 470, 220 570, 260 760 C 295 920, 450 930, 480 780 Z"
            fill={`url(#ribB-${key})`}
            opacity="0.86"
          />
          <path
            d="M -40 610 C 90 540, 255 600, 340 810 C 210 920, 40 940, -50 840 Z"
            fill={`url(#ribC-${key})`}
            opacity="0.76"
          />
        </g>

        {/* Crisp specular fold ridges that shine beautifully through frosted backdrop-blur */}
        <g fill="none" strokeLinecap="round" filter={`url(#softBlur-${key})`}>
          <path
            d="M -20 265 C 120 190, 280 195, 445 300"
            stroke={p.highlight}
            strokeWidth="3.5"
            opacity="0.46"
          />
          <path
            d="M -30 390 C 100 320, 230 370, 245 535"
            stroke={p.highlight}
            strokeWidth="4"
            opacity="0.42"
          />
          <path
            d="M 445 270 C 300 315, 210 435, 248 610"
            stroke={p.highlight}
            strokeWidth="4.5"
            opacity="0.45"
          />
          <path
            d="M 20 515 C 150 420, 310 455, 440 610"
            stroke={p.highlight}
            strokeWidth="3.5"
            opacity="0.4"
          />
          <path
            d="M -20 670 C 110 610, 235 675, 315 860"
            stroke={p.highlight}
            strokeWidth="3.5"
            opacity="0.34"
          />
        </g>

        {/* Subtle center dark vortex contrast */}
        <ellipse cx="210" cy="470" rx="140" ry="185" fill={p.glow} opacity="0.22" />
        <ellipse cx="215" cy="495" rx="68" ry="88" fill="#08090e" opacity="0.42" />
      </svg>
    </div>
  );
};
