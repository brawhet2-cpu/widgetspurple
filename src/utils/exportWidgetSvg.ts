import { GlassTheme, WidgetDataState, WidgetId } from '../types/widgets';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatRuNum(val: number): string {
  return val.toFixed(1).replace('.', ',');
}

export function buildWidgetSvg(
  widgetId: WidgetId,
  theme: GlassTheme,
  data: WidgetDataState
): { svg: string; width: number; height: number } {
  const [r, g, b] = theme.tintRgb.split(',').map((n) => Number(n.trim()) || 44);
  const bgFill = `rgba(${r}, ${g}, ${b}, ${Math.min(0.85, theme.opacity + 0.16).toFixed(2)})`;
  const rimStroke = `rgba(232, 234, 255, ${Math.min(0.65, theme.rimIntensity + 0.06).toFixed(2)})`;
  const accent = theme.accentHex;
  const accentSoft = theme.accentSoftHex;

  const sharedDefs = `
    <defs>
      <linearGradient id="glassBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="rgba(${r + 18}, ${g + 18}, ${b + 24}, ${Math.min(0.92, theme.opacity + 0.22).toFixed(2)})"/>
        <stop offset="100%" stop-color="${bgFill}"/>
      </linearGradient>
      <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ecebfb"/>
        <stop offset="100%" stop-color="${accent}"/>
      </linearGradient>
    </defs>
  `;

  if (widgetId === 'sleep') {
    const w = 360;
    const h = 136;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      ${sharedDefs}
      <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="66" fill="url(#glassBg)" stroke="${rimStroke}" stroke-width="2"/>
      <circle cx="68" cy="68" r="44" fill="${data.sleepActive ? accent : 'rgba(220,222,246,0.16)'}" stroke="rgba(236,238,255,0.22)" stroke-width="1.5"/>
      <g transform="translate(46 46) scale(1.85)" fill="none">
        <path d="M3.5 11.2V17.5M3.5 14.8H20.5M20.5 17.5V13.3C20.5 12.14 19.56 11.2 18.4 11.2H10.6V14.8" stroke="${data.sleepActive ? '#161724' : accent}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="7.2" cy="12.2" r="1.5" fill="${data.sleepActive ? '#161724' : accent}"/>
        <path d="M17.2 4.4C15.8 4.8 14.9 6.2 15.2 7.7C15.5 9.1 16.9 10 18.4 9.7C19.1 9.55 19.7 9.15 20.1 8.6C19.4 8.7 18.7 8.45 18.2 7.95C17.45 7.2 17.25 6.05 17.6 5.05C17.68 4.82 17.5 4.32 17.2 4.4Z" fill="${data.sleepActive ? '#161724' : accent}"/>
      </g>
      <text x="136" y="79" fill="#f4f5fc" font-family="Manrope, sans-serif" font-size="34" font-weight="600">Сон</text>
    </svg>`;
    return { svg, width: w, height: h };
  }

  if (widgetId === 'screentime') {
    const w = 320;
    const h = 320;
    const total = data.screenTimeApps.reduce((s, a) => s + a.minutes, 0);
    const cap = Math.max(total * 1.18, 1);
    let offsetX = 28;
    const barTotalW = 264;
    const segs = data.screenTimeApps
      .map((app) => {
        const segW = Math.round((app.minutes / cap) * barTotalW);
        const color =
          app.shade === 'primary'
            ? accent
            : app.shade === 'secondary'
            ? accentSoft
            : 'rgba(176,179,210,0.58)';
        const el = `<rect x="${offsetX}" y="258" width="${segW}" height="32" fill="${color}"/>`;
        offsetX += segW;
        return el;
      })
      .join('');

    const rows = data.screenTimeApps
      .map((app, idx) => {
        const y = 52 + idx * 34;
        const color =
          app.shade === 'primary'
            ? accent
            : app.shade === 'secondary'
            ? accentSoft
            : 'rgba(176,179,210,0.58)';
        return `<circle cx="36" cy="${y - 6}" r="6" fill="${color}"/><text x="54" y="${y}" fill="#eef0fa" font-family="Manrope, sans-serif" font-size="22" font-weight="500">${escapeXml(app.name)}</text>`;
      })
      .join('');

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      ${sharedDefs}
      <clipPath id="barClip"><rect x="28" y="258" width="264" height="32" rx="16"/></clipPath>
      <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="56" fill="url(#glassBg)" stroke="${rimStroke}" stroke-width="2"/>
      ${rows}
      <circle cx="272" cy="48" r="22" fill="rgba(220,222,246,0.14)" stroke="rgba(232,234,255,0.16)" stroke-width="1.5"/>
      <text x="28" y="236" fill="#f4f5fc" font-family="Manrope, sans-serif" font-size="48" font-weight="600">${total}<tspan font-size="22" fill="#d2d4ea" dx="6">мин</tspan></text>
      <rect x="28" y="258" width="264" height="32" rx="16" fill="rgba(16,17,26,0.45)"/>
      <g clip-path="url(#barClip)">${segs}</g>
    </svg>`;
    return { svg, width: w, height: h };
  }

  if (widgetId === 'clock') {
    const w = 320;
    const h = 320;
    const ticks = Array.from({ length: 12 }, (_, i) => {
      const deg = i * 30;
      const card = i % 3 === 0;
      return `<line x1="160" y1="${card ? 32 : 36}" x2="160" y2="${card ? 52 : 49}" stroke="${card ? 'rgba(242,243,252,0.85)' : 'rgba(220,222,245,0.45)'}" stroke-width="${card ? 5 : 3.5}" stroke-linecap="round" transform="rotate(${deg} 160 160)"/>`;
    }).join('');

    const isSquare = data.clockVariant === 'photo1-square';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      ${sharedDefs}
      ${
        isSquare
          ? `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="56" fill="url(#glassBg)" stroke="${rimStroke}" stroke-width="2"/>
             <text x="160" y="42" text-anchor="middle" fill="#f3f4fc" font-family="Plus Jakarta Sans, sans-serif" font-size="20" font-weight="600" letter-spacing="1.2">ПТ, 18 ДЕК.</text>
             <g transform="translate(0 18) scale(0.84)" transform-origin="160 160">
               <circle cx="160" cy="160" r="138" fill="rgba(205,208,232,0.14)" stroke="rgba(232,234,255,0.14)" stroke-width="1.5"/>
               ${ticks}
               <line x1="160" y1="160" x2="160" y2="90" stroke="${accent}" stroke-width="12" stroke-linecap="round" transform="rotate(264 160 160)"/>
               <line x1="160" y1="160" x2="160" y2="62" stroke="#f5f6fe" stroke-width="9" stroke-linecap="round" transform="rotate(288 160 160)"/>
               <line x1="160" y1="190" x2="160" y2="54" stroke="${accent}" stroke-width="3" stroke-linecap="round" transform="rotate(108 160 160)"/>
               <circle cx="160" cy="160" r="9" fill="#f5f6fe"/><circle cx="160" cy="160" r="4" fill="#525470"/>
             </g>`
          : `<circle cx="160" cy="160" r="156" fill="url(#glassBg)" stroke="${rimStroke}" stroke-width="2"/>
             ${ticks}
             <line x1="160" y1="160" x2="160" y2="90" stroke="${accent}" stroke-width="12" stroke-linecap="round" transform="rotate(264 160 160)"/>
             <line x1="160" y1="160" x2="160" y2="60" stroke="#f5f6fe" stroke-width="9" stroke-linecap="round" transform="rotate(288 160 160)"/>
             <line x1="160" y1="190" x2="160" y2="52" stroke="${accent}" stroke-width="3" stroke-linecap="round" transform="rotate(108 160 160)"/>
             <circle cx="160" cy="160" r="9" fill="#f5f6fe"/><circle cx="160" cy="160" r="4" fill="#525470"/>`
      }
    </svg>`;
    return { svg, width: w, height: h };
  }

  if (widgetId === 'battery') {
    const w = 360;
    const h = 148;
    const rad = 46;
    const circ = 2 * Math.PI * rad;
    const span = circ * 0.75;
    const dashPhone = (data.batteryPhone / 100) * span;
    const dashAcc = (data.batteryAccessoryLevel / 100) * span;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      ${sharedDefs}
      <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="72" fill="url(#glassBg)" stroke="${rimStroke}" stroke-width="2"/>
      <circle cx="102" cy="74" r="${rad}" fill="none" stroke="rgba(220,222,246,0.16)" stroke-width="9" stroke-dasharray="${span} ${circ}" stroke-linecap="round" transform="rotate(135 102 74)"/>
      <circle cx="102" cy="74" r="${rad}" fill="none" stroke="url(#accentGrad)" stroke-width="9" stroke-dasharray="${dashPhone} ${circ}" stroke-linecap="round" transform="rotate(135 102 74)"/>
      <rect x="91" y="48" width="22" height="36" rx="5" fill="#f3f4fc"/>
      <text x="102" y="114" text-anchor="middle" fill="#f4f5fc" font-family="Manrope, sans-serif" font-size="26" font-weight="600">${data.batteryPhone}</text>
      <circle cx="258" cy="74" r="${rad}" fill="none" stroke="rgba(220,222,246,0.16)" stroke-width="9" stroke-dasharray="${span} ${circ}" stroke-linecap="round" transform="rotate(135 258 74)"/>
      ${
        data.batteryAccessoryConnected
          ? `<circle cx="258" cy="74" r="${rad}" fill="none" stroke="${accentSoft}" stroke-width="9" stroke-dasharray="${dashAcc} ${circ}" stroke-linecap="round" transform="rotate(135 258 74)"/>
             <text x="258" y="114" text-anchor="middle" fill="#e8eaf8" font-family="Manrope, sans-serif" font-size="26" font-weight="600">${data.batteryAccessoryLevel}</text>`
          : ''
      }
    </svg>`;
    return { svg, width: w, height: h };
  }

  if (widgetId === 'devicecare') {
    const w = 680;
    const h = 148;
    const sPct = Math.round((data.storageUsedGb / data.storageTotalGb) * 320);
    const rPct = Math.round((data.ramUsedGb / data.ramTotalGb) * 320);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      ${sharedDefs}
      <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="72" fill="url(#glassBg)" stroke="${rimStroke}" stroke-width="2"/>
      <circle cx="74" cy="74" r="46" fill="url(#accentGrad)" stroke="rgba(242,243,255,0.4)" stroke-width="2"/>
      <text x="142" y="84" fill="#f4f5fc" font-family="Manrope, sans-serif" font-size="28" font-weight="500">Оптимиз...</text>
      <rect x="328" y="28" width="320" height="42" rx="21" fill="rgba(16,17,26,0.44)"/>
      <rect x="328" y="28" width="${Math.max(40, sPct)}" height="42" rx="21" fill="url(#accentGrad)"/>
      <text x="630" y="56" text-anchor="end" fill="#141522" font-family="Manrope, sans-serif" font-size="19" font-weight="600">${formatRuNum(data.storageUsedGb)} ГБ / ${data.storageTotalGb} ГБ</text>
      <rect x="328" y="78" width="320" height="42" rx="21" fill="rgba(16,17,26,0.44)"/>
      <rect x="328" y="78" width="${Math.max(40, rPct)}" height="42" rx="21" fill="${accentSoft}"/>
      <text x="630" y="106" text-anchor="end" fill="#f4f5fc" font-family="Manrope, sans-serif" font-size="19" font-weight="600">${formatRuNum(data.ramUsedGb)} ГБ / ${data.ramTotalGb} ГБ</text>
    </svg>`;
    return { svg, width: w, height: h };
  }

  if (widgetId === 'weather') {
    const w = 640;
    const h = 152;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      ${sharedDefs}
      <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="74" fill="url(#glassBg)" stroke="${rimStroke}" stroke-width="2"/>
      <g transform="translate(36 38) scale(2)">
        <path d="M27.5 4.2C22.9 5.1 20.1 9.5 21 14.1C21.9 18.6 26.3 21.6 30.9 20.7C33.4 20.2 35.4 18.6 36.5 16.5C34.2 17 31.8 16.3 30.1 14.7C27.5 12.2 26.9 8.4 28.4 5.4C28.7 4.7 28.2 4.1 27.5 4.2Z" fill="${accent}"/>
        <path d="M12.8 30.5H31.2C35.2 30.5 38.4 27.3 38.4 23.4C38.4 19.7 35.6 16.7 32 16.4C30.8 11.9 26.7 8.6 21.8 8.6C16.1 8.6 11.4 13.1 11.2 18.8C8.3 19.4 6.2 21.9 6.2 24.9C6.2 28 9.1 30.5 12.8 30.5Z" fill="#f3f4fc"/>
      </g>
      <text x="150" y="76" fill="#f5f6fe" font-family="Manrope, sans-serif" font-size="46" font-weight="600">${data.weatherTemp}°</text>
      <text x="150" y="114" fill="#d6d8ee" font-family="Manrope, sans-serif" font-size="24" font-weight="500">${escapeXml(data.weatherCity)}</text>
      <text x="596" y="60" text-anchor="end" fill="#d6d8ee" font-family="Manrope, sans-serif" font-size="22" font-weight="500">${escapeXml(data.weatherDateLabel)}</text>
      <text x="596" y="114" text-anchor="end" fill="#f5f6fe" font-family="Manrope, sans-serif" font-size="48" font-weight="600">${escapeXml(data.weatherTimeLabel)}</text>
    </svg>`;
    return { svg, width: w, height: h };
  }

  // quickpower
  const w = 360;
  const h = 136;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${sharedDefs}
    <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="66" fill="url(#glassBg)" stroke="${rimStroke}" stroke-width="2"/>
    <circle cx="96" cy="68" r="44" fill="${data.powerFastActive ? 'url(#accentGrad)' : 'rgba(220,222,246,0.16)'}" stroke="rgba(236,238,255,0.22)" stroke-width="1.5"/>
    <path d="M101 44L83 72H96L91 92L109 64H96L101 44Z" fill="${data.powerFastActive ? '#161724' : '#f4f5fc'}"/>
    <circle cx="264" cy="68" r="44" fill="rgba(220,222,246,0.22)" stroke="rgba(236,238,255,0.18)" stroke-width="1.5"/>
  </svg>`;
  return { svg, width: w, height: h };
}

export function downloadWidgetSvg(widgetId: WidgetId, theme: GlassTheme, data: WidgetDataState) {
  const { svg } = buildWidgetSvg(widgetId, theme, data);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `oneglass-${widgetId}.svg`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadWidgetPng(widgetId: WidgetId, theme: GlassTheme, data: WidgetDataState) {
  const { svg, width, height } = buildWidgetSvg(widgetId, theme, data);
  const scale = 2;
  const img = new Image();
  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, width, height);
      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `oneglass-${widgetId}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
    URL.revokeObjectURL(url);
  };

  img.src = url;
}

export function downloadThemeJson(theme: GlassTheme, data: WidgetDataState) {
  const payload = {
    app: 'OneGlass UI — Samsung One UI Glass Widgets',
    exportedAt: new Date().toISOString(),
    theme,
    widgets: data,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'oneglass-samsung-widgets-theme.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
