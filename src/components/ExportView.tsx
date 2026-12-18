import React, { useState } from 'react';
import { Check, Copy, Download, FileJson } from 'lucide-react';
import { WIDGET_CATALOG } from '../data/defaults';
import { GlassTheme, WidgetDataState } from '../types/widgets';
import {
  downloadThemeJson,
  downloadWidgetPng,
  downloadWidgetSvg,
} from '../utils/exportWidgetSvg';

interface ExportViewProps {
  theme: GlassTheme;
  data: WidgetDataState;
}

export const ExportView: React.FC<ExportViewProps> = ({ theme, data }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const alphaHex = Math.round(theme.opacity * 255)
    .toString(16)
    .padStart(2, '0')
    .toUpperCase();
  const rimAlphaHex = Math.round(theme.rimIntensity * 255)
    .toString(16)
    .padStart(2, '0')
    .toUpperCase();
  const [r, g, b] = theme.tintRgb.split(',').map((n) => Number(n.trim()) || 44);
  const rgbHex = [r, g, b].map((c) => c.toString(16).padStart(2, '0').toUpperCase()).join('');

  const kwgtBaseTokens = `// Параметры стекла OneGlass для KWGT / KLWP
Фон подложки (ARGB): #${alphaHex}${rgbHex}
Размытие фона (FX → Mask → Blurred Background): ${theme.blur}
Контур-блик (Stroke 1.5px ARGB): #${rimAlphaHex}E8EAFF
Основной акцент (Лаванда): ${theme.accentHex.toUpperCase()}
Вторичный акцент (Серебро): ${theme.accentSoftHex.toUpperCase()}
Основной текст и иконки: #F4F5FC
Дорожка прогресс-бара (ARGB): #6B10111A
Радиус квадратных виджетов (2×2): 28 dp
Радиус капсул (2×1, 4×1): 100% (полная капсула)`;

  const androidXmlSnippet = `<!-- res/drawable/bg_oneglass_capsule.xml -->
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <corners android:radius="999dp" />
    <gradient
        android:angle="315"
        android:startColor="#${alphaHex}${rgbHex}"
        android:endColor="#${Math.max(20, Math.round((theme.opacity - 0.08) * 255))
          .toString(16)
          .padStart(2, '0')
          .toUpperCase()}${rgbHex}" />
    <stroke
        android:width="1dp"
        android:color="#${rimAlphaHex}E8EAFF" />
</shape>`;

  return (
    <section className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <h1 className="text-[28px] font-semibold tracking-tight text-[#f5f6fe] sm:text-[34px]">
            Экспорт и установка на Samsung Galaxy
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-[#9b9eb7]">
            Скачайте готовые макеты каждого виджета в PNG/SVG или скопируйте точные цвета и формулы
            для сборки на телефоне через KWGT / Good Lock / Android Widget.
          </p>
        </div>

        <button
          type="button"
          onClick={() => downloadThemeJson(theme, data)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c5c2f0] px-4 py-2.5 text-[13px] font-semibold text-[#13141f] transition-colors hover:bg-[#d8d6f9] whitespace-nowrap shrink-0"
        >
          <FileJson size={16} />
          Скачать конфигурацию JSON
        </button>
      </div>

      {/* Native Android APK via GitHub Actions */}
      <div className="rounded-2xl border border-[#c5c2f0]/30 bg-[#151624] p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <h2 className="text-[17px] font-semibold text-[#f5f6fe]">
              Автосборка Android APK через GitHub Actions
            </h2>
            <p className="max-w-3xl text-[13px] leading-relaxed text-[#b2b5cf]">
              В репозиторий уже добавлен нативный Android-проект (Kotlin + XML) с 7 реальными
              виджетами One UI и workflow <code className="font-mono text-[#d8d5fb]">build-apk.yml</code>.
              После экспорта в GitHub откройте вкладку <strong className="text-white">Actions</strong> —
              облачная сборка автоматически соберёт и выложит готовый файл{' '}
              <strong className="text-white">OneGlass-Samsung-Widgets-APK</strong>.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-4 text-[12px] text-[#cfd1e6] sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="font-semibold text-[#f4f5fc]">Батарея и Оптимизация</div>
            <div className="mt-0.5 text-[#989bb5]">
              Живые заряд, ОЗУ и память · открывают «Обслуживание устройства» Samsung
            </div>
          </div>
          <div>
            <div className="font-semibold text-[#f4f5fc]">Экранное время</div>
            <div className="mt-0.5 text-[#989bb5]">
              Статистика за сегодня · открывает «Цифровое благополучие» Samsung
            </div>
          </div>
          <div>
            <div className="font-semibold text-[#f4f5fc]">Сон и Быстрая зарядка</div>
            <div className="mt-0.5 text-[#989bb5]">
              Оба виджета открывают «Режимы и сценарии» Samsung (молния — быстрая зарядка)
            </div>
          </div>
          <div>
            <div className="font-semibold text-[#f4f5fc]">Погода и Часы</div>
            <div className="mt-0.5 text-[#989bb5]">
              Живая погода Open-Meteo · открывают «Погоду» и «Часы» Samsung
            </div>
          </div>
        </div>
      </div>

      {/* Top Grid: KWGT Material Tokens + Android XML */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#13141d] p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-semibold text-[#f3f4fc]">
                Токены стекла для KWGT / KLWP
              </h2>
              <button
                type="button"
                onClick={() => handleCopy('tokens', kwgtBaseTokens)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[12px] font-medium text-[#e5e6f8] hover:bg-white/10 whitespace-nowrap"
              >
                {copiedKey === 'tokens' ? <Check size={13} /> : <Copy size={13} />}
                {copiedKey === 'tokens' ? 'Скопировано' : 'Копировать'}
              </button>
            </div>
            <p className="mt-1 text-[13px] text-[#8f92ab]">
              Значения автоматически пересчитываются из ваших текущих ползунков стекла.
            </p>
            <pre className="mt-4 overflow-x-auto rounded-xl border border-white/[0.06] bg-[#0c0d14] p-4 font-mono text-[12px] leading-relaxed text-[#d9dbf2]">
              {kwgtBaseTokens}
            </pre>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#13141d] p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-semibold text-[#f3f4fc]">
                Android Drawable XML (One UI)
              </h2>
              <button
                type="button"
                onClick={() => handleCopy('xml', androidXmlSnippet)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[12px] font-medium text-[#e5e6f8] hover:bg-white/10 whitespace-nowrap"
              >
                {copiedKey === 'xml' ? <Check size={13} /> : <Copy size={13} />}
                {copiedKey === 'xml' ? 'Скопировано' : 'Копировать'}
              </button>
            </div>
            <p className="mt-1 text-[13px] text-[#8f92ab]">
              Готовый ресурс фона для нативного Android AppWidget / Jetpack Glance.
            </p>
            <pre className="mt-4 overflow-x-auto rounded-xl border border-white/[0.06] bg-[#0c0d14] p-4 font-mono text-[12px] leading-relaxed text-[#d9dbf2]">
              {androidXmlSnippet}
            </pre>
          </div>
        </div>
      </div>

      {/* Per-Widget Download & Formula Table */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#13141d]">
        <div className="border-b border-white/[0.07] px-5 py-4">
          <h2 className="text-[16px] font-semibold text-[#f3f4fc]">
            Пакет из 7 виджетов · Файлы и формулы KWGT
          </h2>
        </div>

        <div className="divide-y divide-white/[0.07]">
          {WIDGET_CATALOG.map((widget) => {
            const formulaText = widget.kwgtFormulaSummary.join('\n');
            return (
              <div
                key={widget.id}
                className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-baseline gap-x-2 text-[14px]">
                    <span className="font-semibold text-[#f3f4fc]">{widget.title}</span>
                    <span className="text-[12px] text-[#8f92ab]">
                      {widget.samsungName} · {widget.gridSize}
                    </span>
                  </div>
                  <ul className="space-y-0.5 font-mono text-[12px] text-[#b4b7d2]">
                    {widget.kwgtFormulaSummary.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(widget.id, formulaText)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-[12px] font-medium text-[#e5e6f8] hover:bg-white/10 whitespace-nowrap"
                  >
                    {copiedKey === widget.id ? <Check size={13} /> : <Copy size={13} />}
                    {copiedKey === widget.id ? 'Скопировано' : 'Формулы'}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadWidgetSvg(widget.id, theme, data)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-[12px] font-medium text-[#e5e6f8] hover:bg-white/10 whitespace-nowrap"
                  >
                    <Download size={13} />
                    SVG
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadWidgetPng(widget.id, theme, data)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#c5c2f0] px-3 py-2 text-[12px] font-semibold text-[#13141f] hover:bg-[#d8d6f9] whitespace-nowrap"
                  >
                    <Download size={13} />
                    PNG 2×
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
