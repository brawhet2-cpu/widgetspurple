import React, { useState } from 'react';
import { GlassTheme, WidgetDataState, WidgetId } from '../types/widgets';
import { PhoneShowcase } from './PhoneShowcase';

interface CompareViewProps {
  theme: GlassTheme;
  data: WidgetDataState;
  selectedWidget: WidgetId;
  onSelectWidget: (id: WidgetId) => void;
  onUpdateData: (updater: (prev: WidgetDataState) => WidgetDataState) => void;
}

export const CompareView: React.FC<CompareViewProps> = ({
  theme,
  data,
  selectedWidget,
  onSelectWidget,
  onUpdateData,
}) => {
  const [img1Failed, setImg1Failed] = useState(false);
  const [img2Failed, setImg2Failed] = useState(false);

  return (
    <section className="space-y-8">
      <div className="max-w-2xl">
        <h1 className="text-[28px] font-semibold tracking-tight text-[#f5f6fe] sm:text-[34px]">
          Сравнение: образец, исходник и результат
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-[#9b9eb7]">
          Слева — ваши исходные изображения, справа — интерактивный результат с переносом
          стеклянного материала, мягкой палитры и световых граней на каждый виджет Samsung.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
        {/* Column 1: Photo 1 Reference */}
        <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#13141d] p-4">
          <div className="px-1">
            <div className="text-[12px] text-[#8f92ab]">Фото 1 · Целевой стиль</div>
            <h2 className="mt-0.5 text-[16px] font-semibold text-[#f3f4fc]">
              Пример стеклянного дизайна
            </h2>
          </div>

          <div className="relative aspect-[9/17] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#0e0f17]">
            {!img1Failed ? (
              <img
                src="/assets/aistudio/1797546993030_b2d8c8c6.jpg"
                alt="Пример целевого стеклянного дизайна виджетов"
                referrerPolicy="no-referrer"
                onError={() => setImg1Failed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-6 text-center text-[13px] text-[#8f92ab]">
                Образец стиля: матовое лавандово-графитовое стекло с тонким световым контуром.
              </div>
            )}
          </div>

          <p className="px-1 text-[13px] leading-relaxed text-[#9ea1b9]">
            Ключевые черты: сильное размытие фона, полупрозрачный графит, светлая кромка и мягкий
            лавандовый акцент вместо кислотных цветов.
          </p>
        </div>

        {/* Column 2: Photo 2 Original Samsung Widgets */}
        <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#13141d] p-4">
          <div className="px-1">
            <div className="text-[12px] text-[#8f92ab]">Фото 2 · До редизайна</div>
            <h2 className="mt-0.5 text-[16px] font-semibold text-[#f3f4fc]">
              Исходные виджеты Samsung
            </h2>
          </div>

          <div className="relative aspect-[9/17] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#0e0f17]">
            {!img2Failed ? (
              <img
                src="/assets/aistudio/Screenshot_20261218_084827_One_UI_Home_c05f2f92.jpg"
                alt="Исходные виджеты Samsung One UI"
                referrerPolicy="no-referrer"
                onError={() => setImg2Failed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-6 text-center text-[13px] text-[#8f92ab]">
                Исходные виджеты Samsung: Сон, Экранное время, Часы, Батарея, Оптимизация, Погода,
                Быстрые действия.
              </div>
            )}
          </div>

          <p className="px-1 text-[13px] leading-relaxed text-[#9ea1b9]">
            Глухие чёрные и плоские синие подложки с разнородными яркими цветами (синий, бирюзовый,
            зелёный) визуально спорят с обоями.
          </p>
        </div>

        {/* Column 3: Live OneGlass Redesign */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[#c5c2f0]/25 bg-[#13141d] p-4">
          <div className="px-1">
            <div className="text-[12px] text-[#c5c2f0]">OneGlass UI · После редизайна</div>
            <h2 className="mt-0.5 text-[16px] font-semibold text-[#f3f4fc]">
              Готовые интерактивные виджеты
            </h2>
          </div>

          <div className="flex justify-center py-1">
            <div className="w-full max-w-[330px] origin-top">
              <PhoneShowcase
                theme={theme}
                data={data}
                selectedWidget={selectedWidget}
                onSelectWidget={onSelectWidget}
                onUpdateData={onUpdateData}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
