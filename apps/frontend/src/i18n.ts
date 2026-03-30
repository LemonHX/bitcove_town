import { createI18n } from "@i18n-micro/preact";

export const LOCALES = ["en", "zh"] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "EN",
  zh: "中文",
};

export const DEFAULT_LOCALE: Locale = "en";

const LOCALE_STORAGE_KEY = "app-locale";

/** Detect initial locale: localStorage > navigator.language > default */
export function detectLocale(): Locale {
  if (typeof window === "undefined") return DEFAULT_LOCALE;
  const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
  if (stored && LOCALES.includes(stored as Locale)) return stored as Locale;
  const nav = navigator.language?.slice(0, 2);
  if (LOCALES.includes(nav as Locale)) return nav as Locale;
  return DEFAULT_LOCALE;
}

/** Persist locale choice */
export function persistLocale(locale: Locale) {
  localStorage.setItem(LOCALE_STORAGE_KEY, locale);
}

export const i18n = createI18n({
  locale: detectLocale(),
  fallbackLocale: DEFAULT_LOCALE,
  messages: {
    en: {
      // Navbar
      "nav.logo": "Preact Starter",
      "nav.home": "Home",
      "nav.about": "About",
      "nav.theme.light": "Switch to light mode",
      "nav.theme.dark": "Switch to dark mode",

      // Home
      "home.titleBold": "Lightweight",
      "home.titleRest": ", start here",
      "home.desc":
        "A minimal scaffold built with Preact, Signals, Wouter, and DaisyUI. Click the icon in the top right to switch themes.",
      "home.currentTheme": "Current theme",
      "home.dark": "Dark",
      "home.light": "Light",
      "home.getStarted": "Get Started",
      "home.learnMore": "Learn More",

      // About
      "about.title": "About This Project",
      "about.subtitle": "A lightweight scaffold following Swiss modern restrained style",
      "about.stack": "Tech Stack",
      "about.designPrinciples": "Design Principles",
      "about.stack.preact": "Lightweight React alternative",
      "about.stack.signals": "Fine-grained reactive state",
      "about.stack.wouter": "Minimal routing",
      "about.stack.daisyui": "Tailwind CSS component library",
      "about.stack.vite": "Ultra-fast HMR build tool",
      "about.principle1": "Rational order, restrained color",
      "about.principle2": "Hierarchy through weight and size, not color",
      "about.principle3": "Animation is breathing, not performance",
    },
    zh: {
      // Navbar
      "nav.logo": "Preact Starter",
      "nav.home": "首页",
      "nav.about": "关于",
      "nav.theme.light": "切换到浅色模式",
      "nav.theme.dark": "切换到深色模式",

      // Home
      "home.titleBold": "轻量",
      "home.titleRest": "，从这里开始",
      "home.desc":
        "使用 Preact、Signals、Wouter 与 DaisyUI 构建的极简脚手架。 点击右上角图标切换主题。",
      "home.currentTheme": "当前主题",
      "home.dark": "深色",
      "home.light": "浅色",
      "home.getStarted": "开始使用",
      "home.learnMore": "了解更多",

      // About
      "about.title": "关于此项目",
      "about.subtitle": "一个遵循瑞士现代克制风格的轻量级脚手架",
      "about.stack": "技术栈",
      "about.designPrinciples": "设计原则",
      "about.stack.preact": "轻量级 React 替代",
      "about.stack.signals": "细粒度响应式状态",
      "about.stack.wouter": "最小化路由",
      "about.stack.daisyui": "Tailwind CSS 组件库",
      "about.stack.vite": "极速 HMR 构建工具",
      "about.principle1": "理性的秩序，克制的色彩",
      "about.principle2": "通过字重与大小区分层级，而非颜色",
      "about.principle3": "动画是呼吸，不是表演",
    },
  },
});
