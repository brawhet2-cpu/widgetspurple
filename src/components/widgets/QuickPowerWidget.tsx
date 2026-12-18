import React from 'react';
import { BellOff, Flashlight, Wifi, Zap } from 'lucide-react';
import { GlassTheme, QuickSlotAction } from '../../types/widgets';

interface QuickPowerWidgetProps {
  fastActive: boolean;
  slotAction: QuickSlotAction;
  slotActive: boolean;
  theme: GlassTheme;
  selected?: boolean;
  onToggleFast: () => void;
  onToggleSlot: () => void;
  onSelect?: () => void;
}

export const QuickPowerWidget: React.FC<QuickPowerWidgetProps> = ({
  fastActive,
  slotAction,
  slotActive,
  theme,
  selected,
  onToggleFast,
  onToggleSlot,
  onSelect,
}) => {
  const renderSlotIcon = () => {
    const color = slotActive ? '#161724' : '#eceefa';
    if (slotAction === 'flashlight') return <Flashlight size={18} color={color} strokeWidth={2.1} />;
    if (slotAction === 'dnd') return <BellOff size={18} color={color} strokeWidth={2.1} />;
    if (slotAction === 'wifi') return <Wifi size={18} color={color} strokeWidth={2.1} />;
    return null;
  };

  return (
    <div
      onClick={onSelect}
      className={`oneglass-surface flex h-[68px] w-full items-center justify-around rounded-full px-2.5 ${
        selected ? 'oneglass-selected' : ''
      }`}
    >
      {/* Left: Lightning Power Routine Circle */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleFast();
          onSelect?.();
        }}
        aria-pressed={fastActive}
        aria-label={`Быстрый сценарий питания: ${fastActive ? 'активен' : 'выключен'}`}
        className="flex h-11 w-11 items-center justify-center rounded-full transition-all duration-200 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5c2f0]"
        style={{
          background: fastActive
            ? `linear-gradient(135deg, ${theme.accentHex}d8, ${theme.accentSoftHex}96)`
            : 'rgba(220, 222, 246, 0.14)',
          boxShadow: fastActive
            ? `inset 0 1px 0 rgba(255,255,255,0.45), 0 0 16px -4px ${theme.accentHex}88`
            : 'inset 0 1px 0 rgba(255,255,255,0.14)',
          border: '1px solid rgba(236, 238, 255, 0.2)',
        }}
      >
        <Zap
          size={19}
          strokeWidth={2.1}
          fill={fastActive ? '#161724' : '#f4f5fc'}
          color={fastActive ? '#161724' : '#f4f5fc'}
        />
      </button>

      {/* Right: Secondary Routine Circle (empty frosted circle by default like Photo 2, or clickable routine) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleSlot();
          onSelect?.();
        }}
        aria-pressed={slotActive}
        aria-label="Дополнительный слот быстрого действия"
        className="flex h-11 w-11 items-center justify-center rounded-full transition-all duration-200 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5c2f0]"
        style={{
          background:
            slotAction !== 'empty' && slotActive
              ? `linear-gradient(135deg, ${theme.accentHex}d8, ${theme.accentSoftHex}96)`
              : 'rgba(220, 222, 246, 0.2)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16)',
          border: '1px solid rgba(236, 238, 255, 0.16)',
        }}
      >
        {renderSlotIcon()}
      </button>
    </div>
  );
};
