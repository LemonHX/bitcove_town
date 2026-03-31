import { render } from "preact";
import { I18nProvider } from "@i18n-micro/preact";
import { i18n } from "./i18n";
import { App } from "./app";
import { initAuth } from "./store/auth";
import "./store/theme"; // init theme signal & apply class to <html> eagerly

import "./index.css";

void initAuth();

render(
  <I18nProvider i18n={i18n}>
    <App />
  </I18nProvider>,
  document.getElementById("app")!,
);
