/**
 * Root React application shell managing language state, route view selection, and lazy loading.
 * @see EFFICIENCY.md
 */
import { lazy, Suspense, useEffect, useState, type ReactElement } from 'react';
import type { Language } from '../shared/constants/space-weather.js';
import { LandingPage } from './components/landing/LandingPage.js';
import { SiteFooter } from './components/layout/SiteFooter.js';
import { SiteHeader } from './components/layout/SiteHeader.js';
import { getUiCopy } from './config/labels.js';
import { LanguageContext } from './hooks/useLanguage.js';
import { useRoute } from './hooks/useRoute.js';
import { useSpaceWeather } from './hooks/useSpaceWeather.js';

const ObservatoryWorkspace = lazy(() =>
  import('./pages/ObservatoryPage.js').then((mod) => ({ default: mod.ObservatoryPage })),
);

function WorkspaceLoader({ label }: { readonly label: string }): ReactElement {
  return (
    <main id="main" tabIndex={-1} className="site-width observatory-main" aria-busy="true">
      <section className="panel">
        <p>{label}</p>
      </section>
    </main>
  );
}

/** Render HelioSentinel shell with Landing overview and code-split Observatory dashboard. */
export function App(): ReactElement {
  const { route, exampleId, navCount, navigate } = useRoute();
  const [language, setLanguage] = useState<Language>('en');
  const weather = useSpaceWeather();
  const copy = getUiCopy(language);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (navCount > 0 && route === 'landing') {
      document.getElementById('main')?.focus();
    }
  }, [navCount, route]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, copy }}>
      <SiteHeader route={route} onNavigate={navigate} />
      {route === 'landing' ? (
        <LandingPage onNavigate={navigate} />
      ) : (
        <Suspense fallback={<WorkspaceLoader label={copy.loadingWorkspace} />}>
          <ObservatoryWorkspace
            weatherState={weather.state}
            onRefresh={weather.refresh}
            initialExampleId={exampleId}
            navCount={navCount}
          />
        </Suspense>
      )}
      <SiteFooter />
    </LanguageContext.Provider>
  );
}
