import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../../src/client/App.js';
import { FixtureSpaceWeatherProvider } from '../../../src/server/features/space-weather/providers/fixture.js';

describe('Observatory error/retry, preferences, copy, and example routes', () => {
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
    await user.click(screen.getByRole('button', { name: /Check current conditions/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/No current threshold exceeded/i);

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
});
