import React from "react";
import { theme } from "@/store/theme";

const SunIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 256 256"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    stroke="currentColor"
    strokeWidth="0.25"
    className={className}
    aria-label="sun"
  >
    <rect x="120" y="88" width="14" height="14" rx="1" />
    <rect x="104" y="88" width="14" height="14" rx="1" />
    <rect x="88" y="104" width="14" height="14" rx="1" />
    <rect x="88" y="120" width="14" height="14" rx="1" />
    <rect x="88" y="136" width="14" height="14" rx="1" />
    <rect x="136" y="88" width="14" height="14" rx="1" />
    <rect x="120" y="152" width="14" height="14" rx="1" />
    <rect x="104" y="152" width="14" height="14" rx="1" />
    <rect x="136" y="152" width="14" height="14" rx="1" />
    <rect x="152" y="104" width="14" height="14" rx="1" />
    <rect x="168" y="72" width="14" height="14" rx="1" />
    <rect x="168" y="168" width="14" height="14" rx="1" />
    <rect x="72" y="168" width="14" height="14" rx="1" />
    <rect x="72" y="72" width="14" height="14" rx="1" />
    <rect x="120" y="56" width="14" height="14" rx="1" />
    <rect x="56" y="120" width="14" height="14" rx="1" />
    <rect x="120" y="184" width="14" height="14" rx="1" />
    <rect x="184" y="120" width="14" height="14" rx="1" />
    <rect x="40" y="120" width="14" height="14" rx="1" />
    <rect x="120" y="40" width="14" height="14" rx="1" />
    <rect x="120" y="200" width="14" height="14" rx="1" />
    <rect x="184" y="184" width="14" height="14" rx="1" />
    <rect x="56" y="184" width="14" height="14" rx="1" />
    <rect x="184" y="56" width="14" height="14" rx="1" />
    <rect x="56" y="56" width="14" height="14" rx="1" />
    <rect x="200" y="120" width="14" height="14" rx="1" />
    <rect x="152" y="120" width="14" height="14" rx="1" />
    <rect x="152" y="136" width="14" height="14" rx="1" />
  </svg>
);

const MoonIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 256 256"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    stroke="currentColor"
    strokeWidth="0.25"
    className={className}
    aria-label="moon"
  >
    <rect x="104" y="56" width="14" height="14" rx="1" />
    <rect x="88" y="56" width="14" height="14" rx="1" />
    <rect x="72" y="72" width="14" height="14" rx="1" />
    <rect x="88" y="72" width="14" height="14" rx="1" />
    <rect x="88" y="88" width="14" height="14" rx="1" />
    <rect x="72" y="88" width="14" height="14" rx="1" />
    <rect x="56" y="104" width="14" height="14" rx="1" />
    <rect x="88" y="104" width="14" height="14" rx="1" />
    <rect x="72" y="104" width="14" height="14" rx="1" />
    <rect x="56" y="136" width="14" height="14" rx="1" />
    <rect x="88" y="136" width="14" height="14" rx="1" />
    <rect x="72" y="136" width="14" height="14" rx="1" />
    <rect x="56" y="120" width="14" height="14" rx="1" />
    <rect x="88" y="120" width="14" height="14" rx="1" />
    <rect x="104" y="120" width="14" height="14" rx="1" />
    <rect x="72" y="120" width="14" height="14" rx="1" />
    <rect x="104" y="136" width="14" height="14" rx="1" />
    <rect x="72" y="152" width="14" height="14" rx="1" />
    <rect x="104" y="152" width="14" height="14" rx="1" />
    <rect x="120" y="136" width="14" height="14" rx="1" />
    <rect x="88" y="152" width="14" height="14" rx="1" />
    <rect x="168" y="152" width="14" height="14" rx="1" />
    <rect x="184" y="136" width="14" height="14" rx="1" />
    <rect x="120" y="152" width="14" height="14" rx="1" />
    <rect x="152" y="152" width="14" height="14" rx="1" />
    <rect x="136" y="152" width="14" height="14" rx="1" />
    <rect x="72" y="168" width="14" height="14" rx="1" />
    <rect x="104" y="168" width="14" height="14" rx="1" />
    <rect x="88" y="168" width="14" height="14" rx="1" />
    <rect x="168" y="168" width="14" height="14" rx="1" />
    <rect x="120" y="168" width="14" height="14" rx="1" />
    <rect x="152" y="168" width="14" height="14" rx="1" />
    <rect x="136" y="168" width="14" height="14" rx="1" />
    <rect x="104" y="184" width="14" height="14" rx="1" />
    <rect x="120" y="184" width="14" height="14" rx="1" />
    <rect x="136" y="184" width="14" height="14" rx="1" />
    <rect x="184" y="152" width="14" height="14" rx="1" />
  </svg>
);

const ThemeSwitcher: React.FC = () => {
  const isDark = theme.value === "dark";

  return (
    <button
      onClick={() => {
        theme.value = isDark ? "light" : "dark";
      }}
      className="border-2 border-white hover:border-orange-600 p-1.5 transition-colors text-white"
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
      <span className="sr-only">Toggle theme</span>
    </button>
  );
};

export default ThemeSwitcher;
