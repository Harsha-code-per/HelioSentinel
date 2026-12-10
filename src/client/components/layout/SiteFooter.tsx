/**
 * Site footer disclosing data provenance, privacy guarantees, and external NOAA links.
 * @see SECURITY.md
 */
import type { ReactElement } from 'react';
import { useLanguage } from '../../hooks/useLanguage.js';

/** Render footer with source attribution and privacy promise. */
export function SiteFooter(): ReactElement {
  const { copy } = useLanguage();

  return (
    <footer className="site-footer">
      <div className="site-width footer-grid">
        <div>
          <p>{copy.footerSources}</p>
          <p>{copy.footerPrivacy}</p>
        </div>
        <div>
          <a href="https://www.swpc.noaa.gov/" target="_blank" rel="noopener noreferrer">
            NOAA SWPC Official Portal
          </a>
        </div>
      </div>
    </footer>
  );
}
