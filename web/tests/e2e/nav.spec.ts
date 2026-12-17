import { expect, test } from '@playwright/test';

import { sections } from '../../src/data/sections';
import { prefersReducedMotion, runningAnimations, scrollToSection } from './helpers';

const pill = (page: import('@playwright/test').Page, label: string) =>
  page
    .getByRole('navigation', { name: 'Sections' })
    .getByRole('link', { name: label, exact: true });

test.describe('scroll spy', () => {
  test('marks the section in view as current, scrolling down and back up', async ({ page }) => {
    await page.goto('/');
    await expect(pill(page, 'LiftOff')).toHaveAttribute('aria-current', 'location');

    const order = [...sections, ...[...sections].reverse()];
    for (const { id, label } of order) {
      await scrollToSection(page, id);
      await expect(pill(page, label)).toHaveAttribute('aria-current', 'location');
      await expect(page.locator('[data-section-link][aria-current]')).toHaveCount(1);
      await expect(page.locator('body')).toHaveAttribute('data-scene', id);
    }
  });

  test('a shared link opens on its section', async ({ page }) => {
    await page.goto('/#experience');
    await expect(pill(page, 'Experience')).toHaveAttribute('aria-current', 'location');
  });

  test('clicking a pill goes to its section', async ({ page }) => {
    await page.goto('/');
    await pill(page, 'Arrival').click();

    await expect(page).toHaveURL(/#arrival$/);
    await expect(pill(page, 'Arrival')).toHaveAttribute('aria-current', 'location');
    await expect(page.getByRole('heading', { level: 2, name: 'Arrival' })).toBeInViewport();
  });

  test('on phones the current pill scrolls into view inside the window', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'phone project only');
    await page.goto('/');
    await scrollToSection(page, 'arrival');

    await expect(pill(page, 'Arrival')).toHaveAttribute('aria-current', 'location');
    await expect
      .poll(() => page.locator('[data-pills]').evaluate((row) => row.scrollLeft))
      .toBeGreaterThan(0);
    await expect(pill(page, 'Arrival')).toBeInViewport({ ratio: 1 });
  });
});

test.describe('nav frame', () => {
  test('draws the full frame on desktop and the slim one on phones', async ({ page, isMobile }) => {
    await page.goto('/');
    const win = page.locator('[data-nav-window]');

    if (isMobile) {
      await expect(win).toHaveAttribute('data-frame', 'compact');
      await expect(win.locator('.ring')).toHaveCount(0);
      await expect(win.locator('.foil')).toHaveCount(0);
    } else {
      await expect(win).toHaveAttribute('data-frame', 'full');
      await expect(win.locator('.ring')).toHaveCount(2);
      await expect(win.locator('.foil')).toHaveCount(1);
    }
    await expect(win.locator('.finial')).toHaveCount(1);
  });

  test('redraws to fit when the window is resized', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop projects resize the viewport');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    const win = page.locator('[data-nav-window]');
    const frame = page.locator('[data-nav-frame]');
    await expect(win).toHaveAttribute('data-frame', 'full');

    await page.setViewportSize({ width: 600, height: 800 });
    await expect(win).toHaveAttribute('data-frame', 'compact');
    const width = await win.evaluate((el) => el.clientWidth);
    await expect(frame).toHaveAttribute('viewBox', new RegExp(`^0 0 ${width} `));
  });
});

test.describe('keyboard', () => {
  test.use({ colorScheme: 'dark' });

  test('every control can be reached with the keyboard, in order', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard navigation is a desktop concern');
    await page.goto('/');

    const expected = [
      'Skip to content',
      'Lucas Gomes, back to the top',
      ...sections.map((s) => s.label),
      'Switch to light theme',
      'See my work',
      'Get in touch',
    ];
    const reached: string[] = [];
    for (let i = 0; i < expected.length; i++) {
      await page.keyboard.press('Tab');
      reached.push(
        await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          return el?.getAttribute('aria-label') ?? el?.textContent?.trim() ?? '';
        }),
      );
    }
    expect(reached).toEqual(expected);
  });
});

test.describe('hover fill', () => {
  test('fills a button from the pointer and empties it on leave', async ({ page, isMobile }) => {
    test.skip(isMobile, 'no hover on touch screens');
    await page.goto('/');
    test.skip(await prefersReducedMotion(page), 'covered by the reduced-motion test');
    const button = page.getByRole('link', { name: 'Get in touch' });

    await button.hover();
    await expect(button).toHaveClass(/\bfilled\b/);
    await expect(button.locator('.hfill')).toHaveCount(1);

    await page.mouse.move(0, 0);
    await expect(button).not.toHaveClass(/\bfilled\b/);
  });

  test('never fills the current pill', async ({ page, isMobile }) => {
    test.skip(isMobile, 'no hover on touch screens');
    await page.goto('/');
    await pill(page, 'LiftOff').hover();
    await expect(pill(page, 'LiftOff')).not.toHaveClass(/\bfilled\b/);
  });

  test('is a plain colour change with reduced motion', async ({ page }) => {
    await page.goto('/');
    test.skip(!(await prefersReducedMotion(page)), 'reduced-motion project only');

    await expect(page.locator('.hfill')).toHaveCount(0);
    await page.getByRole('link', { name: 'Get in touch' }).hover();
    expect(await runningAnimations(page)).toBe(0);
  });
});
