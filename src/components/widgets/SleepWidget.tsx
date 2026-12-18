import React from 'react';
import { GlassTheme } from '../../types/widgets';

interface SleepWidgetProps {
  active: boolean;
  schedule: string;
  theme: GlassTheme;
  selected?: boolean;
  onToggle: () => void;
  onSelect?: () => void;
}

export const SleepWidget: React.FC<SleepWidgetProps> = ({
  active,
  schedule,
  theme,
  selected,
  onToggle,
  onSelect,
}) => {
  const handleClick = () => {
    onToggle();
    onSelect?.();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={active}
      aria-label={`Режим Сон: ${active ? 'включён' : 'выключен'}`}
      className={`oneglass-surface group flex h-[68px] w-full items-center gap-3 rounded-full px-3 text-left active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5c2f0] ${
        selected ? 'oneglass-selected' : ''
      }`}
    >
      <div
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-all duration-200"
        style={{
          background: active
            ? `linear-gradient(135deg, ${theme.accentHex}cc, ${theme.accentSoftHex}99)`
            : 'rgba(220, 222, 246, 0.14)',
          boxShadow: active
            ? `inset 0 1px 0 rgba(255,255,255,0.45), 0 0 16px -4px ${theme.accentHex}90`
            : 'inset 0 1px 0 rgba(255,255,255,0.16)',
          border: '1px solid rgba(236, 238, 255, 0.18)',
        }}
      >
        {/* Samsung Modes Bed + Crescent Moon Icon */}
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M3.5 11.2V17.5M3.5 14.8H20.5M20.5 17.5V13.3C20.5 12.14 19.56 11.2 18.4 11.2H10.6V14.8"
            stroke={active ? '#161724' : theme.accentHex}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="7.2"
            cy="12.2"
            r="1.5"
            fill={active ? '#161724' : theme.accentHex}
          />
          <path
            d="M17.2 4.4C15.8 4.8 14.9 6.2 15.2 7.7C15.5 9.1 16.9 10 18.4 9.7C19.1 9.55 19.7 9.15 20.1 8.6C19.4 8.7 18.7 8.45 18.2 7.95C17.45 7.2 17.25 6.05 17.6 5.05C17.68 4.82 17.5 4.32 17.2 4.4Z"
            fill={active ? '#161724' : theme.accentHex}
          />
        </svg>
      </div>

      <div className="min-w-0 flex-1 pr-2">
        <div className="truncate text-[16px] font-medium leading-tight tracking-tight text-[#f4f5fc]">
          Сон
        </div>
        {active && (
          <div className="mt-0.5 truncate text-[11px] font-medium leading-tight text-[#d2d3ea]/80 tabular-nums">
            Вкл · {schedule.split('–')[1]?.trim() || '07:30'}
          </div>
        )}
      </div>
    </button>
  );
};
