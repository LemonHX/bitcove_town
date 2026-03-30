import { signal, effect } from "@preact/signals";

// 自定义主题名称
const LIGHT_THEME = "swiss-light";
const DARK_THEME = "swiss-dark";

// 从 localStorage 获取初始主题
const getInitialTheme = () => {
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem("theme");
    if (saved === LIGHT_THEME || saved === DARK_THEME) {
      return saved;
    }
    // 跟随系统偏好
    if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
      return DARK_THEME;
    }
  }
  return LIGHT_THEME;
};

export const theme = signal(getInitialTheme());

// 判断是否为深色模式
export const isDark = () => theme.value === DARK_THEME;

// 切换主题
export const toggleTheme = () => {
  theme.value = theme.value === LIGHT_THEME ? DARK_THEME : LIGHT_THEME;
};

// 副作用：同步到 DOM 和 localStorage
effect(() => {
  document.documentElement.setAttribute("data-theme", theme.value);
  localStorage.setItem("theme", theme.value);
});
