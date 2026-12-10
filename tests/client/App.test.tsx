import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/client/App.js';
import { FixtureSpaceWeatherProvider } from '../../src/server/features/space-weather/providers/fixture.js';

describe('HelioSentinel UI end-to-end component flow', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
  });

  it('completes landing -> observatory -> analysis with audience, Hindi, chart table, and quiz', async () => {
    const fixtureSnap = await new FixtureSpaceWeatherProvider().getSnapshot();
    const postedBodies: string[] = [];

    vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      let url = '';
      if (typeof input === 'string') {
        url = input;
      } else if (input instanceof URL) {
        url = input.href;
      } else {
        url = input.url;
      }
      if (url.includes('/api/space-weather')) {
        return Promise.resolve(new Response(JSON.stringify(fixtureSnap), { status: 200 }));
      }
      if (url.includes('/api/alert-analysis')) {
        postedBodies.push(typeof init?.body === 'string' ? init.body : '');
        return Promise.resolve(
          new Response(
            JSON.stringify({
              headline: 'G2 Geomagnetic Watch Summary',
              plainSummary:
                'Everyday life continues normally while high-latitude auroras brighten.',
              observedFacts: ['NOAA severity extracted: G2'],
              forecastContext: 'Official G2 forecast watch.',
              systemImpacts: [
                {
                  system: 'hf_radio',
                  level: 'watch',
                  summary: 'Minor fade.',
                  confidenceNote: 'Watch',
                },
                {
                  system: 'gps_navigation',
                  level: 'caution',
                  summary: 'Slight jitter.',
                  confidenceNote: 'Watch',
                },
                {
                  system: 'satellites',
                  level: 'caution',
                  summary: 'Minor drag.',
                  confidenceNote: 'Watch',
                },
                {
                  system: 'power_grids',
                  level: 'caution',
                  summary: 'Routine monitor.',
                  confidenceNote: 'Watch',
                },
              ],
              whatThisDoesNotMean: ['No human health hazard on surface.'],
              recommendedActions: ['Check aurora oval map.'],
              severityCode: 'G2',
              kpEstimate: 6,
              auroraLatitudeDeg: 53.8,
              provenance: {
                explanationSource: 'gemini',
                modelUsed: 'gemini-3.5-flash-lite',
                cached: false,
                disclaimer: 'Grounded in NOAA data.',
              },
            }),
            { status: 200 },
          ),
        );
      }
      return Promise.resolve(new Response('not found', { status: 404 }));
    });

    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Read the Sun.');
    await user.click(screen.getByRole('button', { name: /Open Observatory/i }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Current Space Weather Conditions/i }),
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole('radio', { name: 'Educator' }));
    await user.click(screen.getByRole('button', { name: /Analyse Alert Impact/i }));

    await waitFor(() => {
      const resultHeading = screen.getByRole('heading', { name: 'G2 Geomagnetic Watch Summary' });
      expect(resultHeading).toBeInTheDocument();
      expect(resultHeading).toHaveFocus();
    });
    expect(postedBodies[0]).toContain('"audience":"educator"');

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await user.click(screen.getByRole('button', { name: /Copy plain summary/i }));
    expect(writeText).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Geomagnetic Storm Watch/i }));
    await user.click(screen.getByRole('button', { name: /M5\.4 Solar Flare/i }));

    const textarea = screen.getByLabelText(/Space-weather bulletin/i);
    await user.clear(textarea);
    await user.type(textarea, 'short');
    await user.click(screen.getByRole('button', { name: /Analyse Alert Impact/i }));
    expect(screen.getByRole('alert')).toHaveTextContent('at least 10 characters');

    await user.click(screen.getByRole('button', { name: /Switch to data table/i }));
    expect(screen.getByRole('table')).toBeInTheDocument();

    const stageTab1 = screen.getByRole('tab', { name: /1\. Solar Flare/i });
    stageTab1.focus();
    await user.keyboard('{ArrowRight}');
    const stageTab2 = screen.getByRole('tab', { name: /2\. Solar Wind/i });
    expect(stageTab2).toHaveAttribute('aria-selected', 'true');
    expect(stageTab2).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(stageTab1).toHaveAttribute('aria-selected', 'true');
    expect(stageTab1).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: /4\. Possible Technology Effects/i })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(stageTab1).toHaveFocus();

    await user.type(screen.getByLabelText(/Filter glossary terms/i), 'Kp');
    expect(screen.getByText(/Planetary Kp Index/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /G-Scale \(Geomagnetic Storm\)/i }));
    expect(screen.getByText('Correct')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'हिन्दी' }));
    expect(document.documentElement.lang).toBe('hi');
    expect(screen.getByRole('heading', { name: /वर्तमान अंतरिक्ष मौसम स्थिति/i })).toBeInTheDocument();
  });
});
