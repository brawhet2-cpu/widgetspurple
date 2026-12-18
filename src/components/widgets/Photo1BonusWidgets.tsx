import React from 'react';
import { Camera, Compass, MessageCircle, Phone, Play, Send, StickyNote } from 'lucide-react';
import { GlassTheme } from '../../types/widgets';

interface BrightnessPillProps {
  level: number;
  theme: GlassTheme;
  onChange: (next: number) => void;
}

export const BrightnessPillWidget: React.FC<BrightnessPillProps> = ({
  level,
  theme,
  onChange,
}) => {
  return (
    <div className="oneglass-surface flex h-[54px] w-full items-center rounded-full px-3.5">
      <div className="relative flex h-3.5 w-full items-center rounded-full bg-[#10111a]/45 p-[1.5px]">
        <div
          className="h-full rounded-full transition-all duration-150"
          style={{
            width: `${level}%`,
            background: `linear-gradient(90deg, ${theme.accentSoftHex}aa 0%, #ebe9ff 100%)`,
          }}
        />
        <input
          type="range"
          min={12}
          max={100}
          value={level}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="Яркость экрана"
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>
    </div>
  );
};

export const BookmarksBonusWidget: React.FC = () => {
  const items = [
    { name: 'Google', icon: <span className="text-[11px] font-bold">G</span> },
    { name: 'YouTube', icon: <Play size={10} fill="currentColor" /> },
    { name: 'Telegram', icon: <Send size={10} /> },
    { name: 'Notes', icon: <StickyNote size={10} /> },
  ];

  return (
    <div className="oneglass-surface flex h-[154px] w-full flex-col justify-between rounded-[28px] p-3.5">
      <div className="text-[12px] font-semibold text-[#f3f4fc]">4 закладки</div>
      <div className="divide-y divide-white/10">
        {items.map((item) => (
          <div key={item.name} className="flex items-center gap-2 py-1 first:pt-0 last:pb-0">
            <span className="oneglass-well flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[#f2f3fc]">
              {item.icon}
            </span>
            <span className="truncate text-[11px] font-medium text-[#e7e8f7]">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const MonochromeGlassDock: React.FC<{ theme: GlassTheme }> = ({ theme }) => {
  const dockIcons = [
    { label: 'Телефон', icon: <Phone size={20} strokeWidth={2.1} fill="currentColor" /> },
    { label: 'Сообщения', icon: <MessageCircle size={20} strokeWidth={2.1} fill="currentColor" /> },
    { label: 'Браузер', icon: <Compass size={21} strokeWidth={2} /> },
    { label: 'Камера', icon: <Camera size={20} strokeWidth={2} /> },
  ];

  return (
    <div className="mt-auto pt-3">
      {/* Page Indicator dots from Photo 1 */}
      <div className="mb-3 flex items-center justify-center gap-1.5 opacity-80" aria-hidden="true">
        <span className="h-1 w-2 rounded-full bg-white/45" />
        <span className="h-1.5 w-1.5 rounded-full bg-white" />
        <span className="h-1 w-1 rounded-full bg-white/40" />
        <span className="h-1 w-1 rounded-full bg-white/40" />
      </div>

      {/* Monochrome frosted squircle dock icons matching Photo 1 */}
      <div className="grid grid-cols-4 gap-3.5 px-1">
        {dockIcons.map((item) => (
          <div key={item.label} className="flex flex-col items-center">
            <div
              className="oneglass-surface flex h-[50px] w-[50px] items-center justify-center rounded-[16px]"
              style={{ color: '#e9e8fc' }}
              title={item.label}
            >
              <span
                style={{
                  filter: `drop-shadow(0 1px 4px ${theme.accentHex}44)`,
                }}
              >
                {item.icon}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom One UI Gesture Bar */}
      <div className="mt-3.5 flex justify-center">
        <div className="h-[4px] w-28 rounded-full bg-white/45" />
      </div>
    </div>
  );
};
