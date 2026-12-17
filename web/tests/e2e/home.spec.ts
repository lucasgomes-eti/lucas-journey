import { expect, test } from '@playwright/test';

import { SITE_NAME } from '../../src/lib/site';

test('home page loads with the expected title and greeting', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(SITE_NAME);
  await expect(page.getByRole('heading', { level: 1, name: 'Hello world' })).toBeVisible();
});

test('greeting is set in the self-hosted Didact Gothic', async ({ page }) => {
  await page.goto('/');

  // A face only loads when text uses it, so a loaded face proves the CSS and font files work.
  const loadedFamilies = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts]
      .filter((face) => face.status === 'loaded')
      .map((face) => face.family.replaceAll('"', ''));
  });
  expect(loadedFamilies).toContain('Didact Gothic');
});
