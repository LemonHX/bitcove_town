import { Router, Route, Switch } from "wouter-preact";
import { useI18n } from "@i18n-micro/preact";
import { detectLocale } from "./i18n";
import Layout from "@/components/Layout/Layout";
import { HomePage } from "@/pages/HomePage";
import { AppPage } from "@/pages/AppPage";
import { SignIn } from "@/pages/SignIn";
import { PrivacyPolicy } from "@/pages/PrivacyPolicy";
import NotFound from "@/pages/NotFound";
import { PlayPage } from "@/play/PlayPage";
import { EditorPage } from "@/editor/EditorPage";
import { ManagePage } from "@/manage/ManagePage";

/** Sync locale on mount if browser/localStorage differs from default */
function LocaleInit({ children }: { children: preact.ComponentChildren }) {
  const { setLocale, locale } = useI18n();
  const detected = detectLocale();
  if (detected !== locale) {
    setLocale(detected);
    return null;
  }
  return <>{children}</>;
}

export function App() {
  return (
    <LocaleInit>
      <Layout>
        <Router>
          <Switch>
            <Route path="/" component={HomePage} />
            <Route path="/app" component={AppPage} />
            <Route path="/signin" component={SignIn} />
            <Route path="/play/:id" component={PlayPage} />
            <Route path="/editor/:id" component={EditorPage} />
            <Route path="/manage/:id" component={ManagePage} />
            <Route path="/privacy-policy" component={PrivacyPolicy} />
            <Route component={() => <NotFound />} />
          </Switch>
        </Router>
      </Layout>
    </LocaleInit>
  );
}
