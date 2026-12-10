import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../../src/client/App.js';
import { FixtureSpaceWeatherProvider } from '../../../src/server/features/space-weather/providers/fixture.js';

describe('Observatory error/retry, degraded telemetry, preferences, clipboard, and routes', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  it('recovers from initial telemetry error via retry and updates preferences', async () => {
    const fixtureSnap = await new FixtureSpaceWeatherProvider().getSnapshot();
    let failFirst = true;

    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : (input as Request).url;
      if (url.includes('/api/space-weather')) {
        if (failFirst) {
          failFirst = false;
          return Promise.resolve(new Response('err', { status: 500 }));
        }
        return Promise.resolve(new Response(JSON.stringify(fixtureSnap), { status: 200 }));
      }
      if (url.includes('/api/alert-analysis')) {
        return Promise.resolve(
          new Response(JSON.stringify({ error: { message: 'Rate limited' } }), { status: 429 }),
        );
      }
      return Promise.resolve(new Response('not found', { status: 404 }));
    });

    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Try G2 storm example/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        'Telemetry feed temporarily unavailable',
      );
      expect(screen.getByRole('alert')).toHaveTextContent('Request failed (500)');
    });

    await user.click(screen.getByRole('button', { name: /Retry telemetry feed/i }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Current Space Weather Conditions/i }),
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Analyse Alert Impact/i }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Rate limited');
    });

    await user.selectOptions(screen.getByLabelText(/Min Geomagnetic/i), '2');
    await user.selectOptions(screen.getByLabelText(/Min Radiation Storm/i), '3');
    await user.click(screen.getByRole('button', { name: /Check current conditions/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/S≥3/i);

    await user.click(screen.getByRole('button', { name: /Overview/i }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Read the Sun.');

    window.history.pushState(null, '', '/observatory');
    window.dispatchEvent(new PopStateEvent('popstate'));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Current Space Weather Conditions/i }),
      ).toBeInTheDocument();
    });
  });

  it('renders degraded feeds, empty Kp timeline notice, threshold match banner, and clipboard fallback', async () => {
    const fixtureSnap = await new FixtureSpaceWeatherProvider().getSnapshot();
    const degradedSnap = {
      ...fixtureSnap,
      solarWindSpeedKms: null,
      bzGsmNt: null,
      btNt: null,
      latestKp: 6.2,
      kpTimeline: [],
      degradedFeeds: ['solar-wind-speed', 'kp-index'],
    };

    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : (input as Request).url;
      if (url.includes('/api/space-weather')) {
        return Promise.resolve(new Response(JSON.stringify(degradedSnap), { status: 200 }));
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({
            headline: 'G2 Advisory',
            plainSummary: 'Minor ionosphere activity.',
            observedFacts: ['NOAA severity extracted: G2'],
            forecastContext: 'G2 watch.',
            systemImpacts: [
              { system: 'hf_radio', level: 'watch', summary: 'Minor', confidenceNote: 'Watch' },
            ],
            whatThisDoesNotMean: ['No surface hazard.'],
            recommendedActions: ['Monitor NOAA.'],
            severityCode: 'G2',
            kpEstimate: 6,
            auroraLatitudeDeg: 53.8,
            provenance: {
              explanationSource: 'deterministic_rules',
              cached: false,
              disclaimer: 'Deterministic NOAA rule summary.',
            },
          }),
          { status: 200 },
        ),
      );
    });

    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /Open Observatory/i }));

    await waitFor(() => {
      expect(screen.getByText(/Notification Threshold Matched:/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/Auxiliary NOAA feed unavailable/i)).toBeInTheDocument();
    expect(screen.getByText(/24-hour Kp timeline is temporarily unavailable/i)).toBeInTheDocument();

    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockRejectedValue(new Error('clipboard blocked')) },
      configurable: true,
    });

    await user.click(screen.getByRole('button', { name: /Analyse Alert Impact/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'G2 Advisory' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Copy plain summary/i }));
    await waitFor(() => {
      expect(screen.getByText(/Copy blocked by browser/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Clear result/i }));
    expect(screen.getByRole('heading', { name: /Ready to translate/i })).toBeInTheDocument();
  });
});
