/**
 * Sticky global header with skip link, brand identity, route tabs, and EN/HI language toggle.
 * @see ACCESSIBILITY.md
 */
import type { ReactElement } from 'react';
import type { Language } from '../../../shared/constants/space-weather.js';
import type { UiCopy } from '../../config/labels.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import type { AppRoute } from '../../hooks/useRoute.js';

interface SiteHeaderProps {
  readonly route: AppRoute;
  readonly onNavigate: (route: AppRoute) => void;
}

function HeaderNav({
  route,
  copy,
  onNavigate,
}: {
  readonly route: AppRoute;
  readonly copy: UiCopy;
  readonly onNavigate: (route: AppRoute) => void;
}): ReactElement {
  return (
    <nav className="nav-tabs" aria-label="Primary navigation">
      <button
        type="button"
        className="nav-tab"
        aria-current={route === 'landing' ? 'page' : undefined}
        onClick={() => {
          onNavigate('landing');
        }}
      >
        {copy.navOverview}
      </button>
      <button
        type="button"
        className="nav-tab"
        aria-current={route === 'observatory' ? 'page' : undefined}
        onClick={() => {
          onNavigate('observatory');
        }}
      >
        {copy.navObservatory}
      </button>
    </nav>
  );
}

function LanguageButtons({
  language,
  setLanguage,
}: {
  readonly language: Language;
  readonly setLanguage: (next: Language) => void;
}): ReactElement {
  return (
    <div className="lang-toggle" role="group" aria-label="Language selection">
      <button
        type="button"
        className="lang-btn"
        lang="en"
        aria-pressed={language === 'en'}
        onClick={() => {
          setLanguage('en');
        }}
      >
        EN
      </button>
      <button
        type="button"
        className="lang-btn"
        lang="hi"
        aria-pressed={language === 'hi'}
        onClick={() => {
          setLanguage('hi');
        }}
      >
        हिन्दी
      </button>
    </div>
  );
}

/** Render accessible site navigation and language selector. */
export function SiteHeader({ route, onNavigate }: SiteHeaderProps): ReactElement {
  const { language, setLanguage, copy } = useLanguage();

  return (
    <header className="site-header">
      <a className="skip-link" href="#main">
        {copy.skipLink}
      </a>
      <div className="site-width header-inner">
        <a
          className="brand-link"
          href="/"
          onClick={(event) => {
            event.preventDefault();
            onNavigate('landing');
          }}
        >
          <span className="brand-mark" aria-hidden="true">
            ☀
          </span>
          <span className="brand-text">
            <span className="brand-name">HelioSentinel</span>
            <span className="brand-sub">{copy.brandTagline}</span>
          </span>
        </a>
        <div className="header-controls">
          <HeaderNav route={route} copy={copy} onNavigate={onNavigate} />
          <LanguageButtons language={language} setLanguage={setLanguage} />
        </div>
      </div>
    </header>
  );
}
