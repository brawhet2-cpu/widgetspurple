export type ActiveTab = 'screen' | 'catalog' | 'compare' | 'export';

export type WidgetId =
  | 'sleep'
  | 'screentime'
  | 'clock'
  | 'battery'
  | 'devicecare'
  | 'weather'
  | 'quickpower';

export type WallpaperId = 'graphite-silk' | 'amethyst-folds' | 'obsidian-mist' | 'silver-veil' | 'custom';

export type ClockVariant = 'photo1-square' | 'photo2-circle';

export type WeatherCondition = 'cloudy-moon' | 'snow' | 'clear-night' | 'overcast';

export type QuickSlotAction = 'empty' | 'flashlight' | 'dnd' | 'wifi';

export interface GlassTheme {
  presetId: string;
  blur: number; // px, 8..36
  opacity: number; // 0.16..0.68
  rimIntensity: number; // 0.08..0.44
  saturate: number; // 100..165
  tintRgb: string; // e.g. "44, 45, 64"
  accentHex: string; // e.g. "#c5c2f0"
  accentSoftHex: string; // e.g. "#9d9ad8"
  wallpaper: WallpaperId;
  customWallpaperUrl: string | null;
  showDock: boolean;
  showPhoto1Extras: boolean;
  useLiveTime: boolean;
}

export interface ScreenTimeApp {
  name: string;
  minutes: number;
  shade: 'primary' | 'secondary' | 'tertiary';
}

export interface WidgetDataState {
  sleepActive: boolean;
  sleepSchedule: string;
  screenTimeApps: ScreenTimeApp[];
  clockVariant: ClockVariant;
  batteryPhone: number;
  batteryCharging: boolean;
  batteryAccessoryConnected: boolean;
  batteryAccessoryName: string;
  batteryAccessoryLevel: number;
  storageUsedGb: number;
  storageTotalGb: number;
  ramUsedGb: number;
  ramTotalGb: number;
  weatherTemp: number;
  weatherCity: string;
  weatherCondition: WeatherCondition;
  weatherDateLabel: string;
  weatherTimeLabel: string;
  powerFastActive: boolean;
  quickSlotAction: QuickSlotAction;
  quickSlotActive: boolean;
  brightnessLevel: number;
}

export interface WidgetMeta {
  id: WidgetId;
  title: string;
  samsungName: string;
  gridSize: string;
  shapeLabel: string;
  description: string;
  kwgtFormulaSummary: string[];
}
