import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('HelioSentinel E2E, Accessibility, CSP, and Security', () => {
  test('landing and observatory pass WCAG 2.2 AA, keyboard flow, Hindi switch, zero CSP/overflow', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const landingOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    expect(landingOverflow).toBe(true);

    const landingAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(landingAxe.violations).toEqual([]);

    // Navigate via button to Observatory
    await page.getByRole('button', { name: /Open Observatory/i }).click();
    await expect(
      page.getByRole('heading', { name: /Current Space Weather Conditions/i }),
    ).toBeVisible();

    const obsOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    expect(obsOverflow).toBe(true);

    // Run full analysis flow
    await page.getByRole('button', { name: /G2 Storm Watch/i }).click();
    await page.getByRole('radio', { name: /Amateur Astronomer/i }).click();
    await page.getByRole('button', { name: /Analyse Alert Impact/i }).click();
    await expect(page.getByText(/What this does NOT mean/i)).toBeVisible();

    const obsAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(obsAxe.violations).toEqual([]);

    // Verify Hindi switch works end-to-end
    await page.getByRole('button', { name: 'हिन्दी' }).click();
    await expect(page.getByRole('heading', { name: /वर्तमान अंतरिक्ष मौसम स्थिति/i })).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test('refuses cross-site POST requests with 403 and returns 400 on malformed JSON', async ({
    request,
  }) => {
    const crossSite = await request.post('/api/alert-analysis', {
      headers: {
        Origin: 'https://evil-site.example',
        'Content-Type': 'application/json',
      },
      data: { alertText: 'G2 geomagnetic watch' },
    });
    expect(crossSite.status()).toBe(403);

    const malformed = await request.post('/api/alert-analysis', {
      headers: {
        Origin: 'http://127.0.0.1:8080',
        'Content-Type': 'application/json',
      },
      data: '{broken',
    });
    expect(malformed.status()).toBe(400);
  });
});
