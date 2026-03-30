import { Link } from "wouter-preact";
import { useI18n } from "@i18n-micro/preact";
import { toggleTheme, isDark } from "../store/theme";
import { LOCALES, LOCALE_LABELS, persistLocale } from "../i18n";
import type { Locale } from "../i18n";

export function Navbar() {
  const { t, locale, setLocale } = useI18n();

  const handleSwitchLocale = (newLocale: Locale) => {
    persistLocale(newLocale);
    setLocale(newLocale);
  };

  return (
    <header class="sticky top-0 z-50 glass-panel">
      <nav class="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          class="text-lg font-semibold tracking-tight text-base-content/90 hover:text-base-content transition-colors duration-150"
        >
          {t("nav.logo")}
        </Link>

        {/* Nav links */}
        <div class="flex items-center gap-8">
          <Link
            href="/"
            class="text-sm font-medium text-base-content/70 hover:text-base-content transition-colors duration-150"
          >
            {t("nav.home")}
          </Link>
          <Link
            href="/about"
            class="text-sm font-medium text-base-content/70 hover:text-base-content transition-colors duration-150"
          >
            {t("nav.about")}
          </Link>

          {/* Locale switcher */}
          <div class="flex items-center gap-1">
            {LOCALES.map((loc) => (
              <button
                key={loc}
                onClick={() => handleSwitchLocale(loc)}
                class={`px-2 py-1 text-xs font-medium rounded transition-colors duration-150 ${
                  locale === loc
                    ? "bg-primary text-primary-content"
                    : "text-base-content/50 hover:text-base-content hover:bg-base-200/50"
                }`}
              >
                {LOCALE_LABELS[loc]}
              </button>
            ))}
          </div>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="w-9 h-9 flex items-center justify-center rounded-full text-base-content/60 hover:text-base-content hover:bg-base-200/50 transition-all duration-150"
            aria-label={
              (isDark() ? t("nav.theme.light") : t("nav.theme.dark")) as unknown as string
            }
          >
            <svg
              class={`w-5 h-5 transition-opacity duration-200 ${isDark() ? "opacity-0 absolute" : "opacity-100"}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
            <svg
              class={`w-5 h-5 transition-opacity duration-200 ${isDark() ? "opacity-100" : "opacity-0 absolute"}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          </button>
        </div>
      </nav>
    </header>
  );
}
