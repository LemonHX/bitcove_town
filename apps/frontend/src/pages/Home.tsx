import { useI18n } from "@i18n-micro/preact";
import { theme } from "../store/theme";
import { useState } from "react";
import { Drag } from "../components/Drag";
export function Home() {
  const { t } = useI18n();
  const [counter, setCounter] = useState(0);
  return (
    <section class="min-h-[70vh] flex items-center justify-center">
      <div class="max-w-lg text-center space-y-8">
        {/* Title */}
        <h1 class="text-4xl sm:text-5xl font-light tracking-tight text-balance">
          <span class="font-semibold">{t("home.titleBold")}</span>
          <span class="text-base-content/70">{t("home.titleRest")}</span>
        </h1>

        {/* Description */}
        <p class="text-base text-base-content/60 leading-relaxed max-w-md mx-auto text-pretty">
          {t("home.desc")}
        </p>

        {/* Current theme */}
        <div class="flex items-center justify-center gap-2 text-sm text-base-content/50">
          <span>{t("home.currentTheme")}</span>
          <span class="px-2 py-0.5 rounded bg-base-200 text-base-content/70 font-medium text-xs">
            {theme.value === "swiss-dark" ? t("home.dark") : t("home.light")}
          </span>
        </div>

        {/* Buttons */}
        <div class="flex items-center justify-center gap-4 pt-4">
          <button class="px-6 py-2.5 bg-primary text-primary-content text-sm font-medium rounded-lg interactive soft-shadow">
            {t("home.getStarted")}
          </button>
          <button class="px-6 py-2.5 text-sm font-medium text-base-content/70 hover:text-base-content border border-base-300 rounded-lg interactive">
            {t("home.learnMore")}
          </button>
        </div>

        {/* counter 示例 - 通过动画展示状态变化 */}
        <div class="flex items-center justify-center gap-2">
          <button
            class="px-4 py-2 bg-base-200 text-base-content/70 rounded-lg interactive"
            onClick={() => setCounter(counter + 1)}
          >
            +
          </button>
          <span class="text-2xl font-medium">{counter}</span>
          <button
            class="px-4 py-2 bg-base-200 text-base-content/70 rounded-lg interactive"
            onClick={() => setCounter(counter - 1)}
          >
            -
          </button>
        </div>

        {/* 展示motion动画 - 通过动画展示状态变化 */}
        <Drag />
      </div>
    </section>
  );
}
