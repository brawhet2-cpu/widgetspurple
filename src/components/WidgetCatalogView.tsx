import React from 'react';
import { Download } from 'lucide-react';
import { WIDGET_CATALOG } from '../data/defaults';
import { GlassTheme, WidgetDataState, WidgetId } from '../types/widgets';
import { WallpaperBackdrop } from './WallpaperBackdrop';
import { SleepWidget } from './widgets/SleepWidget';
import { ScreenTimeWidget } from './widgets/ScreenTimeWidget';
import { AnalogClockWidget } from './widgets/AnalogClockWidget';
import { BatteryWidget } from './widgets/BatteryWidget';
import { DeviceCareWidget } from './widgets/DeviceCareWidget';
import { WeatherClockWidget } from './widgets/WeatherClockWidget';
import { QuickPowerWidget } from './widgets/QuickPowerWidget';
import { downloadWidgetPng, downloadWidgetSvg } from '../utils/exportWidgetSvg';

interface WidgetCatalogViewProps {
  theme: GlassTheme;
  data: WidgetDataState;
  onUpdateData: (updater: (prev: WidgetDataState) => WidgetDataState) => void;
  onOpenInEditor: (id: WidgetId) => void;
}

export const WidgetCatalogView: React.FC<WidgetCatalogViewProps> = ({
  theme,
  data,
  onUpdateData,
  onOpenInEditor,
}) => {
  const cssVars = {
    '--glass-blur': `${theme.blur}px`,
    '--glass-opacity': String(theme.opacity),
    '--glass-rim': String(theme.rimIntensity),
    '--glass-saturate': `${theme.saturate}%`,
    '--glass-tint-rgb': theme.tintRgb,
    '--glass-accent': theme.accentHex,
  } as React.CSSProperties;

  const renderWidgetPreview = (id: WidgetId) => {
    switch (id) {
      case 'sleep':
        return (
          <div className="w-full max-w-[200px]">
            <SleepWidget
              active={data.sleepActive}
              schedule={data.sleepSchedule}
              theme={theme}
              onToggle={() => onUpdateData((p) => ({ ...p, sleepActive: !p.sleepActive }))}
            />
          </div>
        );
      case 'screentime':
        return (
          <div className="w-full max-w-[178px]">
            <ScreenTimeWidget
              apps={data.screenTimeApps}
              theme={theme}
              onRefresh={() =>
                onUpdateData((p) => ({
                  ...p,
                  screenTimeApps: p.screenTimeApps.map((a, i) => ({
                    ...a,
                    minutes: Math.max(5, a.minutes + (i === 0 ? 2 : 1)),
                  })),
                }))
              }
            />
          </div>
        );
      case 'clock':
        return (
          <div className="w-full max-w-[168px]">
            <AnalogClockWidget
              variant={data.clockVariant}
              useLiveTime={theme.useLiveTime}
              theme={theme}
              onToggleVariant={() =>
                onUpdateData((p) => ({
                  ...p,
                  clockVariant:
                    p.clockVariant === 'photo2-circle' ? 'photo1-square' : 'photo2-circle',
                }))
              }
            />
          </div>
        );
      case 'battery':
        return (
          <div className="w-full max-w-[196px]">
            <BatteryWidget
              phoneLevel={data.batteryPhone}
              charging={data.batteryCharging}
              accessoryConnected={data.batteryAccessoryConnected}
              accessoryName={data.batteryAccessoryName}
              accessoryLevel={data.batteryAccessoryLevel}
              theme={theme}
              onToggleAccessory={() =>
                onUpdateData((p) => ({
                  ...p,
                  batteryAccessoryConnected: !p.batteryAccessoryConnected,
                }))
              }
            />
          </div>
        );
      case 'devicecare':
        return (
          <div className="w-full max-w-[360px]">
            <DeviceCareWidget
              storageUsedGb={data.storageUsedGb}
              storageTotalGb={data.storageTotalGb}
              ramUsedGb={data.ramUsedGb}
              ramTotalGb={data.ramTotalGb}
              theme={theme}
              onOptimize={() =>
                onUpdateData((p) => ({
                  ...p,
                  ramUsedGb: p.ramUsedGb <= 4.3 ? 5.4 : Number((p.ramUsedGb - 1.1).toFixed(1)),
                }))
              }
            />
          </div>
        );
      case 'weather':
        return (
          <div className="w-full max-w-[350px]">
            <WeatherClockWidget
              temp={data.weatherTemp}
              city={data.weatherCity}
              condition={data.weatherCondition}
              dateLabel={data.weatherDateLabel}
              timeLabel={data.weatherTimeLabel}
              useLiveTime={theme.useLiveTime}
              theme={theme}
              onCycleCondition={() => {
                const order: WidgetDataState['weatherCondition'][] = [
                  'cloudy-moon',
                  'snow',
                  'clear-night',
                  'overcast',
                ];
                onUpdateData((p) => ({
                  ...p,
                  weatherCondition:
                    order[(order.indexOf(p.weatherCondition) + 1) % order.length],
                }));
              }}
            />
          </div>
        );
      case 'quickpower':
        return (
          <div className="w-full max-w-[196px]">
            <QuickPowerWidget
              fastActive={data.powerFastActive}
              slotAction={data.quickSlotAction}
              slotActive={data.quickSlotActive}
              theme={theme}
              onToggleFast={() =>
                onUpdateData((p) => ({ ...p, powerFastActive: !p.powerFastActive }))
              }
              onToggleSlot={() =>
                onUpdateData((p) =>
                  p.quickSlotAction === 'empty'
                    ? { ...p, quickSlotAction: 'flashlight', quickSlotActive: true }
                    : { ...p, quickSlotActive: !p.quickSlotActive }
                )
              }
            />
          </div>
        );
    }
  };

  return (
    <section style={cssVars} className="space-y-8">
      <div className="max-w-2xl">
        <h1 className="text-[28px] font-semibold tracking-tight text-[#f5f6fe] sm:text-[34px]">
          Все 7 виджетов Samsung в стеклянном стиле
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-[#9b9eb7]">
          Каждый виджет со второго скриншота переработан под матовую лавандово-графитовую эстетику
          первого примера. Все элементы кликабельны и готовы к экспорту.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {WIDGET_CATALOG.map((meta) => {
          const isWide = meta.gridSize === '4×1';
          return (
            <article
              key={meta.id}
              className={`flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#13141d] ${
                isWide ? 'md:col-span-2 lg:col-span-2' : ''
              }`}
            >
              {/* Sculpted wallpaper stage showing real backdrop-filter translucency */}
              <div className="relative flex min-h-[210px] items-center justify-center overflow-hidden p-6">
                <WallpaperBackdrop
                  wallpaper={theme.wallpaper}
                  customWallpaperUrl={theme.customWallpaperUrl}
                />
                <div className="relative z-10 flex w-full items-center justify-center">
                  {renderWidgetPreview(meta.id)}
                </div>
              </div>

              {/* Clean metadata & actions (zero pill badges) */}
              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div>
                  <div className="text-[12px] text-[#8f92ab]">
                    <span>{meta.samsungName}</span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span>Сетка {meta.gridSize}</span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span>{meta.shapeLabel}</span>
                  </div>
                  <h2 className="mt-1 text-[17px] font-semibold text-[#f3f4fc]">{meta.title}</h2>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#9ea1b9]">
                    {meta.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3.5">
                  <button
                    type="button"
                    onClick={() => onOpenInEditor(meta.id)}
                    className="text-[13px] font-medium text-[#c5c2f0] transition-colors hover:text-white whitespace-nowrap"
                  >
                    Настроить на экране
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => downloadWidgetSvg(meta.id, theme, data)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[12px] font-medium text-[#e5e6f8] transition-colors hover:bg-white/10 whitespace-nowrap"
                    >
                      <Download size={13} />
                      SVG
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadWidgetPng(meta.id, theme, data)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#c5c2f0] px-3 py-1.5 text-[12px] font-semibold text-[#13141f] transition-colors hover:bg-[#d8d6f9] whitespace-nowrap"
                    >
                      <Download size={13} />
                      PNG
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
