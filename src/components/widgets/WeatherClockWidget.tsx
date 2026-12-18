import React, { useEffect, useState } from 'react';
import { MapPinOff } from 'lucide-react';
import { GlassTheme, WeatherCondition } from '../../types/widgets';

interface WeatherClockWidgetProps {
  temp: number;
  city: string;
  condition: WeatherCondition;
  dateLabel: string;
  timeLabel: string;
  useLiveTime: boolean;
  theme: GlassTheme;
  selected?: boolean;
  onCycleCondition: () => void;
  onSelect?: () => void;
}

const RU_DAYS_SHORT = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
const RU_MONTHS_GEN = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

export const WeatherClockWidget: React.FC<WeatherClockWidgetProps> = ({
  temp,
  city,
  condition,
  dateLabel,
  timeLabel,
  useLiveTime,
  theme,
  selected,
  onCycleCondition,
  onSelect,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    if (!useLiveTime) return;
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, [useLiveTime]);

  const displayDate = useLiveTime
    ? `${RU_DAYS_SHORT[now.getDay()]}, ${now.getDate()} ${RU_MONTHS_GEN[now.getMonth()]}`
    : dateLabel;
  const displayTime = useLiveTime
    ? `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`
    : timeLabel;

  const handleClick = () => {
    onCycleCondition();
    onSelect?.();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Погода ${city}: ${temp} градусов, ${displayDate} ${displayTime}`}
      className={`oneglass-surface flex h-[76px] w-full items-center justify-between gap-2 rounded-full px-4 text-left active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5c2f0] ${
        selected ? 'oneglass-selected' : ''
      }`}
    >
      {/* Left: Photo 1 layered frosted cloud + lavender crescent + Temp & City */}
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-11 shrink-0 items-center justify-center">
          <svg width="42" height="36" viewBox="0 0 46 38" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="cloudGradW" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f8f8ff" />
                <stop offset="100%" stopColor="#d3d5ea" />
              </linearGradient>
              <linearGradient id="moonGradW" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e5e3ff" />
                <stop offset="100%" stopColor={theme.accentHex} />
              </linearGradient>
            </defs>

            {/* Crescent moon behind cloud (exact Photo 1 motif) */}
            {(condition === 'cloudy-moon' || condition === 'clear-night') && (
              <path
                d="M27.5 4.2C22.9 5.1 20.1 9.5 21 14.1C21.9 18.6 26.3 21.6 30.9 20.7C33.4 20.2 35.4 18.6 36.5 16.5C34.2 17 31.8 16.3 30.1 14.7C27.5 12.2 26.9 8.4 28.4 5.4C28.7 4.7 28.2 4.1 27.5 4.2Z"
                fill="url(#moonGradW)"
              />
            )}

            {/* Soft layered frosted cloud */}
            {condition !== 'clear-night' && (
              <>
                <path
                  d="M12.8 30.5H31.2C35.2 30.5 38.4 27.3 38.4 23.4C38.4 19.7 35.6 16.7 32 16.4C30.8 11.9 26.7 8.6 21.8 8.6C16.1 8.6 11.4 13.1 11.2 18.8C8.3 19.4 6.2 21.9 6.2 24.9C6.2 28 9.1 30.5 12.8 30.5Z"
                  fill="url(#cloudGradW)"
                />
                {condition === 'snow' && (
                  <g fill={theme.accentHex}>
                    <circle cx="14" cy="34.5" r="1.7" />
                    <circle cx="22" cy="35.3" r="1.7" />
                    <circle cx="30" cy="34.5" r="1.7" />
                  </g>
                )}
              </>
            )}
          </svg>
        </div>

        <div className="min-w-0">
          <div className="text-[22px] font-semibold leading-none tracking-tight text-[#f5f6fe] tabular-nums">
            {temp}°
          </div>
          <div className="mt-1 flex items-center gap-1 text-[12px] font-medium leading-none text-[#d6d8ee]/85">
            <MapPinOff size={11} className="shrink-0 opacity-75" />
            <span className="truncate">{city}</span>
          </div>
        </div>
      </div>

      {/* Right: Date and Time (matching Photo 2's Weather & Clock layout) */}
      <div className="shrink-0 text-right">
        <div className="text-[11px] font-medium leading-tight text-[#d6d8ee]/80 whitespace-nowrap">
          {displayDate}
        </div>
        <div className="mt-0.5 text-[23px] font-semibold leading-none tracking-tight text-[#f5f6fe] tabular-nums">
          {displayTime}
        </div>
      </div>
    </button>
  );
};
