import { useEffect, useState } from 'react';
import { Columns2, Download, LayoutGrid, Smartphone } from 'lucide-react';
import { DEFAULT_THEME, DEFAULT_WIDGET_DATA } from './data/defaults';
import { ActiveTab, GlassTheme, WidgetDataState, WidgetId } from './types/widgets';
import { PhoneShowcase } from './components/PhoneShowcase';
import { StyleInspector } from './components/StyleInspector';
import { WidgetCatalogView } from './components/WidgetCatalogView';
import { CompareView } from './components/CompareView';
import { ExportView } from './components/ExportView';
import { downloadThemeJson } from './utils/exportWidgetSvg';

const STORAGE_THEME_KEY = 'oneglass_samsung_theme_v1';
const STORAGE_DATA_KEY = 'oneglass_samsung_data_v1';

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('screen');
  const [selectedWidget, setSelectedWidget] = useState<WidgetId>('devicecare');
  const [theme, setTheme] = useState<GlassTheme>(() =>
    loadStored(STORAGE_THEME_KEY, DEFAULT_THEME)
  );
  const [data, setData] = useState<WidgetDataState>(() =>
    loadStored(STORAGE_DATA_KEY, DEFAULT_WIDGET_DATA)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_THEME_KEY, JSON.stringify(theme));
    } catch {
      // ignore storage quota errors for large custom wallpapers
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(data));
    } catch {
      // ignore storage errors
    }
  }, [data]);

  const handleUpdateTheme = (patch: Partial<GlassTheme>) => {
    setTheme((prev) => ({ ...prev, ...patch }));
  };

  const handleResetAll = () => {
    setTheme(DEFAULT_THEME);
    setData(DEFAULT_WIDGET_DATA);
    try {
      localStorage.removeItem(STORAGE_THEME_KEY);
      localStorage.removeItem(STORAGE_DATA_KEY);
    } catch {
      // ignore
    }
  };

  const navItems: { id: ActiveTab; label: string; icon: typeof Smartphone }[] = [
    { id: 'screen', label: 'Экран', icon: Smartphone },
    { id: 'catalog', label: 'Виджеты', icon: LayoutGrid },
    { id: 'compare', label: 'Сравнение', icon: Columns2 },
    { id: 'export', label: 'Экспорт', icon: Download },
  ];

  return (
    <div className="min-h-screen bg-[#0c0d13] text-[#f1f2f9] pb-20 md:pb-12">
      {/* Top Bar Contract: Single-line Wordmark — 4 Nav Links — 1 Primary Action */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0c0d13]/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab('screen')}
            className="text-[17px] font-semibold tracking-tight text-[#f5f6fe] whitespace-nowrap shrink-0"
          >
            OneGlass UI
          </button>

          <nav
            aria-label="Основная навигация"
            className="hidden md:flex items-center gap-7 text-[14px] font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-white'
                      : 'text-[#9699b3] hover:text-[#e5e6f8]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#c5c2f0]" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'export') {
                  downloadThemeJson(theme, data);
                } else {
                  setActiveTab('export');
                }
              }}
              className="rounded-lg bg-[#c5c2f0] px-4 py-2 text-[13px] font-semibold text-[#13141f] transition-colors hover:bg-[#d8d6f9] whitespace-nowrap shrink-0"
            >
              Экспорт пакета
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 pt-7 sm:px-6 sm:pt-9">
        {activeTab === 'screen' && (
          <div className="space-y-8">
            {/* Concise Studio Intro */}
            <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <h1 className="text-[26px] font-semibold leading-tight tracking-tight text-[#f5f6fe] sm:text-[34px]">
                  Виджеты Samsung One UI в матовом стекле
                </h1>
                <p className="mt-2 text-[15px] leading-relaxed text-[#9a9db6]">
                  Все 7 ваших виджетов — Сон, Экранное время, Аналоговые часы, Батарея, Оптимизация,
                  Погода и Быстрые действия — приведены к единому лавандово-графитовому стилю.
                </p>
              </div>
              <div className="text-[13px] text-[#8f92ab] whitespace-nowrap">
                7 виджетов · Сетка One UI · Экспорт PNG, SVG и KWGT
              </div>
            </div>

            {/* Primary 2-Column Studio Workspace: Galaxy Preview + Live Inspector */}
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              <div className="flex justify-center lg:col-span-6 xl:col-span-5">
                <PhoneShowcase
                  theme={theme}
                  data={data}
                  selectedWidget={selectedWidget}
                  onSelectWidget={setSelectedWidget}
                  onUpdateData={setData}
                />
              </div>

              <div className="lg:col-span-6 xl:col-span-7">
                <StyleInspector
                  theme={theme}
                  data={data}
                  selectedWidget={selectedWidget}
                  onSelectWidget={setSelectedWidget}
                  onUpdateTheme={handleUpdateTheme}
                  onUpdateData={setData}
                  onResetAll={handleResetAll}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'catalog' && (
          <WidgetCatalogView
            theme={theme}
            data={data}
            onUpdateData={setData}
            onOpenInEditor={(id) => {
              setSelectedWidget(id);
              setActiveTab('screen');
            }}
          />
        )}

        {activeTab === 'compare' && (
          <CompareView
            theme={theme}
            data={data}
            selectedWidget={selectedWidget}
            onSelectWidget={setSelectedWidget}
            onUpdateData={setData}
          />
        )}

        {activeTab === 'export' && <ExportView theme={theme} data={data} />}
      </main>

      {/* Mobile Bottom Tab Bar (Thumb-Zone Ergonomics, <= 15% Viewport Height) */}
      <nav
        aria-label="Мобильная навигация"
        className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-4 border-t border-white/[0.08] bg-[#0c0d13]/92 backdrop-blur-md md:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-1 transition-colors ${
                isActive ? 'text-[#c5c2f0]' : 'text-[#8c8fa8]'
              }`}
            >
              <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
              <span className="text-[11px] font-medium leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
