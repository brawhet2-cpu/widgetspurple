import React, { useRef } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import {
  ACCENT_SWATCHES,
  THEME_PRESETS,
  WALLPAPER_OPTIONS,
  WIDGET_CATALOG,
} from '../data/defaults';
import {
  GlassTheme,
  QuickSlotAction,
  WeatherCondition,
  WidgetDataState,
  WidgetId,
} from '../types/widgets';
import { downloadWidgetPng, downloadWidgetSvg } from '../utils/exportWidgetSvg';

interface StyleInspectorProps {
  theme: GlassTheme;
  data: WidgetDataState;
  selectedWidget: WidgetId;
  onSelectWidget: (id: WidgetId) => void;
  onUpdateTheme: (patch: Partial<GlassTheme>) => void;
  onUpdateData: (updater: (prev: WidgetDataState) => WidgetDataState) => void;
  onResetAll: () => void;
}

export const StyleInspector: React.FC<StyleInspectorProps> = ({
  theme,
  data,
  selectedWidget,
  onSelectWidget,
  onUpdateTheme,
  onUpdateData,
  onResetAll,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeMeta = WIDGET_CATALOG.find((w) => w.id === selectedWidget) || WIDGET_CATALOG[0];

  const handleWallpaperUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateTheme({
          wallpaper: 'custom',
          customWallpaperUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <aside className="flex flex-col gap-6 rounded-2xl border border-white/[0.08] bg-[#13141d] p-5 lg:p-6">
      {/* Section 1: Style Presets */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[16px] font-semibold text-[#f3f4fc]">Материал стекла</h2>
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-[#a8aac4] transition-colors hover:bg-white/[0.06] hover:text-white whitespace-nowrap shrink-0"
          >
            <RotateCcw size={13} />
            Сбросить
          </button>
        </div>
        <p className="mt-1 text-[13px] text-[#8f92ab]">
          Подберите плотность матового стекла, блик кромки и акцент под ваши обои.
        </p>

        <div className="mt-3.5 grid grid-cols-2 gap-2">
          {THEME_PRESETS.map((preset) => {
            const isActive = theme.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  onUpdateTheme({
                    ...preset.theme,
                    presetId: preset.id,
                  })
                }
                className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                  isActive
                    ? 'border-[#c5c2f0]/70 bg-[#c5c2f0]/12 text-white'
                    : 'border-white/[0.07] bg-white/[0.02] text-[#cfd1e4] hover:border-white/20 hover:bg-white/[0.04]'
                }`}
              >
                <div className="truncate text-[13px] font-semibold">{preset.name}</div>
                <div className="mt-0.5 truncate text-[11px] text-[#8f92ab]">{preset.subtitle}</div>
              </button>
            );
          })}
        </div>

        {/* Sliders */}
        <div className="mt-5 space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[12px]">
              <span className="text-[#c5c7dd]">Размытие (Blur)</span>
              <span className="font-mono text-[#e5e6f8] tabular-nums">{theme.blur} px</span>
            </div>
            <input
              type="range"
              min={8}
              max={36}
              value={theme.blur}
              onChange={(e) => onUpdateTheme({ blur: Number(e.target.value), presetId: 'custom' })}
              className="studio-slider"
              aria-label="Размытие стекла"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-[12px]">
              <span className="text-[#c5c7dd]">Плотность подложки</span>
              <span className="font-mono text-[#e5e6f8] tabular-nums">
                {Math.round(theme.opacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={16}
              max={66}
              value={Math.round(theme.opacity * 100)}
              onChange={(e) =>
                onUpdateTheme({ opacity: Number(e.target.value) / 100, presetId: 'custom' })
              }
              className="studio-slider"
              aria-label="Плотность подложки"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-[12px]">
              <span className="text-[#c5c7dd]">Стеклянный блик грани</span>
              <span className="font-mono text-[#e5e6f8] tabular-nums">
                {Math.round(theme.rimIntensity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={8}
              max={44}
              value={Math.round(theme.rimIntensity * 100)}
              onChange={(e) =>
                onUpdateTheme({ rimIntensity: Number(e.target.value) / 100, presetId: 'custom' })
              }
              className="studio-slider"
              aria-label="Стеклянный блик грани"
            />
          </div>
        </div>

        {/* Accent Swatches */}
        <div className="mt-5">
          <div className="mb-2 text-[12px] text-[#c5c7dd]">Акцентный оттенок иконок и шкал</div>
          <div className="grid grid-cols-4 gap-2">
            {ACCENT_SWATCHES.map((sw) => {
              const active = theme.accentHex.toLowerCase() === sw.hex.toLowerCase();
              return (
                <button
                  key={sw.id}
                  type="button"
                  onClick={() =>
                    onUpdateTheme({
                      accentHex: sw.hex,
                      accentSoftHex: sw.soft,
                      presetId: 'custom',
                    })
                  }
                  className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-[12px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#c5c2f0] bg-white/10 text-white'
                      : 'border-white/[0.08] bg-white/[0.02] text-[#aeb1c8] hover:border-white/20'
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full border border-white/30"
                    style={{ backgroundColor: sw.hex }}
                  />
                  <span>{sw.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <hr className="border-white/[0.08]" />

      {/* Section 2: Wallpaper & Screen Options */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[14px] font-semibold text-[#f3f4fc]">Обои и экран</h3>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[12px] font-medium text-[#e2e4f8] transition-colors hover:bg-white/10 whitespace-nowrap shrink-0"
          >
            <Upload size={13} />
            Свои обои
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleWallpaperUpload}
            className="hidden"
          />
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2">
          {WALLPAPER_OPTIONS.map((wp) => {
            const active = theme.wallpaper === wp.id;
            return (
              <button
                key={wp.id}
                type="button"
                onClick={() => onUpdateTheme({ wallpaper: wp.id })}
                className={`group flex flex-col items-center gap-1.5 rounded-xl border p-1.5 transition-colors ${
                  active
                    ? 'border-[#c5c2f0] bg-white/[0.06]'
                    : 'border-white/[0.07] hover:border-white/20'
                }`}
              >
                <span
                  className="h-9 w-full rounded-lg border border-white/10"
                  style={{ background: wp.preview }}
                />
                <span className="w-full truncate text-center text-[11px] text-[#cfd1e4]">
                  {wp.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Clean Toggle Switches */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onUpdateTheme({ showDock: !theme.showDock })}
            className={`rounded-lg border px-2.5 py-2 text-[12px] font-medium transition-colors whitespace-nowrap ${
              theme.showDock
                ? 'border-[#c5c2f0]/60 bg-[#c5c2f0]/14 text-white'
                : 'border-white/[0.08] bg-white/[0.02] text-[#9b9db7] hover:text-white'
            }`}
          >
            Док-панель
          </button>
          <button
            type="button"
            onClick={() => onUpdateTheme({ useLiveTime: !theme.useLiveTime })}
            className={`rounded-lg border px-2.5 py-2 text-[12px] font-medium transition-colors whitespace-nowrap ${
              theme.useLiveTime
                ? 'border-[#c5c2f0]/60 bg-[#c5c2f0]/14 text-white'
                : 'border-white/[0.08] bg-white/[0.02] text-[#9b9db7] hover:text-white'
            }`}
          >
            Живые часы
          </button>
          <button
            type="button"
            onClick={() => onUpdateTheme({ showPhoto1Extras: !theme.showPhoto1Extras })}
            className={`rounded-lg border px-2.5 py-2 text-[12px] font-medium transition-colors whitespace-nowrap ${
              theme.showPhoto1Extras
                ? 'border-[#c5c2f0]/60 bg-[#c5c2f0]/14 text-white'
                : 'border-white/[0.08] bg-white/[0.02] text-[#9b9db7] hover:text-white'
            }`}
          >
            + С 1-го фото
          </button>
        </div>
      </div>

      <hr className="border-white/[0.08]" />

      {/* Section 3: Active Widget Data Editor */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-[14px] font-semibold text-[#f3f4fc]">{activeMeta.title}</h3>
            <p className="text-[12px] text-[#8f92ab]">
              {activeMeta.samsungName} · {activeMeta.shapeLabel}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => downloadWidgetSvg(selectedWidget, theme, data)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[12px] font-medium text-[#e5e6f8] transition-colors hover:bg-white/10 whitespace-nowrap"
            >
              <Download size={12} />
              SVG
            </button>
            <button
              type="button"
              onClick={() => downloadWidgetPng(selectedWidget, theme, data)}
              className="inline-flex items-center gap-1 rounded-lg bg-[#c5c2f0] px-2.5 py-1.5 text-[12px] font-semibold text-[#13141f] transition-colors hover:bg-[#d7d4f8] whitespace-nowrap"
            >
              <Download size={12} />
              PNG
            </button>
          </div>
        </div>

        {/* Widget selector bar */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {WIDGET_CATALOG.map((item) => {
            const active = item.id === selectedWidget;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectWidget(item.id)}
                className={`rounded-lg px-2.5 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white/14 text-white'
                    : 'bg-white/[0.03] text-[#989bb5] hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                {item.title}
              </button>
            );
          })}
        </div>

        {/* Contextual Controls for Selected Widget */}
        <div className="mt-4 space-y-3 rounded-xl border border-white/[0.06] bg-[#0e0f17] p-3.5">
          {selectedWidget === 'sleep' && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-[13px] text-[#d1d3e6]">Состояние режима</span>
                <button
                  type="button"
                  onClick={() => onUpdateData((p) => ({ ...p, sleepActive: !p.sleepActive }))}
                  className="rounded-lg bg-white/10 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-white/15"
                >
                  {data.sleepActive ? 'Активен' : 'Выключен'}
                </button>
              </div>
              <div>
                <label className="mb-1 block text-[12px] text-[#989bb5]">Расписание сна</label>
                <input
                  type="text"
                  value={data.sleepSchedule}
                  onChange={(e) =>
                    onUpdateData((p) => ({ ...p, sleepSchedule: e.target.value }))
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#151722] px-3 py-2 text-[13px] text-white outline-none focus:border-[#c5c2f0]"
                />
              </div>
            </>
          )}

          {selectedWidget === 'screentime' && (
            <div className="space-y-2.5">
              {data.screenTimeApps.map((app, index) => (
                <div key={app.name} className="flex items-center gap-3">
                  <span className="w-16 truncate text-[12px] text-[#cfd1e4]">{app.name}</span>
                  <input
                    type="range"
                    min={2}
                    max={60}
                    value={app.minutes}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      onUpdateData((p) => ({
                        ...p,
                        screenTimeApps: p.screenTimeApps.map((item, i) =>
                          i === index ? { ...item, minutes: val } : item
                        ),
                      }));
                    }}
                    className="studio-slider flex-1"
                  />
                  <span className="w-12 text-right font-mono text-[12px] text-[#e5e6f8] tabular-nums">
                    {app.minutes} м
                  </span>
                </div>
              ))}
            </div>
          )}

          {selectedWidget === 'clock' && (
            <div className="space-y-2.5">
              <div className="text-[12px] text-[#989bb5]">Форма циферблата</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateData((p) => ({ ...p, clockVariant: 'photo2-circle' }))}
                  className={`rounded-lg border py-2 text-[12px] font-medium ${
                    data.clockVariant === 'photo2-circle'
                      ? 'border-[#c5c2f0] bg-[#c5c2f0]/15 text-white'
                      : 'border-white/10 text-[#a0a3bc]'
                  }`}
                >
                  Круг (как на 2-м фото)
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateData((p) => ({ ...p, clockVariant: 'photo1-square' }))}
                  className={`rounded-lg border py-2 text-[12px] font-medium ${
                    data.clockVariant === 'photo1-square'
                      ? 'border-[#c5c2f0] bg-[#c5c2f0]/15 text-white'
                      : 'border-white/10 text-[#a0a3bc]'
                  }`}
                >
                  Рамка с датой (1-е фото)
                </button>
              </div>
            </div>
          )}

          {selectedWidget === 'battery' && (
            <div className="space-y-3">
              <div>
                <div className="mb-1 flex justify-between text-[12px]">
                  <span className="text-[#c5c7dd]">Заряд Galaxy</span>
                  <span className="font-mono text-white tabular-nums">{data.batteryPhone}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={100}
                  value={data.batteryPhone}
                  onChange={(e) =>
                    onUpdateData((p) => ({ ...p, batteryPhone: Number(e.target.value) }))
                  }
                  className="studio-slider"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateData((p) => ({ ...p, batteryCharging: !p.batteryCharging }))
                  }
                  className={`rounded-lg border px-3 py-1.5 text-[12px] font-medium ${
                    data.batteryCharging
                      ? 'border-[#c5c2f0] bg-[#c5c2f0]/15 text-white'
                      : 'border-white/10 text-[#a0a3bc]'
                  }`}
                >
                  Зарядка: {data.batteryCharging ? 'Да' : 'Нет'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateData((p) => ({
                      ...p,
                      batteryAccessoryConnected: !p.batteryAccessoryConnected,
                    }))
                  }
                  className={`rounded-lg border px-3 py-1.5 text-[12px] font-medium ${
                    data.batteryAccessoryConnected
                      ? 'border-[#c5c2f0] bg-[#c5c2f0]/15 text-white'
                      : 'border-white/10 text-[#a0a3bc]'
                  }`}
                >
                  Galaxy Buds: {data.batteryAccessoryConnected ? 'Подкл.' : 'Пусто'}
                </button>
              </div>
            </div>
          )}

          {selectedWidget === 'devicecare' && (
            <div className="space-y-3">
              <div>
                <div className="mb-1 flex justify-between text-[12px]">
                  <span className="text-[#c5c7dd]">Занято в памяти</span>
                  <span className="font-mono text-white tabular-nums">
                    {data.storageUsedGb.toFixed(1)} / {data.storageTotalGb} ГБ
                  </span>
                </div>
                <input
                  type="range"
                  min={32}
                  max={250}
                  step={0.1}
                  value={data.storageUsedGb}
                  onChange={(e) =>
                    onUpdateData((p) => ({ ...p, storageUsedGb: Number(e.target.value) }))
                  }
                  className="studio-slider"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-[12px]">
                  <span className="text-[#c5c7dd]">Оперативная память (ОЗУ)</span>
                  <span className="font-mono text-white tabular-nums">
                    {data.ramUsedGb.toFixed(1)} / {data.ramTotalGb} ГБ
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={7.8}
                  step={0.1}
                  value={data.ramUsedGb}
                  onChange={(e) =>
                    onUpdateData((p) => ({ ...p, ramUsedGb: Number(e.target.value) }))
                  }
                  className="studio-slider"
                />
              </div>
            </div>
          )}

          {selectedWidget === 'weather' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[12px] text-[#989bb5]">Город</label>
                  <input
                    type="text"
                    value={data.weatherCity}
                    onChange={(e) =>
                      onUpdateData((p) => ({ ...p, weatherCity: e.target.value }))
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#151722] px-2.5 py-1.5 text-[13px] text-white outline-none focus:border-[#c5c2f0]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] text-[#989bb5]">Температура (°C)</label>
                  <input
                    type="number"
                    min={-50}
                    max={50}
                    value={data.weatherTemp}
                    onChange={(e) =>
                      onUpdateData((p) => ({ ...p, weatherTemp: Number(e.target.value) }))
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#151722] px-2.5 py-1.5 text-[13px] text-white tabular-nums outline-none focus:border-[#c5c2f0]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    ['cloudy-moon', 'Облачно'],
                    ['snow', 'Снег'],
                    ['clear-night', 'Ясно'],
                    ['overcast', 'Пасмурно'],
                  ] as [WeatherCondition, string][]
                ).map(([cond, label]) => (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => onUpdateData((p) => ({ ...p, weatherCondition: cond }))}
                    className={`rounded-lg border py-1.5 text-[11px] font-medium ${
                      data.weatherCondition === cond
                        ? 'border-[#c5c2f0] bg-[#c5c2f0]/15 text-white'
                        : 'border-white/10 text-[#9c9fb8]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedWidget === 'quickpower' && (
            <div className="space-y-2.5">
              <div className="text-[12px] text-[#989bb5]">Иконка второго слота справа</div>
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    ['empty', 'Пусто'],
                    ['flashlight', 'Фонарик'],
                    ['dnd', 'Тихо'],
                    ['wifi', 'Wi-Fi'],
                  ] as [QuickSlotAction, string][]
                ).map(([act, label]) => (
                  <button
                    key={act}
                    type="button"
                    onClick={() =>
                      onUpdateData((p) => ({
                        ...p,
                        quickSlotAction: act,
                        quickSlotActive: act !== 'empty',
                      }))
                    }
                    className={`rounded-lg border py-1.5 text-[11px] font-medium ${
                      data.quickSlotAction === act
                        ? 'border-[#c5c2f0] bg-[#c5c2f0]/15 text-white'
                        : 'border-white/10 text-[#9c9fb8]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
