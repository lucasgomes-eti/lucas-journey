import { expect, test } from '@playwright/test';

import { prefersReducedMotion, runningAnimations } from './helpers';

const html = (page: import('@playwright/test').Page) => page.locator('html');

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`with the OS set to ${colorScheme}`, () => {
    test.use({ colorScheme });

    test('a first visit follows the OS setting', async ({ page }) => {
      await page.goto('/');
      await expect(html(page)).toHaveAttribute('data-theme', colorScheme);
    });

    test('the theme is set before the page body exists (no flash)', async ({ page }) => {
      // Record data-theme the moment <body> is inserted, before anything can paint.
      await page.addInitScript(() => {
        new MutationObserver((_, observer) => {
          if (document.body) {
            (window as unknown as { themeAtBody?: string }).themeAtBody =
              document.documentElement.dataset.theme;
            observer.disconnect();
          }
        }).observe(document, { childList: true, subtree: true });
      });
      await page.goto('/');
      const themeAtBody = await page.evaluate(
        () => (window as unknown as { themeAtBody?: string }).themeAtBody,
      );
      expect(themeAtBody).toBe(colorScheme);
    });
  });
}

test.describe('the theme toggle', () => {
  test.use({ colorScheme: 'dark' });

  test('switches theme, updates its label and remembers the choice', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Switch to light theme' });

    await toggle.click();
    await expect(html(page)).toHaveAttribute('data-theme', 'light');
    await expect(page.getByRole('button', { name: 'Switch to dark theme' })).toBeVisible();

    // The saved choice beats the OS setting (still dark) on the next visit.
    await page.reload();
    await expect(html(page)).toHaveAttribute('data-theme', 'light');

    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(html(page)).toHaveAttribute('data-theme', 'dark');
    await page.reload();
    await expect(html(page)).toHaveAttribute('data-theme', 'dark');
  });

  test('keeps its hover fill while the theme switches under the pointer', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'no hover on touch screens');
    await page.goto('/');
    test.skip(await prefersReducedMotion(page), 'no hover fill with reduced motion');
    const toggle = page.locator('[data-theme-toggle]');

    await toggle.hover();
    await expect(toggle).toHaveClass(/\bfilled\b/);
    // Retrying assertions would hide a brief loss of the fill, so record it as it happens.
    await toggle.evaluate((el) => {
      const w = window as unknown as { lostFillDuringSwap?: boolean };
      w.lostFillDuringSwap = false;
      new MutationObserver(() => {
        const swapping = document.documentElement.classList.contains('theme-swap');
        if (swapping && !el.classList.contains('filled')) w.lostFillDuringSwap = true;
      }).observe(el, { attributes: true, attributeFilter: ['class'] });
    });

    await toggle.click();
    await expect(html(page)).toHaveAttribute('data-theme', 'light');
    await expect(html(page)).not.toHaveClass(/theme-swap/);

    // The view transition's overlay must not count as the pointer leaving.
    const lost = await page.evaluate(
      () => (window as unknown as { lostFillDuringSwap?: boolean }).lostFillDuringSwap,
    );
    expect(lost).toBe(false);
    await expect(toggle).toHaveClass(/\bfilled\b/);

    await page.mouse.move(0, 0);
    await expect(toggle).not.toHaveClass(/\bfilled\b/);
  });

  test('switches instantly when motion is reduced', async ({ page }) => {
    await page.goto('/');
    test.skip(!(await prefersReducedMotion(page)), 'reduced-motion project only');

    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await expect(html(page)).toHaveAttribute('data-theme', 'light');
    expect(await runningAnimations(page)).toBe(0);
  });
});
