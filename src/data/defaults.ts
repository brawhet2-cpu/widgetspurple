import { GlassTheme, WallpaperId, WidgetDataState, WidgetMeta } from '../types/widgets';

export interface ThemePreset {
  id: string;
  name: string;
  subtitle: string;
  theme: Partial<GlassTheme>;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'photo1-lavender',
    name: 'Образец (Лаванда)',
    subtitle: 'Точное совпадение с 1-м фото',
    theme: {
      blur: 24,
      opacity: 0.4,
      rimIntensity: 0.24,
      saturate: 128,
      tintRgb: '44, 45, 64',
      accentHex: '#c5c2f0',
      accentSoftHex: '#9c99d4',
      wallpaper: 'graphite-silk',
    },
  },
  {
    id: 'photo2-amethyst',
    name: 'Сливы и аметист',
    subtitle: 'Под фиолетовые обои со 2-го фото',
    theme: {
      blur: 26,
      opacity: 0.44,
      rimIntensity: 0.26,
      saturate: 135,
      tintRgb: '46, 40, 62',
      accentHex: '#cbb8f5',
      accentSoftHex: '#9d89cc',
      wallpaper: 'amethyst-folds',
    },
  },
  {
    id: 'smoky-graphite',
    name: 'Дымчатый графит',
    subtitle: 'Чистый серебристый монохром',
    theme: {
      blur: 22,
      opacity: 0.46,
      rimIntensity: 0.2,
      saturate: 108,
      tintRgb: '38, 40, 48',
      accentHex: '#e2e4f2',
      accentSoftHex: '#a4a7ba',
      wallpaper: 'obsidian-mist',
    },
  },
  {
    id: 'crystal-frost',
    name: 'Кристальный иней',
    subtitle: 'Повышенная прозрачность и блик',
    theme: {
      blur: 30,
      opacity: 0.28,
      rimIntensity: 0.34,
      saturate: 142,
      tintRgb: '58, 60, 82',
      accentHex: '#d4d2f8',
      accentSoftHex: '#a7a5dc',
      wallpaper: 'silver-veil',
    },
  },
];

export const ACCENT_SWATCHES = [
  { id: 'lavender', label: 'Лаванда', hex: '#c5c2f0', soft: '#9c99d4' },
  { id: 'ice', label: 'Серебро', hex: '#e2e4f4', soft: '#a6a9bf' },
  { id: 'violet', label: 'Аметист', hex: '#cebaf6', soft: '#9e88cc' },
  { id: 'frost-blue', label: 'Лёд', hex: '#bfd2f5', soft: '#8fa5cf' },
];

export const WALLPAPER_OPTIONS: { id: WallpaperId; label: string; preview: string }[] = [
  {
    id: 'graphite-silk',
    label: 'Шёлк Графит',
    preview: 'linear-gradient(135deg, #161722 0%, #4b4d63 52%, #1d1e2b 100%)',
  },
  {
    id: 'amethyst-folds',
    label: 'Фиолетовые складки',
    preview: 'linear-gradient(135deg, #1a1426 0%, #584674 52%, #241b36 100%)',
  },
  {
    id: 'obsidian-mist',
    label: 'Тёмный обсидиан',
    preview: 'linear-gradient(135deg, #101218 0%, #363947 52%, #151720 100%)',
  },
  {
    id: 'silver-veil',
    label: 'Серебряная вуаль',
    preview: 'linear-gradient(135deg, #222536 0%, #6d708c 52%, #2b2e42 100%)',
  },
];

export const DEFAULT_THEME: GlassTheme = {
  presetId: 'photo1-lavender',
  blur: 24,
  opacity: 0.4,
  rimIntensity: 0.24,
  saturate: 128,
  tintRgb: '44, 45, 64',
  accentHex: '#c5c2f0',
  accentSoftHex: '#9c99d4',
  wallpaper: 'graphite-silk',
  customWallpaperUrl: null,
  showDock: true,
  showPhoto1Extras: false,
  useLiveTime: false,
};

export const DEFAULT_WIDGET_DATA: WidgetDataState = {
  sleepActive: false,
  sleepSchedule: '23:30 – 07:30',
  screenTimeApps: [
    { name: 'TikTok', minutes: 19, shade: 'primary' },
    { name: 'Google', minutes: 15, shade: 'secondary' },
    { name: 'Chrome', minutes: 12, shade: 'tertiary' },
  ],
  clockVariant: 'photo2-circle',
  batteryPhone: 83,
  batteryCharging: false,
  batteryAccessoryConnected: false,
  batteryAccessoryName: 'Buds3 Pro',
  batteryAccessoryLevel: 68,
  storageUsedGb: 200.9,
  storageTotalGb: 256,
  ramUsedGb: 5.4,
  ramTotalGb: 8,
  weatherTemp: -22,
  weatherCity: 'Облучье',
  weatherCondition: 'cloudy-moon',
  weatherDateLabel: 'пт, 18 декабря',
  weatherTimeLabel: '8:48',
  powerFastActive: true,
  quickSlotAction: 'empty',
  quickSlotActive: false,
  brightnessLevel: 68,
};

export const WIDGET_CATALOG: WidgetMeta[] = [
  {
    id: 'sleep',
    title: 'Режим «Сон»',
    samsungName: 'Режимы и сценарии (2×1)',
    gridSize: '2×1',
    shapeLabel: 'Капсула',
    description:
      'Замена чёрного непрозрачного блока и ярко-синей иконки на полупрозрачную стеклянную капсулу с матовым кругом и мягким лавандовым акцентом.',
    kwgtFormulaSummary: [
      'Форма: Скруглённый прямоугольник, радиус 100% (капсула)',
      'Фон: Размытый фон (Blur 24) + заливка #662C2D40 + обводка 1.5px #3DE8EAFF',
      'Иконка: Кровать с месяцем, цвет #C5C2F0 (выкл) / #FFFFFF (вкл)',
      'Нажатие: Запуск сценария Samsung Modes «Сон»',
    ],
  },
  {
    id: 'screentime',
    title: 'Экранное время',
    samsungName: 'Цифровое благополучие (2×2)',
    gridSize: '2×2',
    shapeLabel: 'Скруглённый квадрат',
    description:
      'Убраны кислотные сине-зелёные полосы: сегменты шкалы и маркеры приложений приведены к единой градации матово-лавандового и дымчато-серебристого стекла.',
    kwgtFormulaSummary: [
      'Форма: Квадрат 2×2, радиус скругления 28dp',
      'Кнопка обновления: Круг #24DCE0F6, иконка #D9DCF5',
      'Шкала: 3 сегмента (#C5C2F0 · #9E9DD0 · #6E708E) на дорожке #6B10111A',
      'Значение: $df(H)$ ч $df(m)$ мин (или привязка к Tasker/Digital Wellbeing)',
    ],
  },
  {
    id: 'clock',
    title: 'Аналоговые часы',
    samsungName: 'Часы Samsung (2×2)',
    gridSize: '2×2',
    shapeLabel: 'Круг / Стеклянная рамка',
    description:
      'Глухой чёрный круг заменён на дымчатый полупрозрачный циферблат с 12 мягкими штрихами, лавандовой часовой, белой минутной и тонкой секундной стрелками — как на 1-м фото.',
    kwgtFormulaSummary: [
      'Режимы: Круглый циферблат (как на 2-м фото) или в рамке с датой (как на 1-м фото)',
      'Дата: $tc(up, df(EEE, d MMM))$ · Шрифт Plus Jakarta Sans 600',
      'Часовая стрелка: #C5C2F0 (толстая, скруглённая)',
      'Минутная стрелка: #F4F5FC · Секундная: тонкая 1.5px #B7B3EC',
    ],
  },
  {
    id: 'battery',
    title: 'Заряд батареи',
    samsungName: 'Батарея — круги (2×1)',
    gridSize: '2×1',
    shapeLabel: 'Капсула',
    description:
      'Неоново-зелёная дуга переработана в плавную светящуюся лавандово-серебристую дугу прогресса внутри матовой стеклянной капсулы с поддержкой второго устройства.',
    kwgtFormulaSummary: [
      'Уровень телефона: $bi(level)$% (дуга 270°, градиент #E4E2FB → #ACA8E6)',
      'Фон дуги: #24DCE0F6 · Иконка телефона: #F2F3FA',
      'Второе кольцо: $nc(abatt, 0)$% (Galaxy Buds / Watch или пустой трек)',
    ],
  },
  {
    id: 'devicecare',
    title: 'Оптимизация устройства',
    samsungName: 'Обслуживание устройства (4×1)',
    gridSize: '4×1',
    shapeLabel: 'Широкая капсула',
    description:
      'Яркий синий круг и бирюзово-синие полосы памяти заменены на единое матовое стекло: мягкий стеклянный круг с метёлкой и две перламутрово-лавандовые шкалы ОЗУ и хранилища.',
    kwgtFormulaSummary: [
      'Хранилище: $mu(round, (rm(ftot)-rm(ffree))/1024, 1)$ ГБ / $mu(round, rm(ftot)/1024, 0)$ ГБ',
      'ОЗУ: $mu(round, (rm(mtot)-rm(mfree))/1024, 1)$ ГБ / $mu(round, rm(mtot)/1024, 0)$ ГБ',
      'Заливка шкал: Градиент #DCD9F8 → #A9A6E0 и #C5C2F0 → #8E8AC8',
      'Кнопка слева: Круглое стекло с иконкой очистки памяти',
    ],
  },
  {
    id: 'weather',
    title: 'Погода и время',
    samsungName: 'Погода и часы (4×1)',
    gridSize: '4×1',
    shapeLabel: 'Широкая капсула',
    description:
      'Вместо плоской серо-синей заливки — воздушная стеклянная капсула с фирменной иконкой объёмного облака и лавандового полумесяца с 1-го фото, температурой, городом и датой.',
    kwgtFormulaSummary: [
      'Температура: $wi(temp)$° · Город: $li(loc)$',
      'Дата и время: $df(EEE, d MMMM)$ и $df(H:mm)$',
      'Иконка: Матовое белое облако (#F1F2FA) + лавандовый полумесяц (#C5C2F0)',
    ],
  },
  {
    id: 'quickpower',
    title: 'Сценарий: Быстрая зарядка',
    samsungName: 'Режимы и сценарии (2×1)',
    gridSize: '2×1',
    shapeLabel: 'Капсула',
    description:
      'Виджет «Режимы и сценарии» в полупрозрачной капсуле: левая кнопка с молнией открывает сценарий быстрой зарядки, правая — дополнительный слот сценариев Samsung.',
    kwgtFormulaSummary: [
      'Левая кнопка: Круглое матовое стекло, молния #F4F5FC (активна #C5C2F0)',
      'Действие: Открытие «Режимы и сценарии» (com.samsung.android.app.routines)',
      'Правая кнопка: Второй слот ручных сценариев Samsung',
    ],
  },
];
