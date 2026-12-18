import React, { useState } from 'react';
import { GlassTheme } from '../../types/widgets';

interface DeviceCareWidgetProps {
  storageUsedGb: number;
  storageTotalGb: number;
  ramUsedGb: number;
  ramTotalGb: number;
  theme: GlassTheme;
  selected?: boolean;
  onOptimize: () => void;
  onSelect?: () => void;
}

const formatRuNum = (val: number) => val.toFixed(1).replace('.', ',');

export const DeviceCareWidget: React.FC<DeviceCareWidgetProps> = ({
  storageUsedGb,
  storageTotalGb,
  ramUsedGb,
  ramTotalGb,
  theme,
  selected,
  onOptimize,
  onSelect,
}) => {
  const [optimizing, setOptimizing] = useState(false);
  const [justDone, setJustDone] = useState(false);

  const storagePct = Math.min(100, Math.max(8, (storageUsedGb / storageTotalGb) * 100));
  const ramPct = Math.min(100, Math.max(8, (ramUsedGb / ramTotalGb) * 100));

  const handleOptimizeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect?.();
    if (optimizing) return;
    setOptimizing(true);
    window.setTimeout(() => {
      onOptimize();
      setOptimizing(false);
      setJustDone(true);
      window.setTimeout(() => setJustDone(false), 1800);
    }, 900);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect?.();
        }
      }}
      aria-label={`Оптимизация: хранилище ${formatRuNum(storageUsedGb)} из ${storageTotalGb} ГБ, ОЗУ ${formatRuNum(ramUsedGb)} из ${ramTotalGb} ГБ`}
      className={`oneglass-surface flex h-[74px] w-full cursor-pointer items-center gap-2.5 rounded-full px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5c2f0] ${
        selected ? 'oneglass-selected' : ''
      }`}
    >
      {/* Frosted Lavender Circular Broom Button */}
      <button
        type="button"
        onClick={handleOptimizeClick}
        aria-label="Запустить оптимизацию памяти"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-transform duration-200 active:scale-90"
        style={{
          background: `linear-gradient(145deg, ${theme.accentHex}d8, ${theme.accentSoftHex}8c)`,
          boxShadow: `inset 0 1px 1px rgba(255,255,255,0.45), 0 4px 14px -4px ${theme.accentHex}66`,
          border: '1px solid rgba(242,243,255,0.34)',
        }}
      >
        <svg
          width="23"
          height="23"
          viewBox="0 0 24 24"
          fill="none"
          className={optimizing ? 'animate-broom' : ''}
          aria-hidden="true"
        >
          {/* Classic Samsung One UI Broom glyph */}
          <path
            d="M14.2 3.5L12.6 10.2"
            stroke="#161724"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <rect
            x="8"
            y="9.6"
            width="9.4"
            height="2.7"
            rx="1.35"
            fill="#161724"
            transform="rotate(9 12.7 11)"
          />
          <path
            d="M7.8 12.8L6 18.8C5.85 19.35 6.25 19.9 6.82 19.9H17.2C17.78 19.9 18.18 19.32 17.98 18.77L16.3 13.9L7.8 12.8Z"
            fill="#161724"
          />
          <path
            d="M9.6 16.3V19.6M12.4 16.6V19.6M15.1 16.9V19.6"
            stroke="#e4e3fa"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* Title */}
      <div className="min-w-0 max-w-[82px] shrink-0">
        <div className="truncate text-[14px] font-medium tracking-tight text-[#f4f5fc]">
          {optimizing ? 'Очистка...' : justDone ? 'Готово' : 'Оптимиз...'}
        </div>
      </div>

      {/* Stacked Storage & RAM Frosted Glass Progress Bars */}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 pr-1">
        {/* Storage Bar */}
        <div className="oneglass-track relative h-[22px] w-full overflow-hidden rounded-full">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${storagePct}%`,
              background: `linear-gradient(90deg, rgba(226,228,248,0.68) 0%, ${theme.accentHex}cc 100%)`,
            }}
          />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-2">
            {/* Pie chart storage icon */}
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M8 1.5A6.5 6.5 0 1 0 14.5 8H8V1.5Z"
                fill="#171825"
                opacity="0.88"
              />
              <path
                d="M9.5 1.7A6.5 6.5 0 0 1 14.3 6.5H9.5V1.7Z"
                fill="#171825"
                opacity="0.58"
              />
            </svg>
            <span className="truncate pl-1 text-[10px] font-semibold tracking-tight text-[#141522] tabular-nums drop-shadow-[0_1px_0_rgba(255,255,255,0.28)]">
              {formatRuNum(storageUsedGb)} ГБ / {storageTotalGb} ГБ
            </span>
          </div>
        </div>

        {/* RAM Bar */}
        <div className="oneglass-track relative h-[22px] w-full overflow-hidden rounded-full">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${ramPct}%`,
              background: `linear-gradient(90deg, ${theme.accentSoftHex}bb 0%, ${theme.accentHex}e6 100%)`,
            }}
          />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-2">
            {/* RAM chip icon */}
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="4" y="4" width="8" height="8" rx="1.6" fill="#171825" opacity="0.88" />
              <path
                d="M6 1.8V3.5M10 1.8V3.5M6 12.5V14.2M10 12.5V14.2M1.8 6H3.5M1.8 10H3.5M12.5 6H14.2M12.5 10H14.2"
                stroke="#171825"
                strokeWidth="1.3"
                strokeLinecap="round"
                opacity="0.82"
              />
            </svg>
            <span className="truncate pl-1 text-[10px] font-semibold tracking-tight text-[#f4f5fc] tabular-nums drop-shadow-[0_1px_2px_rgba(12,13,22,0.55)]">
              {formatRuNum(ramUsedGb)} ГБ / {ramTotalGb} ГБ
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
