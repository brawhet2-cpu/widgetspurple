import React from 'react';
import { GlassTheme } from '../../types/widgets';

interface BatteryWidgetProps {
  phoneLevel: number;
  charging: boolean;
  accessoryConnected: boolean;
  accessoryName: string;
  accessoryLevel: number;
  theme: GlassTheme;
  selected?: boolean;
  onToggleAccessory: () => void;
  onSelect?: () => void;
}

export const BatteryWidget: React.FC<BatteryWidgetProps> = ({
  phoneLevel,
  charging,
  accessoryConnected,
  accessoryName,
  accessoryLevel,
  theme,
  selected,
  onToggleAccessory,
  onSelect,
}) => {
  // 270 degree arc centered at top (gap at bottom for number)
  const radius = 21;
  const circumference = 2 * Math.PI * radius;
  const arcSpan = circumference * 0.75; // 270 deg

  const phoneDash = (Math.max(0, Math.min(100, phoneLevel)) / 100) * arcSpan;
  const accDash = (Math.max(0, Math.min(100, accessoryLevel)) / 100) * arcSpan;

  const handleClick = () => {
    onToggleAccessory();
    onSelect?.();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Заряд телефона ${phoneLevel}%${accessoryConnected ? `, ${accessoryName} ${accessoryLevel}%` : ''}`}
      className={`oneglass-surface flex h-[74px] w-full items-center justify-around rounded-full px-3 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5c2f0] ${
        selected ? 'oneglass-selected' : ''
      }`}
    >
      {/* Left Gauge: Smartphone */}
      <div className="relative flex h-[58px] w-[58px] items-center justify-center">
        <svg viewBox="0 0 56 56" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="battArcPrimary" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ecebfb" />
              <stop offset="100%" stopColor={theme.accentHex} />
            </linearGradient>
          </defs>
          {/* Track */}
          <circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke="rgba(220, 222, 246, 0.14)"
            strokeWidth="4.4"
            strokeDasharray={`${arcSpan} ${circumference}`}
            strokeLinecap="round"
            transform="rotate(135 28 28)"
          />
          {/* Value Arc */}
          <circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke="url(#battArcPrimary)"
            strokeWidth="4.4"
            strokeDasharray={`${phoneDash} ${circumference}`}
            strokeLinecap="round"
            transform="rotate(135 28 28)"
            className="transition-all duration-300"
          />
        </svg>

        {/* Center Phone Icon */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-0.5">
          <svg width="13" height="17" viewBox="0 0 14 18" fill="none" aria-hidden="true">
            <rect
              x="2.2"
              y="1.2"
              width="9.6"
              height="15.6"
              rx="2.1"
              fill="#f3f4fc"
            />
            {charging && (
              <path
                d="M7.6 5.2L5.1 9.3H7.1L6.4 12.8L8.9 8.7H6.9L7.6 5.2Z"
                fill="#1d1f2e"
              />
            )}
          </svg>
          <span className="mt-[1px] text-[12px] font-semibold leading-none text-[#f4f5fc] tabular-nums">
            {phoneLevel}
          </span>
        </div>
      </div>

      {/* Right Gauge: Accessory / Empty slot */}
      <div className="relative flex h-[58px] w-[58px] items-center justify-center">
        <svg viewBox="0 0 56 56" className="h-full w-full" aria-hidden="true">
          <circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke="rgba(220, 222, 246, 0.14)"
            strokeWidth="4.4"
            strokeDasharray={`${arcSpan} ${circumference}`}
            strokeLinecap="round"
            transform="rotate(135 28 28)"
          />
          {accessoryConnected && (
            <circle
              cx="28"
              cy="28"
              r={radius}
              fill="none"
              stroke={theme.accentSoftHex}
              strokeWidth="4.4"
              strokeDasharray={`${accDash} ${circumference}`}
              strokeLinecap="round"
              transform="rotate(135 28 28)"
              className="transition-all duration-300"
            />
          )}
        </svg>

        {accessoryConnected && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-0.5">
            {/* Earbuds Icon */}
            <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M6.5 6.5C5.1 6.5 4 7.6 4 9C4 10.1 4.7 11 5.7 11.3V15C5.7 15.6 6.2 16 6.7 16C7.3 16 7.7 15.6 7.7 15V9C7.7 7.6 7.2 6.5 6.5 6.5Z"
                fill="#e7e8f8"
              />
              <path
                d="M13.5 6.5C14.9 6.5 16 7.6 16 9C16 10.1 15.3 11 14.3 11.3V15C14.3 15.6 13.8 16 13.3 16C12.7 16 12.3 15.6 12.3 15V9C12.3 7.6 12.8 6.5 13.5 6.5Z"
                fill="#e7e8f8"
              />
            </svg>
            <span className="mt-[2px] text-[12px] font-semibold leading-none text-[#e8eaf8] tabular-nums">
              {accessoryLevel}
            </span>
          </div>
        )}
      </div>
    </button>
  );
};
