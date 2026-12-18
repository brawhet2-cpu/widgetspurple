import React, { useEffect, useState } from 'react';
import { ClockVariant, GlassTheme } from '../../types/widgets';

interface AnalogClockWidgetProps {
  variant: ClockVariant;
  useLiveTime: boolean;
  theme: GlassTheme;
  selected?: boolean;
  onToggleVariant: () => void;
  onSelect?: () => void;
}

const RU_DAYS = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
const RU_MONTHS = [
  'ЯНВ.',
  'ФЕВ.',
  'МАР.',
  'АПР.',
  'МАЯ',
  'ИЮН.',
  'ИЮЛ.',
  'АВГ.',
  'СЕН.',
  'ОКТ.',
  'НОЯ.',
  'ДЕК.',
];

export const AnalogClockWidget: React.FC<AnalogClockWidgetProps> = ({
  variant,
  useLiveTime,
  theme,
  selected,
  onToggleVariant,
  onSelect,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    if (!useLiveTime) return;
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, [useLiveTime]);

  // Static showcase time mimics Photo 2's hands (8:48:18) or Photo 1's (10:08:32)
  const hours = useLiveTime ? now.getHours() % 12 : variant === 'photo1-square' ? 10 : 8;
  const minutes = useLiveTime ? now.getMinutes() : variant === 'photo1-square' ? 43 : 48;
  const seconds = useLiveTime ? now.getSeconds() : variant === 'photo1-square' ? 32 : 18;

  const hourAngle = hours * 30 + minutes * 0.5;
  const minuteAngle = minutes * 6 + seconds * 0.1;
  const secondAngle = seconds * 6;

  const dateText = useLiveTime
    ? `${RU_DAYS[now.getDay()]}, ${now.getDate()} ${RU_MONTHS[now.getMonth()]}`
    : variant === 'photo1-square'
    ? 'ЧТ, 17 ДЕК.'
    : 'ПТ, 18 ДЕК.';

  const ticks = Array.from({ length: 12 }, (_, i) => i);

  const renderDialSvg = (sizeClass: string) => (
    <svg viewBox="0 0 120 120" className={sizeClass} aria-hidden="true">
      <defs>
        <radialGradient id="dialGlassGrad" cx="35%" cy="25%" r="80%">
          <stop offset="0%" stopColor="rgba(222,224,248,0.22)" />
          <stop offset="65%" stopColor="rgba(162,165,198,0.12)" />
          <stop offset="100%" stopColor="rgba(48,50,70,0.22)" />
        </radialGradient>
      </defs>

      {variant === 'photo1-square' && (
        <circle
          cx="60"
          cy="60"
          r="54"
          fill="url(#dialGlassGrad)"
          stroke="rgba(232,234,255,0.12)"
          strokeWidth="1"
        />
      )}

      {/* 12 minimalist rounded hour ticks matching Photo 1 */}
      {ticks.map((i) => {
        const angle = i * 30;
        const isCardinal = i % 3 === 0;
        return (
          <line
            key={i}
            x1="60"
            y1={isCardinal ? '10.5' : '12'}
            x2="60"
            y2={isCardinal ? '18.5' : '17.5'}
            stroke={isCardinal ? 'rgba(242,243,252,0.82)' : 'rgba(220,222,245,0.44)'}
            strokeWidth={isCardinal ? '2.4' : '1.8'}
            strokeLinecap="round"
            transform={`rotate(${angle} 60 60)`}
          />
        );
      })}

      {/* Hour hand: soft lavender rounded pill like Photo 1 */}
      <line
        x1="60"
        y1="60"
        x2="60"
        y2="34"
        stroke={theme.accentHex}
        strokeWidth="5.4"
        strokeLinecap="round"
        opacity="0.92"
        transform={`rotate(${hourAngle} 60 60)`}
      />

      {/* Minute hand: crisp ice white like Photo 1 */}
      <line
        x1="60"
        y1="60"
        x2="60"
        y2="21"
        stroke="#f5f6fe"
        strokeWidth="4.2"
        strokeLinecap="round"
        transform={`rotate(${minuteAngle} 60 60)`}
      />

      {/* Ultra-thin lavender second hand */}
      <line
        x1="60"
        y1="72"
        x2="60"
        y2="18"
        stroke={theme.accentHex}
        strokeWidth="1.4"
        strokeLinecap="round"
        transform={`rotate(${secondAngle} 60 60)`}
      />

      {/* Hollow frosted center pivot */}
      <circle cx="60" cy="60" r="4.1" fill="#f5f6fe" />
      <circle cx="60" cy="60" r="1.9" fill="#525470" />
    </svg>
  );

  const handleClick = () => {
    onToggleVariant();
    onSelect?.();
  };

  if (variant === 'photo1-square') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label="Аналоговые часы с датой (нажмите, чтобы переключить на круглый циферблат)"
        className={`oneglass-surface flex h-[154px] w-full flex-col items-center justify-between rounded-[28px] px-3 pb-2.5 pt-3 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5c2f0] ${
          selected ? 'oneglass-selected' : ''
        }`}
      >
        <span className="text-[11px] font-semibold tracking-[0.06em] text-[#f3f4fc] whitespace-nowrap">
          {dateText}
        </span>
        {renderDialSvg('h-[112px] w-[112px]')}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Круглые аналоговые часы (нажмите, чтобы переключить на рамку с датой)"
      className={`oneglass-surface mx-auto flex aspect-square h-[154px] w-[154px] items-center justify-center rounded-full p-2 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5c2f0] ${
        selected ? 'oneglass-selected' : ''
      }`}
    >
      {renderDialSvg('h-full w-full')}
    </button>
  );
};
