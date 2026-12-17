import { expect, test } from '@playwright/test';

import { hero } from '../../src/data/copy';
import { SITE_NAME } from '../../src/lib/site';

test('home page loads with the expected title and hero', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(SITE_NAME);
  await expect(page.getByRole('heading', { level: 1, name: hero.name })).toBeVisible();
  await expect(page.getByRole('link', { name: hero.primaryCta.label })).toBeVisible();
});

test('every section is on the page with its heading', async ({ page }) => {
  await page.goto('/');

  for (const name of ['Projects', 'Skills', 'Experience', 'Arrival']) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeAttached();
  }
});

test('text and titles use the self-hosted fonts', async ({ page }) => {
  await page.goto('/');

  // A face only loads when text uses it, so a loaded face proves the CSS and font files work.
  const loadedFamilies = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts]
      .filter((face) => face.status === 'loaded')
      .map((face) => face.family.replaceAll('"', ''));
  });
  expect(loadedFamilies).toContain('Didact Gothic');
  expect(loadedFamilies).toContain('Grenze Gotisch');
});

test('the rotating title moves on, unless motion is reduced', async ({ page }) => {
  await page.goto('/');
  const word = page.locator('[data-rotating-word]');

  const reduced = await page.evaluate(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  if (reduced) {
    await expect(word).toHaveAttribute('data-rotating', 'off');
    await expect(word).toHaveText(hero.titles[0] ?? '');
  } else {
    await expect(word).toHaveAttribute('data-rotating', 'on');
    await expect(word).toHaveAttribute('data-index', '1', { timeout: 6_000 });
    await expect(word).toHaveText(hero.titles[1] ?? '');
  }
});
