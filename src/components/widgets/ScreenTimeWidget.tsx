import React, { useState } from 'react';
import { RotateCw } from 'lucide-react';
import { GlassTheme, ScreenTimeApp } from '../../types/widgets';

interface ScreenTimeWidgetProps {
  apps: ScreenTimeApp[];
  theme: GlassTheme;
  selected?: boolean;
  onRefresh: () => void;
  onSelect?: () => void;
}

export const ScreenTimeWidget: React.FC<ScreenTimeWidgetProps> = ({
  apps,
  theme,
  selected,
  onRefresh,
  onSelect,
}) => {
  const [spinning, setSpinning] = useState(false);

  const totalMinutes = apps.reduce((sum, item) => sum + item.minutes, 0);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;

  // Compute segment widths relative to total + subtle unused tail like Photo 2
  const capacity = Math.max(totalMinutes * 1.18, 1);

  const getShadeColor = (shade: ScreenTimeApp['shade']) => {
    if (shade === 'primary') return theme.accentHex;
    if (shade === 'secondary') return theme.accentSoftHex;
    return 'rgba(182, 185, 214, 0.56)';
  };

  const handleRefreshClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSpinning(true);
    onRefresh();
    window.setTimeout(() => setSpinning(false), 540);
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
      aria-label={`Экранное время: ${totalMinutes} минут`}
      className={`oneglass-surface flex h-[154px] w-full cursor-pointer flex-col justify-between rounded-[28px] p-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5c2f0] ${
        selected ? 'oneglass-selected' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <ul className="space-y-1.5 min-w-0">
          {apps.map((app) => (
            <li key={app.name} className="flex items-center gap-2 text-[12px] leading-tight text-[#eef0fa]">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{
                  backgroundColor: getShadeColor(app.shade),
                  boxShadow:
                    app.shade === 'primary' ? `0 0 8px ${theme.accentHex}88` : undefined,
                }}
              />
              <span className="truncate font-medium">{app.name}</span>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={handleRefreshClick}
          aria-label="Обновить статистику экранного времени"
          className="oneglass-well flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#e2e4f8]/80 transition-colors hover:bg-white/20 hover:text-white active:scale-90"
        >
          <RotateCw
            size={13}
            strokeWidth={2.2}
            className={spinning ? 'animate-spin-once' : ''}
          />
        </button>
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline gap-1 tabular-nums leading-none text-[#f4f5fc]">
          {hours > 0 ? (
            <>
              <span className="text-[22px] font-semibold tracking-tight">{hours}</span>
              <span className="text-[12px] font-medium text-[#d2d4ea]/85">ч</span>
              <span className="ml-0.5 text-[22px] font-semibold tracking-tight">{mins}</span>
              <span className="text-[12px] font-medium text-[#d2d4ea]/85">мин</span>
            </>
          ) : (
            <>
              <span className="text-[24px] font-semibold tracking-tight">{mins}</span>
              <span className="text-[12px] font-medium text-[#d2d4ea]/85">мин</span>
            </>
          )}
        </div>

        {/* Recessed glass capsule segmented progress bar matching Photo 1 & 2 */}
        <div className="oneglass-track flex h-[17px] w-full overflow-hidden rounded-full p-[1.5px]">
          <div className="flex h-full w-full overflow-hidden rounded-full">
            {apps.map((app, index) => {
              const widthPct = Math.min(100, (app.minutes / capacity) * 100);
              return (
                <div
                  key={app.name}
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${widthPct}%`,
                    background:
                      app.shade === 'primary'
                        ? `linear-gradient(180deg, #e5e3fc 0%, ${theme.accentHex} 100%)`
                        : app.shade === 'secondary'
                        ? `linear-gradient(180deg, ${theme.accentSoftHex}ee 0%, ${theme.accentSoftHex}b0 100%)`
                        : 'linear-gradient(180deg, rgba(176,179,210,0.62) 0%, rgba(132,135,166,0.48) 100%)',
                    borderRight:
                      index < apps.length - 1 ? '1px solid rgba(18, 19, 30, 0.35)' : undefined,
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
