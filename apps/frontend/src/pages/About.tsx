import { useI18n } from "@i18n-micro/preact";

export function About() {
  const { t } = useI18n();

  const stack = [
    { name: "Preact", size: "~3KB", descKey: "about.stack.preact" as const },
    { name: "@preact/signals", size: "~1KB", descKey: "about.stack.signals" as const },
    { name: "wouter-preact", size: "~1.5KB", descKey: "about.stack.wouter" as const },
    { name: "DaisyUI", size: "-", descKey: "about.stack.daisyui" as const },
    { name: "Vite", size: "-", descKey: "about.stack.vite" as const },
  ];

  return (
    <section class="max-w-2xl mx-auto py-8 space-y-12">
      {/* Page title */}
      <div class="space-y-3">
        <h1 class="text-3xl font-semibold tracking-tight">{t("about.title")}</h1>
        <p class="text-base-content/60">{t("about.subtitle")}</p>
      </div>

      {/* Tech stack card */}
      <div class="glass-panel soft-shadow rounded-2xl p-8 space-y-6">
        <h2 class="text-lg font-medium">{t("about.stack")}</h2>

        <div class="space-y-1">
          {stack.map((item, index) => (
            <div
              key={item.name}
              class="flex items-center py-3 border-b border-base-content/5 last:border-0"
              style={{
                opacity: 0,
                animation: `fadeIn 280ms cubic-bezier(0, 0, 0.2, 1) forwards`,
                animationDelay: `${index * 40}ms`,
              }}
            >
              {/* Name */}
              <span class="flex-1 font-medium text-base-content/90">{item.name}</span>

              {/* Size */}
              <span class="w-20 text-center text-xs text-base-content/50 font-mono">
                {item.size}
              </span>

              {/* Description */}
              <span class="flex-1 text-right text-sm text-base-content/60">{t(item.descKey)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Design principles */}
      <div class="space-y-4">
        <h2 class="text-lg font-medium">{t("about.designPrinciples")}</h2>
        <ul class="space-y-3 text-sm text-base-content/70 leading-relaxed">
          <li class="flex gap-3">
            <span class="w-1 h-1 mt-2 rounded-full bg-primary/60 shrink-0" />
            {t("about.principle1")}
          </li>
          <li class="flex gap-3">
            <span class="w-1 h-1 mt-2 rounded-full bg-primary/60 shrink-0" />
            {t("about.principle2")}
          </li>
          <li class="flex gap-3">
            <span class="w-1 h-1 mt-2 rounded-full bg-primary/60 shrink-0" />
            {t("about.principle3")}
          </li>
        </ul>
      </div>
    </section>
  );
}
