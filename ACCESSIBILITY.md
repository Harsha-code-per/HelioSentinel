# Accessibility (WCAG 2.2 AA)

## Built-In Inclusive Design

- **Landmarks & Skip Navigation:** Every view provides a keyboard-reachable `.skip-link` targeting `#main` (`tabIndex={-1}`), `<header>`, `<nav aria-label="Primary navigation">`, `<main>`, and `<footer>` (`src/client/components/layout/SiteHeader.tsx`, `SiteFooter.tsx`).
- **Heading Hierarchy in Every State:** `LandingPage.tsx` and all three `ObservatoryPage.tsx` states (`loading`, `error`, and live workspace) render a semantic `<h1>` heading before body alerts or controls.
- **Focus Management:** Route transitions defer focusing `#main` until after the destination view and `React.lazy` workspace mount (`useEffect` in `src/client/App.tsx` and `src/client/pages/ObservatoryPage.tsx` keyed by `navCount`). Completing an alert analysis moves focus inside `AlertResultPanel.tsx` (`useEffect` on `headingRef`) to the result `<h3>` heading (`tabIndex={-1}`). All interactive controls preserve a `3px solid var(--accent)` `:focus-visible` outline (`src/client/styles/base.css`).
- **Never Color Alone:** NOAA R/S/G severity cards pair color-coded badges with text labels (`R0 · None`) and native `<meter min={0} max={5}>` elements (`StatusPanel.tsx`). Missing auxiliary feeds and null forecast probabilities display explicit localized `Unavailable` labels and banners rather than masking feed outages as zero. The `Kp` timeline SVG chart renders direct per-bar `Kp` values alongside hover `<title>` text, provides an explicit unavailable notice when empty, and offers a one-click **Switch to data table** toggle (`KpTimelineChart.tsx`).
- **Keyboard & ARIA Patterns:**
  - Audience selector uses semantic `<fieldset>` + `<legend>` radio controls (`BulletinForm.tsx`).
  - Forms use `noValidate` with linked error summaries (`role="alert"`, `aria-invalid`, `aria-describedby` in `BulletinForm.tsx`).
  - Dynamic analysis results announce politely via `aria-live="polite"`; loading states use `aria-busy` and `role="status"`.
  - The 4-stage Sun-to-Earth learning diagram implements `role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, `role="tabpanel"`, and roving DOM focus (`tabRefs`) across `ArrowLeft`/`ArrowRight`/`Home`/`End` keyboard navigation (`SunEarthDiagram.tsx`).
- **Bilingual Support & `lang` Attributes:** Switching between English and Hindi (`EN | हिन्दी`) updates `document.documentElement.lang` (`App.tsx`), translates every Observatory label, scale description, chart header, preference control, glossary entry, validation alert, and quiz question (`src/client/config/labels-en.ts`, `labels-hi.ts`), and refreshes any active analysis result in the newly chosen language. Language buttons declare `lang="en"` and `lang="hi"`.
- **Contrast, Reflow & Motion:** High-contrast Obsidian (`#080b12`) and Starlight (`#f4f1ea`) palette, `44px+` touch targets, `overflow-x: clip` preventing horizontal scroll down to `320px`, and `@media (prefers-reduced-motion: reduce)` neutralizing animations (`src/client/styles/base.css`).

## Automated Verification

- Component flow tests (`tests/client/App.test.tsx`, `ObservatoryStates.test.tsx`) assert focus movement to the result heading, `role="alert"` validation, error-state `<h1>`, clipboard error fallback, empty-timeline status, arrow-key tab switching, table toggle, and Hindi `lang="hi"` updates.
- Playwright E2E (`e2e/observatory.spec.ts`) runs `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) across both Desktop Chrome (`1440×900`) and Mobile Pixel 7 viewports with zero violations.
