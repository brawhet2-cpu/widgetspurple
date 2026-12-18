import React, { useEffect, useState } from 'react';
import { Cloud, Signal, Wifi } from 'lucide-react';
import { GlassTheme, WidgetDataState, WidgetId } from '../types/widgets';
import { WallpaperBackdrop } from './WallpaperBackdrop';
import { SleepWidget } from './widgets/SleepWidget';
import { ScreenTimeWidget } from './widgets/ScreenTimeWidget';
import { AnalogClockWidget } from './widgets/AnalogClockWidget';
import { BatteryWidget } from './widgets/BatteryWidget';
import { DeviceCareWidget } from './widgets/DeviceCareWidget';
import { WeatherClockWidget } from './widgets/WeatherClockWidget';
import { QuickPowerWidget } from './widgets/QuickPowerWidget';
import {
  BookmarksBonusWidget,
  BrightnessPillWidget,
  MonochromeGlassDock,
} from './widgets/Photo1BonusWidgets';

interface PhoneShowcaseProps {
  theme: GlassTheme;
  data: WidgetDataState;
  selectedWidget: WidgetId;
  onSelectWidget: (id: WidgetId) => void;
  onUpdateData: (updater: (prev: WidgetDataState) => WidgetDataState) => void;
}

export const PhoneShowcase: React.FC<PhoneShowcaseProps> = ({
  theme,
  data,
  selectedWidget,
  onSelectWidget,
  onUpdateData,
}) => {
  const [liveClock, setLiveClock] = useState('09:41');

  useEffect(() => {
    const update = () => {
      const d = new Date();
      setLiveClock(
        `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
      );
    };
    update();
    const id = window.setInterval(update, 15000);
    return () => window.clearInterval(id);
  }, []);

  const cssVars = {
    '--glass-blur': `${theme.blur}px`,
    '--glass-opacity': String(theme.opacity),
    '--glass-rim': String(theme.rimIntensity),
    '--glass-saturate': `${theme.saturate}%`,
    '--glass-tint-rgb': theme.tintRgb,
    '--glass-accent': theme.accentHex,
  } as React.CSSProperties;

  const handleRefreshScreenTime = () => {
    onUpdateData((prev) => ({
      ...prev,
      screenTimeApps: prev.screenTimeApps.map((app, i) => ({
        ...app,
        minutes: Math.max(4, app.minutes + (i === 0 ? 3 : i === 1 ? -1 : 2)),
      })),
    }));
  };

  const handleOptimize = () => {
    onUpdateData((prev) => {
      const cleaned = prev.ramUsedGb <= 4.3;
      return {
        ...prev,
        ramUsedGb: cleaned ? 5.4 : Number(Math.max(3.6, prev.ramUsedGb - 1.2).toFixed(1)),
        storageUsedGb: cleaned ? 200.9 : Number(Math.max(196, prev.storageUsedGb - 1.4).toFixed(1)),
      };
    });
  };

  const handleCycleWeather = () => {
    const order: WidgetDataState['weatherCondition'][] = [
      'cloudy-moon',
      'snow',
      'clear-night',
      'overcast',
    ];
    onUpdateData((prev) => {
      const idx = order.indexOf(prev.weatherCondition);
      return { ...prev, weatherCondition: order[(idx + 1) % order.length] };
    });
  };

  const handleToggleQuickSlot = () => {
    onUpdateData((prev) => {
      if (prev.quickSlotAction === 'empty') {
        return { ...prev, quickSlotAction: 'flashlight', quickSlotActive: true };
      }
      return { ...prev, quickSlotActive: !prev.quickSlotActive };
    });
  };

  return (
    <div style={cssVars} className="flex flex-col items-center">
      {/* Samsung Galaxy S-Series Titanium Bezel Frame matching Photo 1 */}
      <div className="relative w-full max-w-[388px] rounded-[50px] bg-gradient-to-b from-[#494b56] via-[#272830] to-[#3a3c46] p-[3px] shadow-[0_32px_70px_-18px_rgba(0,0,0,0.85)]">
        {/* Subtle side hardware buttons */}
        <div
          className="absolute -right-[4px] top-[135px] h-14 w-[3px] rounded-r-sm bg-[#4f515e]"
          aria-hidden="true"
        />
        <div
          className="absolute -right-[4px] top-[210px] h-9 w-[3px] rounded-r-sm bg-[#4f515e]"
          aria-hidden="true"
        />

        {/* Inner Black Bezel */}
        <div className="relative overflow-hidden rounded-[47px] bg-[#0a0b10] p-[9px]">
          {/* Phone Screen */}
          <div className="relative flex min-h-[768px] flex-col overflow-hidden rounded-[39px] px-4 pb-3 pt-3">
            <WallpaperBackdrop
              wallpaper={theme.wallpaper}
              customWallpaperUrl={theme.customWallpaperUrl}
            />

            {/* Top One UI Status Bar + Center Punch-Hole Camera */}
            <div className="relative z-10 mb-4 flex items-center justify-between px-2 pt-0.5 text-[12px] font-semibold text-[#f3f4fc]">
              <div className="flex items-center gap-1.5 tabular-nums">
                <span>{theme.useLiveTime ? liveClock : '08:48'}</span>
                <Cloud size={12} fill="currentColor" className="opacity-85" />
              </div>

              {/* Galaxy Punch-Hole Camera */}
              <div
                className="h-[14px] w-[14px] rounded-full bg-[#090a0f] ring-1 ring-white/10"
                aria-hidden="true"
              />

              <div className="flex items-center gap-1.5">
                <Wifi size={12} strokeWidth={2.3} />
                <Signal size={12} strokeWidth={2.3} />
                <div className="flex h-[12px] w-[22px] items-center justify-center rounded-full bg-[#f2f3fa] text-[8px] font-bold text-[#141522] tabular-nums">
                  {data.batteryPhone}
                </div>
              </div>
            </div>

            {/* Redesigned Samsung Widgets Grid — Exact Spatial Rhythm of Photo 2 */}
            <div className="relative z-10 flex flex-1 flex-col gap-3">
              {/* Top Staggered Pair: Left (Sleep + Clock) & Right (Screen Time + Battery) */}
              <div className="grid grid-cols-2 items-start gap-3">
                {/* Left Column */}
                <div className="flex flex-col gap-3">
                  <SleepWidget
                    active={data.sleepActive}
                    schedule={data.sleepSchedule}
                    theme={theme}
                    selected={selectedWidget === 'sleep'}
                    onToggle={() =>
                      onUpdateData((p) => ({ ...p, sleepActive: !p.sleepActive }))
                    }
                    onSelect={() => onSelectWidget('sleep')}
                  />
                  <AnalogClockWidget
                    variant={data.clockVariant}
                    useLiveTime={theme.useLiveTime}
                    theme={theme}
                    selected={selectedWidget === 'clock'}
                    onToggleVariant={() =>
                      onUpdateData((p) => ({
                        ...p,
                        clockVariant:
                          p.clockVariant === 'photo2-circle'
                            ? 'photo1-square'
                            : 'photo2-circle',
                      }))
                    }
                    onSelect={() => onSelectWidget('clock')}
                  />
                </div>

                {/* Right Column */}
                <div className="flex flex-col gap-3">
                  <ScreenTimeWidget
                    apps={data.screenTimeApps}
                    theme={theme}
                    selected={selectedWidget === 'screentime'}
                    onRefresh={handleRefreshScreenTime}
                    onSelect={() => onSelectWidget('screentime')}
                  />
                  <BatteryWidget
                    phoneLevel={data.batteryPhone}
                    charging={data.batteryCharging}
                    accessoryConnected={data.batteryAccessoryConnected}
                    accessoryName={data.batteryAccessoryName}
                    accessoryLevel={data.batteryAccessoryLevel}
                    theme={theme}
                    selected={selectedWidget === 'battery'}
                    onToggleAccessory={() =>
                      onUpdateData((p) => ({
                        ...p,
                        batteryAccessoryConnected: !p.batteryAccessoryConnected,
                      }))
                    }
                    onSelect={() => onSelectWidget('battery')}
                  />
                </div>
              </div>

              {/* Row 3: Device Care Optimization 4x1 */}
              <DeviceCareWidget
                storageUsedGb={data.storageUsedGb}
                storageTotalGb={data.storageTotalGb}
                ramUsedGb={data.ramUsedGb}
                ramTotalGb={data.ramTotalGb}
                theme={theme}
                selected={selectedWidget === 'devicecare'}
                onOptimize={handleOptimize}
                onSelect={() => onSelectWidget('devicecare')}
              />

              {/* Row 4: Weather & Clock 4x1 */}
              <WeatherClockWidget
                temp={data.weatherTemp}
                city={data.weatherCity}
                condition={data.weatherCondition}
                dateLabel={data.weatherDateLabel}
                timeLabel={data.weatherTimeLabel}
                useLiveTime={theme.useLiveTime}
                theme={theme}
                selected={selectedWidget === 'weather'}
                onCycleCondition={handleCycleWeather}
                onSelect={() => onSelectWidget('weather')}
              />

              {/* Row 5: Quick Power 2x1 + Optional Brightness Pill from Photo 1 */}
              <div className="grid grid-cols-2 items-center gap-3">
                <QuickPowerWidget
                  fastActive={data.powerFastActive}
                  slotAction={data.quickSlotAction}
                  slotActive={data.quickSlotActive}
                  theme={theme}
                  selected={selectedWidget === 'quickpower'}
                  onToggleFast={() =>
                    onUpdateData((p) => ({ ...p, powerFastActive: !p.powerFastActive }))
                  }
                  onToggleSlot={handleToggleQuickSlot}
                  onSelect={() => onSelectWidget('quickpower')}
                />

                {theme.showPhoto1Extras ? (
                  <BrightnessPillWidget
                    level={data.brightnessLevel}
                    theme={theme}
                    onChange={(level) =>
                      onUpdateData((p) => ({ ...p, brightnessLevel: level }))
                    }
                  />
                ) : (
                  <div className="h-[68px]" aria-hidden="true" />
                )}
              </div>

              {/* Optional Photo 1 Bookmarks row if toggled */}
              {theme.showPhoto1Extras && (
                <div className="grid grid-cols-2 gap-3">
                  <BookmarksBonusWidget />
                  <div />
                </div>
              )}

              {/* Monochrome Frosted Glass One UI Dock from Photo 1 */}
              {theme.showDock && <MonochromeGlassDock theme={theme} />}
            </div>
          </div>
        </div>
      </div>

      {/* Subtle caption below phone frame */}
      <p className="mt-4 text-center text-[13px] text-[#9c9eb6]">
        Нажимайте на любой виджет — все элементы интерактивны и синхронизированы с настройками справа.
      </p>
    </div>
  );
};
